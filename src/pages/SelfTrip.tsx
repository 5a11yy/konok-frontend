import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Coffee, Map as MapIcon, MapPinOff, Star, UserRoundCheck } from 'lucide-react'
import { placeTypeName } from '../lib/constants'
import { t } from '../lib/i18n'
import { useSelfTrip } from '../lib/queries'
import { cn } from '../lib/utils'
import { isTripFallback } from '../lib/aiFallback'
import { AiFallbackNotice } from '../components/AiFallbackNotice'
import { AiLoader } from '../components/AiLoader'
import { ParamChips } from '../components/bits'
import { SearchBar } from '../components/SearchBar'
import { TripMap, dayColor } from '../components/TripMap'
import { Button, Card, EmptyState, ErrorState } from '../components/ui'

export default function SelfTrip() {
  const [sp] = useSearchParams()
  const q = sp.get('q') ?? ''
  const nav = useNavigate()
  const trip = useSelfTrip(q)
  const [active, setActive] = useState<number | null>(null)

  const select = (id: number) => {
    setActive(id)
    document.getElementById(`place-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <SearchBar initial={q} busy={trip.isFetching} cta={t('trip.cta')} onSubmit={(v) => nav(`/trip?q=${encodeURIComponent(v)}`)} />

      <div className="mt-6">
        {!q && (
          <EmptyState
            icon={<MapIcon className="size-7" />}
            title={t('trip.emptyTitle')}
            text={t('trip.emptyText')}
          />
        )}

        {trip.isFetching && !trip.data && (
          <AiLoader title={t('trip.loading')} steps={[t('trip.step1'), t('trip.step2'), t('trip.step3'), t('trip.step4')]} />
        )}

        {trip.isError && !trip.isFetching && <ErrorState message={trip.error.message} onRetry={() => trip.refetch()} />}

        {trip.data && trip.data.days.length === 0 && (
          <EmptyState
            icon={<MapPinOff className="size-7" />}
            title={t('trip.noneTitle')}
            text={trip.data.message || t('trip.noneText')}
          />
        )}

        {trip.data && trip.data.days.length > 0 && (
          <>
            <ParamChips params={trip.data.params} />
            {isTripFallback(trip.data) && (
              <AiFallbackNotice kind="trip" receivedAt={trip.dataUpdatedAt} onRetry={() => trip.refetch()} retrying={trip.isFetching} />
            )}
            <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
              <div className="order-2 space-y-6 lg:order-1">
                {trip.data.days.map((d) => (
                  <section key={d.day} className="animate-rise">
                    <div className="mb-3 flex items-center gap-3">
                      <span className="grid size-10 shrink-0 place-items-center rounded-xl font-display font-bold text-white" style={{ background: dayColor(d.day) }}>
                        {d.day}
                      </span>
                      <div>
                        <div className="text-xs font-semibold uppercase tracking-wider text-ink-soft">{t('trip.day', { n: d.day })}</div>
                        <h2 className="font-display text-lg font-bold leading-tight">{d.title}</h2>
                      </div>
                    </div>
                    {d.places.length === 0 ? (
                      <Card className="flex items-center gap-3 p-4 text-sm text-ink-soft">
                        <Coffee className="size-5 text-ochre-600" /> {t('trip.free')}
                      </Card>
                    ) : (
                      <div className="space-y-3 border-l-2 border-dashed pl-4 sm:ml-5" style={{ borderColor: dayColor(d.day) + '66' }}>
                        {d.places.map((s, i) => (
                          <Card
                            key={s.place.id}
                            id={`place-${s.place.id}`}
                            onClick={() => setActive(s.place.id)}
                            className={cn('cursor-pointer p-4 transition', active === s.place.id && 'ring-2 ring-ochre-500')}
                          >
                            <div className="flex items-start gap-3">
                              <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full text-xs font-bold text-white" style={{ background: dayColor(d.day) }}>
                                {i + 1}
                              </span>
                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <h3 className="font-bold">{s.place.name}</h3>
                                  {s.place.promoted && (
                                    <span className="inline-flex items-center gap-1 rounded-full bg-ochre-500 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-white">
                                      <Star className="size-3 fill-white" /> {t('trip.recommended')}
                                    </span>
                                  )}
                                </div>
                                <div className="text-xs font-medium text-ink-soft">{placeTypeName(s.place.type)}</div>
                                <p className="mt-2 text-sm leading-relaxed text-ink-soft">{s.place.description}</p>
                                {s.note && <p className="mt-2 rounded-xl bg-sand-100 px-3 py-2 text-sm">💡 {s.note}</p>}
                              </div>
                            </div>
                          </Card>
                        ))}
                      </div>
                    )}
                  </section>
                ))}

                <Card className="flex flex-col items-start gap-3 bg-ink p-6 text-sand-50 ring-ink sm:flex-row sm:items-center">
                  <div className="flex-1">
                    <div className="font-display font-bold">{t('trip.withGuide')}</div>
                    <p className="text-sm text-sand-200">{t('trip.withGuideText')}</p>
                  </div>
                  <Button variant="secondary" onClick={() => nav(`/match?q=${encodeURIComponent(q)}`)}>
                    <UserRoundCheck className="size-4" /> {t('common.findGuide')}
                  </Button>
                </Card>
              </div>

              <div className="order-1 lg:order-2">
                <div className="h-[320px] overflow-hidden rounded-3xl ring-1 ring-sand-200 sm:h-[420px] lg:sticky lg:top-24 lg:h-[calc(100dvh-8rem)]">
                  <TripMap days={trip.data.days} activePlaceId={active} onSelect={select} />
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
