import { useEffect, useState } from 'react'
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion, useTransform } from 'framer-motion'
import { profile } from '../data/config'

// Transisi pembuka yang halus: progress pakai MotionValue (tanpa re-render tiap frame).
const EASE = [0.16, 1, 0.3, 1]
const letter = {
  hidden: { opacity: 0, y: '0.35em', filter: 'blur(8px)', scale: 0.94 },
  show: { opacity: 1, y: 0, filter: 'blur(0px)', scale: 1, transition: { duration: 0.75, ease: EASE } },
}

export default function Loader({ onDone }) {
  const reduce = useReducedMotion()
  const skip = reduce || window.self !== window.top
  const [show, setShow] = useState(!skip)
  const progress = useMotionValue(0)
  const counter = useTransform(progress, (v) => String(Math.round(v * 100)).padStart(3, '0'))
  const barScale = useTransform(progress, (v) => Math.max(v, 0.015))

  useEffect(() => {
    if (skip) { onDone?.(); return }
    if (!show) return

    document.body.style.overflow = 'hidden'
    let finish
    const controls = animate(progress, 1, {
      duration: 0.95,
      ease: EASE,
      onComplete: () => { finish = setTimeout(() => setShow(false), 140) },
    })

    return () => {
      controls.stop()
      clearTimeout(finish)
      document.body.style.overflow = ''
    }
  }, [skip, show])

  return (
    <AnimatePresence onExitComplete={onDone}>
      {show && (
        <motion.div
          exit={{ y: '-100%' }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-bg"
          aria-hidden
        >
          <div aria-hidden className="pointer-events-none absolute h-64 w-64 rounded-full bg-violet/10 blur-3xl" />
          <motion.div
            initial="hidden"
            animate="show"
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25 }}
            variants={{ hidden: {}, show: { transition: { delayChildren: 0.12, staggerChildren: 0.09 } } }}
            className="relative flex items-end font-display text-7xl font-bold tracking-tighter"
          >
            {[...profile.initials].map((char, i) => (
              <motion.span key={`${char}-${i}`} variants={letter} className="inline-block">{char}</motion.span>
            ))}
            <motion.span variants={letter} className="inline-block text-violet">.</motion.span>
          </motion.div>
          <motion.span className="label relative mt-5 tabular-nums">{counter}</motion.span>
          <div className="absolute inset-x-0 bottom-0 h-[2px] bg-line/10">
            <motion.div style={{ scaleX: barScale }} className="h-full origin-left bg-gradient-to-r from-violet via-blue to-cyan" />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
