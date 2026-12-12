import { motion } from 'framer-motion'
import Split from './Split'
import { useI18n } from '../i18n/LanguageProvider'

const EASE = [0.16, 1, 0.3, 1]

export default function Section({ id, index, title, kicker, children, className = '' }) {
  const { t } = useI18n()
  const dir = Number(index) % 2 === 0 ? -14 : 14
  return (
    <section id={id} className={`relative scroll-mt-2 px-5 py-16 md:px-10 md:py-28 ${className}`}>
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex flex-col gap-3 border-b border-line/10 pb-5 md:mb-16 md:flex-row md:items-end md:justify-between md:gap-5 md:pb-6">
          <div>
            {kicker && (
              <motion.span
                initial={{ opacity: 0, x: dir }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.8 }}
                transition={{ duration: 0.7, ease: EASE }}
                className="label mb-2 block !text-violet md:mb-3"
              >
                // {kicker}
              </motion.span>
            )}
            <h2 className="font-display text-[2rem] font-semibold tracking-tight md:text-6xl"><Split text={title} inView /></h2>
          </div>
          <motion.span
            initial={{ opacity: 0, x: -dir }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.8 }}
            transition={{ duration: 0.7, delay: 0.1, ease: EASE }}
            className="label flex items-center gap-3 md:justify-end"
          >
            <span className="h-px w-10 bg-line/30" />{index} / {t.nav[id] || id}
          </motion.span>
        </div>
        {children}
      </div>
    </section>
  )
}
