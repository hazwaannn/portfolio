import { motion } from 'framer-motion'
import Section from '../components/Section'
import { stack } from '../data/config'
import { useI18n } from '../i18n/LanguageProvider'

const SPANS = ['lg:col-span-5', 'lg:col-span-4', 'lg:col-span-3', 'lg:col-span-6', 'lg:col-span-6']
const EASE = [0.16, 1, 0.3, 1]

export default function Stack() {
  const { t } = useI18n()
  return (
    <Section id="stack" index="02" title={t.stack.title} kicker={t.stack.kicker}>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-12">
        {stack.map((g, gi) => (
          <motion.article
            key={g.cat}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ delay: gi * 0.06, duration: 0.75, ease: EASE }}
            className={`bento-card p-6 md:p-8 ${SPANS[gi] || 'lg:col-span-6'}`}
          >
            <div className="flex items-baseline justify-between gap-3 border-b border-line/10 pb-4">
              <h3 className="font-display text-xl font-semibold tracking-tight md:text-2xl">{t.stack.groups[g.cat] || g.cat}</h3>
              <span className="label">0{gi + 1}</span>
            </div>
            <ul className="mt-3">
              {g.items.map(({ name, icon: Icon }, i) => (
                <motion.li
                  key={name}
                  initial="rest"
                  whileHover="hover"
                  className="group relative flex items-center gap-4 py-4"
                >
                  <motion.span
                    variants={{ rest: { scaleX: 0 }, hover: { scaleX: 1, transition: { duration: 0.55, ease: EASE } } }}
                    className="absolute inset-x-0 top-0 h-px origin-left bg-violet/50"
                  />
                  <Icon className="shrink-0 text-2xl text-muted transition-colors duration-300 group-hover:text-violet" aria-hidden />
                  <span className="font-display text-lg font-medium transition-transform duration-500 group-hover:translate-x-1 md:text-xl">{name}</span>
                  <span className="ml-auto hidden text-right text-sm text-muted sm:block">{t.stack.desc[name]}</span>
                  <span className="label ml-auto sm:hidden">0{i + 1}</span>
                </motion.li>
              ))}
            </ul>
          </motion.article>
        ))}
      </div>
    </Section>
  )
}
