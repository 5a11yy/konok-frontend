import type { BookingStatus, Region } from './types'
import { L } from './i18n'

export const REGION_CODES: Region[] = ['CHUY', 'ISSYK_KUL', 'NARYN', 'TALAS', 'JALAL_ABAD', 'OSH', 'BATKEN']
export const TAG_CODES = Object.keys(L().tags)
export const LANGUAGE_CODES = Object.keys(L().languages)

// Подписи справочников на текущем языке (API отдаёт только коды)
export const regionName = (r: Region) => L().regions[r] ?? r
export const regionShort = (r: Region) => L().regionsShort[r] ?? r
export const tagName = (c: string) => L().tags[c] ?? c
export const languageName = (c: string) => L().languages[c] ?? c
export const placeTypeName = (c: string) => L().placeTypes[c] ?? c
export const statusName = (s: BookingStatus, forGuide?: boolean) => (forGuide ? L().statusGuide[s] : L().status[s])

export const STATUS_CLASS: Record<BookingStatus, string> = {
  PAID_HELD: 'bg-amber-100 text-amber-900 ring-amber-300',
  COMPLETED: 'bg-emerald-100 text-emerald-900 ring-emerald-300',
  CANCELLED: 'bg-stone-200 text-stone-700 ring-stone-300',
}
