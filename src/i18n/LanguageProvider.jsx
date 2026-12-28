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

const CANONICAL = 'https://hazwanadji.my.id/'

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(readLang)

  const setLang = useCallback((next) => {
    setLangState(next === 'en' ? 'en' : 'id')
  }, [])

  useEffect(() => {
    const t = translations[lang]
    const locale = lang === 'en' ? 'en_US' : 'id_ID'
    document.documentElement.lang = lang
    document.title = t.meta.title

    const setMeta = (selector, attr, value) => {
      const el = document.querySelector(selector)
      if (el) el.setAttribute(attr, value)
    }

    setMeta('meta[name="description"]', 'content', t.meta.description)
    setMeta('meta[property="og:title"]', 'content', t.meta.title)
    setMeta('meta[property="og:description"]', 'content', t.meta.description)
    setMeta('meta[property="og:locale"]', 'content', locale)
    setMeta('meta[property="og:url"]', 'content', CANONICAL)
    setMeta('meta[name="twitter:title"]', 'content', t.meta.title)
    setMeta('meta[name="twitter:description"]', 'content', t.meta.description)
    setMeta('link[rel="canonical"]', 'href', CANONICAL)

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
