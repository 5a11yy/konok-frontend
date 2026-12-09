import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarDays, Luggage, MapPin, MessageSquareHeart, Phone, XCircle } from 'lucide-react'
import { REGIONS_SHORT } from '../lib/constants'
import { useCancelBooking, useMyBookings } from '../lib/queries'
import type { Booking } from '../lib/types'
import { daysWord, endDate, formatDate, usd } from '../lib/utils'
import { StatusBadge } from '../components/bits'
import { ReviewDialog } from '../components/ReviewDialog'
import { Button, Card, Dialog, EmptyState, ErrorState, Skeleton } from '../components/ui'

// Пока POST /api/reviews не задеплоен, помним демо-отзывы в sessionStorage, чтобы кнопка пропадала.
const MOCK_KEY = 'konok.mockReviewed'
const readMock = (): number[] => JSON.parse(sessionStorage.getItem(MOCK_KEY) || '[]')

export default function MyTrips() {
  const q = useMyBookings()
  const cancel = useCancelBooking()
  const [reviewFor, setReviewFor] = useState<Booking | null>(null)
  const [confirmCancel, setConfirmCancel] = useState<Booking | null>(null)
  const [mockReviewed, setMockReviewed] = useState<number[]>(readMock)

  const onReviewed = (id: number, isMock: boolean) => {
    if (!isMock) return
    const next = [...mockReviewed, id]
    sessionStorage.setItem(MOCK_KEY, JSON.stringify(next))
    setMockReviewed(next)
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <h1 className="font-display text-2xl font-bold sm:text-3xl">Мои поездки</h1>
      <p className="mt-1 text-ink-soft">Брони, статусы оплаты и контакты гидов</p>

      <div className="mt-6 space-y-4">
        {q.isLoading && Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="h-40 rounded-3xl" />)}
        {q.isError && <ErrorState message={q.error.message} onRetry={() => q.refetch()} />}
        {q.data?.length === 0 && (
          <EmptyState
            icon={<Luggage className="size-7" />}
            title="Пока нет поездок"
            text="Опишите поездку, и AI подберёт гида под ваш бюджет."
            action={
              <Link to="/">
                <Button variant="secondary">Подобрать гида</Button>
              </Link>
            }
          />
        )}
        {q.data?.map((b, i) => {
          const reviewed = b.hasReview || mockReviewed.includes(b.id)
          return (
            <Card key={b.id} className="animate-rise p-5 sm:p-6" style={{ animationDelay: `${i * 50}ms` }}>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <Link to={`/guides/${b.guideId}`} className="font-display text-lg font-bold hover:text-ochre-600">
                    {b.guideName}
                  </Link>
                  <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-soft">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="size-4" /> {REGIONS_SHORT[b.region]}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <CalendarDays className="size-4" /> {formatDate(b.startDate)} — {formatDate(endDate(b.startDate, b.days))} · {daysWord(b.days)}
                    </span>
                  </div>
                </div>
                <StatusBadge status={b.status} />
              </div>

              <div className="mt-4 flex flex-col gap-4 border-t border-sand-200 pt-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                  <div>
                    <div className="text-xs text-ink-soft">Сумма</div>
                    <div className="font-display text-xl font-bold">{usd(b.totalPrice)}</div>
                  </div>
                  {b.guidePhone && b.status !== 'CANCELLED' && (
                    <a href={`tel:${b.guidePhone.replace(/\s/g, '')}`} className="inline-flex items-center gap-1.5 font-semibold text-steppe-600 hover:underline">
                      <Phone className="size-4" /> {b.guidePhone}
                    </a>
                  )}
                </div>
                <div className="flex gap-2">
                  {b.status === 'PAID_HELD' && (
                    <Button variant="danger" size="sm" onClick={() => setConfirmCancel(b)}>
                      <XCircle className="size-4" /> Отменить
                    </Button>
                  )}
                  {b.status === 'COMPLETED' && !reviewed && (
                    <Button variant="secondary" size="sm" onClick={() => setReviewFor(b)}>
                      <MessageSquareHeart className="size-4" /> Оставить отзыв
                    </Button>
                  )}
                  {b.status === 'COMPLETED' && reviewed && <span className="text-sm font-semibold text-steppe-600">Отзыв оставлен ✓</span>}
                </div>
              </div>
            </Card>
          )
        })}
      </div>

      <ReviewDialog booking={reviewFor} onClose={() => setReviewFor(null)} onDone={onReviewed} />

      <Dialog open={!!confirmCancel} onClose={() => setConfirmCancel(null)} title="Отменить бронь?">
        {confirmCancel && (
          <>
            <p className="text-sm text-ink-soft">
              Тур с гидом <b className="text-ink">{confirmCancel.guideName}</b> с {formatDate(confirmCancel.startDate)}. Замороженные{' '}
              <b className="text-ink">{usd(confirmCancel.totalPrice)}</b> вернутся вам.
            </p>
            <div className="mt-6 grid grid-cols-2 gap-3">
              <Button variant="outline" onClick={() => setConfirmCancel(null)}>
                Не отменять
              </Button>
              <Button
                className="bg-felt-500 hover:bg-felt-600"
                loading={cancel.isPending}
                onClick={() => cancel.mutate(confirmCancel.id, { onSettled: () => setConfirmCancel(null) })}
              >
                Отменить бронь
              </Button>
            </div>
          </>
        )}
      </Dialog>
    </div>
  )
}
