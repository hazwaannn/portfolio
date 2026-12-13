import { motion } from 'framer-motion'
import { useI18n } from '../i18n/LanguageProvider'
import useTheme from '../hooks/useTheme'
import { aboutPortrait, profile } from '../data/config'

const EASE = [0.16, 1, 0.3, 1]

// Potret editorial: bingkai kertas, label arsip, dan foto asli yang mengikuti tema.
export default function EditorialPortrait() {
  const { t, fill } = useI18n()
  const [theme] = useTheme()
  const a = t.about.archive
  const src = theme === 'light' ? aboutPortrait.light : aboutPortrait.dark

  return (
    // Animasi saat mount, bukan whileInView: clip-path awal bisa membuat
    // IntersectionObserver menganggap elemen tak pernah terlihat, sehingga
    // foto tertahan tersembunyi.
    <motion.div
      initial={{ opacity: 0, y: 24, filter: 'blur(10px)', scale: 0.99 }}
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)', scale: 1 }}
      transition={{ duration: 0.9, ease: EASE }}
      className="relative lg:col-span-5 lg:row-span-2"
    >
      <div className="relative flex h-full flex-col overflow-hidden rounded-[1.25rem] border border-line/10 bg-[rgb(var(--archive-paper))] p-5 text-[rgb(var(--archive-ink))] shadow-[var(--shadow-card)] sm:p-6 lg:p-7">
        <div aria-hidden className="grain pointer-events-none absolute inset-0 opacity-30 mix-blend-soft-light" />
        <div aria-hidden className="pointer-events-none absolute inset-0 rounded-[1.25rem] ring-1 ring-inset ring-[rgb(var(--archive-line)/0.08)]" />

        <div className="relative flex items-center justify-between gap-4 font-mono text-[9px] uppercase tracking-[0.26em] text-[rgb(var(--archive-muted))]">
          <span>{a.label}</span>
          <span>{a.index}</span>
        </div>

        <div className="relative my-5 flex flex-1 items-center justify-center py-2 sm:my-6">
          <div aria-hidden className="absolute inset-x-5 inset-y-4 rotate-[1.3deg] border border-[rgb(var(--archive-line)/0.16)] bg-[rgb(var(--archive-paper-edge))]" />
          <div className="relative w-full max-w-[390px] -rotate-[1.1deg] border border-[rgb(var(--archive-line)/0.18)] bg-[rgb(var(--archive-mount))] p-2.5 shadow-[0_22px_45px_-24px_rgba(0,0,0,0.65)] transition-transform duration-500 ease-out hover:rotate-0">
            <div className="relative overflow-hidden bg-neutral-200">
              <img
                src={src}
                alt={fill(t.about.photoAlt, { name: profile.name })}
                width="1638"
                height="2048"
                loading="eager"
                decoding="async"
                className="block aspect-[4/5] w-full object-cover"
              />
              <div aria-hidden className="grain pointer-events-none absolute inset-0 opacity-[0.16] mix-blend-multiply" />
            </div>
            <div className="flex items-baseline justify-between gap-3 px-1 pb-0.5 pt-3 text-[rgb(var(--archive-photo-ink))]">
              <span className="truncate font-serif text-sm italic leading-none sm:text-base">{profile.name}</span>
              <span className="shrink-0 font-mono text-[8px] uppercase tracking-[0.2em] text-[rgb(var(--archive-photo-muted))]">{a.caption}</span>
            </div>
          </div>
        </div>

        <div className="relative mt-auto flex items-end justify-between gap-4 border-t border-[rgb(var(--archive-line)/0.16)] pt-4">
          <div className="min-w-0">
            <h3 className="font-serif text-2xl italic leading-none sm:text-[1.65rem]">{a.title}</h3>
            <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.22em] text-[rgb(var(--archive-muted))]">{a.subtitle}</p>
          </div>
          <span aria-hidden className="shrink-0 font-serif text-4xl leading-none text-[rgb(var(--archive-line)/0.22)]">01</span>
        </div>
      </div>
    </motion.div>
  )
}
