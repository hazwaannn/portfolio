import { useEffect, useState } from 'react'
import { motion, useScroll, useSpring } from 'framer-motion'
import { navLinks, profile } from '../data/config'
import FloatingNav from './FloatingNav'
import MobileNav from './MobileNav'
import ThemeToggle from './ThemeToggle'
import LanguageToggle from './LanguageToggle'
import { useI18n } from '../i18n/LanguageProvider'
import { goTo } from '../utils'

const EASE = [0.16, 1, 0.3, 1]

export default function Navbar() {
  const { t } = useI18n()
  const [active, setActive] = useState('home')
  const { scrollYProgress } = useScroll()
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 25 })

  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' },
    )
    const observe = () => {
      navLinks.forEach((l) => {
        const el = document.getElementById(l.id)
        if (el) io.observe(el)
      })
    }
    observe()
    // Hero di-remount setelah loader (key berubah), jadi #home perlu diamati ulang.
    const main = document.querySelector('main')
    const mo = main ? new MutationObserver(observe) : null
    mo?.observe(main, { childList: true })
    return () => {
      io.disconnect()
      mo?.disconnect()
    }
  }, [])

  return (
    <>
      <header className="nav-scrim fixed inset-x-0 top-0 isolate z-50 pt-[env(safe-area-inset-top)]">
        <motion.div style={{ scaleX: progress }} className="absolute inset-x-0 top-0 h-[2px] origin-left bg-violet" />
        <nav aria-label={t.navAria} className="mx-auto flex h-14 max-w-6xl items-center justify-between px-5 md:h-[76px] md:px-10">
          <motion.button
            type="button"
            onClick={() => goTo('home')}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: EASE }}
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            className="group relative font-display text-lg font-bold tracking-tight after:absolute after:-inset-2 after:content-['']"
          >
            <span className="inline-block rounded px-1 py-0.5 transition-colors group-hover:bg-fg/[0.06]">
              {profile.initials}<span className="text-violet">.</span>
            </span>
            <motion.span
              aria-hidden
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ delay: 0.45, duration: 0.6, ease: EASE }}
              className="absolute bottom-0 left-1 h-px w-7 origin-left bg-violet"
            />
          </motion.button>

          <FloatingNav active={active} />

          <div className="flex items-center gap-2">
            <LanguageToggle />
            <ThemeToggle />
          </div>
        </nav>
      </header>
      <MobileNav active={active} />
    </>
  )
}
