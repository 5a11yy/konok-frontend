import { useEffect, useState } from 'react'
import { Search } from 'lucide-react'
import { Button } from './ui'
import { t } from '../lib/i18n'

export function SearchBar({ initial, onSubmit, busy, cta }: { initial: string; onSubmit: (q: string) => void; busy?: boolean; cta: string }) {
  const [v, setV] = useState(initial)
  useEffect(() => {
    setV(initial)
  }, [initial])
  return (
    <form
      className="flex gap-2 rounded-2xl bg-white p-2 ring-1 ring-sand-200 shadow-sm"
      onSubmit={(e) => {
        e.preventDefault()
        if (v.trim() && !busy) onSubmit(v.trim())
      }}
    >
      <Search className="ml-2 mt-3 size-5 shrink-0 text-ink-soft" />
      <input
        value={v}
        onChange={(e) => setV(e.target.value)}
        maxLength={1000}
        className="min-w-0 flex-1 bg-transparent px-1 text-base focus:outline-none"
        placeholder={t('search.ph')}
        aria-label={t('search.ph')}
      />
      <Button type="submit" variant="secondary" loading={busy} disabled={!v.trim()}>
        {cta}
      </Button>
    </form>
  )
}
