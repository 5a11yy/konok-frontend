import { useState } from 'react'
import { useCreateReview } from '../lib/queries'
import type { Booking } from '../lib/types'
import { StarInput } from './bits'
import { Button, Dialog, Label, Textarea } from './ui'
import { L, t } from '../lib/i18n'

export function ReviewDialog({
  booking,
  onClose,
  onDone,
}: {
  booking: Booking | null
  onClose: () => void
  onDone: (bookingId: number, isMock: boolean) => void
}) {
  const [rating, setRating] = useState(5)
  const [text, setText] = useState('')
  const m = useCreateReview()
  if (!booking) return null

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    m.mutate(
      { bookingId: booking.id, rating, text: text.trim() },
      {
        onSuccess: (r) => {
          onDone(booking.id, !!r.isMock)
          setText('')
          setRating(5)
          onClose()
        },
      },
    )
  }

  return (
    <Dialog open onClose={onClose} title={t('review.title', { name: booking.guideName })}>
      <form onSubmit={submit} className="space-y-4">
        <div>
          <Label>{t('review.rating')}</Label>
          <div className="flex items-center gap-3">
            <StarInput value={rating} onChange={setRating} />
            <span className="text-sm font-semibold text-ink-soft">{L().reviewHints[rating]}</span>
          </div>
        </div>
        <div>
          <Label htmlFor="review">{t('review.comment')}</Label>
          <Textarea
            id="review"
            rows={4}
            maxLength={1000}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={t('review.ph')}
            required
          />
        </div>
        <Button type="submit" variant="secondary" size="lg" className="w-full" loading={m.isPending} disabled={!text.trim()}>
          {t('review.submit')}
        </Button>
      </form>
    </Dialog>
  )
}
