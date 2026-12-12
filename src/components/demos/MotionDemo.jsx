import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  CameraOff,
  Hand,
  RotateCcw,
  Shield,
  Swords,
  Zap,
} from 'lucide-react'

const MAX_HP = 100
const PUNCH_DAMAGE = 8
const PUNCH_CD = 340
const DODGE_CD = 620
const DODGE_WINDOW = 450

const now = () => performance.now()
const clock = () => new Date().toLocaleTimeString('id-ID', { hour12: false })
const rnd = (a, b) => a + Math.random() * (b - a)

// Simulasi logika controller Python di browser: keputusan gesture yang sama
// (punch, guard, dodge + cooldown/debounce) dipetakan ke pertandingan mini.
// Kamera hanya opsional, memakai selisih frame sebagai pengganti MediaPipe.
export default function MotionDemo() {
  const [phase, setPhase] = useState('ready') // ready | fight | win | lose
  const [hp, setHp] = useState({ me: MAX_HP, foe: MAX_HP })
  const [enemy, setEnemy] = useState('idle') // idle | windup | strike
  const [pose, setPose] = useState('idle') // idle | punchL | punchR | dodgeL | dodgeR
  const [guard, setGuard] = useState(false)
  const [feedback, setFeedback] = useState({ text: 'Tekan Mulai untuk bertanding', tone: 'neutral', key: 0 })
  const [log, setLog] = useState([])
  const [cam, setCam] = useState('off') // off | starting | on | error | unsupported
  const [meter, setMeter] = useState({ l: 0, r: 0, top: 0 })

  const phaseRef = useRef('ready')
  const hpRef = useRef({ me: MAX_HP, foe: MAX_HP })
  const enemyRef = useRef('idle')
  const guardRef = useRef(false)
  const punchAt = useRef({ l: 0, r: 0 })
  const dodgeUntil = useRef(0)
  const dodgeAt = useRef(0)
  const timers = useRef([])
  const logId = useRef(0)
  const actions = useRef({})
  const videoRef = useRef(null)
  const streamRef = useRef(null)
  const rafRef = useRef(0)
  const running = useRef(false)
  const detect = useRef(null)

  const addLog = (action, note) => {
    const entry = { id: ++logId.current, time: clock(), action, note }
    setLog((list) => [entry, ...list].slice(0, 7))
  }

  const say = (text, tone = 'neutral') =>
    setFeedback((f) => ({ text, tone, key: f.key + 1 }))

  const applyHp = (next) => {
    hpRef.current = next
    setHp(next)
  }

  const later = (fn, ms) => {
    const id = setTimeout(fn, ms)
    timers.current.push(id)
  }

  const clearTimers = () => {
    timers.current.forEach(clearTimeout)
    timers.current = []
  }

  const setGuardState = (value) => {
    if (guardRef.current === value) return
    guardRef.current = value
    setGuard(value)
  }

  const endGame = (result) => {
    phaseRef.current = result
    setPhase(result)
    setEnemy('idle')
    setPose('idle')
    setGuardState(false)
    clearTimers()
    say(result === 'win' ? 'K.O. — kamu menang!' : 'K.O. — lawan menang', result === 'win' ? 'win' : 'hurt')
    addLog('—', result === 'win' ? 'Lawan K.O., ronde selesai' : 'Kamu K.O., tekan Ulangi')
  }

  const punch = (side) => {
    if (phaseRef.current !== 'fight') return
    const t = now()
    if (t - punchAt.current[side] < PUNCH_CD) return
    punchAt.current[side] = t
    addLog(side === 'r' ? 'Klik Kiri (M1)' : 'Klik Kanan (M2)', side === 'r' ? 'Pukulan tangan kanan' : 'Pukulan tangan kiri')
    say(side === 'r' ? 'PUKUL KANAN' : 'PUKUL KIRI', 'hit')
    setPose(side === 'r' ? 'punchR' : 'punchL')
    setTimeout(() => setPose('idle'), 170)

    const next = { ...hpRef.current, foe: Math.max(0, hpRef.current.foe - PUNCH_DAMAGE) }
    applyHp(next)
    if (next.foe === 0) endGame('win')
  }

  const dodge = (dir) => {
    if (phaseRef.current !== 'fight') return
    const t = now()
    if (t < dodgeAt.current) return
    dodgeAt.current = t + DODGE_CD
    // Kalau dodge ditekan saat lawan bersiap, beri jendela sampai pukulan mendarat.
    dodgeUntil.current = t + (enemyRef.current === 'windup' ? 1000 : DODGE_WINDOW)
    addLog(dir === 'l' ? 'A + Space' : 'D + Space', dir === 'l' ? 'Dodge kiri' : 'Dodge kanan')
    say(dir === 'l' ? 'DODGE KIRI' : 'DODGE KANAN', 'dodge')
    setPose(dir === 'l' ? 'dodgeL' : 'dodgeR')
    setTimeout(() => setPose('idle'), 340)
  }

  const start = () => {
    clearTimers()
    applyHp({ me: MAX_HP, foe: MAX_HP })
    phaseRef.current = 'fight'
    setPhase('fight')
    setEnemy('idle')
    setPose('idle')
    setGuardState(false)
    setLog([])
    say('FIGHT!', 'neutral')
    addLog('SYS', 'Controller aktif — kamera opsional')
    scheduleEnemy()
  }

  const scheduleEnemy = () => {
    later(() => {
      if (phaseRef.current !== 'fight') return
      setEnemy('windup')
      later(() => resolveEnemy(), 640)
    }, rnd(1800, 3200))
  }

  const resolveEnemy = () => {
    if (phaseRef.current !== 'fight') return
    setEnemy('strike')
    if (now() < dodgeUntil.current) {
      say('DODGE! Serangan meleset', 'dodge')
      addLog('—', 'Serangan lawan meleset')
    } else if (guardRef.current) {
      say('GUARD! Serangan ditahan', 'guard')
      addLog('F', 'Menahan serangan lawan')
    } else {
      const damage = 7 + Math.floor(Math.random() * 5)
      const next = { ...hpRef.current, me: Math.max(0, hpRef.current.me - damage) }
      applyHp(next)
      say(`KENA −${damage} HP`, 'hurt')
      addLog('—', `Kena serangan −${damage} HP`)
      if (next.me === 0) {
        endGame('lose')
        return
      }
    }
    later(() => {
      if (phaseRef.current !== 'fight') return
      setEnemy('idle')
      scheduleEnemy()
    }, 460)
  }

  actions.current = { punch, dodge, setGuardState }

  useEffect(() => {
    enemyRef.current = enemy
  }, [enemy])

  useEffect(() => () => {
    clearTimers()
    running.current = false
    cancelAnimationFrame(rafRef.current)
    streamRef.current?.getTracks().forEach((t) => t.stop())
  }, [])

  // Keyboard mengikuti key-map versi Python: J/K pukulan, F guard, A/D dodge.
  useEffect(() => {
    const down = (e) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return
      const k = e.key.toLowerCase()
      if (k === 'j') { e.preventDefault(); punch('r') }
      else if (k === 'k') { e.preventDefault(); punch('l') }
      else if (k === 'f') { e.preventDefault(); setGuardState(true) }
      else if (k === 'a') { e.preventDefault(); dodge('l') }
      else if (k === 'd') { e.preventDefault(); dodge('r') }
    }
    const up = (e) => {
      if (e.key.toLowerCase() === 'f') setGuardState(false)
    }
    document.addEventListener('keydown', down)
    document.addEventListener('keyup', up)
    return () => {
      document.removeEventListener('keydown', down)
      document.removeEventListener('keyup', up)
    }
  })

  // ===== Kamera (opsional): selisih frame → punch / guard / dodge =====
  const startCamera = async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setCam('unsupported')
      return
    }
    setCam('starting')
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false,
      })
      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        await videoRef.current.play()
      }
      setCam('on')
      running.current = true
      detect.current = {
        prev: null,
        last: 0,
        smooth: { l: 0, r: 0, top: 0 },
        meterAt: 0,
        lastRFire: 0,
        lastLFire: 0,
        lastDodge: 0,
        guardStreak: 0,
        releaseStreak: 0,
      }
      rafRef.current = requestAnimationFrame(analyze)
    } catch {
      setCam('error')
    }
  }

  const stopCamera = () => {
    running.current = false
    cancelAnimationFrame(rafRef.current)
    streamRef.current?.getTracks().forEach((t) => t.stop())
    streamRef.current = null
    if (videoRef.current) videoRef.current.srcObject = null
    setCam('off')
    setMeter({ l: 0, r: 0, top: 0 })
    setGuardState(false)
  }

  const analyze = (ts) => {
    if (!running.current) return
    rafRef.current = requestAnimationFrame(analyze)
    const d = detect.current
    if (!d) return
    if (ts - d.last < 66) return
    d.last = ts
    const video = videoRef.current
    if (!video || video.readyState < 2) return

    const W = 80
    const H = 60
    if (!d.canvas) {
      d.canvas = document.createElement('canvas')
      d.canvas.width = W
      d.canvas.height = H
      d.ctx = d.canvas.getContext('2d', { willReadFrequently: true })
      d.gray = new Float32Array(W * H)
    }
    const { ctx, gray } = d
    ctx.save()
    ctx.scale(-1, 1)
    ctx.drawImage(video, -W, 0, W, H)
    ctx.restore()
    const data = ctx.getImageData(0, 0, W, H).data

    let left = 0
    let right = 0
    let top = 0
    let sumX = 0
    let sumW = 0
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const i = (y * W + x) * 4
        const g = (data[i] + data[i + 1] + data[i + 2]) / 3
        const idx = y * W + x
        const diff = d.prev ? Math.abs(g - d.prev[idx]) : 0
        gray[idx] = g
        if (diff > 18) {
          if (x < W / 2) left += diff
          else right += diff
          if (y < H / 3) top += diff
          sumX += x * diff
          sumW += diff
        }
      }
    }
    d.prev = Float32Array.from(gray)

    const norm = (sum, count) => Math.min(1, sum / (count * 255) * 14)
    const eL = norm(left, W * H * 0.5)
    const eR = norm(right, W * H * 0.5)
    const eTop = norm(top, W * H * 0.33)
    d.smooth.l = d.smooth.l * 0.7 + eL * 0.3
    d.smooth.r = d.smooth.r * 0.7 + eR * 0.3
    d.smooth.top = d.smooth.top * 0.7 + eTop * 0.3

    if (ts - d.meterAt > 140) {
      d.meterAt = ts
      setMeter({ l: d.smooth.l, r: d.smooth.r, top: d.smooth.top })
    }

    const act = actions.current
    if (phaseRef.current !== 'fight') return

    if (d.smooth.r > 0.14 && d.smooth.r > d.smooth.l * 1.15 && ts - d.lastRFire > 480) {
      d.lastRFire = ts
      act.punch('r')
    } else if (d.smooth.l > 0.14 && d.smooth.l > d.smooth.r * 1.15 && ts - d.lastLFire > 480) {
      d.lastLFire = ts
      act.punch('l')
    }

    if (d.smooth.top > 0.11) {
      d.guardStreak += 1
      d.releaseStreak = 0
      if (d.guardStreak >= 2) act.setGuardState(true)
    } else {
      d.releaseStreak += 1
      d.guardStreak = 0
      if (d.releaseStreak >= 4) act.setGuardState(false)
    }

    if (sumW > 20) {
      const cx = sumX / sumW / W
      if (Math.abs(cx - 0.5) > 0.27 && ts - d.lastDodge > 900) {
        d.lastDodge = ts
        act.dodge(cx < 0.5 ? 'l' : 'r')
      }
    }
  }

  const arenaDown = useRef(null)
  const onArenaDown = (e) => {
    arenaDown.current = e.clientX
  }
  const onArenaUp = (e) => {
    if (arenaDown.current == null) return
    const dx = e.clientX - arenaDown.current
    arenaDown.current = null
    if (Math.abs(dx) > 36) dodge(dx < 0 ? 'l' : 'r')
    else punch('r')
  }

  const playerX = pose === 'dodgeL' ? -28 : pose === 'dodgeR' ? 28 : 0
  const tone = {
    neutral: 'text-[#E9DCC4]',
    hit: 'text-[#F3C969]',
    guard: 'text-[#8FD3C0]',
    dodge: 'text-[#93C5FD]',
    hurt: 'text-[#FCA5A5]',
    win: 'text-[#86EFAC]',
  }[feedback.tone]

  return (
    <div className="bg-[#0B0A09] pb-4 text-[#F4EFE6]">
      <div className="mx-auto grid max-w-5xl gap-4 p-4 lg:grid-cols-[1.12fr_0.88fr] lg:p-6">
        <div className="min-w-0">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-[#A89A82]">Untitled Boxing Game · key mapping</p>
              <h3 className="font-display text-lg font-semibold tracking-tight">Gesture → input</h3>
            </div>
            <div className="flex items-center gap-2">
              {phase === 'fight' && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#3A3125] bg-[#17130E] px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.14em] text-[#D7B06A]">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#D7B06A]" /> Live
                </span>
              )}
              <button
                type="button"
                onClick={start}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-[#D7B06A] px-3.5 text-[11px] font-semibold text-[#1A140A] transition hover:bg-[#E4C17F] active:scale-95"
              >
                {phase === 'ready' ? <Zap size={14} /> : <RotateCcw size={14} />}
                {phase === 'ready' ? 'Mulai' : 'Ulangi'}
              </button>
            </div>
          </div>

          <div className="mb-2 grid grid-cols-2 gap-2.5">
            {[
              { label: 'Kamu', value: hp.me, color: 'from-[#D7B06A] to-[#8A6A2E]' },
              { label: 'Lawan', value: hp.foe, color: 'from-[#F0857B] to-[#8C3A33]' },
            ].map((bar) => (
              <div key={bar.label} className="rounded-lg border border-[#2A241C] bg-[#14110D] px-2.5 py-2">
                <div className="flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.16em] text-[#A89A82]">
                  <span>{bar.label}</span><span>{Math.round(bar.value)} HP</span>
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-black/60">
                  <div className={`h-full rounded-full bg-gradient-to-r ${bar.color} transition-[width] duration-300`} style={{ width: `${bar.value}%` }} />
                </div>
              </div>
            ))}
          </div>

          <div
            onPointerDown={onArenaDown}
            onPointerUp={onArenaUp}
            onPointerCancel={() => { arenaDown.current = null }}
            className="relative h-[280px] touch-none select-none overflow-hidden rounded-2xl border border-[#2A241C] bg-[radial-gradient(circle_at_68%_30%,#2B2116_0%,#161210_55%,#0C0A08_100%)] sm:h-[320px]"
            role="group"
            aria-label="Arena simulasi. Geser kiri atau kanan untuk dodge, ketuk untuk pukulan kanan."
          >
            <div aria-hidden className="absolute inset-x-0 bottom-0 h-2/5 bg-[repeating-linear-gradient(90deg,transparent_0_28px,rgba(215,176,106,0.08)_28px_29px),repeating-linear-gradient(0deg,transparent_0_28px,rgba(215,176,106,0.06)_28px_29px)]" />
            <div aria-hidden className="absolute bottom-6 left-1/2 h-24 w-3/4 -translate-x-1/2 rounded-[50%] border border-[#D7B06A]/15" />

            <motion.div
              animate={{ x: playerX }}
              transition={{ type: 'spring', stiffness: 420, damping: 26 }}
              className="absolute bottom-8 left-[18%] -translate-x-1/2"
            >
              <div className={`relative grid h-16 w-16 place-items-center rounded-full border-2 shadow-[0_12px_30px_-8px_rgba(0,0,0,0.8)] transition-colors sm:h-20 sm:w-20 ${
                guard ? 'border-[#8FD3C0] bg-[#12302A]' : 'border-[#6E5A39] bg-[#241C12]'
              }`}>
                {guard ? <Shield size={26} className="text-[#8FD3C0]" /> : <Hand size={26} className={pose.startsWith('punch') ? 'text-[#F3C969]' : 'text-[#D7B06A]'} />}
                {pose.startsWith('punch') && (
                  <motion.span
                    initial={{ opacity: 0.9, scale: 0.6 }}
                    animate={{ opacity: 0, scale: 1.7 }}
                    transition={{ duration: 0.35 }}
                    className="absolute inset-0 rounded-full border border-[#F3C969]"
                  />
                )}
              </div>
              <p className="mt-1.5 text-center font-mono text-[8px] uppercase tracking-[0.16em] text-[#8C7E68]">Kamu</p>
            </motion.div>

            <motion.div
              animate={
                enemy === 'windup'
                  ? { scale: [1, 1.05, 1], rotate: [0, -2, 2, 0] }
                  : enemy === 'strike'
                    ? { x: [0, -16, 0], scale: 1.06 }
                    : { scale: 1, x: 0 }
              }
              transition={{ duration: enemy === 'strike' ? 0.32 : 0.6, repeat: enemy === 'windup' ? Infinity : 0 }}
              className="absolute bottom-8 right-[16%] translate-x-1/2"
            >
              <div className={`relative grid h-20 w-20 place-items-center rounded-full border-2 shadow-[0_12px_30px_-8px_rgba(0,0,0,0.85)] transition-colors sm:h-24 sm:w-24 ${
                enemy === 'strike' ? 'border-[#F0857B] bg-[#331412]' : enemy === 'windup' ? 'border-[#F3C969] bg-[#2A2113]' : 'border-[#5C4A32] bg-[#1D1710]'
              }`}>
                <Swords size={30} className={enemy === 'strike' ? 'text-[#F0857B]' : 'text-[#C9A469]'} />
                {enemy === 'windup' && (
                  <motion.span
                    initial={{ scale: 0.85, opacity: 0.8 }}
                    animate={{ scale: 1.35, opacity: 0 }}
                    transition={{ duration: 0.6, repeat: Infinity }}
                    className="absolute inset-0 rounded-full border border-[#F3C969]"
                  />
                )}
              </div>
              <p className="mt-1.5 text-center font-mono text-[8px] uppercase tracking-[0.16em] text-[#8C7E68]">Lawan</p>
            </motion.div>

            {enemy === 'windup' && (
              <div className="absolute inset-x-6 top-4">
                <div className="mb-1 flex justify-between font-mono text-[8px] uppercase tracking-[0.16em] text-[#F3C969]">
                  <span>Serangan masuk</span><span>guard / dodge</span>
                </div>
                <div className="h-1 overflow-hidden rounded-full bg-black/50">
                  <motion.div
                    initial={{ width: '0%' }}
                    animate={{ width: '100%' }}
                    transition={{ duration: 0.64, ease: 'linear' }}
                    className="h-full rounded-full bg-[#F3C969]"
                  />
                </div>
              </div>
            )}

            <motion.p
              key={feedback.key}
              initial={{ opacity: 0, y: 8, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              className={`absolute inset-x-4 top-1/2 -translate-y-1/2 text-center font-display text-xl font-semibold tracking-tight drop-shadow-lg sm:text-2xl ${tone}`}
            >
              {feedback.text}
            </motion.p>

            {(phase === 'win' || phase === 'lose') && (
              <div className="absolute inset-0 grid place-items-center bg-black/55 backdrop-blur-[2px]">
                <div className="text-center">
                  <p className={`font-display text-2xl font-semibold ${phase === 'win' ? 'text-[#86EFAC]' : 'text-[#FCA5A5]'}`}>
                    {phase === 'win' ? 'K.O. — Menang' : 'K.O. — Coba lagi'}
                  </p>
                  <button type="button" onClick={start} className="mt-3 inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#D7B06A] px-4 text-[11px] font-semibold text-[#1A140A]">
                    <RotateCcw size={14} /> Ulangi ronde
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="mt-3 grid grid-cols-3 gap-2">
            <button type="button" onClick={() => punch('l')} className="flex min-h-[54px] flex-col items-center justify-center gap-0.5 rounded-xl border border-[#332B20] bg-[#17130E] text-[#E9DCC4] transition active:scale-95">
              <Swords size={15} className="text-[#C9A469]" />
              <span className="text-[10px] font-medium">Pukul kiri</span>
              <span className="font-mono text-[8px] uppercase tracking-[0.12em] text-[#8C7E68]">M2 · K</span>
            </button>
            <button
              type="button"
              aria-pressed={guard}
              onPointerDown={(e) => { e.currentTarget.setPointerCapture?.(e.pointerId); setGuardState(true) }}
              onPointerUp={() => setGuardState(false)}
              onPointerLeave={() => setGuardState(false)}
              onPointerCancel={() => setGuardState(false)}
              onContextMenu={(e) => e.preventDefault()}
              className={`flex min-h-[54px] touch-none flex-col items-center justify-center gap-0.5 rounded-xl border transition active:scale-95 ${
                guard ? 'border-[#8FD3C0] bg-[#12302A] text-[#8FD3C0]' : 'border-[#332B20] bg-[#17130E] text-[#E9DCC4]'
              }`}
            >
              <Shield size={15} />
              <span className="text-[10px] font-medium">Tahan guard</span>
              <span className="font-mono text-[8px] uppercase tracking-[0.12em] text-[#8C7E68]">F</span>
            </button>
            <button type="button" onClick={() => punch('r')} className="flex min-h-[54px] flex-col items-center justify-center gap-0.5 rounded-xl border border-[#332B20] bg-[#17130E] text-[#E9DCC4] transition active:scale-95">
              <Swords size={15} className="text-[#C9A469]" />
              <span className="text-[10px] font-medium">Pukul kanan</span>
              <span className="font-mono text-[8px] uppercase tracking-[0.12em] text-[#8C7E68]">M1 · J</span>
            </button>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <button type="button" onClick={() => dodge('l')} className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#332B20] bg-[#14110D] text-[10px] font-medium text-[#B9C7E8] transition active:scale-95">
              <ArrowLeft size={14} /> Dodge kiri <span className="font-mono text-[8px] text-[#7E849A]">A + Space</span>
            </button>
            <button type="button" onClick={() => dodge('r')} className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#332B20] bg-[#14110D] text-[10px] font-medium text-[#B9C7E8] transition active:scale-95">
              Dodge kanan <span className="font-mono text-[8px] text-[#7E849A]">D + Space</span> <ArrowRight size={14} />
            </button>
          </div>
        </div>

        <aside className="min-w-0 space-y-3">
          <div className="overflow-hidden rounded-2xl border border-[#2A241C] bg-[#12100C]">
            <div className="relative aspect-video bg-black">
              <video ref={videoRef} muted playsInline className={`h-full w-full object-cover transition-opacity duration-300 ${cam === 'on' ? 'opacity-100' : 'opacity-0'}`} />
              {cam !== 'on' && (
                <div className="absolute inset-0 grid place-items-center px-4 text-center">
                  <div>
                    <span className="mx-auto grid h-10 w-10 place-items-center rounded-full border border-[#3A3125] bg-[#17130E] text-[#C9A469]">
                      <Camera size={17} />
                    </span>
                    <p className="mt-2 text-[11px] text-[#B5A991]">
                      {cam === 'starting' && 'Membuka kamera…'}
                      {cam === 'error' && 'Kamera tidak bisa diakses. Kontrol manual tetap aktif.'}
                      {cam === 'unsupported' && 'Browser ini tidak mendukung kamera. Kontrol manual tetap aktif.'}
                      {cam === 'off' && 'Aktifkan kamera untuk mencoba deteksi gerakan.'}
                    </p>
                  </div>
                </div>
              )}
              {cam === 'on' && (
                <div aria-hidden className="pointer-events-none absolute inset-0">
                  <div className="absolute inset-0 bg-[linear-gradient(rgba(0,0,0,0)_0,rgba(0,0,0,0)_calc(100%-1px),rgba(143,211,192,0.14)_100%)] bg-[length:100%_18px]" />
                  <span className="absolute left-2 top-2 flex items-center gap-1 rounded bg-black/60 px-1.5 py-0.5 font-mono text-[8px] uppercase tracking-[0.14em] text-[#8FD3C0]">
                    <span className="h-1 w-1 animate-pulse rounded-full bg-[#8FD3C0]" /> motion
                  </span>
                </div>
              )}
            </div>
            <div className="flex items-center justify-between gap-2 px-3 py-2.5">
              <button
                type="button"
                onClick={cam === 'on' || cam === 'starting' ? stopCamera : startCamera}
                className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-lg px-3 text-[10px] font-medium transition active:scale-95 ${
                  cam === 'on' ? 'border border-[#3A3125] bg-[#17130E] text-[#E9DCC4]' : 'bg-[#D7B06A] text-[#1A140A]'
                }`}
              >
                {cam === 'on' ? <CameraOff size={13} /> : <Camera size={13} />}
                {cam === 'on' ? 'Matikan kamera' : cam === 'starting' ? 'Membuka…' : 'Aktifkan kamera'}
              </button>
              <div className="flex items-center gap-2 font-mono text-[8px] uppercase tracking-[0.14em] text-[#8C7E68]">
                <span>Kiri</span>
                <span className="relative h-1 w-10 overflow-hidden rounded-full bg-black/60">
                  <span className="absolute inset-y-0 left-0 rounded-full bg-[#93C5FD]" style={{ width: `${Math.round(meter.l * 100)}%` }} />
                </span>
                <span>Kanan</span>
                <span className="relative h-1 w-10 overflow-hidden rounded-full bg-black/60">
                  <span className="absolute inset-y-0 left-0 rounded-full bg-[#F3C969]" style={{ width: `${Math.round(meter.r * 100)}%` }} />
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#2A241C] bg-[#12100C] p-3">
            <div className="mb-2 flex items-center justify-between">
              <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-[#A89A82]">Input terkirim</p>
              <span className="font-mono text-[8px] text-[#6E6452]">pydirectinput</span>
            </div>
            <div className="space-y-1 font-mono text-[10px] leading-relaxed">
              {log.length === 0 && <p className="text-[#6E6452]">Menunggu aksi…</p>}
              {log.map((entry) => (
                <p key={entry.id} className="flex gap-2">
                  <span className="shrink-0 text-[#5C5344]">{entry.time}</span>
                  <span className="shrink-0 font-semibold text-[#D7B06A]">{entry.action}</span>
                  <span className="min-w-0 truncate text-[#9C907D]">{entry.note}</span>
                </p>
              ))}
            </div>
          </div>

          <p className="px-1 text-[10px] leading-relaxed text-[#8C7E68]">
            Simulasi memakai logika threshold + cooldown seperti versi Python. Mode kamera membaca selisih frame
            (bukan pose penuh MediaPipe), jadi kontrol manual tetap jadi cara paling akurat.
          </p>
        </aside>
      </div>
    </div>
  )
}
