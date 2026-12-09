import { useEffect, useState } from 'react'
import { RefreshCw, Timer } from 'lucide-react'
import { Button } from './ui'
import { t } from '../lib/i18n'

const COOLDOWN_S = 60 // лимит AI: 15 запросов в минуту

/** Плашка «AI перегружен» с повтором после паузы. */
export function AiFallbackNotice({
  kind,
  receivedAt,
  onRetry,
  retrying,
}: {
  kind: 'match' | 'trip'
  receivedAt: number
  onRetry: () => void
  retrying: boolean
}) {
  const left = () => Math.max(0, COOLDOWN_S - Math.floor((Date.now() - receivedAt) / 1000))
  const [sec, setSec] = useState(left)
  useEffect(() => {
    setSec(left())
    const t = setInterval(() => setSec(left()), 1000)
    return () => clearInterval(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [receivedAt])

  return (
    <div className="animate-rise mt-4 flex flex-col gap-3 rounded-2xl bg-amber-50 p-4 ring-1 ring-amber-200 sm:flex-row sm:items-center">
      <Timer className="hidden size-6 shrink-0 text-amber-700 sm:block" />
      <div className="flex-1 text-sm text-amber-900">
        <b>{kind === 'match' ? t('fb.titleMatch') : t('fb.titleTrip')}</b>{' '}
        {kind === 'match' ? t('fb.textMatch') : t('fb.textTrip')} {t('fb.soon')}
      </div>
      <Button variant="outline" size="sm" className="shrink-0" onClick={onRetry} loading={retrying} disabled={sec > 0}>
        <RefreshCw className="size-4" />
        {sec > 0 ? t('fb.retryIn', { n: sec }) : t('fb.retry')}
      </Button>
    </div>
  )
}
