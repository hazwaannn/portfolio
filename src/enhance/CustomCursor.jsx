import { useEffect, useState } from 'react'
import { motion, useMotionValue, useSpring } from 'framer-motion'
// Kursor tambahan (kursor asli tetap tampil); membesar di atas elemen interaktif
export default function CustomCursor() {
  const [on, setOn] = useState(false)
  const [big, setBig] = useState(false)
  const x = useMotionValue(-100), y = useMotionValue(-100)
  const rx = useSpring(x, { stiffness: 220, damping: 26 }), ry = useSpring(y, { stiffness: 220, damping: 26 })
  useEffect(() => {
    if (!matchMedia('(pointer: fine)').matches || window.self !== window.top) return
    setOn(true)
    const m = (e) => { x.set(e.clientX); y.set(e.clientY); setBig(!!e.target.closest?.('a,button,input,textarea')) }
    addEventListener('mousemove', m)
    return () => removeEventListener('mousemove', m)
  }, [x, y])
  if (!on) return null
  return (
    <>
      <motion.div aria-hidden style={{ x: rx, y: ry }} animate={{ scale: big ? 1.8 : 1 }} className="pointer-events-none fixed left-0 top-0 z-[90] -ml-4 -mt-4 h-8 w-8 rounded-full border border-white mix-blend-difference" />
      <motion.div aria-hidden style={{ x, y }} className="pointer-events-none fixed left-0 top-0 z-[90] -ml-[3px] -mt-[3px] h-1.5 w-1.5 rounded-full bg-white mix-blend-difference" />
    </>
  )
}
