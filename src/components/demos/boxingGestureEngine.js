// Mesin deteksi gesture Boxing Controller untuk browser.
// Port langsung dari `gestures.py` dan `config.py` versi Python yang sudah diuji:
// - Semua smoothing, jeda aktivasi, jendela gerakan, dan cooldown berbasis DETIK
//   (time.monotonic() / performance.now() / detik), bukan jumlah frame.
// - Edge-triggered dengan re-arm latch + cooldown per sisi.
// - Konvensi landmark: dijalankan pada frame ASLI (belum di-mirror) sehingga
//   indeks LEFT_* = sisi kiri anatomis pemain dan lean_ratio > 0 = condong kiri.

export const GESTURE_IDS = ['left_punch', 'right_punch', 'block', 'dodge_left', 'dodge_right']

export const GESTURE_LABELS = {
  left_punch: 'Left Punch',
  right_punch: 'Right Punch',
  block: 'Block',
  dodge_left: 'Dodge Left',
  dodge_right: 'Dodge Right',
}

export const DEFAULT_KEY_MAP = {
  left_punch: ['right'],
  right_punch: ['left'],
  block: ['f'],
  dodge_left: ['a', 'space'],
  dodge_right: ['d', 'space'],
}

export const DEFAULT_CONFIG = {
  minVisibility: 0.5,
  smoothingTauSec: 0.045,
  velocityWindowSec: 0.08,

  elbowBendDeg: 100,
  elbowExtendDeg: 140,
  punchRearmDeg: 118,
  punchWindowSec: 0.6,
  punchCooldownSec: 0.35,
  punchHoldSec: 0.04,

  blockAboveShoulderMargin: 0.0,
  blockSpreadRatio: 1.0,
  blockActivateSec: 0.08,
  blockReleaseSec: 0.1,

  dodgeLeanThreshold: 0.18,
  dodgeVelocityThreshold: 0.9,
  dodgeRearmThreshold: 0.1,
  dodgeCooldownSec: 0.6,
  dodgeHoldSec: 0.25,

  sensitivity: 1.0,
}

const NOSE = 0
const LEFT_SHOULDER = 11
const RIGHT_SHOULDER = 12
const LEFT_ELBOW = 13
const RIGHT_ELBOW = 14
const LEFT_WRIST = 15
const RIGHT_WRIST = 16
const MIN_LANDMARKS = 17

const ALIASES = {
  m1: 'left',
  m2: 'right',
  m3: 'middle',
  'mouse:left': 'left',
  'mouse:right': 'right',
  'mouse:middle': 'middle',
  'mouse:m1': 'left',
  'mouse:m2': 'right',
  'mouse:m3': 'middle',
}

