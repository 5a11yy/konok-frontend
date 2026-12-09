import { useNavigate, useSearchParams } from 'react-router-dom'
import { Users } from 'lucide-react'
import { REGION_CODES, REGIONS_SHORT } from '../lib/constants'
import { useGuides } from '../lib/queries'
import type { Region } from '../lib/types'
import { cn } from '../lib/utils'
import { GuideCard } from '../components/GuideCard'
import { EmptyState, ErrorState, Skeleton } from '../components/ui'

export default function Guides() {
  const [sp, setSp] = useSearchParams()
  const region = (sp.get('region') as Region | null) || null
  const g = useGuides(region)
  const nav = useNavigate()

  const chip = (active: boolean) =>
    cn(
      'shrink-0 cursor-pointer rounded-full px-4 py-2 text-sm font-semibold ring-1 transition',
      active ? 'bg-ink text-sand-50 ring-ink' : 'bg-white text-ink-soft ring-sand-200 hover:text-ink',
    )

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <h1 className="font-display text-2xl font-bold sm:text-3xl">Местные гиды</h1>
      <p className="mt-1 text-ink-soft">Выберите регион или опишите поездку на главной, и AI подберёт лучших под бюджет.</p>

      <div className="-mx-4 mt-6 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:flex-wrap sm:px-0">
        <button className={chip(!region)} onClick={() => setSp({})}>
          Все регионы
        </button>
        {REGION_CODES.map((r) => (
          <button key={r} className={chip(region === r)} onClick={() => setSp({ region: r })}>
            {REGIONS_SHORT[r]}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {g.isLoading ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }, (_, i) => (
              <Skeleton key={i} className="h-72 rounded-3xl" />
            ))}
          </div>
        ) : g.isError ? (
          <ErrorState message={g.error.message} onRetry={() => g.refetch()} />
        ) : g.data?.length === 0 ? (
          <EmptyState icon={<Users className="size-7" />} title="В этом регионе пока нет гидов" />
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {g.data?.map((x, i) => (
              <GuideCard key={x.id} guide={x} index={i} onBook={() => nav(`/guides/${x.id}?book=${x.id}`)} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
