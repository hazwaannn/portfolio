import { motion, useReducedMotion } from 'framer-motion'

// variant: 'mask' (default) | 'blur' (blur-to-sharp)
// by: 'word' (default) | 'char' (huruf per huruf, stagger)
const EASE = [0.16, 1, 0.3, 1]

export default function Split({ text, className = '', delay = 0, inView = false, variant = 'mask', by = 'word' }) {
  const reduce = useReducedMotion()
  const mask = variant === 'mask'
  const from = mask ? { y: '115%' } : { opacity: 0, y: 12, filter: 'blur(10px)' }
  const to = mask ? { y: 0 } : { opacity: 1, y: 0, filter: 'blur(0px)' }
  const trigger = inView ? { whileInView: to, viewport: { once: true, amount: 0.6 } } : { animate: to }

  return (
    <span className={className} aria-label={text}>
      {text.split(' ').map((w, i) => (
        <span key={i} aria-hidden className="inline-block whitespace-nowrap">
          {(by === 'char' ? [...w] : [w]).map((u, j) => (
            <span key={j} className={`inline-block pb-[0.1em] align-bottom ${mask ? 'overflow-hidden' : ''}`}>
              <motion.span
                className="inline-block"
                initial={reduce ? false : from}
                {...trigger}
                transition={{ duration: 0.9, delay: delay + i * 0.055 + j * 0.028, ease: EASE }}
              >
                {u}
              </motion.span>
            </span>
          ))}
        </span>
      )).reduce((acc, el, i) => (i ? [...acc, ' ', el] : [el]), [])}
    </span>
  )
}
