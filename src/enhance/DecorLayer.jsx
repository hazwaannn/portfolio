import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'

// Tiap simbol punya ritme berbeda supaya dekorasi tidak terasa berulang.
const ITEMS = [
  ['{ }', 8, 14, -220, 'animate-float', '7s', '0s', 'text-5xl', 'text-fg/[0.055]'],
  ['</>', 86, 24, -380, 'animate-sway', '9s', '-2s', 'text-4xl', 'text-fg/[0.045]'],
  ['=>', 14, 50, -160, 'animate-drift', '11s', '-5s', 'text-3xl', 'text-fg/[0.06]'],
  ['01', 80, 60, -300, 'animate-orbit', '14s', '-8s', 'text-5xl', 'text-fg/[0.04]'],
  ['[ ]', 6, 78, -240, 'animate-sway', '10s', '-3s', 'text-4xl', 'text-fg/[0.05]'],
  ['#', 48, 38, -340, 'animate-float', '8s', '-6s', 'text-3xl', 'text-fg/[0.045]'],
  ['*', 92, 88, -140, 'animate-drift', '12s', '-10s', 'text-4xl', 'text-fg/[0.055]'],
]

function Item({ data }) {
  const [s, l, t, amt, motionClass, duration, delay, size, color] = data
  const { scrollYProgress } = useScroll()
  const y = useTransform(scrollYProgress, [0, 1], [0, amt])
  return (
    <motion.span style={{ left: `${l}%`, top: `${t}%`, y }} className={`absolute font-mono ${size} ${color}`}>
      <span className={`inline-block ${motionClass}`} style={{ animationDuration: duration, animationDelay: delay }}>{s}</span>
    </motion.span>
  )
}

// Dekorasi mengambang + parallax; di belakang konten, tidak bisa diklik.
export default function DecorLayer() {
  const reduce = useReducedMotion()
  if (reduce) return null
  return <div aria-hidden className="pointer-events-none fixed inset-0 z-0 overflow-hidden">{ITEMS.map((d) => <Item key={d[0]} data={d} />)}</div>
}
