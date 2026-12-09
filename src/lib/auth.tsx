import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { api, authStore } from './api'
import type { User } from './types'

interface AuthCtx {
  user: User | null
  login: (email: string, name?: string) => Promise<User>
  logout: () => void
}

const Ctx = createContext<AuthCtx | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => authStore.get())
  const qc = useQueryClient()

  useEffect(() => {
    const sync = () => setUser(authStore.get())
    window.addEventListener('konok:auth', sync)
    window.addEventListener('storage', sync) // другие вкладки
    return () => {
      window.removeEventListener('konok:auth', sync)
      window.removeEventListener('storage', sync)
    }
  }, [])

  const login = async (email: string, name?: string) => {
    const u = await api.login(email.trim(), name?.trim())
    qc.removeQueries({ queryKey: ['me'] })
    authStore.set(u)
    return u
  }

  const logout = () => {
    authStore.clear()
    qc.removeQueries({ queryKey: ['me'] })
  }

  return <Ctx.Provider value={{ user, login, logout }}>{children}</Ctx.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const c = useContext(Ctx)
  if (!c) throw new Error('useAuth вне AuthProvider')
  return c
}
