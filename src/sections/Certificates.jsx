import { motion } from 'framer-motion'
import { ArrowUpRight, Award } from 'lucide-react'
import Section from '../components/Section'
import { certificates } from '../data/config'
import { useI18n } from '../i18n/LanguageProvider'

const EASE = [0.16, 1, 0.3, 1]

export default function Certificates() {
  const { t, fill } = useI18n()
  const empty = certificates.length === 0

  return (
    <Section id="certificates" index="04" title={t.certificates.title} kicker={empty ? t.certificates.kickerEmpty : t.certificates.kicker}>
      {empty ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.75, ease: EASE }}
          className="bento-card p-6 md:p-10"
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="grid h-14 w-14 place-items-center rounded-xl border border-line/10 bg-bg/40">
              <Award size={22} className="text-violet" />
            </div>
            <span className="label">{t.certificates.inProgress}</span>
          </div>
          <h3 className="mt-8 max-w-2xl font-display text-2xl font-medium leading-snug tracking-tight md:text-4xl">
            {t.certificates.emptyTitle}
          </h3>
          <p className="mt-4 max-w-2xl text-muted">
            {t.certificates.emptyDesc}
          </p>
          <div className="rule my-8" />
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {t.certificates.goals.map((g) => (
              <li key={g.title} className="rounded-xl border border-line/10 bg-bg/30 p-4">
                <p className="font-display text-lg font-medium">{g.title}</p>
                <p className="mt-1 text-sm text-muted">{g.note}</p>
              </li>
            ))}
          </ul>
        </motion.div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {certificates.map((c, i) => (
            <motion.article
              key={c.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ delay: i * 0.07, duration: 0.75, ease: EASE }}
              className="bento-card group flex flex-col justify-between p-6 md:p-8"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="grid h-14 w-14 place-items-center rounded-xl border border-line/10 bg-bg/40 transition-colors duration-500 group-hover:border-violet/40">
                  <Award size={22} className="text-muted transition-colors duration-300 group-hover:text-violet" />
                </div>
                <span className="label">0{i + 1}</span>
              </div>
              <div className="mt-10">
                <h3 className="font-display text-xl font-medium leading-snug tracking-tight md:text-2xl">{c.title}</h3>
                <p className="label mt-3 !tracking-wider">{c.issuer} · {c.date}</p>
              </div>
              <div className="rule my-6" />
              <a href={c.verify} target="_blank" rel="noreferrer" className="ulink inline-flex w-fit items-center gap-1 text-sm text-muted transition-colors hover:text-fg" aria-label={fill(t.certificates.verifyAria, { title: c.title })}>
                {t.certificates.verify} <ArrowUpRight size={14} />
              </a>
            </motion.article>
          ))}
        </div>
      )}
    </Section>
  )
}
