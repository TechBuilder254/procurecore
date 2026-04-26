import { useEffect, useState } from 'react'
import { Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { Loader } from '../components/ui/Loader'
import { getMyProfile } from '../services/profileService'
import { supabase } from '../services/supabaseClient'

export function RequireAuth() {
  const { initialized, session, loading } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [activeOk, setActiveOk] = useState<boolean | null>(null)

  useEffect(() => {
    if (!session) {
      setActiveOk(null)
      return
    }
    let cancelled = false
    void (async () => {
      const { profile } = await getMyProfile()
      if (cancelled) return
      if (profile && profile.registration_approved === false) {
        await supabase.auth.signOut()
        setActiveOk(false)
        navigate('/login', {
          replace: true,
          state: {
            message:
              'Your account is waiting for an organization administrator to approve your registration. You will be able to sign in after approval.',
          },
        })
        return
      }
      if (profile && profile.is_active === false) {
        await supabase.auth.signOut()
        setActiveOk(false)
        navigate('/login', { replace: true, state: { message: 'Your account has been deactivated.' } })
        return
      }
      setActiveOk(true)
    })()
    return () => {
      cancelled = true
    }
  }, [session, navigate])

  if (!initialized || loading) {
    return (
      <div className="flex min-h-full items-center justify-center bg-slate-50 p-6">
        <Loader label="Checking session…" />
      </div>
    )
  }

  if (!session) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  if (activeOk === null) {
    return (
      <div className="flex min-h-full items-center justify-center bg-slate-50 p-6">
        <Loader label="Verifying access…" />
      </div>
    )
  }

  if (activeOk === false) {
    return null
  }

  return <Outlet />
}
