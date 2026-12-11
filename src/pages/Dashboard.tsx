import { useEffect, useState } from 'react'
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Info } from 'lucide-react'
import { regionShort } from '../lib/constants'
import { t } from '../lib/i18n'
import { useRegionStats } from '../lib/queries'
import { usd } from '../lib/utils'
import { Card, ErrorState, Skeleton } from '../components/ui'

/** На узком экране 7 подписей регионов не помещаются в строку: наклоняем их. */
function useNarrow(maxWidth = 640) {
  const query = `(max-width: ${maxWidth}px)`
  const [narrow, setNarrow] = useState(() => window.matchMedia(query).matches)
  useEffect(() => {
    const mq = window.matchMedia(query)
    const on = () => setNarrow(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [query])
  return narrow
}

export default function Dashboard() {
  const q = useRegionStats()
  const narrow = useNarrow()
  const xAxis = narrow
    ? { tick: { fontSize: 11, fill: '#5c4d3f' }, angle: -40, textAnchor: 'end' as const, height: 70 }
    : { tick: { fontSize: 12, fill: '#5c4d3f' } }
  const rows = (q.data?.data ?? []).map((r) => ({ ...r, name: regionShort(r.region) })).sort((a, b) => b.revenue - a.revenue)
  const total = rows.reduce((s, r) => ({ bookings: s.bookings + r.bookings, revenue: s.revenue + r.revenue, commission: s.commission + r.commission }), { bookings: 0, revenue: 0, commission: 0 })

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <h1 className="font-display text-2xl font-bold sm:text-3xl">{t('stats.title')}</h1>
      <p className="mt-1 text-ink-soft">{t('stats.subtitle')}</p>

      {q.data?.isMock && (
        <div className="mt-4 flex items-start gap-2 rounded-2xl bg-amber-50 p-4 text-sm text-amber-900 ring-1 ring-amber-200">
          <Info className="mt-0.5 size-4 shrink-0" /> {t('stats.demo')}
        </div>
      )}

      {q.isLoading && <Skeleton className="mt-6 h-96 rounded-3xl" />}
      {q.isError && (
        <div className="mt-6">
          <ErrorState message={q.error.message} onRetry={() => q.refetch()} />
        </div>
      )}

      {q.data && (
        <>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            {[
              [t('stats.bookings'), String(total.bookings)],
              [t('stats.revenue'), usd(total.revenue)],
              [t('stats.commission'), usd(total.commission)],
            ].map(([l, v]) => (
              <Card key={l} className="p-5">
                <div className="text-sm text-ink-soft">{l}</div>
                <div className="mt-1 font-display text-2xl font-bold">{v}</div>
              </Card>
            ))}
          </div>
          <Card className="mt-6 p-4 sm:p-6">
            <h2 className="mb-4 font-display font-bold">{t('stats.moneyChart')}</h2>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={rows} margin={{ left: -10, right: 8 }}>
                  <CartesianGrid vertical={false} stroke="#eee2cf" />
                  <XAxis dataKey="name" {...xAxis} axisLine={false} tickLine={false} interval={0} />
                  <YAxis tick={{ fontSize: 12, fill: '#5c4d3f' }} axisLine={false} tickLine={false} />
                  <Tooltip formatter={(v) => usd(Number(v))} cursor={{ fill: '#f7f1e7' }} contentStyle={{ borderRadius: 12, border: '1px solid #eee2cf' }} />
                  <Legend wrapperStyle={{ fontSize: 13 }} />
                  <Bar dataKey="revenue" name={t('stats.turnover')} fill="#d4882a" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="commission" name={t('stats.commissionShort')} fill="#4f6f52" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
          <Card className="mt-6 p-4 sm:p-6">
            <h2 className="mb-4 font-display font-bold">{t('stats.bookingsChart')}</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={rows} margin={{ left: -20, right: 8 }}>
                  <CartesianGrid vertical={false} stroke="#eee2cf" />
                  <XAxis dataKey="name" {...xAxis} axisLine={false} tickLine={false} interval={0} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#5c4d3f' }} axisLine={false} tickLine={false} />
                  <Tooltip cursor={{ fill: '#f7f1e7' }} contentStyle={{ borderRadius: 12, border: '1px solid #eee2cf' }} />
                  <Bar dataKey="bookings" name={t('stats.bookingsShort')} fill="#2f6f8f" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </>
      )}
    </div>
  )
}
