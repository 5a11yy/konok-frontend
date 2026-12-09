import type { BookingStatus, Region } from './types'

export const REGIONS: Record<Region, string> = {
  CHUY: 'Чуйская обл. (Бишкек)',
  ISSYK_KUL: 'Иссык-Кульская обл.',
  NARYN: 'Нарынская обл.',
  TALAS: 'Таласская обл.',
  JALAL_ABAD: 'Джалал-Абадская обл.',
  OSH: 'Ошская обл. (г. Ош)',
  BATKEN: 'Баткенская обл.',
}

/** Короткие подписи для чипов и бейджей */
export const REGIONS_SHORT: Record<Region, string> = {
  CHUY: 'Чуй',
  ISSYK_KUL: 'Иссык-Куль',
  NARYN: 'Нарын',
  TALAS: 'Талас',
  JALAL_ABAD: 'Джалал-Абад',
  OSH: 'Ош',
  BATKEN: 'Баткен',
}

export const REGION_CODES = Object.keys(REGIONS) as Region[]

export const TAGS: Record<string, string> = {
  horses: 'Конные туры',
  yurts: 'Юрты',
  trekking: 'Треккинг',
  lakes: 'Озёра',
  mountains: 'Горы',
  culture: 'Культура',
  history: 'История',
  food: 'Кухня',
  photo: 'Фото',
  eagle_hunting: 'Беркутчи',
  jeep: 'Джип-туры',
  ski: 'Лыжи',
}

export const LANGUAGES: Record<string, string> = {
  ru: 'Русский',
  en: 'Английский',
  ky: 'Кыргызский',
  de: 'Немецкий',
  fr: 'Французский',
  zh: 'Китайский',
  tr: 'Турецкий',
}

export const PLACE_TYPES: Record<string, string> = {
  lake: 'Озеро',
  mountain: 'Горы',
  canyon: 'Каньон',
  waterfall: 'Водопад',
  nature: 'Природа',
  history: 'История',
  culture: 'Культура',
  city: 'Город',
  yurt_camp: 'Юрточный лагерь',
  food: 'Еда',
}

export const STATUS: Record<BookingStatus, { label: string; guideLabel: string; className: string }> = {
  PAID_HELD: {
    label: 'Оплачено, деньги заморожены до конца тура',
    guideLabel: 'Оплачено, ждёт завершения тура',
    className: 'bg-amber-100 text-amber-900 ring-amber-300',
  },
  COMPLETED: {
    label: 'Тур завершён, деньги выплачены гиду',
    guideLabel: 'Тур завершён, выплата получена',
    className: 'bg-emerald-100 text-emerald-900 ring-emerald-300',
  },
  CANCELLED: {
    label: 'Отменено, деньги возвращены',
    guideLabel: 'Отменено, деньги возвращены туристу',
    className: 'bg-stone-200 text-stone-700 ring-stone-300',
  },
}

export const EXAMPLES = [
  { text: '5 дней, лошади, юрты, $600, Нарын', mode: 'guide' as const },
  { text: '3 дня на Иссык-Куле, каньоны и озеро', mode: 'self' as const },
  { text: 'Выходные у Бишкека, до $150', mode: 'guide' as const },
]

export const label = (dict: Record<string, string>, code: string | null | undefined) =>
  code ? (dict[code] ?? code) : ''
