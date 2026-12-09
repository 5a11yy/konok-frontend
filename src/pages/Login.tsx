import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { Backpack, Mountain } from 'lucide-react'
import { useAuth } from '../lib/auth'
import type { User } from '../lib/types'
import { Button, Card, Input, Label } from '../components/ui'
import { t } from '../lib/i18n'

export default function Login() {
  const { user, login } = useAuth()
  const nav = useNavigate()
  const loc = useLocation()
  const from = (loc.state as { from?: string } | null)?.from
  const [email, setEmail] = useState('')
  const [name, setName] = useState('')
  const [pending, setPending] = useState<string | null>(null)

  const redirect = (u: User) => {
    // Гида ведём в кабинет, туриста — туда, откуда пришёл (например, в окно брони)
    if (u.role === 'GUIDE') nav('/cabinet', { replace: true })
    else nav(from && from !== '/login' ? from : '/', { replace: true })
  }

  if (user && !pending) return <Navigate to={user.role === 'GUIDE' ? '/cabinet' : from || '/'} replace />

  const doLogin = async (key: string, e: string, n?: string) => {
    setPending(key)
    try {
      redirect(await login(e, n))
    } catch {
      setPending(null) // ошибка уже показана toast'ом
    }
  }

  return (
    <div className="mx-auto grid max-w-md px-4 py-12 sm:py-20">
      <Card className="p-6 sm:p-8">
        <h1 className="font-display text-2xl font-bold">{t('login.title')}</h1>
        <p className="mt-1 text-sm text-ink-soft">{t('login.subtitle')}</p>

        <form
          className="mt-6 space-y-4"
          onSubmit={(e) => {
            e.preventDefault()
            doLogin('form', email, name)
          }}
        >
          <div>
            <Label htmlFor="email">{t('login.email')}</Label>
            <Input id="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@mail.com" />
          </div>
          <div>
            <Label htmlFor="name">
              {t('login.name')} <span className="font-normal text-ink-soft">{t('login.nameHint')}</span>
            </Label>
            <Input id="name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} placeholder={t('login.namePh')} />
          </div>
          <Button type="submit" size="lg" className="w-full" loading={pending === 'form'} disabled={!!pending}>
            {t('login.submit')}
          </Button>
        </form>

        <div className="my-6 flex items-center gap-3 text-xs font-semibold uppercase tracking-wider text-ink-soft">
          <span className="h-px flex-1 bg-sand-200" /> {t('login.demo')} <span className="h-px flex-1 bg-sand-200" />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <Button variant="outline" loading={pending === 'tourist'} disabled={!!pending} onClick={() => doLogin('tourist', 'tourist@konok.kg')}>
            <Backpack className="size-4" /> {t('login.asTourist')}
          </Button>
          <Button variant="outline" loading={pending === 'guide'} disabled={!!pending} onClick={() => doLogin('guide', 'guide@konok.kg')}>
            <Mountain className="size-4" /> {t('login.asGuide')}
          </Button>
        </div>
      </Card>
    </div>
  )
}
