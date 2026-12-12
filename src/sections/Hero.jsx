import { motion } from 'framer-motion'
import { ArrowDown, ArrowUpRight } from 'lucide-react'
import { profile } from '../data/config'
import BlurText from '../components/reactbits/BlurText'
import SplitText from '../components/reactbits/SplitText'
import Magnetic from '../components/Magnetic'
import HeroLanyard from '../components/Lanyard/HeroLanyard'
import useTyping from '../hooks/useTyping'
import AuroraBackdrop from '../enhance/AuroraBackdrop'
import { useI18n } from '../i18n/LanguageProvider'
import { goTo } from '../utils'

const EASE = [0.16, 1, 0.3, 1]

export default function Hero() {
  const { t } = useI18n()
  const role = useTyping(t.hero.roles)
  return (
    <section id="home" className="relative flex min-h-[100svh] flex-col justify-center overflow-hidden px-5 pb-12 pt-[calc(5.5rem+env(safe-area-inset-top))] md:min-h-screen md:px-10 md:pb-10 md:pt-24">
      <AuroraBackdrop />
      <div aria-hidden className="pointer-events-none absolute -left-24 top-16 h-72 w-72 rounded-full bg-violet/10 blur-3xl" />
      <div aria-hidden className="pointer-events-none absolute -right-16 bottom-10 h-64 w-64 rounded-full bg-cyan/10 blur-3xl" />
      <div className="relative mx-auto grid w-full max-w-6xl items-center gap-8 md:grid-cols-[1.45fr_1fr] md:gap-10 lg:grid-cols-[1.35fr_1fr]">
        <div>
          <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15, duration: 0.7, ease: [0.16, 1, 0.3, 1] }} className="label mb-4 !text-cyan md:mb-5">{t.hero.welcome}</motion.p>
          <h1 className="font-display text-[clamp(2.5rem,8vw,7rem)] font-bold leading-[0.94] tracking-tighter">
            <SplitText
              text={profile.name}
              tag="span"
              splitType="chars"
              trigger="load"
              effect="rise"
              mask
              delay={26}
              duration={1.05}
              textAlign="left"
              className="!inline-block"
            />
          </h1>
          <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55, duration: 0.7, ease: EASE }} className="mt-4 h-7 font-mono text-[15px] text-violet md:mt-5 md:text-base">{role}<span className="animate-blink">_</span></motion.p>
          <BlurText
            text={t.hero.headline}
            trigger="load"
            animateBy="words"
            delay={90}
            stepDuration={0.5}
            blur={8}
            distance={24}
            className="mt-4 max-w-md text-base leading-snug sm:mt-5 sm:text-lg"
          />
          <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.85, duration: 0.8, ease: [0.16, 1, 0.3, 1] }} className="mt-3 max-w-md text-sm leading-relaxed text-muted md:mt-3">{t.hero.intro}</motion.p>
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1, duration: 0.8, ease: [0.16, 1, 0.3, 1] }} className="mt-7 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap">
            <Magnetic><button className="btn-solid w-full justify-center sm:w-auto" onClick={() => goTo('projects')}>{t.hero.ctaWork} <ArrowUpRight size={16} /></button></Magnetic>
            <Magnetic><button className="btn-line w-full justify-center sm:w-auto" onClick={() => goTo('contact')}>{t.hero.ctaContact}</button></Magnetic>
          </motion.div>
        </div>
        <motion.div initial={{ opacity: 0, y: 18, scale: 0.985 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ delay: 0.45, duration: 0.95, ease: [0.16, 1, 0.3, 1] }} className="relative mx-auto h-[360px] w-full max-w-[300px] sm:h-[480px] sm:max-w-[340px] md:h-[620px] md:max-w-none">
          <div aria-hidden className="hero-glow pointer-events-none absolute inset-0" />
          <div className="relative h-full w-full">
            <HeroLanyard />
          </div>
          <div className="pointer-events-none absolute inset-x-2 bottom-2 z-20 flex items-center justify-between">
            <span className="label !text-[9px]">{t.hero.drag}</span>
            <span className="label !text-[9px]">{t.hero.flip}</span>
          </div>
        </motion.div>
      </div>
      <motion.dl initial="hidden" animate="show" variants={{ hidden: {}, show: { transition: { delayChildren: 1.05, staggerChildren: 0.08 } } }} className="relative mx-auto mt-10 grid w-full max-w-6xl grid-cols-2 gap-4 border-t border-line/10 pt-5 md:mt-12 md:grid-cols-4 md:gap-6 md:pt-6">
        {[[t.hero.stats.role, t.hero.role], [t.hero.stats.location, t.hero.location], [t.hero.stats.status, t.hero.status]].map(([k, v]) => (
          <motion.div key={k} variants={{ hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } } }}>
            <dt className="label">{k}</dt><dd className="mt-1 text-sm">{v}</dd>
          </motion.div>
        ))}
        <motion.button variants={{ hidden: { opacity: 0, x: 10 }, show: { opacity: 1, x: 0, transition: { duration: 0.6, ease: EASE } } }} onClick={() => goTo('about')} className="label flex items-center gap-2 justify-self-end hover:text-fg">{t.hero.scroll} <ArrowDown size={14} className="animate-float" /></motion.button>
      </motion.dl>
    </section>
  )
}
