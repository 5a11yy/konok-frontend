// Моки только для эндпоинтов, которых пока нет на живом сервере (план: 10–11 декабря).
import type { RegionStat, Review } from './types'

export const MOCK_STATS: RegionStat[] = [
  { region: 'ISSYK_KUL', bookings: 14, revenue: 4620, commission: 462 },
  { region: 'NARYN', bookings: 11, revenue: 4180, commission: 418 },
  { region: 'CHUY', bookings: 9, revenue: 1350, commission: 135 },
  { region: 'OSH', bookings: 6, revenue: 2280, commission: 228 },
  { region: 'JALAL_ABAD', bookings: 4, revenue: 1520, commission: 152 },
  { region: 'TALAS', bookings: 2, revenue: 560, commission: 56 },
  { region: 'BATKEN', bookings: 1, revenue: 450, commission: 45 },
]

let reviewId = 1000
export const mockReview = (b: { bookingId: number; rating: number; text: string }): Review => ({
  id: ++reviewId,
  guideId: 0,
  ...b,
})
