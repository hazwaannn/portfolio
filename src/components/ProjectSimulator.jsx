import { Suspense, lazy, useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { Github, X } from 'lucide-react'
import { setScrollLocked } from '../lib/smoothScroll'
import { useI18n } from '../i18n/LanguageProvider'

const DEMOS = {
  perpustakaan: lazy(() => import('./demos/PerpustakaanDemo')),
  motion: lazy(() => import('./demos/MotionDemo')),
}

const WIDTH = {
  perpustakaan: 'sm:max-w-6xl',
  motion: 'sm:max-w-6xl',
}

// Dialog simulasi project. Memakai portal supaya tidak terpotong transform
// atau overflow section mana pun, dan mengunci scroll halaman di belakangnya.
export default function ProjectSimulator({ demo, title, source, onClose }) {
  const { t } = useI18n()
  const panelRef = useRef(null)
  const closeRef = useRef(null)
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose

  useEffect(() => {
    if (!demo) return
    const previous = document.activeElement
    const previousOverflow = document.body.style.overflow
    setScrollLocked(true)
    document.body.style.overflow = 'hidden'
    const focusTimer = setTimeout(() => closeRef.current?.focus(), 40)

    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onCloseRef.current()
        return
      }
      if (e.key !== 'Tab' || !panelRef.current) return
      const nodes = [...panelRef.current.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')]
        .filter((el) => !el.disabled && el.offsetParent !== null)
      if (!nodes.length) return
      const first = nodes[0]
      const last = nodes[nodes.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKey)
    return () => {
      clearTimeout(focusTimer)
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = previousOverflow
      setScrollLocked(false)
      previous?.focus?.()
    }
  }, [demo])

  if (!demo) return null

  const Demo = DEMOS[demo]
  const note = t.simulator.meta[demo] || t.simulator.fallbackNote
  const width = WIDTH[demo] || 'sm:max-w-4xl'
  if (!Demo) return null

  return createPortal(
    <div
      className="fixed inset-0 z-[80] flex items-stretch justify-center bg-black/65 backdrop-blur-sm sm:items-center sm:p-6"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onCloseRef.current()
      }}
    >
      <section
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="sim-title"
        className={`relative flex h-[100dvh] w-full flex-col overflow-hidden border-line/15 bg-bg shadow-[0_30px_90px_-30px_rgba(0,0,0,0.85)] sm:h-auto sm:max-h-[90vh] sm:rounded-3xl sm:border ${width}`}
      >
        <header className="flex shrink-0 items-center justify-between gap-3 border-b border-line/10 px-4 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))] sm:px-6 sm:py-4">
          <div className="min-w-0">
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-violet">
              <span className="mr-2 inline-block h-1.5 w-1.5 rounded-full bg-violet align-middle" />
              {t.simulator.interactive}
            </p>
            <h2 id="sim-title" className="mt-1 truncate font-display text-lg font-semibold tracking-tight sm:text-xl">
              {title || t.simulator.project}
              <span className="ml-2 hidden font-sans text-xs font-normal text-muted sm:inline">{note}</span>
            </h2>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {source && (
              <a
                href={source}
                target="_blank"
                rel="noreferrer"
                aria-label={t.simulator.source}
                title={t.simulator.source}
                className="grid h-11 w-11 place-items-center rounded-full border border-line/15 bg-card/50 text-fg transition hover:border-violet/40 hover:bg-violet/10 active:scale-95"
              >
                <Github size={17} />
              </a>
            )}
            <button
              ref={closeRef}
              type="button"
              onClick={() => onCloseRef.current()}
              aria-label={t.simulator.close}
              className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-line/15 bg-card/50 text-fg transition hover:border-violet/40 hover:bg-violet/10 active:scale-95"
            >
              <X size={18} />
            </button>
          </div>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain pb-[env(safe-area-inset-bottom)]" data-lenis-prevent>
          <Suspense
            fallback={
              <div className="flex h-full min-h-[280px] flex-col items-center justify-center gap-3 text-muted">
                <span className="h-8 w-8 animate-spin rounded-full border-2 border-line/20 border-t-violet" />
                <p className="font-mono text-[11px] uppercase tracking-[0.2em]">{t.simulator.preparing}</p>
              </div>
            }
          >
            <Demo />
          </Suspense>
        </div>
      </section>
    </div>,
    document.body,
  )
}
