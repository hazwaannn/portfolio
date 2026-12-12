// Lapisan latar premium: grid teknis, haze hangat netral, partikel
// halus, dan vignette. Semua mengikuti token tema aktif.
const ORBS = [
  { key: 'violet', style: { background: 'rgb(var(--orb-violet) / 0.11)' }, pos: '-left-40 -top-48 h-[34rem] w-[34rem]', motion: 'animate-drift', dur: '26s', delay: '-4s' },
  { key: 'blue', style: { background: 'rgb(var(--orb-blue) / 0.09)' }, pos: '-right-52 top-1/4 h-[30rem] w-[30rem]', motion: 'animate-orbit', dur: '30s', delay: '-9s' },
  { key: 'cyan', style: { background: 'rgb(var(--orb-cyan) / 0.08)' }, pos: '-bottom-[14rem] left-1/3 h-[32rem] w-[32rem]', motion: 'animate-sway', dur: '34s', delay: '-14s' },
]

// Partikel CSS (tanpa dependency tambahan) — hanya di layar >= sm dan mati
// otomatis lewat aturan prefers-reduced-motion di index.css.
const PARTICLES = [
  [12, 18, 2, '0s', '13s'], [78, 12, 1, '-3s', '16s'], [34, 32, 2, '-7s', '15s'],
  [62, 46, 1, '-2s', '18s'], [88, 62, 2, '-9s', '14s'], [20, 72, 1, '-5s', '17s'],
  [50, 84, 2, '-11s', '16s'], [72, 88, 1, '-6s', '19s'], [8, 52, 1, '-1s', '15s'],
]

export default function Backdrop() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <div className="page-canvas absolute inset-0" />
      <div className="absolute inset-0 bg-grid" />
      {ORBS.map((o) => (
        <div
          key={o.key}
          style={{ ...o.style, animationDuration: o.dur, animationDelay: o.delay }}
          className={`absolute rounded-full blur-[110px] ${o.pos} ${o.motion}`}
        />
      ))}
      <div className="absolute inset-0 hidden sm:block">
        {PARTICLES.map(([left, top, size, delay, duration], i) => (
          <span
            key={i}
            style={{ left: `${left}%`, top: `${top}%`, width: size, height: size, animationDelay: delay, animationDuration: duration }}
            className="absolute rounded-full bg-fg/[0.14] animate-particle"
          />
        ))}
      </div>
      <div className="absolute inset-0 bg-vignette" />
    </div>
  )
}
