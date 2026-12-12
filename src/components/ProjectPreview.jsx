import { useI18n } from '../i18n/LanguageProvider'

// Preview visual berbeda tiap project.
const Bar = ({ w = 'w-1/2' }) => <i className={`block h-2 rounded-sm bg-fg/15 ${w}`} />
export default function ProjectPreview({ variant, title, image }) {
  const { t, fill } = useI18n()
  const base = 'relative overflow-hidden border border-line/15 bg-card'
  if (image) return (
    <div className="relative h-full w-full overflow-hidden bg-[#0C0C0E]">
      {/* Salinan gambar yang di-blur mengisi seluruh kartu, jadi sudut dan area
          luar gambar ikut berwarna sama seperti gambarnya. */}
      <img
        src={image}
        alt=""
        aria-hidden="true"
        loading="lazy"
        decoding="async"
        className="absolute inset-0 h-full w-full scale-125 object-cover opacity-80 blur-2xl saturate-150"
      />
      <div aria-hidden className="absolute inset-0 bg-gradient-to-br from-black/10 via-black/20 to-black/50" />
      <div className="relative flex h-full w-full items-center justify-center p-3 md:p-4">
        <img
          src={image}
          alt={fill(t.projects.previewAlt, { title })}
          loading="lazy"
          decoding="async"
          className="h-full w-full rounded-xl object-contain shadow-2xl shadow-black/40 transition-transform duration-700 ease-out group-hover:scale-[1.02]"
        />
      </div>
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent" />
    </div>
  )
  if (variant === 'phone') return (
    <div className="relative grid place-items-center bg-panel py-10"><div className="h-80 w-44 rounded-[28px] border-2 border-line/30 bg-card p-3"><div className="mx-auto mb-3 h-1 w-10 rounded bg-fg/20" /><div className="space-y-2"><Bar /><Bar w="w-3/4" /><div className="h-24 rounded bg-violet/20" /><Bar w="w-2/3" /><Bar /></div></div></div>
  )
  if (variant === 'terminal') return (
    <div className={`${base} bg-[#0C0C0E] p-5 font-mono text-xs text-[#c9d1e8]`}><p className="text-[#86efac]">$ php artisan serve</p><p className="mt-2 text-muted">Server running on 127.0.0.1:8000</p><p className="mt-2 text-[#7dd3fc]">GET /api/{title.toLowerCase().replace(' ', '-')} <span className="text-[#86efac]">200</span></p><p className="mt-1 text-[#7dd3fc]">POST /api/items <span className="text-[#86efac]">201</span></p><p className="mt-6 animate-blink text-violet">▍</p><div className="h-24" /></div>
  )
  if (variant === 'split') return (
    <div className={`${base} grid grid-cols-2`}><div className="space-y-2 p-5"><Bar /><Bar w="w-2/3" /><Bar w="w-5/6" /></div><div className="min-h-48 bg-violet/20" /></div>
  )
  return (
    <div className={base}><div className="flex items-center gap-1.5 border-b border-line/10 px-3 py-2">{[0, 1, 2].map((i) => <i key={i} className="h-2 w-2 rounded-full bg-fg/20" />)}</div><div className="space-y-3 p-5"><Bar w="w-1/3" /><div className="h-24 rounded bg-violet/15" /><div className="grid grid-cols-3 gap-3"><i className="h-12 rounded bg-fg/10" /><i className="h-12 rounded bg-fg/10" /><i className="h-12 rounded bg-fg/10" /></div></div></div>
  )
}
