import { useCallback, useEffect, useRef, useState } from 'react'
import {
  Activity,
  Camera,
  CameraOff,
  Keyboard,
  Play,
  RotateCcw,
  Save,
  Shield,
  Square,
  Swords,
  Zap,
} from 'lucide-react'
import { useI18n } from '../../i18n/LanguageProvider'
import {
  DEFAULT_KEY_MAP,
  GESTURE_IDS,
  GESTURE_LABELS,
  GestureEngine,
  formatBinding,
  makeSyntheticLandmarks,
  parseBinding,
} from './boxingGestureEngine'

const MP_VERSION = '0.5.1675469404'
const MP_CDN = `https://cdn.jsdelivr.net/npm/@mediapipe/pose@${MP_VERSION}`

const NEON = '#00FF88'
const BG = '#070D0A'
const PANEL = '#0E1713'
const CARD = '#121F18'
const BORDER = '#1E3D2C'
const TEXT = '#E9FFF4'
const MUTED = '#88B09B'
const WARN = '#FFC857'
const DANGER = '#FF5D73'

const POSE_CONNECTIONS = [
  [0, 1], [1, 2], [2, 3], [3, 7], [0, 4], [4, 5], [5, 6], [6, 8], [9, 10],
  [11, 12], [11, 13], [13, 15], [15, 17], [15, 19], [15, 21], [17, 19],
  [12, 14], [14, 16], [16, 18], [16, 20], [16, 22], [18, 20],
  [11, 23], [12, 24], [23, 24],
  [23, 25], [25, 27], [27, 29], [27, 31], [29, 31],
  [24, 26], [26, 28], [28, 30], [28, 32], [30, 32],
]

const MAX_HP = 100
const PUNCH_DAMAGE = 12
const HIT_DAMAGE = 11
const DODGE_WINDOW_SEC = 0.45
const BASE_POSE = { leftAngle: 115, rightAngle: 115, lean: 0, guard: false }

let poseScriptPromise = null
function loadPoseScript() {
  if (typeof window !== 'undefined' && window.Pose) return Promise.resolve(window.Pose)
  if (poseScriptPromise) return poseScriptPromise
  poseScriptPromise = new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      poseScriptPromise = null
      reject(new Error('timeout loading pose.js'))
    }, 25000)
    const s = document.createElement('script')
    s.src = `${MP_CDN}/pose.js`
    s.crossOrigin = 'anonymous'
    s.async = true
    s.onload = () => {
      clearTimeout(timer)
      if (window.Pose) resolve(window.Pose)
      else {
        poseScriptPromise = null
        reject(new Error('window.Pose missing after script load'))
      }
    }
    s.onerror = () => {
      clearTimeout(timer)
      poseScriptPromise = null
      reject(new Error('failed to load pose.js from CDN'))
    }
    document.head.appendChild(s)
  })
  return poseScriptPromise
}

const nowSec = () => performance.now() / 1000
const rnd = (a, b) => a + Math.random() * (b - a)
const clockText = () => new Date().toLocaleTimeString('id-ID', { hour12: false })
const clamp = (v, a, b) => Math.max(a, Math.min(b, v))

function lerpPose(a, b, u) {
  const t = clamp(u, 0, 1)
  const ease = t * t * (3 - 2 * t)
  return {
    leftAngle: a.leftAngle + (b.leftAngle - a.leftAngle) * ease,
    rightAngle: a.rightAngle + (b.rightAngle - a.rightAngle) * ease,
    lean: a.lean + (b.lean - a.lean) * ease,
    guard: t < 0.5 ? a.guard : b.guard,
  }
}

function buildTrack(gesture) {
  if (gesture === 'left_punch') {
    return [
      { dur: 0.11, from: BASE_POSE, to: { ...BASE_POSE, leftAngle: 76 } },
      { dur: 0.07, from: { ...BASE_POSE, leftAngle: 76 }, to: { ...BASE_POSE, leftAngle: 160 } },
      { dur: 0.12, from: { ...BASE_POSE, leftAngle: 160 }, to: { ...BASE_POSE, leftAngle: 160 } },
      { dur: 0.14, from: { ...BASE_POSE, leftAngle: 160 }, to: BASE_POSE },
    ]
  }
  if (gesture === 'right_punch') {
    return [
      { dur: 0.11, from: BASE_POSE, to: { ...BASE_POSE, rightAngle: 76 } },
      { dur: 0.07, from: { ...BASE_POSE, rightAngle: 76 }, to: { ...BASE_POSE, rightAngle: 160 } },
      { dur: 0.12, from: { ...BASE_POSE, rightAngle: 160 }, to: { ...BASE_POSE, rightAngle: 160 } },
      { dur: 0.14, from: { ...BASE_POSE, rightAngle: 160 }, to: BASE_POSE },
    ]
  }
  if (gesture === 'dodge_left') {
    return [
      { dur: 0.09, from: BASE_POSE, to: { ...BASE_POSE, lean: 0.44 } },
      { dur: 0.14, from: { ...BASE_POSE, lean: 0.44 }, to: { ...BASE_POSE, lean: 0.44 } },
      { dur: 0.2, from: { ...BASE_POSE, lean: 0.44 }, to: BASE_POSE },
    ]
  }
  if (gesture === 'dodge_right') {
    return [
      { dur: 0.09, from: BASE_POSE, to: { ...BASE_POSE, lean: -0.44 } },
      { dur: 0.14, from: { ...BASE_POSE, lean: -0.44 }, to: { ...BASE_POSE, lean: -0.44 } },
      { dur: 0.2, from: { ...BASE_POSE, lean: -0.44 }, to: BASE_POSE },
    ]
  }
  return [
    { dur: 0.09, from: BASE_POSE, to: { ...BASE_POSE, guard: true } },
    { dur: 0.22, from: { ...BASE_POSE, guard: true }, to: { ...BASE_POSE, guard: true } },
    { dur: 0.14, from: { ...BASE_POSE, guard: true }, to: BASE_POSE },
  ]
}

function sampleTrack(trackState, t) {
  if (!trackState) return null
  let elapsed = t - trackState.start
  for (let i = 0; i < trackState.segments.length; i += 1) {
    const seg = trackState.segments[i]
    if (elapsed <= seg.dur) return lerpPose(seg.from, seg.to, elapsed / seg.dur)
    elapsed -= seg.dur
  }
  return null
}

