import { lazy, Suspense, useEffect, useState } from 'react'

const Aurora = lazy(() => import('../components/reactbits/Aurora'))

// Aurora React Bits dipakai hanya di hero, intensitas rendah, dan hanya saat
// motion diizinkan + layar cukup besar. WebGL ikut mati saat offscreen.
export default function AuroraBackdrop() {
  const [state, setState] = useState({ enabled: false, theme: 'dark' })

  useEffect(() => {
    const theme = document.documentElement.dataset.theme || 'dark'
    const enabled =
      !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches &&
      window.matchMedia?.('(min-width: 768px)').matches
    setState({ enabled, theme })

    const mo = new MutationObserver(() => {
      setState((s) => ({ ...s, theme: document.documentElement.dataset.theme || 'dark' }))
    })
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    return () => mo.disconnect()
  }, [])

  if (!state.enabled) return null

  const light = state.theme === 'light'
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      style={{
        opacity: light ? 0.18 : 0.2,
        maskImage: 'linear-gradient(to bottom, #000 0%, #000 58%, transparent 100%)',
        WebkitMaskImage: 'linear-gradient(to bottom, #000 0%, #000 58%, transparent 100%)',
      }}
    >
      <Suspense fallback={null}>
        <Aurora
          colorStops={light ? ['#E7DCC6', '#DDDBD5', '#D8E0D8'] : ['#CEAE76', '#8E8B82', '#7F8C80']}
          amplitude={0.55}
          blend={0.4}
          speed={0.45}
          height={0.42}
          glow={0.35}
          brightness={0.75}
          layers={1}
          mouseInteraction={false}
          intro
        />
      </Suspense>
    </div>
  )
}
