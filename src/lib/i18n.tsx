/**
 * Лёгкая локализация без зависимостей: RU / EN / KY.
 * - t('ключ', {переменные}) можно звать где угодно (в т.ч. вне React: api.ts, toast'ы).
 * - Смена языка перемонтирует дерево под LangProvider (кэш запросов при этом сохраняется).
 * Данные с сервера (описания гидов и мест, ошибки API) приходят на русском и не переводятся.
 */
import { createContext, Fragment, useContext, useState, type ReactNode } from 'react'
import ru, { type Locale, type TKey } from '../locales/ru'
import en from '../locales/en'
import ky from '../locales/ky'

export const LOCALES = { ru, en, ky } as const
export type Lang = keyof typeof LOCALES
export const LANGS = Object.keys(LOCALES) as Lang[]
const KEY = 'konok.lang'

const detect = (): Lang => {
  const saved = localStorage.getItem(KEY)
  if (saved && saved in LOCALES) return saved as Lang
  const nav = navigator.language.slice(0, 2)
  if (nav === 'ky') return 'ky'
  if (nav === 'ru') return 'ru'
  return nav ? 'en' : 'ru'
}

let current: Lang = detect()

/** lang у <html> и заголовок вкладки — на языке интерфейса */
const applyDocument = (l: Lang) => {
  document.documentElement.lang = l
  document.title = LOCALES[l].t['meta.title']
}
applyDocument(current)

export const getLang = () => current
export const L = (): Locale => LOCALES[current]

export function t(key: TKey, vars?: Record<string, string | number>): string {
  let s: string = L().t[key] ?? ru.t[key] ?? key
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, String(v))
  return s
}

const Ctx = createContext<{ lang: Lang; setLang: (l: Lang) => void }>({ lang: current, setLang: () => {} })

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setState] = useState<Lang>(current)
  const setLang = (l: Lang) => {
    current = l
    localStorage.setItem(KEY, l)
    applyDocument(l)
    setState(l)
  }
  return (
    <Ctx.Provider value={{ lang, setLang }}>
      <Fragment key={lang}>{children}</Fragment>
    </Ctx.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export const useLang = () => useContext(Ctx)
