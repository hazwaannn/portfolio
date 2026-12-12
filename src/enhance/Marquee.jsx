import { motion, useAnimationFrame, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform, useVelocity } from 'framer-motion'
import { useI18n } from '../i18n/LanguageProvider'
// Running text tanpa jeda; kecepatan bertambah saat user scroll cepat
export default function Marquee({ dir = 1, outline = false, speed = 3 }) {
  const { t } = useI18n()
  const TEXT = t.marquee
  const reduce = useReducedMotion()
  const x = useMotionValue(0)
  const { scrollY } = useScroll()
  const vel = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 })
  useAnimationFrame((_, d) => {
    if (reduce) return
    const boost = 1 + Math.min(Math.abs(vel.get()) / 300, 4)
    let v = x.get() - dir * speed * boost * (d / 1000)
    if (v <= -50) v += 50
    if (v > 0) v -= 50
    x.set(v)
  })
  const tx = useTransform(x, (v) => `${v}%`)
  const style = outline ? { WebkitTextStroke: '1px rgb(var(--fg))', color: 'transparent' } : undefined
  return (
    <div aria-hidden className="overflow-hidden border-y border-line/10 py-4 md:py-6">
      <motion.div style={{ x: tx, ...style }} className="flex w-max whitespace-nowrap font-display text-4xl font-semibold uppercase tracking-tight md:text-6xl">
        <span>{TEXT.repeat(2)}</span><span>{TEXT.repeat(2)}</span>
      </motion.div>
    </div>
  )
}
