import { useSearchParams } from 'react-router-dom'

/** ?book=<guideId>&days=<n> — открыть окно брони (в т.ч. после возврата со страницы входа). */
export function useBookParam() {
  const [sp, setSp] = useSearchParams()
  const bookId = sp.get('book') ? Number(sp.get('book')) : null
  const days = sp.get('days') ? Number(sp.get('days')) : null
  const open = (guideId: number, d?: number | null) => {
    const p = new URLSearchParams(sp)
    p.set('book', String(guideId))
    if (d) p.set('days', String(d))
    else p.delete('days')
    setSp(p, { replace: true })
  }
  const close = () => {
    const p = new URLSearchParams(sp)
    p.delete('book')
    p.delete('days')
    setSp(p, { replace: true })
  }
  return { bookId, days, open, close }
}
