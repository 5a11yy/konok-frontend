/**
 * Единый клиент API Konok.
 * - API_URL меняется одной строкой (или переменной VITE_API_URL).
 * - Заголовок X-User-Id подставляется автоматически из localStorage.
 * - Ошибки {"error": "..."} показываются toast'ом.
 * - Таймаут 60 с: Render просыпается до минуты, AI отвечает 10–15 с.
 * - Эндпоинты, которых ещё нет на сервере (отзывы, статистика), прозрачно
 *   падают на моки, пока бэкенд не начнёт отвечать.
 */
import { toast } from 'sonner'
import type {
  Booking,
  Guide,
  MatchResponse,
  Place,
  Region,
  RegionStat,
  Review,
  SelfTripResponse,
  UpdateGuideRequest,
  User,
} from './types'
import { MOCK_STATS, mockReview } from './mocks'
import { t, type Lang } from './i18n'

export const API_URL = (import.meta.env.VITE_API_URL as string | undefined) ?? 'https://konok-api.onrender.com'
const TIMEOUT_MS = 60_000
const USER_KEY = 'konok.user'

// ---------- Пользователь в localStorage ----------

export const authStore = {
  get(): User | null {
    try {
      const raw = localStorage.getItem(USER_KEY)
      return raw ? (JSON.parse(raw) as User) : null
    } catch {
      return null
    }
  },
  set(u: User) {
    localStorage.setItem(USER_KEY, JSON.stringify(u))
    window.dispatchEvent(new Event('konok:auth'))
  },
  clear() {
    localStorage.removeItem(USER_KEY)
    window.dispatchEvent(new Event('konok:auth'))
  },
}

// ---------- Базовый запрос ----------

export class ApiError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
  /** Эндпоинт ещё не задеплоен (Spring отвечает общим 404) */
  get notDeployed() {
    return this.status === 404 && /Ошибка запроса: 404/.test(this.message)
  }
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT'
  body?: unknown
  /** не показывать toast при ошибке (например, вызывающий код обработает сам) */
  silent?: boolean
  signal?: AbortSignal
}

async function request<T>(path: string, opts: RequestOptions = {}): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/json' }
  if (opts.body !== undefined) headers['Content-Type'] = 'application/json'
  const user = authStore.get()
  if (user) headers['X-User-Id'] = String(user.id)

  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort('timeout'), TIMEOUT_MS)
  opts.signal?.addEventListener('abort', () => ctrl.abort(opts.signal?.reason))

  try {
    let res: Response
    try {
      res = await fetch(API_URL + path, {
        method: opts.method ?? 'GET',
        headers,
        body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
        signal: ctrl.signal,
      })
    } catch {
      if (ctrl.signal.reason === 'timeout') {
        throw new ApiError(0, t('err.timeout'))
      }
      if (opts.signal?.aborted) throw new ApiError(-1, t('err.cancelled'))
      throw new ApiError(0, t('err.network'))
    }

    const text = await res.text()
    let data: unknown = null
    if (text) {
      try {
        data = JSON.parse(text)
      } catch {
        data = text
      }
    }
    if (!res.ok) {
      const serverMsg =
        data && typeof data === 'object' && 'error' in data ? String((data as { error: unknown }).error) : ''
      const msg: string = serverMsg || t('err.server', { status: res.status })
      if (res.status === 401 && user) {
        // пользователь удалён или база пересоздана — разлогиниваем
        authStore.clear()
      }
      throw new ApiError(res.status, msg)
    }
    return data as T
  } catch (e) {
    const err = e instanceof ApiError ? e : new ApiError(0, t('err.unknown'))
    if (!opts.silent && err.status !== -1 && !err.notDeployed) toast.error(err.message)
    throw err
  } finally {
    clearTimeout(timer)
  }
}

const qs = (params: Record<string, string | undefined | null>) => {
  const p = new URLSearchParams()
  for (const [k, v] of Object.entries(params)) if (v) p.set(k, v)
  const s = p.toString()
  return s ? '?' + s : ''
}

// ---------- Эндпоинты ----------

export const api = {
  login: (email: string, name?: string) =>
    request<User>('/api/auth/login', { method: 'POST', body: { email, name: name || undefined } }),

  guides: (region?: Region | null) => request<Guide[]>('/api/guides' + qs({ region })),
  // без toast: ошибку (в т.ч. «гид не найден») показывает сама страница
  guide: (id: number) => request<Guide>(`/api/guides/${id}`, { silent: true }),
  myGuide: () => request<Guide>('/api/guides/me'),
  updateMyGuide: (body: UpdateGuideRequest) => request<Guide>('/api/guides/me', { method: 'PUT', body }),

  // lang: язык ответа AI (причины подбора, заметки к местам, подсказки) — ru / en / ky.
  match: (text: string, lang: Lang, signal?: AbortSignal) =>
    request<MatchResponse>('/api/match', { method: 'POST', body: { text, lang }, signal }),
  selfTrip: (text: string, lang: Lang, signal?: AbortSignal) =>
    request<SelfTripResponse>('/api/self-trip', { method: 'POST', body: { text, lang }, signal }),
  places: (region?: Region | null) => request<Place[]>('/api/places' + qs({ region })),

  createBooking: (body: { guideId: number; startDate: string; days: number }) =>
    request<Booking>('/api/bookings', { method: 'POST', body }),
  myBookings: () => request<Booking[]>('/api/bookings/my'),
  guideBookings: () => request<Booking[]>('/api/guide/bookings'),
  completeBooking: (id: number) => request<Booking>(`/api/bookings/${id}/complete`, { method: 'POST' }),
  cancelBooking: (id: number) => request<Booking>(`/api/bookings/${id}/cancel`, { method: 'POST' }),

  /** Отзыв. Пока эндпоинта нет на сервере — демо-ответ (isMock=true). */
  async createReview(body: { bookingId: number; rating: number; text: string }): Promise<Review & { isMock?: boolean }> {
    try {
      return await request<Review>('/api/reviews', { method: 'POST', body })
    } catch (e) {
      if (e instanceof ApiError && e.notDeployed) return { ...mockReview(body), isMock: true }
      throw e
    }
  },

  /** Статистика по регионам. Пока эндпоинта нет — демо-данные (isMock=true). */
  async regionStats(): Promise<{ data: RegionStat[]; isMock: boolean }> {
    try {
      return { data: await request<RegionStat[]>('/api/stats/regions', { silent: true }), isMock: false }
    } catch (e) {
      if (e instanceof ApiError && e.notDeployed) return { data: MOCK_STATS, isMock: true }
      toast.error((e as Error).message)
      throw e
    }
  },

  /** Фоновое пробуждение Render при открытии сайта */
  wakeUp: () => request<Guide[]>('/api/guides', { silent: true }).catch(() => undefined),
}
