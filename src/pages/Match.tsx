import { useMemo } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Compass, SearchX } from 'lucide-react'
import { useGuide, useMatch } from '../lib/queries'
import { useBookParam } from '../lib/useBookParam'
import { daysWord } from '../lib/utils'
import { isMatchFallback } from '../lib/aiFallback'
import { AiFallbackNotice } from '../components/AiFallbackNotice'
import { AiLoader } from '../components/AiLoader'
import { BookingDialog } from '../components/BookingDialog'
import { GuideCard } from '../components/GuideCard'
import { ParamChips } from '../components/bits'
import { SearchBar } from '../components/SearchBar'
import { Button, EmptyState, ErrorState } from '../components/ui'

export default function Match() {
  const [sp] = useSearchParams()
  const q = sp.get('q') ?? ''
  const nav = useNavigate()
  const m = useMatch(q)
  const book = useBookParam()

  const days = m.data?.params.days ?? 3 // сервер по умолчанию берёт 3 дня
  const fromResults = useMemo(() => m.data?.guides.find((x) => x.guide.id === book.bookId)?.guide, [m.data, book.bookId])
  const fetched = useGuide(fromResults || book.bookId == null ? NaN : book.bookId)
  const bookGuide = fromResults ?? fetched.data ?? null

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <SearchBar initial={q} busy={m.isFetching} cta="Подобрать" onSubmit={(v) => nav(`/match?q=${encodeURIComponent(v)}`)} />

      <div className="mt-6">
        {!q && <EmptyState icon={<Compass className="size-7" />} title="Опишите поездку" text="Например: «5 дней, лошади, юрты, $600, Нарын»" />}

        {m.isFetching && !m.data && (
          <AiLoader title="Подбираем гидов…" steps={['Разбираем ваш запрос…', 'Ищем гидов в нужном регионе…', 'Проверяем бюджет…', 'Объясняем, почему подходит каждый…']} />
        )}

        {m.isError && !m.isFetching && <ErrorState message={m.error.message} onRetry={() => m.refetch()} />}

        {m.data && (
          <>
            <ParamChips params={m.data.params} />
            {isMatchFallback(m.data) && (
              <AiFallbackNotice kind="match" receivedAt={m.dataUpdatedAt} onRetry={() => m.refetch()} retrying={m.isFetching} />
            )}
            {m.data.guides.length === 0 ? (
              <div className="mt-6">
                <EmptyState
                  icon={<SearchX className="size-7" />}
                  title="Подходящих гидов не нашлось"
                  text={m.data.message ?? 'Попробуйте увеличить бюджет или выбрать другой регион.'}
                  action={
                    <Button variant="outline" onClick={() => nav(`/trip?q=${encodeURIComponent(q)}`)}>
                      Построить маршрут самостоятельно
                    </Button>
                  }
                />
              </div>
            ) : (
              <>
                <p className="mt-4 text-sm text-ink-soft">
                  {m.data.message ?? `Нашли ${m.data.guides.length} — цена за ${daysWord(days)}, фиксированная, без торга.`}
                </p>
                <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {m.data.guides.map((r, i) => (
                    <GuideCard
                      key={r.guide.id}
                      index={i}
                      guide={r.guide}
                      totalPrice={r.totalPrice}
                      days={days}
                      reason={r.reason}
                      onBook={() => book.open(r.guide.id, days)}
                    />
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </div>

      <BookingDialog guide={bookGuide} defaultDays={book.days ?? days} onClose={book.close} />
    </div>
  )
}
