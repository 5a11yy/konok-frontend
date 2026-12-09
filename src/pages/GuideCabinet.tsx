import { useEffect, useState } from 'react'
import { CalendarDays, CheckCircle2, Eye, Lock, Save, Wallet, XCircle } from 'lucide-react'
import { Link } from 'react-router-dom'
import { LANGUAGES, REGION_CODES, REGIONS, TAGS } from '../lib/constants'
import { useCancelBooking, useCompleteBooking, useGuideBookings, useMyGuideProfile, useUpdateMyGuide } from '../lib/queries'
import type { Booking, Guide, UpdateGuideRequest } from '../lib/types'
import { cn, daysWord, endDate, formatDate, usd } from '../lib/utils'
import { Rating, StatusBadge } from '../components/bits'
import { Button, Card, Dialog, EmptyState, ErrorState, Input, Label, Skeleton, Textarea } from '../components/ui'

const toForm = (g: Guide): UpdateGuideRequest => ({
  name: g.name,
  region: g.region,
  specialties: g.specialties,
  languages: g.languages,
  pricePerDay: g.pricePerDay,
  description: g.description ?? '',
  phone: g.phone ?? '',
})

function MultiChips({ options, value, onChange }: { options: Record<string, string>; value: string[]; onChange: (v: string[]) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {Object.entries(options).map(([code, name]) => {
        const on = value.includes(code)
        return (
          <button
            type="button"
            key={code}
            aria-pressed={on}
            onClick={() => onChange(on ? value.filter((x) => x !== code) : [...value, code])}
            className={cn(
              'cursor-pointer rounded-full px-3 py-1.5 text-sm font-medium ring-1 transition',
              on ? 'bg-ink text-sand-50 ring-ink' : 'bg-white text-ink-soft ring-sand-300 hover:text-ink',
            )}
          >
            {name}
          </button>
        )
      })}
    </div>
  )
}

function ProfileForm({ guide }: { guide: Guide }) {
  const [f, setF] = useState<UpdateGuideRequest>(() => toForm(guide))
  const upd = useUpdateMyGuide()
  useEffect(() => {
    setF(toForm(guide))
  }, [guide])
  const set = <K extends keyof UpdateGuideRequest>(k: K, v: UpdateGuideRequest[K]) => setF((p) => ({ ...p, [k]: v }))
  const dirty = JSON.stringify(f) !== JSON.stringify(toForm(guide))
  const valid = f.name.trim() && f.specialties.length > 0 && f.languages.length > 0 && f.pricePerDay >= 1 && f.pricePerDay <= 1000

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        if (valid) upd.mutate({ ...f, name: f.name.trim(), description: f.description.trim(), phone: f.phone.trim() })
      }}
      className="space-y-5"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="g-name">Имя</Label>
          <Input id="g-name" maxLength={100} value={f.name} onChange={(e) => set('name', e.target.value)} required />
        </div>
        <div>
          <Label htmlFor="g-phone">Телефон</Label>
          <Input id="g-phone" maxLength={30} value={f.phone} onChange={(e) => set('phone', e.target.value)} placeholder="+996 700 000 000" />
        </div>
        <div>
          <Label htmlFor="g-region">Регион</Label>
          <select
            id="g-region"
            value={f.region}
            onChange={(e) => set('region', e.target.value as UpdateGuideRequest['region'])}
            className="h-11 w-full rounded-xl bg-white px-3 text-sm ring-1 ring-sand-300 focus:outline-none focus:ring-2 focus:ring-ochre-500"
          >
            {REGION_CODES.map((r) => (
              <option key={r} value={r}>
                {REGIONS[r]}
              </option>
            ))}
          </select>
        </div>
        <div>
          <Label htmlFor="g-price">Цена за день, $</Label>
          <Input id="g-price" type="number" min={1} max={1000} value={f.pricePerDay || ''} onChange={(e) => set('pricePerDay', parseInt(e.target.value, 10) || 0)} required />
          <p className="mt-1 text-xs text-ink-soft">Новая цена действует только для новых броней</p>
        </div>
      </div>
      <div>
        <Label>Специализация</Label>
        <MultiChips options={TAGS} value={f.specialties} onChange={(v) => set('specialties', v)} />
        {f.specialties.length === 0 && <p className="mt-1 text-xs text-felt-600">Выберите хотя бы одну</p>}
      </div>
      <div>
        <Label>Языки</Label>
        <MultiChips options={LANGUAGES} value={f.languages} onChange={(v) => set('languages', v)} />
        {f.languages.length === 0 && <p className="mt-1 text-xs text-felt-600">Выберите хотя бы один</p>}
      </div>
      <div>
        <Label htmlFor="g-desc">О себе</Label>
        <Textarea id="g-desc" rows={4} maxLength={1000} value={f.description} onChange={(e) => set('description', e.target.value)} />
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" loading={upd.isPending} disabled={!dirty || !valid}>
          <Save className="size-4" /> Сохранить профиль
        </Button>
        {dirty && (
          <Button type="button" variant="ghost" onClick={() => setF(toForm(guide))}>
            Сбросить
          </Button>
        )}
        <Link to={`/guides/${guide.id}`} className="ml-auto inline-flex items-center gap-1 text-sm font-semibold text-ink-soft hover:text-ink">
          <Eye className="size-4" /> Как видят туристы
        </Link>
      </div>
    </form>
  )
}

