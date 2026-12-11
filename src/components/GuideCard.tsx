import { Link } from 'react-router-dom'
import { Languages, MapPin, Sparkles } from 'lucide-react'
import { regionShort } from '../lib/constants'
import { t } from '../lib/i18n'
import type { Guide } from '../lib/types'
import { daysWord, usd } from '../lib/utils'
import { GuideAvatar, Rating, TagList, languagesText } from './bits'
import { Button, Card } from './ui'

interface Props {
  guide: Guide
  /** Для результатов подбора: итог за N дней и объяснение AI */
  totalPrice?: number
  days?: number
  reason?: string
  onBook: () => void
  index?: number
}

export function GuideCard({ guide: g, totalPrice, days, reason, onBook, index = 0 }: Props) {
  return (
    <Card className="animate-rise flex flex-col p-5 sm:p-6" style={{ animationDelay: `${index * 70}ms` }}>
      <div className="flex gap-4">
        <GuideAvatar name={g.name} id={g.id} />
        <div className="min-w-0 flex-1">
          <Link to={`/guides/${g.id}`} className="font-display text-lg font-bold leading-tight hover:text-ochre-600">
            {g.name}
          </Link>
          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink-soft">
            <span className="inline-flex items-center gap-1">
              <MapPin className="size-4" />
              {regionShort(g.region)}
            </span>
            <Rating rating={g.rating} count={g.reviewsCount} />
          </div>
          <div className="mt-1 inline-flex items-center gap-1 text-sm text-ink-soft">
            <Languages className="size-4" /> {languagesText(g.languages)}
          </div>
        </div>
      </div>

      <TagList tags={g.specialties} className="mt-4" />

      {reason ? (
        <div className="mt-4 rounded-2xl bg-sand-100 p-4">
          <div className="mb-1 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-ochre-600">
            <Sparkles className="size-3.5" /> {t('card.why')}
          </div>
          <p className="text-sm leading-relaxed">{reason}</p>
        </div>
      ) : (
        <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-ink-soft">{g.description}</p>
      )}

      <div className="mt-auto flex flex-wrap items-end justify-between gap-3 pt-5">
        <div>
          {totalPrice != null && days ? (
            <>
              <div className="font-display text-2xl font-bold">
                {usd(totalPrice)} <span className="text-base font-semibold text-ink-soft">{t('card.for', { days: daysWord(days) })}</span>
              </div>
              <div className="text-sm text-ink-soft">{usd(g.pricePerDay)} {t('common.perDay')}</div>
            </>
          ) : (
            <div className="whitespace-nowrap font-display text-2xl font-bold">
              {usd(g.pricePerDay)} <span className="text-base font-semibold text-ink-soft">{t('common.perDay')}</span>
            </div>
          )}
        </div>
        <Button variant="secondary" onClick={onBook}>
          {t('common.book')}
        </Button>
      </div>
    </Card>
  )
}
