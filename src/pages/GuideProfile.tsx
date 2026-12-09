import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Languages, Lock, MapPin, Wallet } from 'lucide-react'
import { LANGUAGES, REGIONS, TAGS, label } from '../lib/constants'
import { useGuide } from '../lib/queries'
import { useBookParam } from '../lib/useBookParam'
import { usd } from '../lib/utils'
import { BookingDialog } from '../components/BookingDialog'
import { GuideAvatar, Rating } from '../components/bits'
import { Badge, Button, Card, ErrorState, Skeleton } from '../components/ui'

export default function GuideProfile() {
  const { id } = useParams()
  const g = useGuide(Number(id))
  const book = useBookParam()

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <Link to="/guides" className="inline-flex items-center gap-1 text-sm font-semibold text-ink-soft hover:text-ink">
        <ArrowLeft className="size-4" /> Все гиды
      </Link>

      {g.isLoading && <Skeleton className="mt-4 h-96 rounded-3xl" />}
      {g.isError && (
        <div className="mt-4">
          <ErrorState message={g.error.message} onRetry={() => g.refetch()} />
        </div>
      )}

      {g.data && (
        <div className="mt-4 grid gap-6 lg:grid-cols-[1fr_320px]">
          <Card className="animate-rise p-6 sm:p-8">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <GuideAvatar name={g.data.name} id={g.data.id} size="lg" />
              <div>
                <h1 className="font-display text-2xl font-bold sm:text-3xl">{g.data.name}</h1>
                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-soft">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="size-4" /> {REGIONS[g.data.region]}
                  </span>
                  <Rating rating={g.data.rating} count={g.data.reviewsCount} />
                </div>
              </div>
            </div>
            <div className="ornament my-6" />
            <h2 className="font-display font-bold">О гиде</h2>
            <p className="mt-2 leading-relaxed text-ink-soft">{g.data.description}</p>

            <h2 className="mt-6 font-display font-bold">Специализация</h2>
            <div className="mt-2 flex flex-wrap gap-2">
              {g.data.specialties.map((t) => (
                <Badge key={t} className="px-3 py-1.5 text-sm">
                  {label(TAGS, t)}
                </Badge>
              ))}
            </div>

            <h2 className="mt-6 flex items-center gap-2 font-display font-bold">
              <Languages className="size-5 text-ochre-600" /> Языки
            </h2>
            <p className="mt-2 text-ink-soft">{g.data.languages.map((l) => label(LANGUAGES, l)).join(' · ')}</p>
          </Card>

          <Card className="h-fit p-6 lg:sticky lg:top-24">
            <div className="flex items-center gap-2 text-sm text-ink-soft">
              <Wallet className="size-4" /> Фиксированная цена
            </div>
            <div className="mt-1 font-display text-3xl font-bold">
              {usd(g.data.pricePerDay)} <span className="text-base font-semibold text-ink-soft">/ день</span>
            </div>
            <Button variant="secondary" size="lg" className="mt-5 w-full" onClick={() => book.open(g.data.id)}>
              Забронировать
            </Button>
            <p className="mt-4 flex items-start gap-2 text-xs text-ink-soft">
              <Lock className="mt-0.5 size-3.5 shrink-0" /> Деньги замораживаются до завершения тура. Телефон гида откроется после оплаты.
            </p>
          </Card>
        </div>
      )}

      <BookingDialog guide={book.bookId != null ? (g.data ?? null) : null} defaultDays={book.days} onClose={book.close} />
    </div>
  )
}