function normalizeToken(token) {
  let t = String(token).trim().toLowerCase()
  if (t.startsWith('key:')) t = t.slice(4).trim()
  if (t.startsWith('mouse:')) t = t.slice(6).trim()
  t = ALIASES[t] || t
  if (!t) throw new Error('Nama tombol tidak boleh kosong')
  if (/\s/.test(t)) throw new Error(`Nama tombol tidak valid (mengandung spasi): ${token}`)
  if (!/^[a-z0-9_+\-[\];'\\.,/=`]+$/i.test(t) && !['space', 'shift', 'ctrl', 'alt', 'up', 'down', 'left', 'right', 'middle', 'tab', 'enter', 'esc', 'escape', 'backspace'].includes(t)) {
    throw new Error(`Nama tombol tidak dikenal: ${token}`)
  }
  return t
}

export function parseBinding(spec) {
  const raw = Array.isArray(spec) ? spec : String(spec).split(',')
  const out = []
  for (const item of raw) {
    const tok = normalizeToken(item)
    if (!out.includes(tok)) out.push(tok)
  }
  if (!out.length) throw new Error('Mapping tombol minimal berisi satu tombol')
  return out
}

export function formatBinding(actions) {
  const pretty = { left: 'M1', right: 'M2', middle: 'M3', space: 'Space' }
  return actions.map((a) => pretty[a] || a.toUpperCase()).join(' + ')
}

export function elbowAngle(a, b, c) {
  const ux = a.x - b.x
  const uy = a.y - b.y
  const uz = (a.z || 0) - (b.z || 0)
  const vx = c.x - b.x
  const vy = c.y - b.y
  const vz = (c.z || 0) - (b.z || 0)
  const nu = Math.sqrt(ux * ux + uy * uy + uz * uz)
  const nv = Math.sqrt(vx * vx + vy * vy + vz * vz)
  const cosA = (ux * vx + uy * vy + uz * vz) / (nu * nv + 1e-9)
  return (Math.acos(Math.max(-1, Math.min(1, cosA))) * 180) / Math.PI
}

class TimeEMA {
  constructor(tauSec) {
    this.tauSec = Math.max(1e-4, tauSec)
    this.value = null
    this.lastTime = null
  }

  update(x, now) {
    if (this.value === null || this.lastTime === null || now <= this.lastTime) {
      this.value = x
    } else {
      const dt = now - this.lastTime
      const alpha = 1 - Math.exp(-dt / this.tauSec)
      this.value += alpha * (x - this.value)
    }
    this.lastTime = now
    return this.value
  }

  reset() {
    this.value = null
    this.lastTime = null
  }
}

class WindowVelocity {
  constructor(windowSec, minSpanSec = 0.025) {
    this.windowSec = Math.max(0.02, windowSec)
    this.minSpanSec = minSpanSec
    this.samples = []
  }

  update(t, v) {
    this.samples.push([t, v])
    const cutoff = t - this.windowSec
    while (this.samples.length > 1 && this.samples[1][0] <= cutoff) {
      this.samples.shift()
    }
    let refT = this.samples[0][0]
    let refV = this.samples[0][1]
    for (let i = this.samples.length - 1; i >= 0; i -= 1) {
      if (this.samples[i][0] <= cutoff) {
        refT = this.samples[i][0]
        refV = this.samples[i][1]
        break
      }
    }
    const span = t - refT
    if (span < this.minSpanSec) return 0
    return (v - refV) / span
  }

  reset() {
    this.samples = []
  }
}

export class GestureEngine {
  constructor(config = {}) {
    this.cfg = { ...DEFAULT_CONFIG, ...config }
    this.reset()
  }

  reset() {
    this.leanEma = new TimeEMA(this.cfg.smoothingTauSec)
    this.leanVel = new WindowVelocity(this.cfg.velocityWindowSec)
    this.punchArmed = { left: true, right: true }
    this.elbowBentAt = { left: null, right: null }
    this.lastPunchTime = { left: -1e9, right: -1e9 }
    this.blockActive = false
    this.blockTrueSince = null
    this.blockFalseSince = null
    this.dodgeLatched = { left: false, right: false }
    this.lastDodgeTime = -1e9
    this.dodgeBusyUntil = -1e9
    this.gestureLabelUntil = 0
    this.lastFiredGesture = 'idle'
    this.metrics = {
      bodyDetected: false,
      leftAngle: 0,
      rightAngle: 0,
      leftExtension: 0,
      rightExtension: 0,
      leanRatio: 0,
      leanVelocity: 0,
      blockActive: false,
      currentGesture: 'idle',
      counts: Object.fromEntries(GESTURE_IDS.map((g) => [g, 0])),
    }
  }

  _visible(lm, indices) {
    if (!lm || lm.length < MIN_LANDMARKS) return false
    return indices.every((i) => (lm[i].visibility == null ? 1 : lm[i].visibility) >= this.cfg.minVisibility)
  }

  _recordFire(gesture, now, events) {
    this.lastFiredGesture = gesture
    this.gestureLabelUntil = now + 1.0
    this.metrics.counts[gesture] = (this.metrics.counts[gesture] || 0) + 1
    events.push({ gesture, action: 'press', time: now })
  }

  _loseBody(now) {
    const events = []
    if (this.blockActive) events.push({ gesture: 'block', action: 'hold_end', time: now })
    this.blockActive = false
    this.blockTrueSince = null
    this.blockFalseSince = null
    this.elbowBentAt = { left: null, right: null }
    this.punchArmed = { left: true, right: true }
    this.dodgeLatched = { left: false, right: false }
    this.leanEma.reset()
    this.leanVel.reset()
    const m = this.metrics
    m.bodyDetected = false
    m.blockActive = false
    m.leanRatio = 0
    m.leanVelocity = 0
    m.currentGesture = 'idle'
    return events
  }

  process(landmarks, now = 0, worldLandmarks = null) {
    const cfg = this.cfg
    const m = this.metrics
    if (!landmarks || !this._visible(landmarks, [NOSE, LEFT_SHOULDER, RIGHT_SHOULDER])) {
      return this._loseBody(now)
    }
    const events = []
    m.bodyDetected = true
    const lSh = landmarks[LEFT_SHOULDER]
    const rSh = landmarks[RIGHT_SHOULDER]
    const nose = landmarks[NOSE]
    const shoulderWidth = Math.max(Math.abs(lSh.x - rSh.x), 1e-6)
    const midShoulderX = (lSh.x + rSh.x) / 2

    // 1-2. PUNCH
    const angleSrc = worldLandmarks && worldLandmarks.length >= MIN_LANDMARKS ? worldLandmarks : landmarks
    const sides = [
      ['left', [LEFT_SHOULDER, LEFT_ELBOW, LEFT_WRIST]],
      ['right', [RIGHT_SHOULDER, RIGHT_ELBOW, RIGHT_WRIST]],
    ]
    for (const [side, ids] of sides) {
      if (!this._visible(landmarks, ids)) {
        this.elbowBentAt[side] = null
        if (side === 'left') {
          m.leftAngle = 0
          m.leftExtension = 0
        } else {
          m.rightAngle = 0
          m.rightExtension = 0
        }
        continue
      }
      const angle = elbowAngle(angleSrc[ids[0]], angleSrc[ids[1]], angleSrc[ids[2]])
      const extNorm = Math.max(0, Math.min(1, (angle - cfg.elbowBendDeg) / Math.max(1, cfg.elbowExtendDeg - cfg.elbowBendDeg)))
      if (side === 'left') {
        m.leftAngle = angle
        m.leftExtension = extNorm
      } else {
        m.rightAngle = angle
        m.rightExtension = extNorm
      }

      if (angle < cfg.punchRearmDeg) this.punchArmed[side] = true
      if (angle < cfg.elbowBendDeg) this.elbowBentAt[side] = now

      if (angle > cfg.elbowExtendDeg) {
        const bentAt = this.elbowBentAt[side]
        this.elbowBentAt[side] = null
        if (
          this.punchArmed[side] &&
          bentAt !== null &&
          now - bentAt <= cfg.punchWindowSec + 1e-6 &&
          now - this.lastPunchTime[side] >= cfg.punchCooldownSec - 1e-6
        ) {
          this.punchArmed[side] = false
          this.lastPunchTime[side] = now
          this._recordFire(`${side}_punch`, now, events)
        }
      }
    }

    // 3. BLOCK
    let blockCondition = false
    if (this._visible(landmarks, [LEFT_SHOULDER, RIGHT_SHOULDER, LEFT_WRIST, RIGHT_WRIST])) {
      const lWr = landmarks[LEFT_WRIST]
      const rWr = landmarks[RIGHT_WRIST]
      const handsUp =
        lSh.y - lWr.y > cfg.blockAboveShoulderMargin &&
        rSh.y - rWr.y > cfg.blockAboveShoulderMargin
      const handsClose = Math.abs(lWr.x - rWr.x) < shoulderWidth * cfg.blockSpreadRatio
      blockCondition = handsUp && handsClose
    }

    if (blockCondition) {
      this.blockFalseSince = null
      if (!this.blockActive) {
        if (this.blockTrueSince === null) {
          this.blockTrueSince = now
        } else if (now - this.blockTrueSince >= cfg.blockActivateSec - 1e-6) {
          this.blockActive = true
          this.lastFiredGesture = 'block'
          this.gestureLabelUntil = now + 1.0
          m.counts.block += 1
          events.push({ gesture: 'block', action: 'hold_start', time: now })
        }
      }
    } else {
      this.blockTrueSince = null
      if (this.blockActive) {
        if (this.blockFalseSince === null) {
          this.blockFalseSince = now
        } else if (now - this.blockFalseSince >= cfg.blockReleaseSec - 1e-6) {
          this.blockActive = false
          this.blockFalseSince = null
          events.push({ gesture: 'block', action: 'hold_end', time: now })
        }
      }
    }

    // 4-5. DODGE
    const leanRaw = (nose.x - midShoulderX) / shoulderWidth
    const lean = this.leanEma.update(leanRaw, now)
    const leanV = this.leanVel.update(now, lean)
    m.leanRatio = lean
    m.leanVelocity = leanV

    if (lean < cfg.dodgeRearmThreshold) this.dodgeLatched.left = false
    if (lean > -cfg.dodgeRearmThreshold) this.dodgeLatched.right = false

    const sens = Math.max(0.2, cfg.sensitivity)
    const leanThr = cfg.dodgeLeanThreshold / sens
    const velThr = cfg.dodgeVelocityThreshold / sens
    const cdOk = now - this.lastDodgeTime >= cfg.dodgeCooldownSec - 1e-6 && now >= this.dodgeBusyUntil

    if (lean > leanThr && leanV > velThr && !this.dodgeLatched.left) {
      this.dodgeLatched.left = true
      if (cdOk) {
        this.lastDodgeTime = now
        this.dodgeBusyUntil = now + cfg.dodgeHoldSec
        this._recordFire('dodge_left', now, events)
      }
    } else if (lean < -leanThr && leanV < -velThr && !this.dodgeLatched.right) {
      this.dodgeLatched.right = true
      if (cdOk) {
        this.lastDodgeTime = now
        this.dodgeBusyUntil = now + cfg.dodgeHoldSec
        this._recordFire('dodge_right', now, events)
      }
    }

    m.blockActive = this.blockActive
    if (now < this.gestureLabelUntil) {
      m.currentGesture = this.lastFiredGesture
    } else if (this.blockActive) {
      m.currentGesture = 'block'
    } else {
      m.currentGesture = 'idle'
    }

    return events
  }
}

// Pembangun pose sintetis 33 landmark untuk mode tanpa kamera (stick figure animasi).
// Karena dihasilkan sebagai landmark sungguhan lalu diumpankan ke GestureEngine,
// mode simulasi web memakai mesin gesture yang PERSIS sama dengan mode kamera.
export function makeSyntheticLandmarks({ leftAngle = 112, rightAngle = 112, lean = 0, guard = false } = {}) {
  const lm = Array.from({ length: 33 }, () => ({ x: 0.5, y: 0.5, z: 0, visibility: 1 }))
  const lSh = { x: 0.6, y: 0.35, z: 0, visibility: 1 }
  const rSh = { x: 0.4, y: 0.35, z: 0, visibility: 1 }
  lm[LEFT_SHOULDER] = lSh
  lm[RIGHT_SHOULDER] = rSh
  lm[NOSE] = { x: 0.5 + lean * 0.2, y: 0.25, z: 0, visibility: 1 }

  const arm = (sh, sign, thetaDeg) => {
    const l1 = 0.15
    const l2 = 0.14
    const ex = sh.x + sign * 0.02
    const ey = sh.y + l1
    const th = (thetaDeg * Math.PI) / 180
    return [
      { x: ex, y: ey, z: 0, visibility: 1 },
      { x: ex + sign * l2 * Math.sin(th), y: ey - l2 * Math.cos(th), z: 0, visibility: 1 },
    ]
  }

  let [elL, wrL] = arm(lSh, 1, leftAngle)
  let [elR, wrR] = arm(rSh, -1, rightAngle)
  if (guard) {
    elL = { x: 0.63, y: 0.43, z: 0, visibility: 1 }
    wrL = { x: 0.525, y: 0.28, z: 0, visibility: 1 }
    elR = { x: 0.37, y: 0.43, z: 0, visibility: 1 }
    wrR = { x: 0.475, y: 0.28, z: 0, visibility: 1 }
  }
  lm[LEFT_ELBOW] = elL
  lm[LEFT_WRIST] = wrL
  lm[RIGHT_ELBOW] = elR
  lm[RIGHT_WRIST] = wrR

  // Lengkapi titik tubuh lain agar stick figure tampil utuh.
  lm[7] = { x: lm[NOSE].x - 0.05, y: 0.22, z: 0, visibility: 1 }   // ear left
  lm[8] = { x: lm[NOSE].x + 0.05, y: 0.22, z: 0, visibility: 1 }   // ear right
  lm[23] = { x: 0.56, y: 0.62, z: 0, visibility: 1 }               // hip left
  lm[24] = { x: 0.44, y: 0.62, z: 0, visibility: 1 }               // hip right
  lm[25] = { x: 0.57, y: 0.78, z: 0, visibility: 1 }               // knee left
  lm[26] = { x: 0.43, y: 0.78, z: 0, visibility: 1 }               // knee right
  lm[27] = { x: 0.58, y: 0.94, z: 0, visibility: 1 }               // ankle left
  lm[28] = { x: 0.42, y: 0.94, z: 0, visibility: 1 }               // ankle right
  return lm
}
