import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, Compass, Lock, Map, Sparkles, UserRoundCheck } from 'lucide-react'
import { L, t } from '../lib/i18n'
import { useGuides } from '../lib/queries'
import { cn } from '../lib/utils'
import { Button, Card, Skeleton } from '../components/ui'
import { GuideCard } from '../components/GuideCard'

type Mode = 'guide' | 'self'

function Mountains() {
  return (
    <svg viewBox="0 0 1440 320" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-40 w-full sm:h-56" aria-hidden>
      <path d="M0 230 L180 120 L300 190 L470 70 L640 200 L780 110 L930 210 L1110 90 L1280 190 L1440 130 V320 H0Z" fill="#e0ccae" opacity=".55" />
      <path d="M470 70 L520 105 L495 100 L470 115 L445 98 L420 104Z M1110 90 L1160 125 L1130 118 L1110 132 L1085 116 L1062 124Z" fill="#fcfaf6" opacity=".9" />
      <path d="M0 270 L140 200 L260 250 L420 160 L600 260 L760 190 L900 250 L1060 170 L1240 255 L1440 200 V320 H0Z" fill="#c9a77d" opacity=".55" />
      <path d="M0 300 L200 260 L380 295 L560 250 L760 300 L960 262 L1160 298 L1340 268 L1440 285 V320 H0Z" fill="#fcfaf6" />
    </svg>
  )
}

export default function Home() {
  const [mode, setMode] = useState<Mode>('guide')
  const [text, setText] = useState('')
  const nav = useNavigate()
  const top = useGuides()

  const go = (t = text, m = mode) => {
    const q = t.trim()
    if (!q) return
    nav(`${m === 'guide' ? '/match' : '/trip'}?q=${encodeURIComponent(q)}`)
  }

  return (
    <>
      <section className="relative overflow-hidden bg-gradient-to-b from-sand-100 via-sand-100 to-sand-50">
        <div className="pointer-events-none absolute -right-24 -top-24 size-96 rounded-full bg-ochre-400/20 blur-3xl" />
        <Mountains />
        <div className="relative mx-auto max-w-3xl px-4 pb-44 pt-14 text-center sm:px-6 sm:pb-60 sm:pt-20">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/70 px-3 py-1 text-xs font-semibold text-ochre-600 ring-1 ring-sand-300">
            <Sparkles className="size-3.5" /> {t('home.badge')}
          </span>
          <h1 className="mt-5 font-display text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
            {t('home.title1')}
            <br />
            <span className="text-ochre-600">{t('home.title2')}</span>
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-ink-soft sm:text-lg">
            {t('home.subtitle')}
          </p>

          <Card className="mt-8 p-3 text-left sm:p-4">
            <div className="mb-3 grid grid-cols-2 gap-1 rounded-2xl bg-sand-100 p-1" role="tablist">
              {(
                [
                  ['guide', t('home.modeGuide'), UserRoundCheck],
                  ['self', t('home.modeSelf'), Compass],
                ] as const
              ).map(([m, label, Icon]) => (
                <button
                  key={m}
                  role="tab"
                  aria-selected={mode === m}
                  onClick={() => setMode(m)}
                  className={cn(
                    'flex cursor-pointer items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold transition',
                    mode === m ? 'bg-white text-ink shadow-sm' : 'text-ink-soft hover:text-ink',
                  )}
                >
                  <Icon className="size-4" /> {label}
                </button>
              ))}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault()
                go()
              }}
            >
              <label htmlFor="trip" className="sr-only">
                {t('search.ph')}
              </label>
              <textarea
                id="trip"
                rows={3}
                maxLength={1000}
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault()
                    go()
                  }
                }}
                placeholder={
                  mode === 'guide' ? t('home.phGuide') : t('home.phSelf')
                }
                className="w-full resize-none rounded-2xl bg-transparent px-3 py-2 text-base placeholder:text-ink-soft/50 focus:outline-none sm:text-lg"
              />
              <div className="flex flex-col gap-3 border-t border-sand-200 pt-3 sm:flex-row sm:items-center">
                <div className="flex flex-wrap gap-2">
                  {L().examples.map((ex) => (
                    <button
                      type="button"
                      key={ex.text}
                      onClick={() => {
                        setText(ex.text)
                        setMode(ex.mode)
                      }}
                      className="cursor-pointer rounded-full bg-sand-100 px-3 py-1.5 text-xs font-medium text-ink-soft ring-1 ring-sand-200 transition hover:bg-sand-200 hover:text-ink"
                    >
                      {ex.text}
                    </button>
                  ))}
                </div>
                <Button type="submit" variant="secondary" className="shrink-0 sm:ml-auto" disabled={!text.trim()}>
                  {mode === 'guide' ? t('home.ctaGuide') : t('home.ctaSelf')} <ArrowRight className="size-4" />
                </Button>
              </div>
            </form>
          </Card>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            [Sparkles, t('home.f1t'), t('home.f1d')],
            [UserRoundCheck, t('home.f2t'), t('home.f2d')],
            [Lock, t('home.f3t'), t('home.f3d')],
          ].map(([Icon, t, d], i) => {
            const I = Icon as typeof Map
            return (
              <Card key={i} className="p-6">
                <I className="size-6 text-ochre-600" />
                <h3 className="mt-3 font-display font-bold">{t as string}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{d as string}</p>
              </Card>
            )
          })}
        </div>
      </section>

      <section className="mx-auto mt-16 max-w-6xl px-4 sm:px-6">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold">{t('home.top')}</h2>
            <p className="text-sm text-ink-soft">{t('home.topSub')}</p>
          </div>
          <Button variant="outline" size="sm" onClick={() => nav('/guides')}>
            {t('home.allGuides')} <ArrowRight className="size-4" />
          </Button>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {top.isLoading
            ? Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="h-72 rounded-3xl" />)
            : top.data
                ?.slice(0, 3)
                .map((g, i) => <GuideCard key={g.id} guide={g} index={i} onBook={() => nav(`/guides/${g.id}?book=${g.id}`)} />)}
        </div>
      </section>
    </>
  )
}
