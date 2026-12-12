import { motion } from 'framer-motion'
import { CheckCircle2, FileJson } from 'lucide-react'
import Section from '../components/Section'
import Avatar from '../components/Avatar'
import { hobbies, profile, profileJson } from '../data/config'

const EASE = [0.16, 1, 0.3, 1]

export default function About() {
  const entries = Object.entries(profileJson)
  const lineCount = entries.length + 2

  return (
    <Section id="about" index="01" title="About me" kicker="kenalan dulu">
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
          <span className="label !text-violet">01 — Prinsip</span>
          <blockquote className="mt-10 border-l-2 border-violet pl-5 font-display text-2xl leading-snug text-balance md:mt-14 md:text-4xl">
            {profile.quote}
          </blockquote>
          <p className="mt-8 max-w-md text-sm leading-relaxed text-muted md:mt-10">{profile.intro}</p>
        </motion.div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:col-span-7">
          {profile.facts.map(([k, v], i) => (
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
              <span className="label !text-violet">02 — Hobi</span>
              <h3 className="mt-1.5 font-display text-xl font-semibold tracking-tight md:text-2xl">HOBI</h3>
            </div>
            <span className="label shrink-0 !text-[10px]">04 aktivitas</span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {hobbies.map(({ label, note, icon: Icon }, i) => (
              <motion.div
                key={label}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.5 }}
                transition={{ delay: i * 0.06, duration: 0.6, ease: EASE }}
                className="group flex min-w-0 items-center gap-3.5 rounded-xl border border-white/10 bg-[#141412] p-3.5 transition-colors duration-300 hover:border-[#CEAE76]/40 hover:bg-[#1A1916] md:p-4"
              >
                <span aria-hidden="true" className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-white/10 bg-white/[0.04] text-[#CEAE76] transition-colors duration-300 group-hover:bg-[#CEAE76]/10">
                  <Icon size={18} strokeWidth={1.8} />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium text-[#EDECE8]">{label}</span>
                  <span className="mt-0.5 block truncate font-mono text-[10px] uppercase tracking-[0.14em] text-[#9E9C95]">{note}</span>
                </span>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* profil.json */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ delay: 0.08, duration: 0.75, ease: EASE }}
          className="order-2 flex min-w-0 flex-col overflow-hidden rounded-[1.25rem] border border-white/10 bg-[#0A0A0A] shadow-2xl lg:order-1 lg:col-span-5"
        >
          <div className="flex items-center gap-3 border-b border-white/10 bg-[#121211] px-4 py-3">
            <span className="flex shrink-0 items-center gap-1.5" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F57]/80" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#FEBC2E]/80" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#28C840]/80" />
            </span>
            <span className="ml-0.5 inline-flex min-w-0 items-center gap-1.5 font-mono text-[11px] text-[#B9B6AE]">
              <FileJson size={12} className="shrink-0 text-[#CEAE76]" aria-hidden="true" />
              <span className="truncate">profil.json</span>
            </span>
            <span className="ml-auto inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#9BB3A0]/25 bg-[#9BB3A0]/10 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.16em] text-[#9BB3A0]">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#9BB3A0] opacity-70" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#9BB3A0]" />
              </span>
              Live
            </span>
          </div>

          <div className="flex-1 overflow-x-auto bg-[#0A0A0A] px-3 py-4 md:px-4">
            <div className="min-w-max font-mono text-[11.5px] leading-7 md:text-xs">
              <div className="flex gap-3">
                <span className="w-4 shrink-0 select-none text-right tabular-nums text-[#4B4943]">1</span>
                <span className="whitespace-pre text-[#8E8B83]">{'{'}</span>
              </div>
              {entries.map(([key, value], i) => (
                <div key={key} className="flex gap-3">
                  <span className="w-4 shrink-0 select-none text-right tabular-nums text-[#4B4943]">{i + 2}</span>
                  <span className="whitespace-pre">
                    {'  '}
                    <span className="text-[#CEAE76]">&quot;{key}&quot;</span>
                    <span className="text-[#6F6C65]">: </span>
                    <span className="text-[#9BB3A0]">&quot;{value}&quot;</span>
                    {i < entries.length - 1 && <span className="text-[#6F6C65]">,</span>}
                  </span>
                </div>
              ))}
              <div className="flex gap-3">
                <span className="w-4 shrink-0 select-none text-right tabular-nums text-[#4B4943]">{lineCount}</span>
                <span className="whitespace-pre text-[#8E8B83]">{'}'}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-white/10 bg-[#121211] px-4 py-2.5 font-mono text-[10px] text-[#9E9C95]">
            <span className="inline-flex items-center gap-1.5 text-[#9BB3A0]">
              <CheckCircle2 size={12} aria-hidden="true" /> JSON valid
            </span>
            <span className="truncate">UTF-8 · {lineCount} baris</span>
          </div>
        </motion.div>
      </div>
    </Section>
  )
}
