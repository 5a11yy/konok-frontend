import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { CheckCircle2, Lock, Phone } from 'lucide-react'
import { useAuth } from '../lib/auth'
import { useCreateBooking } from '../lib/queries'
import type { Booking, Guide } from '../lib/types'
import { addDaysISO, daysWord, endDate, formatDate, todayISO, usd } from '../lib/utils'
import { GuideAvatar } from './bits'
import { Button, Dialog, Input, Label } from './ui'

interface Props {
  guide: Guide | null
  defaultDays?: number | null
  onClose: () => void
}

/**
 * Окно брони. Без входа отправляет на логин и возвращает обратно с открытым окном
 * (через параметры ?book=<guideId>&days=<n>).
 */
export function BookingDialog({ guide, defaultDays, onClose }: Props) {
  const { user } = useAuth()
  const nav = useNavigate()
  const loc = useLocation()
  const create = useCreateBooking()
  const [start, setStart] = useState(() => addDaysISO(todayISO(), 7))
  const [days, setDays] = useState(defaultDays || 3)
  const [done, setDone] = useState<Booking | null>(null)

  useEffect(() => {
    if (guide) {
      setDays(defaultDays || 3)
      setDone(null)
      create.reset()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [guide?.id])

  if (!guide) return null
  const estimate = guide.pricePerDay * days
  const validDays = Number.isInteger(days) && days >= 1 && days <= 30
  const validDate = start >= todayISO()

  const goLogin = () => {
    const p = new URLSearchParams(loc.search)
    p.set('book', String(guide.id))
    p.set('days', String(days))
    nav('/login', { state: { from: `${loc.pathname}?${p.toString()}` } })
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!validDays || !validDate) return
    // Цену считает сервер: отправляем только guideId, startDate, days
    create.mutate({ guideId: guide.id, startDate: start, days }, { onSuccess: setDone })
  }

  if (done) {
    return (
      <Dialog open onClose={onClose}>
        <div className="flex flex-col items-center text-center">
          <CheckCircle2 className="size-14 text-steppe-500" />
          <h2 className="mt-3 font-display text-xl font-bold">Гид забронирован!</h2>
          <p className="mt-1 text-sm text-ink-soft">
            {formatDate(done.startDate)} — {formatDate(endDate(done.startDate, done.days))}, {daysWord(done.days)}
          </p>
        </div>
        <div className="mt-6 space-y-3 rounded-2xl bg-white p-4 ring-1 ring-sand-200">
          <div className="flex justify-between text-sm">
            <span className="text-ink-soft">Гид</span>
            <b>{done.guideName}</b>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-ink-soft">Оплачено</span>
            <b>{usd(done.totalPrice)}</b>
          </div>
          {done.guidePhone && (
            <a
              href={`tel:${done.guidePhone.replace(/\s/g, '')}`}
              className="flex items-center justify-center gap-2 rounded-xl bg-steppe-500/10 py-3 font-display text-lg font-bold text-steppe-600"
            >
              <Phone className="size-5" /> {done.guidePhone}
            </a>
          )}
        </div>
        <p className="mt-4 flex items-start gap-2 text-sm text-ink-soft">
          <Lock className="mt-0.5 size-4 shrink-0" />
          Деньги заморожены и перейдут гиду только после завершения тура. Если гид отменит поездку, они вернутся вам.
        </p>
        <div className="mt-6 grid grid-cols-2 gap-3">
          <Button variant="outline" onClick={onClose}>
            Закрыть
          </Button>
          <Link to="/trips" className="contents">
            <Button>Мои поездки</Button>
          </Link>
        </div>
      </Dialog>
    )
  }

  return (
    <Dialog open onClose={onClose} title="Бронирование гида">
      <div className="mb-5 flex items-center gap-3">
        <GuideAvatar name={guide.name} id={guide.id} />
        <div>
          <div className="font-semibold">{guide.name}</div>
          <div className="text-sm text-ink-soft">{usd(guide.pricePerDay)} / день · фиксированная цена</div>
        </div>
      </div>

      {user?.role === 'GUIDE' ? (
        <p className="rounded-2xl bg-sand-100 p-4 text-sm">
          Вы вошли как гид. Бронировать могут только туристы: выйдите и войдите как турист.
        </p>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="start">Дата начала</Label>
              <Input id="start" type="date" min={todayISO()} value={start} onChange={(e) => setStart(e.target.value)} required />
            </div>
            <div>
              <Label htmlFor="days">Дней</Label>
              <Input
                id="days"
                type="number"
                min={1}
                max={30}
                value={Number.isNaN(days) ? '' : days}
                onChange={(e) => setDays(parseInt(e.target.value, 10))}
                required
              />
            </div>
          </div>
          {!validDate && <p className="text-sm text-felt-600">Дата начала не может быть в прошлом</p>}
          {!validDays && <p className="text-sm text-felt-600">От 1 до 30 дней</p>}

          <div className="rounded-2xl bg-white p-4 ring-1 ring-sand-200">
            <div className="flex items-baseline justify-between">
              <span className="text-sm text-ink-soft">
                {usd(guide.pricePerDay)} × {validDays ? daysWord(days) : '—'}
              </span>
              <span className="font-display text-2xl font-bold">{validDays ? usd(estimate) : '—'}</span>
            </div>
            <p className="mt-2 flex items-start gap-2 text-xs text-ink-soft">
              <Lock className="mt-0.5 size-3.5 shrink-0" />
              Деньги замораживаются до завершения тура. Итоговую сумму подтвердит сервер.
            </p>
          </div>

          {user ? (
            <Button type="submit" variant="secondary" size="lg" className="w-full" loading={create.isPending} disabled={!validDays || !validDate}>
              Оплатить {validDays ? usd(estimate) : ''}
            </Button>
          ) : (
            <Button type="button" size="lg" className="w-full" onClick={goLogin}>
              Войти, чтобы забронировать
            </Button>
          )}
        </form>
      )}
    </Dialog>
  )
}
