import { useEffect, useState } from 'react'
import { Sparkles } from 'lucide-react'
import { Card } from './ui'

/** Поэтапный лоадер для медленных AI-запросов (10–15 с, при холодном старте до минуты). */
export function AiLoader({ title, steps }: { title: string; steps: string[] }) {
  const [sec, setSec] = useState(0)
  useEffect(() => {
    const t = setInterval(() => setSec((s) => s + 1), 1000)
    return () => clearInterval(t)
  }, [])
  const stepIdx = Math.min(steps.length - 1, Math.floor(sec / 4))
  const progress = Math.min(95, (1 - Math.exp(-sec / 9)) * 100)

  return (
    <Card className="animate-rise overflow-hidden p-6 sm:p-8" aria-live="polite">
      <div className="flex items-center gap-3">
        <span className="grid size-11 place-items-center rounded-2xl bg-ochre-500/15 text-ochre-600">
          <Sparkles className="size-5 animate-pulse" />
        </span>
        <div className="min-w-0">
          <div className="font-display text-base font-bold sm:text-lg">{title}</div>
          <div className="text-sm text-ink-soft">{steps[stepIdx]}</div>
        </div>
        <div className="ml-auto shrink-0 whitespace-nowrap text-sm tabular-nums text-ink-soft">{sec} с</div>
      </div>
      <div className="mt-5 h-2 overflow-hidden rounded-full bg-sand-200">
        <div className="h-full rounded-full bg-gradient-to-r from-ochre-400 to-felt-500 transition-all duration-1000" style={{ width: `${progress}%` }} />
      </div>
      {sec >= 20 && (
        <p className="mt-4 text-sm text-ink-soft">
          Сервер, похоже, просыпался после простоя. Это бывает только с первым запросом, подождите ещё немного.
        </p>
      )}
    </Card>
  )
}
