import { useI18n } from '../i18n/LanguageProvider'
import { asset } from '../lib/asset'

const OPTIONS = [
  { code: 'id', flag: asset('/images/flag-id.png'), short: 'ID' },
  { code: 'en', flag: asset('/images/flag-gb.png'), short: 'EN' },
]

// Segmented toggle minimalis: dua bahasa, bahasa aktif jelas, tidak memenuhi navbar.
export default function LanguageToggle() {
  const { lang, setLang, t } = useI18n()

  return (
    <div
      role="group"
      aria-label={t.language.label}
      className="inline-flex h-11 items-center gap-0.5 rounded-full border border-line/15 bg-card/60 p-0.5 md:h-10"
    >
      {OPTIONS.map(({ code, flag, short }) => {
        const active = lang === code
        const label = t.language[code]
        return (
          <button
            key={code}
            type="button"
            onClick={() => setLang(code)}
            aria-pressed={active}
            aria-label={label}
            title={label}
            className={`inline-flex h-full items-center gap-1 rounded-full px-2 text-[11px] font-medium transition-colors duration-300 md:px-2.5 ${
              active ? 'bg-fg text-bg' : 'text-muted hover:text-fg'
            }`}
          >
            <span aria-hidden="true" className="shrink-0">
              <img src={flag} alt="" width="128" height="128" decoding="async" className="h-[18px] w-[18px] rounded-full object-cover" />
            </span>
            <span aria-hidden="true" className="font-mono tracking-wide">{short}</span>
          </button>
        )
      })}
    </div>
  )
}