function drawSkeleton(ctx, landmarks, w, h, glow = true) {
  if (!landmarks || landmarks.length < 33) return
  ctx.save()
  if (glow) {
    ctx.shadowColor = NEON
    ctx.shadowBlur = 10
  }
  ctx.strokeStyle = NEON
  ctx.lineWidth = 3
  ctx.lineCap = 'round'
  for (const [a, b] of POSE_CONNECTIONS) {
    const pa = landmarks[a]
    const pb = landmarks[b]
    if (!pa || !pb) continue
    if ((pa.visibility ?? 1) < 0.5 || (pb.visibility ?? 1) < 0.5) continue
    ctx.beginPath()
    ctx.moveTo((1 - pa.x) * w, pa.y * h)
    ctx.lineTo((1 - pb.x) * w, pb.y * h)
    ctx.stroke()
  }
  ctx.fillStyle = NEON
  for (let i = 0; i < landmarks.length; i += 1) {
    const p = landmarks[i]
    if (!p || (p.visibility ?? 1) < 0.5) continue
    // Titik wajah dikecilkan agar rapi seperti drawing_utils
    const r = i < 11 ? 2 : i <= 22 ? 4 : 3.5
    ctx.beginPath()
    ctx.arc((1 - p.x) * w, p.y * h, r, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.restore()
}

export default function MotionDemo() {
  const { t, fill } = useI18n()
  const m = t.demos.motion

  const [running, setRunning] = useState(false)
  const [source, setSource] = useState('sim') // 'sim' | 'camera'
  const [camStatus, setCamStatus] = useState('off') // off | starting | on | error | unsupported
  const [mpStatus, setMpStatus] = useState('off') // off | loading | ready | error
  const [banner, setBanner] = useState(() => ({ text: m.placeholder.idleBanner, tone: 'muted' }))
  const [cameras, setCameras] = useState([])
  const [selectedCam, setSelectedCam] = useState('')
  const [autoDemo, setAutoDemo] = useState(true)
  const [simFocus, setSimFocus] = useState(true)
  const [draftMap, setDraftMap] = useState(() =>
    Object.fromEntries(GESTURE_IDS.map((g) => [g, DEFAULT_KEY_MAP[g].join(',')])),
  )
  const [keyMap, setKeyMap] = useState(() => ({ ...DEFAULT_KEY_MAP }))
  const [mapMsg, setMapMsg] = useState({ text: '', tone: 'muted' })
  const [sens, setSens] = useState(1.0)
  const [logs, setLogs] = useState([])
  const [ui, setUi] = useState({
    gesture: 'idle',
    bodyDetected: false,
    leftAngle: 0,
    rightAngle: 0,
    leftExt: 0,
    rightExt: 0,
    lean: 0,
    counts: { left_punch: 0, right_punch: 0, block: 0, dodge_left: 0, dodge_right: 0 },
    camFps: 0,
    poseFps: 0,
    holds: [],
    pills: {},
    hp: { me: MAX_HP, foe: MAX_HP },
    phase: 'fight',
    enemy: 'idle',
    feedback: m.feedback.idle,
  })

  // Refs untuk loop & state yang dibaca tanpa closure stale
  const engineRef = useRef(null)
  if (!engineRef.current) engineRef.current = new GestureEngine({ sensitivity: 1.0 })

  const keyMapRef = useRef(keyMap)
  keyMapRef.current = keyMap
  const runningRef = useRef(false)
  runningRef.current = running
  const sourceRef = useRef(source)
  sourceRef.current = source
  const simFocusRef = useRef(simFocus)
  simFocusRef.current = simFocus
  const autoDemoRef = useRef(autoDemo)
  autoDemoRef.current = autoDemo

  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const streamRef = useRef(null)
  const poseRef = useRef(null)
  const rafRef = useRef(0)
  const timersRef = useRef(new Set())
  const logTimersRef = useRef(new Set())
  const sessionRef = useRef(0)
  const latestLmRef = useRef(null)
  const trackRef = useRef(null)
  const guardHeldRef = useRef(false)
  const guardStartAtRef = useRef(0)
  const nextAutoAtRef = useRef(0)
  const logicalHoldsRef = useRef(new Set())
  const physicalHoldsRef = useRef(new Set())
  const pillFlashRef = useRef({}) // gesture -> { until, kind }
  const mpOkRef = useRef(false)
  const busyPoseRef = useRef(false)
  const fpsRef = useRef({ frames: 0, poses: 0, winStart: nowSec(), cam: 0, pose: 0 })
  const ringRef = useRef({
    hp: { me: MAX_HP, foe: MAX_HP },
    phase: 'fight',
    enemy: 'idle',
    nextAttackAt: nowSec() + 2.5,
    windupUntil: 0,
    dodgeUntil: 0,
    feedback: m.feedback.idle,
  })
  const handlersRef = useRef({})
  const logIdRef = useRef(0)
  const mRef = useRef(m)
  mRef.current = m

  const later = (fn, ms) => {
    const id = setTimeout(() => {
      timersRef.current.delete(id)
      fn()
    }, ms)
    timersRef.current.add(id)
    return id
  }

  const clearAllTimers = useCallback(() => {
    timersRef.current.forEach((id) => clearTimeout(id))
    timersRef.current.clear()
  }, [])

  const addLog = useCallback((text) => {
    const id = ++logIdRef.current
    setLogs((prev) => [{ id, time: clockText(), text }, ...prev].slice(0, 30))
  }, [])

  const clearCanvas = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    ctx.clearRect(0, 0, canvas.width, canvas.height)
  }, [])

  // ------------------------- Simulasi Input Controller (mapping, hold, fokus game) -------------------------
  const handleEngineEvents = useCallback(
    (events) => {
      if (!events || !events.length) return
      const focus = simFocusRef.current
      const texts = mRef.current.logText
      for (const ev of events) {
        const { gesture, action } = ev
        const binding = keyMapRef.current[gesture] || []
        const pretty = formatBinding(binding)
        const label = mRef.current.mapPanel.gestures[gesture] || gesture

        if (action === 'hold_end') {
          const hadLogical = logicalHoldsRef.current.has(gesture)
          const hadPhysical = physicalHoldsRef.current.has(gesture)
          logicalHoldsRef.current.delete(gesture)
          physicalHoldsRef.current.delete(gesture)
          if (hadPhysical) addLog(fill(texts.release, { keys: pretty, gesture: label }))
          if (hadLogical) delete pillFlashRef.current[gesture]
          continue
        }

        if (action === 'hold_start') {
          logicalHoldsRef.current.add(gesture)
          if (focus) {
            physicalHoldsRef.current.add(gesture)
            pillFlashRef.current[gesture] = { until: 0, kind: 'hold' }
            addLog(fill(texts.hold, { keys: pretty, gesture: label }))
          } else {
            pillFlashRef.current[gesture] = { until: nowSec() + 0.4, kind: 'blocked' }
            addLog(fill(texts.blocked, { gesture: label }))
          }
          continue
        }

        // action === 'press'
        if (!focus) {
          pillFlashRef.current[gesture] = { until: nowSec() + 0.4, kind: 'blocked' }
          addLog(fill(texts.blocked, { gesture: label }))
          continue
        }

        pillFlashRef.current[gesture] = { until: nowSec() + 0.26, kind: 'press' }
        addLog(fill(texts.press, { keys: pretty, gesture: label }))

        // Efek gameplay mini ring
        const r = ringRef.current
        if (r.phase === 'fight') {
          if (gesture === 'left_punch' || gesture === 'right_punch') {
            r.hp = { ...r.hp, foe: Math.max(0, r.hp.foe - PUNCH_DAMAGE) }
            r.feedback = fill(mRef.current.feedback.punchHit, { n: PUNCH_DAMAGE })
            if (r.hp.foe <= 0) {
              r.phase = 'win'
              r.enemy = 'idle'
              r.feedback = mRef.current.feedback.win
              addLog(mRef.current.logText.koWin)
            }
          } else if (gesture === 'dodge_left' || gesture === 'dodge_right') {
            r.dodgeUntil = nowSec() + DODGE_WINDOW_SEC
          }
        }
      }
    },
    [addLog, fill],
  )

  // ------------------------- Cleanup kamera / pose / timer -------------------------
  const stopStreamsAndPose = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current)
    rafRef.current = 0
    clearAllTimers()
    logTimersRef.current.forEach((id) => clearTimeout(id))
    logTimersRef.current.clear()

    if (streamRef.current) {
      try {
        streamRef.current.getTracks().forEach((track) => track.stop())
      } catch {
        /* abaikan */
      }
      streamRef.current = null
    }
    if (videoRef.current) {
      try {
        videoRef.current.pause()
        videoRef.current.srcObject = null
      } catch {
        /* abaikan */
      }
    }
    if (poseRef.current) {
      try {
        poseRef.current.onResults(() => {})
        poseRef.current.close()
      } catch {
        /* abaikan */
      }
      poseRef.current = null
    }
    mpOkRef.current = false
    busyPoseRef.current = false
    latestLmRef.current = null
  }, [clearAllTimers])

  const stopController = useCallback(
    (silent = false) => {
      sessionRef.current += 1
      stopStreamsAndPose()
      runningRef.current = false
      setRunning(false)
      setCamStatus('off')
      setMpStatus('off')
      engineRef.current.reset()
      logicalHoldsRef.current.clear()
      physicalHoldsRef.current.clear()
      pillFlashRef.current = {}
      trackRef.current = null
      guardHeldRef.current = false
      clearCanvas()
      setUi((prev) => ({
        ...prev,
        gesture: 'idle',
        bodyDetected: false,
        leftAngle: 0,
        rightAngle: 0,
        leftExt: 0,
        rightExt: 0,
        lean: 0,
        counts: { left_punch: 0, right_punch: 0, block: 0, dodge_left: 0, dodge_right: 0 },
        camFps: 0,
        poseFps: 0,
        holds: [],
        pills: {},
      }))
      if (!silent) {
        setBanner({ text: mRef.current.placeholder.stoppedBanner, tone: 'ok' })
        addLog(mRef.current.logText.stop)
      }
    },
    [addLog, clearCanvas, stopStreamsAndPose],
  )

  // ------------------------- Loop rendering bersama -------------------------
  const renderOverlayHud = (ctx, w, h, statusText, poseFps, camFps) => {
    ctx.save()
    ctx.shadowBlur = 0
    ctx.font = 'bold 15px Consolas, monospace'
    ctx.fillStyle = 'rgba(5, 9, 7, 0.7)'
    ctx.fillRect(10, 10, Math.min(w - 20, 280), 30)
    ctx.strokeStyle = 'rgba(0,255,136,0.35)'
    ctx.lineWidth = 1
    ctx.strokeRect(10, 10, Math.min(w - 20, 280), 30)
    ctx.fillStyle = NEON
    ctx.fillText(statusText, 18, 30)

    ctx.font = '12px Consolas, monospace'
    ctx.fillStyle = 'rgba(5, 9, 7, 0.7)'
    ctx.fillRect(10, h - 32, 230, 24)
    ctx.fillStyle = '#7CE8FF'
    ctx.fillText(`Pose: ${poseFps.toFixed(0)} FPS | Cam: ${camFps.toFixed(0)}`, 16, h - 15)
    ctx.strokeStyle = 'rgba(0, 255, 136, 0.3)'
    ctx.strokeRect(4, 4, w - 8, h - 8)
    ctx.restore()
  }

  const drawSimBackground = (ctx, w, h, sourceText) => {
    ctx.fillStyle = '#060D09'
    ctx.fillRect(0, 0, w, h)
    // Grid perspektif neon gelap
    ctx.strokeStyle = 'rgba(0, 255, 136, 0.07)'
    ctx.lineWidth = 1
    for (let x = 0; x <= w; x += 40) {
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(x, h)
      ctx.stroke()
    }
    for (let y = 0; y <= h; y += 40) {
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.lineTo(w, y)
      ctx.stroke()
    }
    // Cincin ring bawah stick figure
    ctx.strokeStyle = 'rgba(0, 255, 136, 0.28)'
    ctx.beginPath()
    ctx.ellipse(w / 2, h * 0.95, w * 0.24, h * 0.04, 0, 0, Math.PI * 2)
    ctx.stroke()
    ctx.fillStyle = 'rgba(0,255,136,0.08)'
    ctx.fill()
    ctx.fillStyle = 'rgba(0,255,136,0.55)'
    ctx.font = '11px Consolas, monospace'
    ctx.fillText(sourceText, w - ctx.measureText(sourceText).width - 16, h - 18)
  }

  const startSimLoop = useCallback(
    (session) => {
      const canvas = canvasRef.current
      if (!canvas) return
      const ctx = canvas.getContext('2d')
      const eng = engineRef.current
      logicalHoldsRef.current.clear()
      physicalHoldsRef.current.clear()
      trackRef.current = null
      guardHeldRef.current = false
      nextAutoAtRef.current = nowSec() + 0.6
      fpsRef.current = { frames: 0, poses: 0, winStart: nowSec(), cam: 0, pose: 0 }

      const tick = () => {
        if (sessionRef.current !== session || !runningRef.current) return
        const now = nowSec()
        const w = canvas.width
        const h = canvas.height

        // Auto-demo gerakan bila aktif dan tidak ada track / tombol tahan
        if (autoDemoRef.current && !trackRef.current && !guardHeldRef.current && now >= nextAutoAtRef.current) {
          const pool = ['left_punch', 'right_punch', 'block', 'dodge_left', 'dodge_right', 'left_punch']
          const pick = pool[Math.floor(Math.random() * pool.length)]
          handlersRef.current.runManual(pick, true)
          nextAutoAtRef.current = now + rnd(1.1, 1.9)
        }

        let poseParams = sampleTrack(trackRef.current, now)
        if (!poseParams) {
          trackRef.current = null
          poseParams = { ...BASE_POSE, guard: guardHeldRef.current }
        } else if (guardHeldRef.current && trackRef.current?.kind !== 'punch') {
          // Pertahankan guard bila tombol F masih ditekan
          if (poseParams.leftAngle < 135 && poseParams.rightAngle < 135) poseParams.guard = true
        }

        const lm = makeSyntheticLandmarks(poseParams)
        const events = eng.process(lm, now, lm)
        handlersRef.current.handleEvents(events)

        // Musuh AI mini ring
        handlersRef.current.stepEnemy(now)

        drawSimBackground(ctx, w, h, mRef.current.placeholder.simSourceTag)
        drawSkeleton(ctx, lm, w, h)

        fpsRef.current.frames += 1
        fpsRef.current.poses += 1
        const elapsed = now - fpsRef.current.winStart
        if (elapsed >= 0.5) {
          fpsRef.current.cam = fpsRef.current.frames / elapsed
          fpsRef.current.pose = fpsRef.current.poses / elapsed
          fpsRef.current.frames = 0
          fpsRef.current.poses = 0
          fpsRef.current.winStart = now
        }

        const label =
          eng.metrics.currentGesture !== 'idle'
            ? eng.metrics.currentGesture === 'block'
              ? 'BLOCKING'
              : GESTURE_LABELS[eng.metrics.currentGesture].toUpperCase()
            : 'IDLE'
        renderOverlayHud(ctx, w, h, label, fpsRef.current.pose, fpsRef.current.cam)
        rafRef.current = requestAnimationFrame(tick)
      }
      rafRef.current = requestAnimationFrame(tick)
    },
    [],
  )

  const startCameraLoop = useCallback(
    async (session, deviceId) => {
      const mm = mRef.current
      if (!navigator.mediaDevices?.getUserMedia) {
        stopController(true)
        setCamStatus('unsupported')
        setBanner({ text: mm.cameraError.unsupported, tone: 'danger' })
        addLog(mm.logText.camErr(mm.cameraError.unsupported))
        return
      }

      setCamStatus('starting')
      setMpStatus('loading')
      setBanner({ text: mm.placeholder.openingCamera, tone: 'warn' })
      addLog(mm.logText.camOpening)

      let stream
      try {
        const baseVideo = { width: { ideal: 640 }, height: { ideal: 480 } }
        const constraints = {
          audio: false,
          video: deviceId ? { ...baseVideo, deviceId: { exact: deviceId } } : { ...baseVideo, facingMode: 'user' },
        }
        try {
          stream = await navigator.mediaDevices.getUserMedia(constraints)
        } catch (err) {
          if (deviceId && (err.name === 'OverconstrainedError' || err.name === 'NotFoundError')) {
            stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: baseVideo })
          } else {
            throw err
          }
        }
      } catch (err) {
        if (sessionRef.current !== session) return
        let msg = mm.cameraError.generic
        if (err?.name === 'NotAllowedError' || err?.name === 'PermissionDeniedError') msg = mm.cameraError.permission
        else if (err?.name === 'NotFoundError' || err?.name === 'DevicesNotFoundError') msg = mm.cameraError.notFound
        else if (err?.name === 'NotReadableError' || err?.name === 'TrackStartError') msg = mm.cameraError.busy
        stopController(true)
        setCamStatus('error')
        setMpStatus('off')
        setBanner({ text: msg, tone: 'danger' })
        addLog(fill(mm.logText.camErr, { msg }))
        return
      }

      if (sessionRef.current !== session) {
        stream.getTracks().forEach((t) => t.stop())
        return
      }

      streamRef.current = stream
      const video = videoRef.current
      video.srcObject = stream
      try {
        await video.play()
      } catch {
        /* autoplay dengan muted & playsInline seharusnya selalu diizinkan */
      }
      if (sessionRef.current !== session) return

      // Daftar kamera lengkap (label tersedia setelah izin diberikan)
      try {
        const devices = await navigator.mediaDevices.enumerateDevices()
        const vids = devices.filter((d) => d.kind === 'videoinput')
        if (sessionRef.current === session) {
          setCameras(vids.map((d, i) => ({ deviceId: d.deviceId, label: d.label || `${mm.buttons.cameraFallback} ${i + 1}` })))
        }
      } catch {
        /* abaikan */
      }

      setCamStatus('on')
      setBanner({ text: mm.placeholder.camLiveBanner, tone: 'ok' })
      addLog(mm.logText.camOn)

      const canvas = canvasRef.current
      const ctx = canvas.getContext('2d')
      const eng = engineRef.current
      logicalHoldsRef.current.clear()
      physicalHoldsRef.current.clear()
      nextAutoAtRef.current = 0
      fpsRef.current = { frames: 0, poses: 0, winStart: nowSec(), cam: 0, pose: 0 }

      // Render loop kamera: menggambar video mirror + skeleton terakhir di setiap frame layar.
      const renderTick = () => {
        if (sessionRef.current !== session || !runningRef.current) return
        const now = nowSec()
        const w = canvas.width
        const h = canvas.height
        if (video.readyState >= 2) {
          ctx.save()
          ctx.translate(w, 0)
          ctx.scale(-1, 1)
          ctx.drawImage(video, 0, 0, w, h)
          ctx.restore()
          ctx.fillStyle = 'rgba(5, 9, 7, 0.28)'
          ctx.fillRect(0, 0, w, h)
          fpsRef.current.frames += 1
        } else {
          ctx.fillStyle = '#060D09'
          ctx.fillRect(0, 0, w, h)
        }
        if (latestLmRef.current) drawSkeleton(ctx, latestLmRef.current, w, h)
        handlersRef.current.stepEnemy(now)
        const label = !eng.metrics.bodyDetected
          ? 'NO BODY DETECTED'
          : eng.metrics.currentGesture !== 'idle'
            ? eng.metrics.currentGesture === 'block'
              ? 'BLOCKING'
              : GESTURE_LABELS[eng.metrics.currentGesture].toUpperCase()
            : 'IDLE'
        renderOverlayHud(ctx, w, h, label, fpsRef.current.pose, fpsRef.current.cam)
        rafRef.current = requestAnimationFrame(renderTick)
      }
      rafRef.current = requestAnimationFrame(renderTick)

      // Muat MediaPipe Pose JS secara lazy dari CDN versi pinned
      try {
        await loadPoseScript()
        if (sessionRef.current !== session) return
        const PoseCtor = window.Pose
        const pose = new PoseCtor({
          locateFile: (file) => `${MP_CDN}/${file}`,
        })
        // Simpan ke ref segera agar Stop/unmount bisa langsung close() walau frame pertama belum selesai.
        poseRef.current = pose
        pose.setOptions({
          modelComplexity: 1,
          smoothLandmarks: true,
          enableSegmentation: false,
          minDetectionConfidence: 0.6,
          minTrackingConfidence: 0.6,
          selfieMode: false, // tetap un-mirrored seperti aplikasi Python
        })
        pose.onResults((results) => {
          if (sessionRef.current !== session) return
          const lm = results.poseLandmarks || null
          const wl = results.poseWorldLandmarks || null
          latestLmRef.current = lm
          const now = nowSec()
          const events = eng.process(lm, now, wl)
          if (events.length) handleEngineEvents(events)
          fpsRef.current.poses += 1
        })

        // Verifikasi model bisa mengirim & memproses frame pertama sebelum menyatakan READY
        setBanner({ text: mm.placeholder.mpLoadingBanner, tone: 'warn' })
        await pose.send({ image: video })
        if (sessionRef.current !== session || poseRef.current !== pose) {
          try {
            pose.close()
          } catch {
            /* abaikan */
          }
          return
        }
        mpOkRef.current = true
        setMpStatus('ready')
        setBanner({ text: mm.placeholder.camLiveBanner, tone: 'ok' })
        addLog(mm.logText.mpReady)

        // Loop inferensi terpisah yang mengirim frame baru hanya saat worker bebas
        const sendLoop = async () => {
          while (sessionRef.current === session && runningRef.current) {
            if (video.readyState >= 2 && !busyPoseRef.current && !document.hidden) {
              busyPoseRef.current = true
              try {
                await pose.send({ image: video })
              } catch (err) {
                if (sessionRef.current === session) {
                  setMpStatus('error')
                  setBanner({ text: mm.mpError, tone: 'danger' })
                  addLog(fill(mm.logText.mpErr, { msg: String(err?.message || err) }))
                  break
                }
              } finally {
                busyPoseRef.current = false
              }
            }
            await new Promise((resolve) => setTimeout(resolve, 12))
          }
        }
        sendLoop()
      } catch (err) {
        if (sessionRef.current !== session) return
        setMpStatus('error')
        setBanner({ text: mm.mpError, tone: 'danger' })
        addLog(fill(mm.logText.mpErr, { msg: String(err?.message || err) }))
      }
    },
    [addLog, handleEngineEvents, stopController],
  )

  const startController = useCallback(
    (nextSource, deviceIdOverride) => {
      const sess = ++sessionRef.current
      stopStreamsAndPose()
      runningRef.current = true
      setRunning(true)
      sourceRef.current = nextSource
      setSource(nextSource)
      engineRef.current.reset()
      engineRef.current.cfg.sensitivity = sens
      logicalHoldsRef.current.clear()
      physicalHoldsRef.current.clear()
      pillFlashRef.current = {}
      guardHeldRef.current = false
      trackRef.current = null
      ringRef.current = {
        hp: { me: MAX_HP, foe: MAX_HP },
        phase: 'fight',
        enemy: 'idle',
        nextAttackAt: nowSec() + 2.6,
        windupUntil: 0,
        dodgeUntil: 0,
        feedback: mRef.current.feedback.fight,
      }

      if (nextSource === 'sim') {
        setCamStatus('off')
        setMpStatus('off')
        setBanner({ text: mRef.current.placeholder.simRunningBanner, tone: 'ok' })
        addLog(mRef.current.logText.startSim)
        startSimLoop(sess)
      } else {
        const camId = deviceIdOverride !== undefined ? deviceIdOverride : selectedCam
        startCameraLoop(sess, camId)
      }
    },
    [addLog, sens, selectedCam, startCameraLoop, startSimLoop, stopStreamsAndPose],
  )

  const resetController = useCallback(() => {
    engineRef.current.reset()
    logicalHoldsRef.current.clear()
    physicalHoldsRef.current.clear()
    pillFlashRef.current = {}
    trackRef.current = null
    guardHeldRef.current = false
    ringRef.current = {
      hp: { me: MAX_HP, foe: MAX_HP },
      phase: 'fight',
      enemy: 'idle',
      nextAttackAt: nowSec() + 2.4,
      windupUntil: 0,
      dodgeUntil: 0,
      feedback: mRef.current.feedback.fight,
    }
    setUi((prev) => ({
      ...prev,
      counts: { left_punch: 0, right_punch: 0, block: 0, dodge_left: 0, dodge_right: 0 },
      holds: [],
      pills: {},
      hp: { me: MAX_HP, foe: MAX_HP },
      phase: 'fight',
      enemy: 'idle',
      feedback: mRef.current.feedback.fight,
    }))
    addLog(mRef.current.logText.reset)
    setBanner({
      text: runningRef.current ? mRef.current.placeholder.simRunningBanner : mRef.current.placeholder.idleBanner,
      tone: runningRef.current ? 'ok' : 'muted',
    })
    if (!runningRef.current) {
      setBanner({ text: mRef.current.placeholder.resetIdleBanner, tone: 'muted' })
    }
  }, [addLog])

  // ------------------------- Kontrol manual / keyboard -> keyframe pose -------------------------
  const runManual = useCallback(
    (gesture, fromAuto = false) => {
      if (!fromAuto && autoDemoRef.current) {
        setAutoDemo(false)
        autoDemoRef.current = false
      }
      if (!runningRef.current || sourceRef.current !== 'sim') {
        handlersRef.current.start('sim')
        // Beri waktu satu tick loop baru dibuat, lalu masukkan track
        later(() => {
          if (runningRef.current && sourceRef.current === 'sim') {
            if (gesture === 'block') {
              guardHeldRef.current = true
              guardStartAtRef.current = nowSec()
            } else {
              trackRef.current = { kind: gesture.endsWith('punch') ? 'punch' : gesture, start: nowSec(), segments: buildTrack(gesture) }
            }
          }
        }, 40)
        return
      }
      if (gesture === 'block') {
        guardHeldRef.current = true
        guardStartAtRef.current = nowSec()
        return
      }
      trackRef.current = {
        kind: gesture.endsWith('punch') ? 'punch' : gesture,
        start: nowSec(),
        segments: buildTrack(gesture),
      }
    },
    [],
  )

  const releaseManualBlock = useCallback(() => {
    if (!guardHeldRef.current) return
    const heldFor = nowSec() - guardStartAtRef.current
    const minHold = 0.17 // pastikan klik singkat pun melewati block_activate_sec (0.08s)
    const doRelease = () => {
      guardHeldRef.current = false
    }
    if (heldFor >= minHold) doRelease()
    else later(doRelease, (minHold - heldFor) * 1000)
  }, [])

  handlersRef.current = {
    handleEvents: handleEngineEvents,
    start: startController,
    runManual,
    releaseManualBlock,
    stepEnemy: (now) => {
      const r = ringRef.current
      if (r.phase !== 'fight') return
      if (r.enemy === 'idle' && now >= r.nextAttackAt) {
        r.enemy = 'windup'
        r.windupUntil = now + 0.85
        r.feedback = mRef.current.ring.incoming
      } else if (r.enemy === 'windup' && now >= r.windupUntil) {
        r.enemy = 'strike'
        r.windupUntil = now + 0.22
        if (physicalHoldsRef.current.has('block')) {
          r.feedback = mRef.current.feedback.guardBlock
        } else if (now < r.dodgeUntil) {
          r.feedback = mRef.current.feedback.dodgeMiss
        } else {
          r.hp = { ...r.hp, me: Math.max(0, r.hp.me - HIT_DAMAGE) }
          r.feedback = fill(mRef.current.feedback.hit, { n: HIT_DAMAGE })
          if (r.hp.me <= 0) {
            r.phase = 'lose'
            r.enemy = 'idle'
            r.feedback = mRef.current.feedback.lose
            addLog(mRef.current.logText.koLose)
            return
          }
        }
      } else if (r.enemy === 'strike' && now >= r.windupUntil) {
        r.enemy = 'idle'
        r.nextAttackAt = now + rnd(1.9, 2.8)
      }
    },
  }

  // ------------------------- UI sync berkala (12.5 Hz, ringan) -------------------------
  useEffect(() => {
    let mounted = true
    const id = setInterval(() => {
      if (!mounted) return
      const eng = engineRef.current
      const now = nowSec()
      const pills = {}
      for (const g of GESTURE_IDS) {
        const fl = pillFlashRef.current[g]
        if (physicalHoldsRef.current.has(g)) pills[g] = 'hold'
        else if (fl && now < fl.until) pills[g] = fl.kind
        else pills[g] = 'idle'
      }
      const r = ringRef.current
      setUi({
        gesture: eng.metrics.currentGesture,
        bodyDetected: eng.metrics.bodyDetected,
        leftAngle: eng.metrics.leftAngle,
        rightAngle: eng.metrics.rightAngle,
        leftExt: eng.metrics.leftExtension,
        rightExt: eng.metrics.rightExtension,
        lean: eng.metrics.leanRatio,
        counts: { ...eng.metrics.counts },
        camFps: fpsRef.current.cam,
        poseFps: fpsRef.current.pose,
        holds: Array.from(physicalHoldsRef.current),
        pills,
        hp: { ...r.hp },
        phase: r.phase,
        enemy: r.enemy,
        feedback: r.feedback,
      })
    }, 80)
    return () => {
      mounted = false
      clearInterval(id)
    }
  }, [])

  // ------------------------- Fokus game simulasi: lepas tombol fisik saat Alt-Tab -------------------------
  useEffect(() => {
    if (simFocus) {
      if (physicalHoldsRef.current.size !== logicalHoldsRef.current.size || logicalHoldsRef.current.size) {
        let restored = false
        for (const g of logicalHoldsRef.current) {
          if (!physicalHoldsRef.current.has(g)) {
            physicalHoldsRef.current.add(g)
            restored = true
          }
        }
        if (restored) addLog(m.logText.focusRestored)
      }
    } else {
      physicalHoldsRef.current.clear()
      if (logicalHoldsRef.current.size) addLog(m.logText.focusLostRelease)
    }
  }, [simFocus, addLog, m.logText.focusLostRelease, m.logText.focusRestored])

  // ------------------------- Keyboard J/K/F/A/D -------------------------
  useEffect(() => {
    const pressedKeys = new Set()
    const onDown = (e) => {
      if (!runningRef.current || sourceRef.current !== 'sim') return
      const tag = e.target?.tagName
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA' || e.metaKey || e.ctrlKey || e.altKey) return
      const k = e.key.toLowerCase()
      if (pressedKeys.has(k) && k === 'f') return
      if (k === 'j') {
        pressedKeys.add(k)
        e.preventDefault()
        handlersRef.current.runManual('left_punch')
      } else if (k === 'k') {
        pressedKeys.add(k)
        e.preventDefault()
        handlersRef.current.runManual('right_punch')
      } else if (k === 'f') {
        pressedKeys.add(k)
        e.preventDefault()
        handlersRef.current.runManual('block')
      } else if (k === 'a') {
        pressedKeys.add(k)
        e.preventDefault()
        handlersRef.current.runManual('dodge_left')
      } else if (k === 'd') {
        pressedKeys.add(k)
        e.preventDefault()
        handlersRef.current.runManual('dodge_right')
      }
    }
    const onUp = (e) => {
      const k = e.key.toLowerCase()
      pressedKeys.delete(k)
      if (k === 'f') handlersRef.current.releaseManualBlock()
    }
    const onBlur = () => {
      pressedKeys.clear()
      handlersRef.current.releaseManualBlock()
    }
    window.addEventListener('keydown', onDown)
    window.addEventListener('keyup', onUp)
    window.addEventListener('blur', onBlur)
    return () => {
      window.removeEventListener('keydown', onDown)
      window.removeEventListener('keyup', onUp)
      window.removeEventListener('blur', onBlur)
    }
  }, [])

  // Mulai mode simulasi secara otomatis saat modal dibuka supaya langsung hidup tanpa izin kamera.
  useEffect(() => {
    handlersRef.current.start('sim')
    return () => {
      sessionRef.current += 1
      runningRef.current = false
      stopStreamsAndPose()
    }
  }, [stopStreamsAndPose])

  // Saat bahasa diganti, reset teks banner default yang masih statis
  useEffect(() => {
    setBanner((b) => (runningRef.current ? b : { text: m.placeholder.idleBanner, tone: b.tone }))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [m])

  // ------------------------- Handler UI lain -------------------------
  const onSourceChange = (next) => {
    if (next === source && running) return
    if (next === 'camera') {
      setAutoDemo(false)
      startController('camera')
    } else {
      startController('sim')
    }
  }

  const onCameraSelect = (deviceId) => {
    setSelectedCam(deviceId)
    if (running && source === 'camera') startController('camera', deviceId)
  }

  const scanCameras = async () => {
    if (!navigator.mediaDevices?.enumerateDevices) return
    try {
      const devices = await navigator.mediaDevices.enumerateDevices()
      const vids = devices.filter((d) => d.kind === 'videoinput')
      setCameras(vids.map((d, i) => ({ deviceId: d.deviceId, label: d.label || `${m.buttons.cameraFallback} ${i + 1}` })))
      if (vids.length && !cameras.length && source === 'camera' && running) {
        // Jika kamera belum aktif, coba nyalakan
        startController('camera')
      }
    } catch {
      setBanner({ text: m.cameraError.generic, tone: 'danger' })
    }
  }

  const saveBindings = () => {
    try {
      const next = {}
      for (const g of GESTURE_IDS) next[g] = parseBinding(draftMap[g])
      setKeyMap(next)
      setDraftMap(Object.fromEntries(GESTURE_IDS.map((g) => [g, next[g].join(',')])))
      setMapMsg({ text: m.mapPanel.saved, tone: 'ok' })
      addLog(m.mapPanel.saved)
    } catch (err) {
      setMapMsg({ text: fill(m.mapPanel.invalid, { msg: err?.message || String(err) }), tone: 'danger' })
    }
  }

  const resetBindings = () => {
    const next = {}
    for (const g of GESTURE_IDS) {
      next[g] = [...DEFAULT_KEY_MAP[g]]
    }
    setKeyMap(next)
    setDraftMap(Object.fromEntries(GESTURE_IDS.map((g) => [g, next[g].join(',')])))
    setMapMsg({ text: m.mapPanel.resetDefault, tone: 'muted' })
  }

  const onSensChange = (value) => {
    const v = Number(value)
    setSens(v)
    engineRef.current.cfg.sensitivity = v
  }

  const restartRound = () => {
    ringRef.current = {
      hp: { me: MAX_HP, foe: MAX_HP },
      phase: 'fight',
      enemy: 'idle',
      nextAttackAt: nowSec() + 2.0,
      windupUntil: 0,
      dodgeUntil: 0,
      feedback: m.feedback.fight,
    }
  }

  // ------------------------- Helper tampilan -------------------------
  const bannerColor = { muted: MUTED, ok: NEON, warn: WARN, danger: DANGER }[banner.tone] || MUTED
  const camChip =
    camStatus === 'on' ? { text: m.chips.on, color: NEON } :
      camStatus === 'starting' ? { text: m.chips.open, color: WARN } :
        camStatus === 'error' || camStatus === 'unsupported' ? { text: m.chips.error, color: DANGER } :
          { text: m.chips.off, color: MUTED }
  const mpChip =
    mpStatus === 'ready' ? { text: m.chips.ready, color: NEON } :
      mpStatus === 'loading' ? { text: m.chips.loading, color: WARN } :
        mpStatus === 'error' ? { text: m.chips.error, color: DANGER } :
          { text: m.chips.off, color: MUTED }

  const bigGesture = !running
    ? m.gesturePanel.off
    : ui.gesture === 'idle'
      ? m.gesturePanel.idle
      : ui.gesture === 'block'
        ? m.gesturePanel.blocking
        : m.gesturePanel.labels[ui.gesture] || ui.gesture.toUpperCase()

  const pillStyle = (kind) => {
    if (kind === 'hold' || kind === 'press') {
      return { background: NEON, color: '#04150C', borderColor: NEON, boxShadow: '0 0 14px rgba(0,255,136,0.4)' }
    }
    if (kind === 'blocked') {
      return { background: WARN, color: '#1B1300', borderColor: WARN, boxShadow: '0 0 12px rgba(255,200,87,0.35)' }
    }
    return { background: '#0B1610', color: MUTED, borderColor: BORDER }
  }

  const manualDisabled = running && source === 'camera'
  const manualButtons = [
    { id: 'left_punch', label: m.manualPanel.leftPunch, key: 'J', icon: Swords },
    { id: 'right_punch', label: m.manualPanel.rightPunch, key: 'K', icon: Swords },
    { id: 'block', label: m.manualPanel.holdBlock, key: 'F', icon: Shield },
    { id: 'dodge_left', label: m.manualPanel.dodgeLeft, key: 'A', icon: Zap },
    { id: 'dodge_right', label: m.manualPanel.dodgeRight, key: 'D', icon: Zap },
  ]

  return (
    <div className="p-3 sm:p-5" style={{ background: BG, color: TEXT }}>
      {/* Header + status chips ala GUI Python */}
      <div
        className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-3.5 sm:p-4"
        style={{ background: PANEL, borderColor: BORDER }}
      >
        <div>
          <p className="font-display text-base font-bold tracking-wide sm:text-lg" style={{ color: NEON }}>
            {m.brand}
          </p>
          <p className="font-mono text-[11px]" style={{ color: MUTED }}>
            {m.subtitle}
          </p>
        </div>
        <div className="flex flex-wrap gap-2 font-mono text-[11px] font-semibold">
          <span className="rounded-lg border px-2.5 py-1.5" style={{ borderColor: BORDER, background: '#0B1610', color: camChip.color }}>
            {m.chips.camera}: {camChip.text}
          </span>
          <span className="rounded-lg border px-2.5 py-1.5" style={{ borderColor: BORDER, background: '#0B1610', color: mpChip.color }}>
            {m.chips.mediaPipe}: {mpChip.text}
          </span>
          <button
            type="button"
            onClick={() => setSimFocus((v) => !v)}
            title={m.systemPanel.focusHint}
            className="rounded-lg border px-2.5 py-1.5 transition hover:brightness-125"
            style={{
              borderColor: simFocus ? BORDER : WARN,
              background: '#0B1610',
              color: !running ? MUTED : simFocus ? NEON : WARN,
            }}
          >
            {m.chips.focus}: {!running ? m.chips.standby : simFocus ? m.chips.focused : m.chips.unfocused}
          </button>
          <span className="rounded-lg border px-2.5 py-1.5" style={{ borderColor: BORDER, background: '#0B1610', color: running ? NEON : MUTED }}>
            {m.chips.fps}: {ui.camFps.toFixed(0)}/{ui.poseFps.toFixed(0)}
          </span>
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_360px]">
        {/* ================= KIRI: Area utama ================= */}
        <div className="space-y-3">
          <div className="rounded-2xl border p-3" style={{ background: PANEL, borderColor: BORDER }}>
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl" style={{ background: '#050907' }}>
              <canvas ref={canvasRef} width={640} height={480} className="h-full w-full object-contain" aria-label={m.arenaAria} />
              <video ref={videoRef} playsInline muted className="hidden" />

              {!running && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-6 text-center" style={{ background: 'rgba(5,9,7,0.88)' }}>
                  <CameraOff size={34} style={{ color: NEON }} />
                  <p className="font-display text-lg font-semibold">{m.placeholder.idleTitle}</p>
                  <p className="max-w-md text-xs leading-relaxed" style={{ color: MUTED }}>
                    {m.placeholder.idleBody}
                  </p>
                  <div className="mt-1 flex flex-wrap justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => startController('sim')}
                      className="rounded-lg px-4 py-2 text-xs font-bold transition hover:brightness-110"
                      style={{ background: NEON, color: '#04150C' }}
                    >
                      ▶ {m.placeholder.startSim}
                    </button>
                    <button
                      type="button"
                      onClick={() => startController('camera')}
                      className="rounded-lg border px-4 py-2 text-xs font-bold transition hover:bg-white/5"
                      style={{ borderColor: NEON, color: NEON }}
                    >
                      <Camera size={14} className="mr-1.5 inline" />
                      {m.placeholder.startCam}
                    </button>
                  </div>
                </div>
              )}

              {running && source === 'camera' && camStatus === 'starting' && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-6 text-center" style={{ background: 'rgba(5,9,7,0.8)' }}>
                  <span className="h-8 w-8 animate-spin rounded-full border-2 border-[#00FF88]/30 border-t-[#00FF88]" />
                  <p className="font-mono text-xs" style={{ color: NEON }}>
                    {m.placeholder.openingCamera}
                  </p>
                </div>
              )}
            </div>

            <p className="mt-2.5 px-1 text-xs" style={{ color: bannerColor }}>
              {banner.text}
            </p>

            {/* Bar Start / Stop / Reset / Sumber */}
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={running}
                onClick={() => startController(source)}
                className="flex items-center gap-1.5 rounded-lg px-4 py-2.5 text-xs font-bold transition enabled:hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
                style={{ background: NEON, color: '#04150C' }}
              >
                <Play size={14} /> {m.buttons.start}
              </button>
              <button
                type="button"
                disabled={!running}
                onClick={() => stopController()}
                className="flex items-center gap-1.5 rounded-lg border px-3.5 py-2.5 text-xs font-bold transition enabled:hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-40"
                style={{ borderColor: BORDER, background: '#1B2A22', color: TEXT }}
              >
                <Square size={13} /> {m.buttons.stop}
              </button>
              <button
                type="button"
                onClick={resetController}
                className="flex items-center gap-1.5 rounded-lg border px-3.5 py-2.5 text-xs font-bold transition hover:bg-[#1B2A22]"
                style={{ borderColor: NEON, color: NEON, background: 'transparent' }}
              >
                <RotateCcw size={13} /> {m.buttons.reset}
              </button>

              <div className="ml-auto flex flex-wrap items-center gap-2">
                <div className="flex overflow-hidden rounded-lg border" style={{ borderColor: BORDER }}>
                  {['sim', 'camera'].map((s) => {
                    const active = source === s
                    return (
                      <button
                        key={s}
                        type="button"
                        onClick={() => onSourceChange(s)}
                        className="px-3 py-2 text-[11px] font-semibold transition"
                        style={{
                          background: active ? '#1D4A33' : '#0B1610',
                          color: active ? NEON : MUTED,
                        }}
                      >
                        {s === 'sim' ? m.sources.sim : m.sources.camera}
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>

            {source === 'camera' && (
              <div className="mt-2.5 flex flex-wrap items-center gap-2 border-t pt-2.5" style={{ borderColor: BORDER }}>
                <Camera size={14} style={{ color: MUTED }} />
                <select
                  value={selectedCam}
                  onChange={(e) => onCameraSelect(e.target.value)}
                  className="min-w-0 flex-1 rounded-lg border px-2.5 py-2 font-mono text-[11px] outline-none"
                  style={{ background: '#0B1610', borderColor: BORDER, color: TEXT }}
                  aria-label={m.buttons.cameraFallback}
                >
                  <option value="">{m.buttons.defaultCamera}</option>
                  {cameras.map((c) => (
                    <option key={c.deviceId || c.label} value={c.deviceId}>
                      {c.label}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={scanCameras}
                  className="rounded-lg border px-3 py-2 text-[11px] font-semibold hover:bg-white/5"
                  style={{ borderColor: BORDER, color: MUTED }}
                >
                  {m.buttons.scanCamera}
                </button>
              </div>
            )}

            {source === 'sim' && (
              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t pt-2.5 text-[11px]" style={{ borderColor: BORDER, color: MUTED }}>
                <span>{m.sources.simNote}</span>
                <button
                  type="button"
                  onClick={() => {
                    if (!running) {
                      setAutoDemo(true)
                      startController('sim')
                    } else {
                      setAutoDemo((v) => !v)
                    }
                  }}
                  className="rounded-lg border px-3 py-1.5 font-semibold transition hover:bg-white/5"
                  style={{ borderColor: autoDemo && running ? NEON : BORDER, color: autoDemo && running ? NEON : MUTED }}
                >
                  {autoDemo && running ? `● ${m.buttons.autoDemo}` : `○ ${m.buttons.autoDemo}`}
                </button>
              </div>
            )}
          </div>

          {/* Mini Ring HP */}
          <div className="rounded-2xl border p-3.5" style={{ background: CARD, borderColor: BORDER }}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-mono text-[10px] font-bold uppercase tracking-widest" style={{ color: NEON }}>
                {m.ring.title}
              </p>
              <div className="flex items-center gap-2">
                {ui.phase === 'win' || ui.phase === 'lose' ? (
                  <button
                    type="button"
                    onClick={restartRound}
                    className="rounded-lg px-2.5 py-1 text-[11px] font-bold"
                    style={{ background: NEON, color: '#04150C' }}
                  >
                    {m.ring.restartRound}
                  </button>
                ) : (
                  <span className="font-mono text-[10px]" style={{ color: ui.enemy === 'windup' ? WARN : MUTED }}>
                    {ui.enemy === 'windup' ? m.ring.incomingShort : m.ring.roundLive}
                  </span>
                )}
              </div>
            </div>
            <div className="mt-2.5 grid grid-cols-2 gap-3">
              {[
                { label: m.ring.you, value: ui.hp.me, color: NEON },
                { label: m.ring.opponent, value: ui.hp.foe, color: '#FF6B81' },
              ].map((bar) => (
                <div key={bar.label}>
                  <div className="flex justify-between font-mono text-[11px]">
                    <span style={{ color: MUTED }}>{bar.label}</span>
                    <span style={{ color: bar.color }}>{bar.value} HP</span>
                  </div>
                  <div className="mt-1 h-2 overflow-hidden rounded-full bg-black/50">
                    <div
                      className="h-full rounded-full transition-all duration-200"
                      style={{ width: `${bar.value}%`, background: bar.color, boxShadow: `0 0 8px ${bar.color}` }}
                    />
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-2 font-mono text-[11px]" style={{ color: ui.enemy === 'windup' ? WARN : TEXT }}>
              {ui.feedback}
            </p>
          </div>

          {/* Tombol manual gesture */}
          <div className="rounded-2xl border p-3.5" style={{ background: PANEL, borderColor: BORDER }}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="flex items-center gap-2 text-xs font-semibold">
                <Keyboard size={14} style={{ color: NEON }} />
                {m.manualPanel.title}
              </p>
              {manualDisabled && (
                <button
                  type="button"
                  onClick={() => onSourceChange('sim')}
                  className="rounded-md px-2 py-1 text-[10px] font-bold"
                  style={{ background: '#1D4A33', color: NEON }}
                >
                  {m.manualPanel.switchToSim}
                </button>
              )}
            </div>
            <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-5">
              {manualButtons.map((b) => {
                const Icon = b.icon
                const active = b.id === 'block' ? physicalHoldsRef.current.has('block') : ui.pills[b.id] === 'press'
                return (
                  <button
                    key={b.id}
                    type="button"
                    disabled={manualDisabled}
                    onPointerDown={(e) => {
                      if (b.id === 'block') {
                        e.preventDefault()
                        runManual('block')
                      }
                    }}
                    onPointerUp={() => {
                      if (b.id === 'block') releaseManualBlock()
                    }}
                    onPointerLeave={() => {
                      if (b.id === 'block') releaseManualBlock()
                    }}
                    onPointerCancel={() => {
                      if (b.id === 'block') releaseManualBlock()
                    }}
                    onClick={() => {
                      if (b.id !== 'block') runManual(b.id)
                    }}
                    className="flex flex-col items-center justify-center gap-1 rounded-lg border px-2 py-2.5 text-center transition enabled:hover:border-[#00FF88]/60 enabled:hover:bg-[#162A20] disabled:cursor-not-allowed disabled:opacity-40 select-none touch-none"
                    style={{
                      borderColor: active ? NEON : BORDER,
                      background: active ? 'rgba(0,255,136,0.12)' : '#0B1610',
                      color: TEXT,
                    }}
                    title={b.id === 'block' ? m.manualPanel.holdHint : undefined}
                  >
                    <span className="flex items-center gap-1 text-[11px] font-semibold">
                      <Icon size={12} style={{ color: NEON }} /> {b.label}
                    </span>
                    <kbd
                      className="rounded px-1.5 font-mono text-[10px]"
                      style={{ background: '#14231B', color: NEON }}
                    >
                      {b.key}
                    </kbd>
                  </button>
                )
              })}
            </div>
            <p className="mt-2 text-[11px] leading-relaxed" style={{ color: MUTED }}>
              {manualDisabled ? m.manualPanel.onlySimHint : m.manualPanel.hint}
            </p>
          </div>
        </div>

        {/* ================= KANAN: Panel seperti GUI Python ================= */}
        <div className="space-y-3">
          {/* Gesture terdeteksi */}
          <div className="rounded-2xl border p-3.5" style={{ background: CARD, borderColor: BORDER }}>
            <p className="font-mono text-[10px] font-bold uppercase tracking-widest" style={{ color: NEON }}>
              {m.gesturePanel.title}
            </p>
            <div className="mt-1.5 flex items-baseline justify-between gap-2">
              <p className="font-display text-2xl font-bold tracking-tight" style={{ color: ui.gesture !== 'idle' && running ? NEON : TEXT }}>
                {bigGesture}
              </p>
              <Activity size={18} style={{ color: ui.bodyDetected ? NEON : MUTED }} />
            </div>
            <p className="mt-0.5 text-xs" style={{ color: ui.bodyDetected ? NEON : MUTED }}>
              ● {ui.bodyDetected ? m.placeholder.bodyDetected : m.placeholder.bodyMissing}
            </p>

            <div className="mt-3 flex justify-between font-mono text-[11px]" style={{ color: MUTED }}>
              <span>{m.gesturePanel.elbow}</span>
              <span style={{ color: TEXT }}>
                {ui.bodyDetected ? `${ui.leftAngle.toFixed(0)}° / ${ui.rightAngle.toFixed(0)}°` : '--° / --°'}
              </span>
            </div>
            <div className="mt-1 h-2 overflow-hidden rounded-full bg-black/50">
              <div
                className="h-full rounded-full transition-all duration-100"
                style={{ width: `${Math.max(ui.leftExt, ui.rightExt) * 100}%`, background: NEON }}
              />
            </div>

            <div className="mt-2.5 flex justify-between font-mono text-[11px]" style={{ color: MUTED }}>
              <span>{m.gesturePanel.lean}</span>
              <span style={{ color: TEXT }}>{ui.lean >= 0 ? '+' : ''}{ui.lean.toFixed(2)}</span>
            </div>
            <div className="mt-1 relative h-2 rounded-full bg-black/50">
              <div className="absolute left-1/2 top-0 h-2 w-px bg-white/20" />
              <div
                className="absolute top-0.5 h-1 rounded-full"
                style={{
                  background: NEON,
                  left: ui.lean >= 0 ? `${50 - clamp(ui.lean / 0.6, -1, 1) * 50}%` : '50%',
                  width: `${Math.min(50, Math.abs(clamp(ui.lean / 0.6, -1, 1)) * 50)}%`,
                }}
              />
            </div>

            <p className="mt-3 font-mono text-[10px]" style={{ color: MUTED }}>
              L:{ui.counts.left_punch} R:{ui.counts.right_punch} B:{ui.counts.block} DL:{ui.counts.dodge_left} DR:{ui.counts.dodge_right}
            </p>
          </div>

          {/* Status sistem & fokus game */}
          <div className="rounded-2xl border p-3.5" style={{ background: CARD, borderColor: BORDER }}>
            <p className="font-mono text-[10px] font-bold uppercase tracking-widest" style={{ color: NEON }}>
              {m.systemPanel.title}
            </p>
            <div className="mt-2.5 space-y-1.5 text-[11px]">
              <div className="flex justify-between gap-2">
                <span style={{ color: MUTED }}>{m.systemPanel.camStatus}</span>
                <span className="font-mono font-semibold" style={{ color: camChip.color }}>{camChip.text}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span style={{ color: MUTED }}>{m.systemPanel.mpStatus}</span>
                <span className="font-mono font-semibold" style={{ color: mpChip.color }}>{mpChip.text}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span style={{ color: MUTED }}>{m.systemPanel.focusLabel}</span>
                <span className="font-mono font-semibold" style={{ color: !running ? MUTED : simFocus ? NEON : WARN }}>
                  {!running ? '—' : simFocus ? m.systemPanel.focusActive : m.systemPanel.focusBlocked}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSimFocus((v) => !v)}
              className="mt-2.5 w-full rounded-lg border py-2 text-[11px] font-semibold transition hover:bg-white/5"
              style={{ borderColor: simFocus ? BORDER : WARN, color: simFocus ? MUTED : WARN, background: '#0B1610' }}
            >
              {simFocus ? m.systemPanel.toggleFocusToLose : m.systemPanel.toggleFocusToGain}
            </button>
            <p className="mt-1.5 text-[10px] leading-relaxed" style={{ color: MUTED }}>
              {m.systemPanel.focusHint}
            </p>
          </div>

          {/* Mapping & indikator tombol */}
          <div className="rounded-2xl border p-3.5" style={{ background: CARD, borderColor: BORDER }}>
            <p className="font-mono text-[10px] font-bold uppercase tracking-widest" style={{ color: NEON }}>
              {m.mapPanel.title}
            </p>
            <div className="mt-2.5 space-y-1.5">
              {GESTURE_IDS.map((g) => (
                <div key={g} className="grid grid-cols-[78px_minmax(0,1fr)_76px] items-center gap-1.5">
                  <span className="text-[10px] font-semibold leading-tight" style={{ color: TEXT }}>
                    {m.mapPanel.gestures[g]}
                  </span>
                  <input
                    value={draftMap[g]}
                    onChange={(e) => setDraftMap((prev) => ({ ...prev, [g]: e.target.value }))}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') saveBindings()
                    }}
                    className="min-w-0 rounded-md border px-2 py-1.5 font-mono text-[11px] outline-none focus:border-[#00FF88]"
                    style={{ background: '#0B1610', borderColor: BORDER, color: TEXT }}
                    aria-label={m.mapPanel.gestures[g]}
                  />
                  <span
                    className="rounded-md border px-1 py-1.5 text-center font-mono text-[9px] font-bold transition-all duration-75"
                    style={pillStyle(ui.pills[g])}
                  >
                    {formatBinding(keyMap[g])}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-2.5 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={saveBindings}
                className="flex items-center justify-center gap-1.5 rounded-lg py-2 text-[11px] font-bold hover:brightness-110"
                style={{ background: NEON, color: '#04150C' }}
              >
                <Save size={12} /> {m.mapPanel.save}
              </button>
              <button
                type="button"
                onClick={resetBindings}
                className="rounded-lg py-2 text-[11px] font-semibold hover:bg-white/10"
                style={{ background: '#1B2A22', color: TEXT }}
              >
                {m.mapPanel.default}
              </button>
            </div>
            {mapMsg.text && (
              <p className="mt-1.5 text-[10px]" style={{ color: mapMsg.tone === 'danger' ? DANGER : mapMsg.tone === 'ok' ? NEON : MUTED }}>
                {mapMsg.text}
              </p>
            )}
            <p className="mt-1.5 text-[10px] leading-relaxed" style={{ color: MUTED }}>
              {m.mapPanel.formatHint}
            </p>

            <div className="mt-2.5 border-t pt-2.5" style={{ borderColor: BORDER }}>
              <div className="flex justify-between text-[11px]" style={{ color: MUTED }}>
                <span>{m.mapPanel.sensitivity}</span>
                <span className="font-mono font-bold" style={{ color: NEON }}>{sens.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="1.8"
                step="0.05"
                value={sens}
                onChange={(e) => onSensChange(e.target.value)}
                className="mt-1 w-full accent-[#00FF88]"
                aria-label={m.mapPanel.sensitivity}
              />
            </div>
          </div>

          {/* Log input */}
          <div className="rounded-2xl border p-3.5" style={{ background: CARD, borderColor: BORDER }}>
            <div className="flex items-center justify-between">
              <p className="font-mono text-[10px] font-bold uppercase tracking-widest" style={{ color: NEON }}>
                {m.logPanel.title}
              </p>
              <button
                type="button"
                onClick={() => setLogs([])}
                className="font-mono text-[10px] hover:underline"
                style={{ color: MUTED }}
              >
                {m.logPanel.clear}
              </button>
            </div>
            <div
              className="mt-2 h-36 space-y-1 overflow-y-auto rounded-lg border p-2 font-mono text-[10px] leading-relaxed"
              style={{ background: '#080F0B', borderColor: BORDER, color: '#A8F0C8' }}
              data-lenis-prevent
            >
              {logs.length === 0 && <p style={{ color: MUTED }}>{m.logPanel.empty}</p>}
              {logs.map((entry) => (
                <p key={entry.id} className={entry.text.includes('DITAHAN') || entry.text.includes('BLOCKED') || entry.text.includes('[ERROR]') ? 'text-[#FFC857]' : ''}>
                  [{entry.time}] {entry.text}
                </p>
              ))}
            </div>
          </div>
        </div>
      </div>

      <p className="mt-4 text-[11px] leading-relaxed" style={{ color: MUTED }}>
        {m.note}
      </p>
    </div>
  )
}
