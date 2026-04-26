import { useEffect } from 'react'
import { useAuthStore } from '../store/authStore'

export function useAuth() {
  const init = useAuthStore((s) => s.init)
  const initialized = useAuthStore((s) => s.initialized)

  useEffect(() => {
    void init()
  }, [init])

  return {
    initialized,
    loading: useAuthStore((s) => s.loading),
    session: useAuthStore((s) => s.session),
    user: useAuthStore((s) => s.user),
    role: useAuthStore((s) => s.role),
    error: useAuthStore((s) => s.error),
    refreshSession: useAuthStore((s) => s.refreshSession),
    signIn: useAuthStore((s) => s.signIn),
    signUp: useAuthStore((s) => s.signUp),
    signOut: useAuthStore((s) => s.signOut),
    clearError: useAuthStore((s) => s.clearError),
  }
}

