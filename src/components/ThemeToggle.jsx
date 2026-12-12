import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Moon, Sun } from 'lucide-react'
import useTheme from '../hooks/useTheme'
import { useI18n } from '../i18n/LanguageProvider'

const EASE = [0.16, 1, 0.3, 1]

// Toggle tema modern: ikon berputar + fade saat berpindah, state dipakai bareng.
export default function ThemeToggle({ className = '' }) {
  const [theme, toggle] = useTheme()
  const { t } = useI18n()
  const reduce = useReducedMotion()
  const isLight = theme === 'light'

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={isLight ? t.theme.toDark : t.theme.toLight}
      title={isLight ? t.theme.lightTitle : t.theme.darkTitle}
      aria-pressed={isLight}
      className={`group relative grid h-11 w-11 place-items-center overflow-hidden rounded-full border border-line/15 bg-card/60 text-fg transition-colors duration-300 hover:border-violet/40 hover:bg-violet/10 md:h-10 md:w-10 ${className}`}
    >
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_120%,rgb(var(--violet)/0.18),transparent_70%)] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
      />
      <AnimatePresence initial={false}>
        <motion.span
          key={theme}
          initial={reduce ? false : { opacity: 0, rotate: -90, scale: 0.55 }}
          animate={{ opacity: 1, rotate: 0, scale: 1 }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, rotate: 90, scale: 0.55 }}
          transition={{ duration: reduce ? 0 : 0.3, ease: EASE }}
          className="absolute inset-0 grid place-items-center"
        >
          {isLight ? <Sun size={18} strokeWidth={1.8} /> : <Moon size={18} strokeWidth={1.8} />}
        </motion.span>
      </AnimatePresence>
    </button>
  )
}
