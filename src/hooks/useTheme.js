import { useEffect, useSyncExternalStore } from 'react'

const readTheme = () => {
  try {
    const fromDom = document.documentElement.dataset.theme
    if (fromDom === 'dark' || fromDom === 'light') return fromDom
  } catch {}
  try {
    const saved = localStorage.getItem('theme')
    if (saved === 'dark' || saved === 'light') return saved
  } catch {}
  try {
    if (window.matchMedia('(prefers-color-scheme: light)').matches) return 'light'
  } catch {}
  return 'dark'
}

// Satu state tema untuk seluruh aplikasi (Navbar, Dock, kartu, dan mode showcase).
let state = readTheme()
const listeners = new Set()

const syncDocument = (value) => {
  try {
    document.documentElement.dataset.theme = value
    localStorage.setItem('theme', value)
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.setAttribute('content', value === 'dark' ? '#0A0A0A' : '#F5F4F1')
  } catch {}
}

const apply = (value) => {
  const next = value === 'light' ? 'light' : 'dark'
  state = next
  syncDocument(next)
  listeners.forEach((listener) => listener())
}

// Sinkron awal dengan atribut dari inline script di index.html.
syncDocument(state)

// Aktifkan transisi tema hanya setelah paint pertama (tidak ada flash/animasi load).
if (typeof window !== 'undefined') {
  requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.add('theme-ready')))
}

const subscribe = (listener) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}
const getSnapshot = () => state
const toggleTheme = () => apply(state === 'dark' ? 'light' : 'dark')

export default function useTheme() {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getSnapshot)

  useEffect(() => { // sinkron dari mode showcase / iframe
    const h = (e) => e.data?.type === 'theme' && apply(e.data.value)
    addEventListener('message', h)
    return () => removeEventListener('message', h)
  }, [])

  return [theme, toggleTheme]
}
