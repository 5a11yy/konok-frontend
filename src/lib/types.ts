// Типы строго по контракту API (см. PDF «Konok — API и гайд для фронтенда» и /v3/api-docs).

export type Role = 'TOURIST' | 'GUIDE'
export type Region = 'CHUY' | 'ISSYK_KUL' | 'NARYN' | 'TALAS' | 'JALAL_ABAD' | 'OSH' | 'BATKEN'
export type BookingStatus = 'PAID_HELD' | 'COMPLETED' | 'CANCELLED'

export interface User {
  id: number
  name: string
  email: string
  role: Role
}

export interface Guide {
  id: number // id профиля гида = guideId для брони
  userId: number
  name: string
  region: Region
  specialties: string[]
  languages: string[]
  pricePerDay: number
  description: string
  rating: number
  reviewsCount: number
  phone: string | null
}

export interface Place {
  id: number
  name: string
  region: Region
  type: string
  description: string
  lat: number
  lng: number
  promoted: boolean
}

export interface Booking {
  id: number
  guideId: number
  guideName: string
  guidePhone: string | null
  region: Region
  touristId: number
  touristName: string
  startDate: string
  days: number
  totalPrice: number
  commission: number
  guidePayout: number
  status: BookingStatus
  createdAt: string
  hasReview: boolean
}

export interface TripParams {
  days: number | null
  budget: number | null
  region: Region | null
  interests: string[] | null
}

export interface MatchedGuide {
  guide: Guide
  totalPrice: number
  reason: string
}

export interface MatchResponse {
  params: TripParams
  guides: MatchedGuide[]
  message: string | null
  /** необязательный флаг от бэкенда: ответ собран шаблоном, AI был недоступен */
  aiFallback?: boolean
}

export interface TripStop {
  place: Place
  note: string | null
}

export interface TripDay {
  day: number
  title: string
  places: TripStop[]
}

export interface SelfTripResponse {
  params: TripParams
  days: TripDay[]
  /** Подсказка, когда запрос не про поездку по Кыргызстану (тогда days пустой). */
  message?: string | null
  aiFallback?: boolean
}

export interface Review {
  id: number
  bookingId: number
  guideId: number
  rating: number
  text: string
}

export interface RegionStat {
  region: Region
  bookings: number
  revenue: number
  commission: number
}

export interface UpdateGuideRequest {
  name: string
  region: Region
  specialties: string[]
  languages: string[]
  pricePerDay: number
  description: string
  phone: string
}
