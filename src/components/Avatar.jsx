import { profile } from '../data/config'
export default function Avatar({ className = '' }) {
  if (profile.avatar) return <img src={profile.avatar} alt={`Foto ${profile.name}`} loading="lazy" className={`object-cover ${className}`} />
  return (
    <div role="img" aria-label={`Foto profil ${profile.name}`} className={`grid place-items-center border border-line/15 bg-panel ${className}`}>
      <span className="font-display text-5xl font-bold text-violet/80">{profile.initials}</span>
    </div>
  )
}
