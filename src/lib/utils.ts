import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { L } from './i18n'

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs))

export const usd = (n: number | null | undefined) => (n == null ? '—' : `$${n.toLocaleString('en-US')}`)

export const daysWord = (n: number) => L().days(n)

export const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join('')

// Не во всех браузерах есть кыргызская локаль в Intl (тогда даты выходят по-русски), поэтому KY форматируем сами.
const KY_MONTHS = ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь']

export const formatDate = (iso: string) => {
  const d = new Date(iso.length === 10 ? iso + 'T00:00:00' : iso)
  if (L().code === 'ky') return `${d.getDate()}-${KY_MONTHS[d.getMonth()]}, ${d.getFullYear()}-ж.`
  return d.toLocaleDateString(L().dateLocale, { day: 'numeric', month: 'long', year: 'numeric' })
}

/** Дата конца тура: startDate + days - 1 */
export const endDate = (start: string, days: number) => addDaysISO(start, days - 1)

export const todayISO = () => {
  const d = new Date()
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset())
  return d.toISOString().slice(0, 10)
}

export const addDaysISO = (iso: string, n: number) => {
  const d = new Date(iso + 'T00:00:00')
  d.setDate(d.getDate() + n)
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset())
  return d.toISOString().slice(0, 10)
}