export default function GuideCabinet() {
  const profile = useMyGuideProfile()
  const bookings = useGuideBookings()
  const complete = useCompleteBooking()
  const cancel = useCancelBooking()
  const [confirm, setConfirm] = useState<{ b: Booking; action: 'complete' | 'cancel' } | null>(null)

  const list = bookings.data ?? []
  const held = list.filter((b) => b.status === 'PAID_HELD').reduce((s, b) => s + b.guidePayout, 0)
  const paid = list.filter((b) => b.status === 'COMPLETED').reduce((s, b) => s + b.guidePayout, 0)

  const run = () => {
    if (!confirm) return
    const m = confirm.action === 'complete' ? complete : cancel
    m.mutate(confirm.b.id, { onSettled: () => setConfirm(null) })
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold sm:text-3xl">Кабинет гида</h1>
          {profile.data && (
            <div className="mt-1 flex items-center gap-3 text-ink-soft">
              {profile.data.name} · <Rating rating={profile.data.rating} count={profile.data.reviewsCount} />
            </div>
          )}
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {[
          { icon: Lock, label: 'Заморожено до конца туров', value: usd(held), cls: 'text-amber-700' },
          { icon: Wallet, label: 'Выплачено вам', value: usd(paid), cls: 'text-steppe-600' },
          { icon: CalendarDays, label: 'Активных броней', value: String(list.filter((b) => b.status === 'PAID_HELD').length), cls: 'text-ink' },
        ].map((s) => (
          <Card key={s.label} className="p-5">
            <div className="flex items-center gap-2 text-sm text-ink-soft">
              <s.icon className="size-4" /> {s.label}
            </div>
            <div className={cn('mt-1 font-display text-2xl font-bold', s.cls)}>{bookings.isLoading ? '…' : s.value}</div>
          </Card>
        ))}
      </div>

      <h2 className="mt-10 font-display text-xl font-bold">Брони</h2>
      <div className="mt-4 space-y-3">
        {bookings.isLoading && Array.from({ length: 2 }, (_, i) => <Skeleton key={i} className="h-32 rounded-3xl" />)}
        {bookings.isError && <ErrorState message={bookings.error.message} onRetry={() => bookings.refetch()} />}
        {bookings.data?.length === 0 && <EmptyState icon={<CalendarDays className="size-7" />} title="Броней пока нет" text="Заполните профиль подробнее, чтобы AI чаще рекомендовал вас туристам." />}
        {list.map((b) => (
          <Card key={b.id} className="p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <div className="font-bold">
                  {b.touristName} <span className="font-normal text-ink-soft">· бронь №{b.id}</span>
                </div>
                <div className="mt-1 text-sm text-ink-soft">
                  {formatDate(b.startDate)} — {formatDate(endDate(b.startDate, b.days))} · {daysWord(b.days)}
                </div>
              </div>
              <StatusBadge status={b.status} forGuide />
            </div>
            <div className="mt-4 flex flex-col gap-3 border-t border-sand-200 pt-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="text-sm text-ink-soft">
                Турист заплатил <b className="text-ink">{usd(b.totalPrice)}</b> · комиссия {usd(b.commission)} · вам <b className="text-steppe-600">{usd(b.guidePayout)}</b>
              </div>
              {b.status === 'PAID_HELD' && (
                <div className="flex gap-2">
                  <Button variant="danger" size="sm" onClick={() => setConfirm({ b, action: 'cancel' })}>
                    <XCircle className="size-4" /> Отменить
                  </Button>
                  <Button variant="success" size="sm" onClick={() => setConfirm({ b, action: 'complete' })}>
                    <CheckCircle2 className="size-4" /> Завершить тур
                  </Button>
                </div>
              )}
            </div>
          </Card>
        ))}
      </div>

      <h2 className="mt-10 font-display text-xl font-bold">Профиль</h2>
      <Card className="mt-4 p-6">
        {profile.isLoading && <Skeleton className="h-64" />}
        {profile.isError && <ErrorState message={profile.error.message} onRetry={() => profile.refetch()} />}
        {profile.data && <ProfileForm guide={profile.data} />}
      </Card>

      <Dialog open={!!confirm} onClose={() => setConfirm(null)} title={confirm?.action === 'complete' ? 'Завершить тур?' : 'Отменить бронь?'}>
        {confirm && (
          <>
            {confirm.action === 'complete' ? (
              <div className="rounded-2xl bg-steppe-500/10 p-5 text-center">
                <div className="text-sm text-steppe-600">Вы получите</div>
                <div className="font-display text-4xl font-bold text-steppe-600">{usd(confirm.b.guidePayout)}</div>
                <div className="mt-1 text-xs text-ink-soft">
                  {usd(confirm.b.totalPrice)} − комиссия сервиса {usd(confirm.b.commission)}
                </div>
              </div>
            ) : (
              <p className="text-sm text-ink-soft">
                Турист <b className="text-ink">{confirm.b.touristName}</b> получит назад {usd(confirm.b.totalPrice)}. Отменить это действие нельзя.
              </p>
            )}
            <div className="mt-6 grid grid-cols-2 gap-3">
              <Button variant="outline" onClick={() => setConfirm(null)}>
                Назад
              </Button>
              <Button
                variant={confirm.action === 'complete' ? 'success' : 'primary'}
                className={confirm.action === 'cancel' ? 'bg-felt-500 hover:bg-felt-600' : ''}
                loading={complete.isPending || cancel.isPending}
                onClick={run}
              >
                {confirm.action === 'complete' ? 'Завершить тур' : 'Отменить бронь'}
              </Button>
            </div>
          </>
        )}
      </Dialog>
    </div>
  )
}
