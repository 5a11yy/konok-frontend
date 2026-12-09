import { useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { LogOut, Menu, Mountain, X } from 'lucide-react'
import { useAuth } from '../lib/auth'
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

export default function Layout() {
  const { user, logout } = useAuth()
  const [open, setOpen] = useState(false)
  const nav = useNavigate()
  const loc = useLocation()

  const links = [
    { to: '/guides', label: 'Гиды' },
    { to: '/trip', label: 'Самостоятельно' },
    ...(user?.role === 'TOURIST' ? [{ to: '/trips', label: 'Мои поездки' }] : []),
    ...(user?.role === 'GUIDE' ? [{ to: '/cabinet', label: 'Кабинет гида' }] : []),
    { to: '/stats', label: 'Статистика' },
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
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4 sm:px-6">
          <Logo />
          <nav className="ml-6 hidden items-center gap-1 md:flex">
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} className={linkCls}>
                {l.label}
              </NavLink>
            ))}
          </nav>
          <div className="ml-auto hidden items-center gap-3 md:flex">
            {user ? (
              <>
                <div className="text-right leading-tight">
                  <div className="text-sm font-semibold">{user.name}</div>
                  <div className="text-xs text-ink-soft">{user.role === 'GUIDE' ? 'Гид' : 'Турист'}</div>
                </div>
                <Button variant="ghost" size="sm" onClick={doLogout} title="Выйти">
                  <LogOut className="size-4" /> Выйти
                </Button>
              </>
            ) : (
              <Button size="sm" onClick={() => nav('/login', { state: { from: loc.pathname + loc.search } })}>
                Войти
              </Button>
            )}
          </div>
          <button
            className="ml-auto cursor-pointer rounded-lg p-2 md:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-label="Меню"
          >
            {open ? <X className="size-6" /> : <Menu className="size-6" />}
          </button>
        </div>
        {open && (
          <div className="animate-rise border-t border-sand-200 bg-sand-50 px-4 pb-4 md:hidden">
            <nav className="flex flex-col gap-1 pt-2">
              {links.map((l) => (
                <NavLink key={l.to} to={l.to} className={linkCls} onClick={() => setOpen(false)}>
                  {l.label}
                </NavLink>
              ))}
            </nav>
            <div className="mt-3 border-t border-sand-200 pt-3">
              {user ? (
                <div className="flex items-center justify-between">
                  <div className="text-sm">
                    <b>{user.name}</b> · {user.role === 'GUIDE' ? 'гид' : 'турист'}
                  </div>
                  <Button variant="outline" size="sm" onClick={doLogout}>
                    <LogOut className="size-4" /> Выйти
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
                  Войти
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
          <span>© 2026 Konok · местные гиды Кыргызстана</span>
          <span>Платежи в демо-режиме: деньги «замораживаются» до конца тура (escrow-симуляция)</span>
        </div>
      </footer>
    </div>
  )
}
