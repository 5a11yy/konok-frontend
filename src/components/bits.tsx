// Небольшие доменные компоненты: аватар, рейтинг, чипы параметров, бейдж статуса.
import { Star } from 'lucide-react'
import { STATUS_CLASS, languageName, regionShort, statusName, tagName } from '../lib/constants'
import { t } from '../lib/i18n'
import type { BookingStatus, TripParams } from '../lib/types'
import { cn, daysWord, initials, usd } from '../lib/utils'
import { Badge } from './ui'

const AVATAR_BG = ['bg-ochre-500', 'bg-felt-500', 'bg-steppe-500', 'bg-lake-500', 'bg-ink']

export function GuideAvatar({ name, id, size = 'md' }: { name: string; id: number; size?: 'md' | 'lg' }) {
  return (
    <div
      className={cn(
        'grid shrink-0 place-items-center rounded-2xl font-display font-bold text-white',
        AVATAR_BG[id % AVATAR_BG.length],
        size === 'lg' ? 'size-20 text-2xl' : 'size-14 text-lg',
      )}
      aria-hidden
    >
      {initials(name)}
    </div>
  )
}

export function Rating({ rating, count }: { rating: number; count: number }) {
  return (
    <span className="inline-flex items-center gap-1 text-sm">
      <Star className="size-4 fill-ochre-400 text-ochre-400" />
      <b>{rating.toFixed(1)}</b>
      <span className="text-ink-soft">({count})</span>
    </span>
  )
}

export function TagList({ tags, className }: { tags: string[]; className?: string }) {
  return (
    <div className={cn('flex flex-wrap gap-1.5', className)}>
      {tags.map((tag) => (
        <Badge key={tag}>{tagName(tag)}</Badge>
      ))}
    </div>
  )
}

export const languagesText = (langs: string[]) => langs.map(languageName).join(', ')

export function ParamChips({ params }: { params: TripParams }) {
  const chips: string[] = []
  if (params.days) chips.push(daysWord(params.days))
  if (params.budget) chips.push(t('chips.upTo', { amount: usd(params.budget) }))
  if (params.region) chips.push(regionShort(params.region))
  for (const i of params.interests ?? []) chips.push(tagName(i))
  if (!chips.length) return null
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-xs font-semibold uppercase tracking-wider text-ink-soft">{t('chips.ai')}</span>
      {chips.map((c, i) => (
        <span key={i} className="rounded-full bg-ink px-3 py-1 text-sm font-semibold text-sand-50">
          {c}
        </span>
      ))}
    </div>
  )
}

export function StatusBadge({ status, forGuide }: { status: BookingStatus; forGuide?: boolean }) {
  return (
    <span className={cn('inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ring-1', STATUS_CLASS[status])}>
      {statusName(status, forGuide)}
    </span>
  )
}

export function StarInput({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <div className="flex gap-1" role="radiogroup" aria-label={t('review.rating')}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          aria-label={t('review.ratingOf', { n })}
          onClick={() => onChange(n)}
          className="cursor-pointer p-1 transition hover:scale-110"
        >
          <Star className={cn('size-8', n <= value ? 'fill-ochre-400 text-ochre-400' : 'text-sand-300')} />
        </button>
      ))}
    </div>
  )
}
