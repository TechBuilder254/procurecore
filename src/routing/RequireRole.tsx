import { Navigate, Outlet } from 'react-router-dom'
import type { UserRole } from '../types/auth'
import { useAuth } from '../hooks/useAuth'
import { Loader } from '../components/ui/Loader'

export function RequireRole({ allow }: { allow: UserRole[] }) {
  const { initialized, loading, session, role } = useAuth()

  if (!initialized || loading) {
    return (
      <div className="flex min-h-full items-center justify-center bg-slate-50 p-6">
        <Loader label="Checking permissions…" />
      </div>
    )
  }

  if (!session) return <Navigate to="/login" replace />
  if (!role || !allow.includes(role)) return <Navigate to="/dashboard" replace />

  return <Outlet />
}

