import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import type { Role } from '../lib/types'
import { EmptyState } from './ui'
import { ShieldAlert } from 'lucide-react'

export function RequireRole({ role, children }: { role: Role; children: ReactNode }) {
  const { user } = useAuth()
  const loc = useLocation()
  if (!user) return <Navigate to="/login" replace state={{ from: loc.pathname + loc.search }} />
  if (user.role !== role)
    return (
      <div className="mx-auto max-w-xl px-4 py-16">
        <EmptyState
          icon={<ShieldAlert className="size-7" />}
          title="Нет доступа"
          text={role === 'GUIDE' ? 'Этот раздел доступен только гидам.' : 'Этот раздел доступен только туристам.'}
        />
      </div>
    )
  return <>{children}</>
}
