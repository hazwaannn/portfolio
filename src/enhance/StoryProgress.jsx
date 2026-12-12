import { useRef } from 'react'
import { useGSAP } from '@gsap/react'
import { gsap, ScrollTrigger } from '../lib/smoothScroll'
import { useI18n } from '../i18n/LanguageProvider'

// Scroll storytelling: garis progress + bab aktif mengikuti posisi project.
// Memakai DOM class (bukan state React) supaya scroll tidak memicu re-render.
export default function StoryProgress({ count, rootRef }) {
  const { t } = useI18n()
  const ref = useRef(null)

  useGSAP(() => {
    if (!rootRef.current) return
    const fill = ref.current.querySelector('[data-story-fill]')
    const dots = gsap.utils.toArray('[data-story-dot]', ref.current)

    gsap.fromTo(fill, { scaleX: 0 }, {
      scaleX: 1,
      ease: 'none',
      scrollTrigger: { trigger: rootRef.current, start: 'top 55%', end: 'bottom 55%', scrub: 0.5 },
    })

    dots.forEach((dot, i) => {
      const row = rootRef.current.querySelector(`[data-project="${i}"]`)
      if (!row) return
      ScrollTrigger.create({
        trigger: row,
        start: 'top 60%',
        end: 'bottom 40%',
        onToggle: ({ isActive }) => {
          if (!isActive) return
          dots.forEach((d, j) => {
            d.dataset.active = j === i ? 'true' : 'false'
            d.dataset.passed = j < i ? 'true' : 'false'
          })
        },
      })
    })
  }, { scope: ref })

  return (
    <div ref={ref} className="pointer-events-none sticky top-14 z-20 mb-10 hidden border-y border-line/5 bg-bg/55 py-4 backdrop-blur-md md:block">
      <div className="mx-auto flex max-w-6xl items-center gap-4 px-10">
        <span className="label shrink-0 !text-violet">{t.projects.story}</span>
        <div className="relative h-px flex-1 bg-line/15">
          <span data-story-fill className="absolute inset-0 origin-left scale-x-0 bg-violet" />
        </div>
        <div className="flex items-center gap-3">
          {Array.from({ length: count }, (_, i) => (
            <span
              key={i}
              data-story-dot
              data-active={i === 0 ? 'true' : 'false'}
              data-passed="false"
              className="label transition-colors duration-300 data-[active=true]:!text-fg data-[passed=true]:!text-violet/70"
            >
              {String(i + 1).padStart(2, '0')}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
