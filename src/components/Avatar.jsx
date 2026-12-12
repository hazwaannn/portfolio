import { profile } from '../data/config'
import { useI18n } from '../i18n/LanguageProvider'
export default function Avatar({ className = '' }) {
  const { t, fill } = useI18n()
  const label = fill(t.about.photoAlt, { name: profile.name })
  if (profile.avatar) return <img src={profile.avatar} alt={label} loading="lazy" className={`object-cover ${className}`} />
  return (
    <div role="img" aria-label={label} className={`grid place-items-center border border-line/15 bg-panel ${className}`}>
      <span className="font-display text-5xl font-bold text-violet/80">{profile.initials}</span>
    </div>
  )
}
