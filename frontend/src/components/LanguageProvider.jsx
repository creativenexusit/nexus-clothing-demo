import { createContext, useContext, useState } from 'react'
import translations from '@/lib/i18n'

const LanguageContext = createContext(null)

const STORAGE_KEY = 'sc-lang'

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(
    () => localStorage.getItem(STORAGE_KEY) || 'bn'
  )

  const setLang = (newLang) => {
    localStorage.setItem(STORAGE_KEY, newLang)
    setLangState(newLang)
  }

  const t = translations[lang] || translations.bn

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const ctx = useContext(LanguageContext)
  if (!ctx) throw new Error('useLanguage must be used within a LanguageProvider')
  return ctx
}
