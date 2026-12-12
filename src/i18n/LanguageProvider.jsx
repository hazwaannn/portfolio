import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { translations } from './translations'

const LANG_KEY = 'lang'
const I18nContext = createContext(null)

export const fill = (template, vars) => {
  if (typeof template !== 'string') return template
  return template.replace(/\{(\w+)\}/g, (match, key) => (vars?.[key] ?? match))
}

const readLang = () => {
  try {
    const saved = localStorage.getItem(LANG_KEY)
    return saved === 'en' ? 'en' : 'id'
  } catch {
    return 'id'
  }
}

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(readLang)

  const setLang = useCallback((next) => {
    setLangState(next === 'en' ? 'en' : 'id')
  }, [])

  useEffect(() => {
    const t = translations[lang]
    document.documentElement.lang = lang
    document.title = t.meta.title

    const description = document.querySelector('meta[name="description"]')
    if (description) description.setAttribute('content', t.meta.description)

    const ogTitle = document.querySelector('meta[property="og:title"]')
    if (ogTitle) ogTitle.setAttribute('content', t.meta.title)

    const ogDescription = document.querySelector('meta[property="og:description"]')
    if (ogDescription) ogDescription.setAttribute('content', t.meta.description)

    try {
      localStorage.setItem(LANG_KEY, lang)
    } catch {
      /* localStorage bisa diblokir; pilihan tetap berlaku selama sesi */
    }
  }, [lang])

  const value = useMemo(() => ({ lang, setLang, t: translations[lang], fill }), [lang, setLang])

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n() {
  const context = useContext(I18nContext)
  if (!context) throw new Error('useI18n harus dipakai di dalam LanguageProvider')
  return context
}
