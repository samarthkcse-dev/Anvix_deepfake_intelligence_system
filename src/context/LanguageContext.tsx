import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

export type AppLanguage = 'en' | 'hi'

interface LanguageContextValue {
  lang: AppLanguage
  setLang: (lang: AppLanguage) => void
  toggleLang: () => void
}

const STORAGE_KEY = 'anvix_lang'

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined)

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<AppLanguage>(() => {
    if (typeof window === 'undefined') return 'en'
    const saved = window.localStorage.getItem(STORAGE_KEY)
    return saved === 'hi' ? 'hi' : 'en'
  })

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STORAGE_KEY, lang)
    }
    document.documentElement.lang = lang
  }, [lang])

  const setLang = (next: AppLanguage) => setLangState(next)
  const toggleLang = () => setLangState((prev) => (prev === 'en' ? 'hi' : 'en'))

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const ctx = useContext(LanguageContext)
  if (!ctx) {
    throw new Error('useLanguage must be used within a LanguageProvider')
  }
  return ctx
}
