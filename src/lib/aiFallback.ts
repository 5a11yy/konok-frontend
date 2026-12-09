/**
 * Определяем, что ответ собран шаблоном, а не AI.
 * У AI лимит 15 запросов в минуту; при превышении бэкенд отвечает запасным вариантом:
 *  - /api/match: reason по шаблону «Совпадает с вашими интересами… Рейтинг 4.8 (отзывов: 23)…»
 *  - /api/self-trip: у всех мест note = null
 * Если бэкенд начнёт отдавать явный флаг aiFallback, используем его.
 */
import type { MatchResponse, SelfTripResponse } from './types'

const TEMPLATE_REASON = /^Совпадает с вашими интересами|\(отзывов: \d+\)/

export function isMatchFallback(r: MatchResponse): boolean {
  if (typeof r.aiFallback === 'boolean') return r.aiFallback
  return r.guides.length > 0 && r.guides.every((g) => TEMPLATE_REASON.test(g.reason ?? ''))
}

export function isTripFallback(r: SelfTripResponse): boolean {
  if (typeof r.aiFallback === 'boolean') return r.aiFallback
  const stops = r.days.flatMap((d) => d.places)
  return stops.length > 0 && stops.every((s) => !s.note)
}
