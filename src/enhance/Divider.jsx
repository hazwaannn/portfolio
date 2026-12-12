import { motion } from 'framer-motion'

// Garis dekoratif yang "tergambar" saat masuk viewport.
// Arah diganti per pemakaian supaya transisi antar section tidak terasa sama.
export default function Divider({ align = 'right' }) {
  const fromLeft = align === 'left'
  return (
    <div aria-hidden className="mx-auto max-w-6xl px-5 md:px-10">
      <div className="relative h-px">
        <motion.span
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true, amount: 1 }}
          transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
          className={`absolute inset-0 bg-line/25 ${fromLeft ? 'origin-right' : 'origin-left'}`}
        />
        <motion.span
          initial={{ opacity: 0, scale: 0 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, amount: 1 }}
          transition={{ delay: 1.05, type: 'spring', stiffness: 320, damping: 18 }}
          className={`absolute -top-[3px] h-[7px] w-[7px] rotate-45 bg-violet ${fromLeft ? 'left-0' : 'right-0'}`}
        />
      </div>
    </div>
  )
}
