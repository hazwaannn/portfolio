import { useEffect, useState } from 'react'
import { Award, BriefcaseBusiness, Home, Layers3, Mail, User } from 'lucide-react'
import { navLinks } from '../data/config'
import { useI18n } from '../i18n/LanguageProvider'
import { goTo } from '../utils'

const ICONS = [Home, User, Layers3, BriefcaseBusiness, Award, Mail]
const isField = (el) => !!el?.closest?.('input, textarea, select')

// Bottom navigation khusus HP. Desktop tetap memakai Dock di navbar.
export default function MobileNav({ active }) {
  const { t } = useI18n()
  const [typing, setTyping] = useState(false)

  // Saat keyboard HP terbuka (ada field fokus), nav menyingkir agar input tidak tertutup.
  useEffect(() => {
    const onIn = (e) => { if (isField(e.target)) setTyping(true) }
    const onOut = () => setTimeout(() => setTyping(isField(document.activeElement)), 0)
    document.addEventListener('focusin', onIn)
    document.addEventListener('focusout', onOut)
    return () => {
      document.removeEventListener('focusin', onIn)
      document.removeEventListener('focusout', onOut)
    }
  }, [])

  return (
    <nav
      data-mobile-nav
      aria-label={t.mobileNavAria}
      className={`mobile-nav fixed inset-x-0 bottom-0 z-40 px-3 md:hidden ${typing ? 'is-typing' : ''}`}
    >
      <div className="mx-auto mb-[max(0.5rem,env(safe-area-inset-bottom))] flex max-w-md items-stretch gap-0.5 rounded-2xl border border-line/10 bg-panel/85 p-1.5 shadow-[0_20px_44px_-20px_rgba(0,0,0,0.65)] backdrop-blur-xl">
        {navLinks.map((link, i) => {
          const Icon = ICONS[i] || Home
          const isActive = active === link.id
          return (
            <button
              key={link.id}
              type="button"
              onClick={() => goTo(link.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex min-h-[52px] flex-1 flex-col items-center justify-center gap-1 rounded-xl py-1.5 text-[10px] font-medium leading-none transition-[color,background-color,transform] duration-200 active:scale-95 ${
                isActive ? 'bg-violet/10 text-fg' : 'text-muted'
              }`}
            >
              <Icon
                size={18}
                strokeWidth={isActive ? 2.2 : 1.8}
                className={isActive ? 'text-violet' : 'text-muted'}
                aria-hidden
              />
              <span className="leading-none">{t.navShort[link.id]}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
