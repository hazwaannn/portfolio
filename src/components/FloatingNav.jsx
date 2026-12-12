import { Award, BriefcaseBusiness, Home, Layers3, Mail, User } from 'lucide-react'
import Dock from './reactbits/Dock'
import useTheme from '../hooks/useTheme'
import { useI18n } from '../i18n/LanguageProvider'
import { navLinks } from '../data/config'
import { goTo } from '../utils'

const ICONS = [Home, User, Layers3, BriefcaseBusiness, Award, Mail]

// React Bits Dock dipakai sebagai navigasi atas di desktop/tablet.
// Toggle tema ada di kanan navbar; mobile tetap memakai menu hamburger.
export default function FloatingNav({ active }) {
  const [theme] = useTheme()
  const { t } = useI18n()
  const items = navLinks.map((link, i) => {
    const Icon = ICONS[i] || Home
    return {
      label: t.nav[link.id],
      icon: <Icon size={17} strokeWidth={1.8} />,
      active: active === link.id,
      onClick: () => goTo(link.id),
    }
  })
  return (
    <div className="pointer-events-auto hidden md:block">
      <Dock
        items={items}
        position="top"
        theme={theme}
        baseItemSize={38}
        magnification={54}
        panelHeight={50}
        gap={4}
        accentColor="rgb(var(--violet))"
        badgeColor="rgb(var(--violet))"
        label={t.navAria}
        className="!pointer-events-auto"
      />
    </div>
  )
}
