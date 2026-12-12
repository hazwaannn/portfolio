import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

let lenis = null

// Lenis + ScrollTrigger memakai satu ticker saja, jadi tidak ada dua loop RAF.
// Dimatikan untuk prefers-reduced-motion dan mode showcase (iframe).
export function initSmoothScroll() {
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  if (reduce || window.self !== window.top) return () => {}

  lenis = new Lenis({
    duration: 1.05,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    wheelMultiplier: 0.9,
    touchMultiplier: 1.1,
  })

  lenis.on('scroll', ScrollTrigger.update)
  const tick = (time) => lenis?.raf(time * 1000)
  gsap.ticker.add(tick)
  gsap.ticker.lagSmoothing(0)

  return () => {
    gsap.ticker.remove(tick)
    lenis?.destroy()
    lenis = null
  }
}

export function scrollToId(id) {
  const el = document.getElementById(id)
  if (!el) return
  if (lenis) lenis.scrollTo(el, { duration: 1.15, offset: 0 })
  else el.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

export function setScrollLocked(locked) {
  if (!lenis) return
  locked ? lenis.stop() : lenis.start()
}

export { gsap, ScrollTrigger }
