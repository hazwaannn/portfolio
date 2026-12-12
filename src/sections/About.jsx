import { motion } from 'framer-motion'
import Section from '../components/Section'
import Avatar from '../components/Avatar'
import { profile } from '../data/config'

const EASE = [0.16, 1, 0.3, 1]

export default function About() {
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
    </Section>
  )
}
