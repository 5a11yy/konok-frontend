import { useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { LogOut, Menu, Mountain, X } from 'lucide-react'
import { useAuth } from '../lib/auth'
import { LANGS, LOCALES, t, useLang } from '../lib/i18n'
import { cn } from '../lib/utils'
import { Button } from './ui'

export function Logo({ className }: { className?: string }) {
  return (
    <Link to="/" className={cn('flex items-center gap-2', className)}>
      <span className="grid size-9 place-items-center rounded-xl bg-ink text-ochre-400">
        <Mountain className="size-5" strokeWidth={2.4} />
      </span>
      <span className="font-display text-lg font-bold tracking-tight">Konok</span>
    </Link>
  )
}

function LangSwitch({ className }: { className?: string }) {
  const { lang, setLang } = useLang()
  return (
    <div className={cn('flex rounded-xl bg-sand-100 p-0.5 ring-1 ring-sand-200', className)} role="radiogroup" aria-label={t('nav.language')}>
      {LANGS.map((l) => (
        <button
          key={l}
          role="radio"
          aria-checked={lang === l}
          onClick={() => setLang(l)}
          className={cn(
            'cursor-pointer rounded-[10px] px-2.5 py-1 text-xs font-bold transition',
            lang === l ? 'bg-white text-ink shadow-sm' : 'text-ink-soft hover:text-ink',
          )}
        >
          {LOCALES[l].short}
        </button>
      ))}
    </div>
  )
}

export default function Layout() {
  const { user, logout } = useAuth()
  const [open, setOpen] = useState(false)
  const nav = useNavigate()
  const loc = useLocation()

  const links = [
    { to: '/guides', label: t('nav.guides') },
    { to: '/trip', label: t('nav.self') },
    ...(user?.role === 'TOURIST' ? [{ to: '/trips', label: t('nav.trips') }] : []),
    ...(user?.role === 'GUIDE' ? [{ to: '/cabinet', label: t('nav.cabinet') }] : []),
    { to: '/stats', label: t('nav.stats') },
  ]

  const doLogout = () => {
    setOpen(false)
    nav('/') // сначала уходим со защищённой страницы, иначе она перекинет на /login
    logout()
  }

  const linkCls = ({ isActive }: { isActive: boolean }) =>
    cn(
      'rounded-lg px-3 py-2 text-sm font-semibold transition',
      isActive ? 'bg-sand-200/70 text-ink' : 'text-ink-soft hover:bg-sand-100 hover:text-ink',
    )

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-[500] border-b border-sand-200/80 bg-sand-50/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:px-6">
          <Logo />
          <nav className="ml-4 hidden items-center gap-1 lg:flex">
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} className={linkCls}>
                {l.label}
              </NavLink>
            ))}
          </nav>
          <div className="ml-auto hidden items-center gap-3 lg:flex">
            <LangSwitch />
            {user ? (
              <>
                <div className="text-right leading-tight">
                  <div className="text-sm font-semibold">{user.name}</div>
                  <div className="text-xs text-ink-soft">{t(user.role === 'GUIDE' ? 'role.GUIDE' : 'role.TOURIST')}</div>
                </div>
                <Button variant="ghost" size="sm" onClick={doLogout} title={t('nav.logout')}>
                  <LogOut className="size-4" /> {t('nav.logout')}
                </Button>
              </>
            ) : (
              <Button size="sm" onClick={() => nav('/login', { state: { from: loc.pathname + loc.search } })}>
                {t('nav.login')}
              </Button>
            )}
          </div>
          <LangSwitch className="ml-auto lg:hidden" />
          <button className="cursor-pointer rounded-lg p-2 lg:hidden" onClick={() => setOpen((v) => !v)} aria-label={t('nav.menu')}>
            {open ? <X className="size-6" /> : <Menu className="size-6" />}
          </button>
        </div>
        {open && (
          <div className="animate-rise border-t border-sand-200 bg-sand-50 px-4 pb-4 lg:hidden">
            <nav className="flex flex-col gap-1 pt-2">
              {links.map((l) => (
                <NavLink key={l.to} to={l.to} className={linkCls} onClick={() => setOpen(false)}>
                  {l.label}
                </NavLink>
              ))}
            </nav>
            <div className="mt-3 border-t border-sand-200 pt-3">
              {user ? (
                <div className="flex items-center justify-between gap-3">
                  <div className="text-sm">
                    <b>{user.name}</b> · {t(user.role === 'GUIDE' ? 'role.GUIDE' : 'role.TOURIST')}
                  </div>
                  <Button variant="outline" size="sm" onClick={doLogout}>
                    <LogOut className="size-4" /> {t('nav.logout')}
                  </Button>
                </div>
              ) : (
                <Button
                  className="w-full"
                  onClick={() => {
                    setOpen(false)
                    nav('/login', { state: { from: loc.pathname + loc.search } })
                  }}
                >
                  {t('nav.login')}
                </Button>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="mt-16 border-t border-sand-200 bg-sand-100/60">
        <div className="ornament opacity-70" />
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-sm text-ink-soft sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <span>{t('footer.copy')}</span>
          <span>{t('footer.escrow')}</span>
        </div>
      </footer>
    </div>
  )
}
