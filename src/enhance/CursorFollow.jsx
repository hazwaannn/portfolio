import { useRef } from 'react'
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion'
// Gambar bergeser halus mengikuti kursor (terbatas ±8px) + zoom saat hover
export default function CursorFollow({ children, strength = 8, className = '' }) {
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const x = useMotionValue(0), y = useMotionValue(0)
  const sx = useSpring(x, { stiffness: 120, damping: 20 }), sy = useSpring(y, { stiffness: 120, damping: 20 })
  const move = (e) => { const r = ref.current.getBoundingClientRect(); x.set(((e.clientX - r.left) / r.width - 0.5) * strength * 2); y.set(((e.clientY - r.top) / r.height - 0.5) * strength * 2) }
  return (
    <motion.div ref={ref} className={className} whileHover={{ scale: 1.06 }} transition={{ duration: 0.6 }} onMouseMove={reduce ? undefined : move} onMouseLeave={() => { x.set(0); y.set(0) }}>
      <motion.div className={className} style={{ x: sx, y: sy }}>{children}</motion.div>
    </motion.div>
  )
}
