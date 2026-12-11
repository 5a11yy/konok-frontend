// Хуки данных на TanStack Query. Ключи с префиксом 'me' сбрасываются при выходе.
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { api } from './api'
import { getLang, t } from './i18n'
import { usd } from './utils'
import type { Region, UpdateGuideRequest } from './types'

export const useGuides = (region?: Region | null) =>
  useQuery({ queryKey: ['guides', region ?? 'all'], queryFn: () => api.guides(region) })

export const useGuide = (id: number) =>
  useQuery({ queryKey: ['guide', id], queryFn: () => api.guide(id), enabled: Number.isFinite(id) })

export const usePlaces = (region?: Region | null) =>
  useQuery({ queryKey: ['places', region ?? 'all'], queryFn: () => api.places(region) })

/** AI-подбор. Кэшируем по тексту и языку, чтобы «назад» и обновление не слали повторный запрос в AI. */
export const useMatch = (text: string) => {
  const lang = getLang()
  return useQuery({
    queryKey: ['match', text, lang],
    queryFn: ({ signal }) => api.match(text, lang, signal),
    enabled: text.trim().length > 0,
    staleTime: Infinity,
    gcTime: 30 * 60_000,
    retry: false,
  })
}

export const useSelfTrip = (text: string) => {
  const lang = getLang()
  return useQuery({
    queryKey: ['self-trip', text, lang],
    queryFn: ({ signal }) => api.selfTrip(text, lang, signal),
    enabled: text.trim().length > 0,
    staleTime: Infinity,
    gcTime: 30 * 60_000,
    retry: false,
  })
}

export const useMyBookings = (enabled = true) =>
  useQuery({ queryKey: ['me', 'bookings'], queryFn: api.myBookings, enabled })

export const useGuideBookings = (enabled = true) =>
  useQuery({ queryKey: ['me', 'guide-bookings'], queryFn: api.guideBookings, enabled })

export const useMyGuideProfile = (enabled = true) =>
  useQuery({ queryKey: ['me', 'guide-profile'], queryFn: api.myGuide, enabled })

export const useRegionStats = () => useQuery({ queryKey: ['stats'], queryFn: api.regionStats })

const useInvalidateBookings = () => {
  const qc = useQueryClient()
  return () => {
    qc.invalidateQueries({ queryKey: ['me'] })
    qc.invalidateQueries({ queryKey: ['stats'] })
  }
}

export const useCreateBooking = () => {
  const inv = useInvalidateBookings()
  return useMutation({ mutationFn: api.createBooking, onSuccess: inv })
}

export const useCancelBooking = () => {
  const inv = useInvalidateBookings()
  return useMutation({
    mutationFn: api.cancelBooking,
    onSuccess: () => {
      toast.success(t('toast.cancelled'))
      inv()
    },
  })
}

export const useCompleteBooking = () => {
  const inv = useInvalidateBookings()
  return useMutation({
    mutationFn: api.completeBooking,
    onSuccess: (b) => {
      toast.success(t('toast.completed', { amount: usd(b.guidePayout) }))
      inv()
    },
  })
}

export const useCreateReview = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: api.createReview,
    onSuccess: (r) => {
      toast.success(r.isMock ? t('toast.reviewMock') : t('toast.review'))
      qc.invalidateQueries({ queryKey: ['me'] })
      qc.invalidateQueries({ queryKey: ['guides'] })
      qc.invalidateQueries({ queryKey: ['guide'] })
    },
  })
}

export const useUpdateMyGuide = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (b: UpdateGuideRequest) => api.updateMyGuide(b),
    onSuccess: (g) => {
      toast.success(t('toast.profileSaved'))
      qc.setQueryData(['me', 'guide-profile'], g)
      qc.invalidateQueries({ queryKey: ['guides'] })
      qc.invalidateQueries({ queryKey: ['guide', g.id] })
    },
  })
}
