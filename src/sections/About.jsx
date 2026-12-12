import { motion } from 'framer-motion'
import { CheckCircle2, FileJson } from 'lucide-react'
import Section from '../components/Section'
import Avatar from '../components/Avatar'
import { hobbies } from '../data/config'
import { useI18n } from '../i18n/LanguageProvider'

const EASE = [0.16, 1, 0.3, 1]

export default function About() {
  const { t, fill } = useI18n()
  const entries = Object.entries(t.about.json.entries)
  const lineCount = entries.length + 2

  return (
    <Section id="about" index="01" title={t.about.title} kicker={t.about.kicker}>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-12 md:gap-5">
        <motion.div
          initial={{ clipPath: 'inset(100% 0 0 0)', filter: 'blur(12px)' }}
          whileInView={{ clipPath: 'inset(0% 0 0 0)', filter: 'blur(0px)' }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 1.05, ease: EASE }}
          className="bento-card p-2 md:col-span-5 md:row-span-2"
        >
          <motion.div whileHover={{ scale: 1.025 }} transition={{ type: 'spring', stiffness: 180, damping: 20 }} className="h-full overflow-hidden rounded-[1.1rem]">
            <Avatar className="aspect-[4/5] h-full w-full rounded-[1.1rem] md:aspect-auto" />
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.8, ease: EASE }}
          className="bento-card flex flex-col justify-between p-7 md:col-span-7 md:p-10"
        >
          <span className="label !text-violet">{t.about.principle}</span>
          <blockquote className="mt-10 border-l-2 border-violet pl-5 font-display text-2xl leading-snug text-balance md:mt-14 md:text-4xl">
            {t.about.quote}
          </blockquote>
          <p className="mt-8 max-w-md text-sm leading-relaxed text-muted md:mt-10">{t.about.intro}</p>
        </motion.div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:col-span-7">
          {t.about.facts.map(([k, v], i) => (
            <motion.div
              key={k}
              initial={{ opacity: 0, y: 16, filter: 'blur(6px)' }}
              whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              viewport={{ once: true, amount: 0.5 }}
              transition={{ delay: i * 0.07, duration: 0.7, ease: EASE }}
              className="bento-card group p-6 md:p-7"
            >
              <span className="label !text-violet">0{i + 1}</span>
              <h3 className="mt-5 font-display text-lg font-medium transition-transform duration-500 group-hover:translate-x-1 md:text-xl">{k}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{v}</p>
            </motion.div>
          ))}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:mt-5 lg:grid-cols-12 lg:gap-5">
        {/* Hobi */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.75, ease: EASE }}
          className="bento-card order-1 min-w-0 p-6 md:p-7 lg:order-2 lg:col-span-7"
        >
          <div className="mb-5 flex items-end justify-between gap-3 border-b border-line/10 pb-4">
            <div>
              <span className="label !text-violet">{t.about.hobbies.label}</span>
              <h3 className="mt-1.5 font-display text-xl font-semibold tracking-tight md:text-2xl">{t.about.hobbies.title}</h3>
            </div>
            <span className="label shrink-0 !text-[10px]">{t.about.hobbies.count}</span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {hobbies.map(({ id, icon: Icon }, i) => {
              const { label, note } = t.about.hobbies.items[id] || {}
              return (
              <motion.div
                key={id}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.5 }}
                transition={{ delay: i * 0.06, duration: 0.6, ease: EASE }}
                className="group flex min-w-0 items-center gap-3.5 rounded-xl border border-line/10 bg-card/40 p-3.5 transition-colors duration-300 hover:border-violet/40 hover:bg-card/70 md:p-4"
              >
                <span aria-hidden="true" className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-line/10 bg-line/5 text-violet transition-colors duration-300 group-hover:bg-violet/10">
                  <Icon size={18} strokeWidth={1.8} />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium text-fg">{label}</span>
                  <span className="mt-0.5 block truncate font-mono text-[10px] uppercase tracking-[0.14em] text-muted">{note}</span>
                </span>
              </motion.div>
              )
            })}
          </div>
        </motion.div>

        {/* profil.json */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ delay: 0.08, duration: 0.75, ease: EASE }}
          className="order-2 flex min-w-0 flex-col overflow-hidden rounded-[1.25rem] border border-line/10 bg-bg shadow-[var(--shadow-card)] transition-colors duration-300 lg:order-1 lg:col-span-5"
        >
          <div className="flex items-center gap-3 border-b border-line/10 bg-card px-4 py-3">
            <span className="flex shrink-0 items-center gap-1.5" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F57]/80" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#FEBC2E]/80" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#28C840]/80" />
            </span>
            <span className="ml-0.5 inline-flex min-w-0 items-center gap-1.5 font-mono text-[11px] text-muted">
              <FileJson size={12} className="shrink-0 text-violet" aria-hidden="true" />
              <span className="truncate">{t.about.json.fileName}</span>
            </span>
            <span className="ml-auto inline-flex shrink-0 items-center gap-1.5 rounded-full border border-cyan/25 bg-cyan/10 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.16em] text-cyan">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan opacity-70" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-cyan" />
              </span>
              {t.about.json.live}
            </span>
          </div>

          <div className="flex-1 overflow-x-auto bg-bg px-3 py-4 md:px-4">
            <div className="min-w-max font-mono text-[11.5px] leading-7 md:text-xs">
              <div className="flex gap-3">
                <span className="w-4 shrink-0 select-none text-right tabular-nums text-muted/40">1</span>
                <span className="whitespace-pre text-muted/70">{'{'}</span>
              </div>
              {entries.map(([key, value], i) => (
                <div key={key} className="flex gap-3">
                  <span className="w-4 shrink-0 select-none text-right tabular-nums text-muted/40">{i + 2}</span>
                  <span className="whitespace-pre">
                    {'  '}
                    <span className="text-violet">&quot;{key}&quot;</span>
                    <span className="text-muted/60">: </span>
                    <span className="text-cyan">&quot;{value}&quot;</span>
                    {i < entries.length - 1 && <span className="text-muted/60">,</span>}
                  </span>
                </div>
              ))}
              <div className="flex gap-3">
                <span className="w-4 shrink-0 select-none text-right tabular-nums text-muted/40">{lineCount}</span>
                <span className="whitespace-pre text-muted/70">{'}'}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-line/10 bg-card px-4 py-2.5 font-mono text-[10px] text-muted">
            <span className="inline-flex items-center gap-1.5 text-cyan">
              <CheckCircle2 size={12} aria-hidden="true" /> {t.about.json.valid}
            </span>
            <span className="truncate">{fill(t.about.json.encoding, { n: lineCount })}</span>
          </div>
        </motion.div>
      </div>
    </Section>
  )
}
