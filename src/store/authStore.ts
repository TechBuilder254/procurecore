import { create } from 'zustand'
import { supabase } from '../services/supabaseClient'
import type { AppUser, UserRole } from '../types/auth'
import type { Session } from '@supabase/supabase-js'
import { applySelfServiceRegistrationGate, getSessionProfileForAuth } from '../services/profileService'

/** Defer work that calls Supabase outside the auth lock (avoids deadlocks per @supabase/auth-js onAuthStateChange docs). */
function afterAuthCallback(fn: () => void) {
  setTimeout(fn, 0)
}

let authStateListenerRegistered = false
let initInFlight: Promise<void> | null = null

type AuthState = {
  initialized: boolean
  loading: boolean
  session: Session | null
  user: AppUser | null
  role: UserRole | null
  error: string | null

  init: () => Promise<void>
  refreshSession: () => Promise<void>
  signIn: (params: { email: string; password: string }) => Promise<{ ok: boolean; role: UserRole | null }>
  signUp: (params: {
    email: string
    password: string
    fullName?: string
    companyName?: string
    inviteToken?: string
  }) => Promise<{ ok: boolean; role: UserRole | null }>
  signOut: () => Promise<void>
  clearError: () => void
}

function toAppUser(
  session: Session | null,
  profile?: { fullName: string | null; companyName: string | null } | null,
): AppUser | null {
  const u = session?.user
  if (!u) return null
  const meta = u.user_metadata
  return {
    id: u.id,
    email: u.email ?? null,
    fullName: profile?.fullName ?? (meta?.full_name as string | undefined) ?? null,
    companyName: profile?.companyName ?? (meta?.company_name as string | undefined) ?? null,
  }
}

/** Role + name fields from public.profiles (and companies.name when company_name is null). */
async function loadProfileForSession(userId: string): Promise<{
  role: UserRole | null
  fullName: string | null
  companyName: string | null
}> {
  const { role, fullName, companyName, error } = await getSessionProfileForAuth(userId)
  if (error) return { role: null, fullName: null, companyName: null }
  return { role, fullName, companyName }
}

export const useAuthStore = create<AuthState>((set, get) => ({
  initialized: false,
  loading: false,
  session: null,
  user: null,
  role: null,
  error: null,

  clearError: () => set({ error: null }),

  refreshSession: async () => {
    const { data, error } = await supabase.auth.getSession()
    if (error) {
      set({ error: error.message })
      return
    }
    const session = data.session ?? null
    if (!session?.user) {
      set({ session, user: null, role: null, error: null })
      return
    }
    await applySelfServiceRegistrationGate()
    const { role, fullName, companyName } = await loadProfileForSession(session.user.id)
    set({ session, user: toAppUser(session, { fullName, companyName }), role, error: null })
  },

  init: async () => {
    if (get().initialized) return
    if (initInFlight) {
      await initInFlight
      return
    }

    const run = (async () => {
      set({ loading: true, error: null })

      try {
        const { data, error } = await supabase.auth.getSession()
        if (error) {
          set({ loading: false, initialized: true, error: error.message })
          return
        }

        const session = data.session ?? null
        if (session?.user) {
          await applySelfServiceRegistrationGate()
          const { role, fullName, companyName } = await loadProfileForSession(session.user.id)
          set({ session, user: toAppUser(session, { fullName, companyName }), role, error: null })
        } else {
          set({ session, user: null, role: null, error: null })
        }

        if (!authStateListenerRegistered) {
          authStateListenerRegistered = true
          supabase.auth.onAuthStateChange((_event, newSession) => {
            const st = get()
            const newUid = newSession?.user?.id ?? null
            const sameSessionUser = Boolean(st.session?.user?.id && newUid && st.session.user.id === newUid)

            if (!newSession) {
              set({ session: null, user: null, role: null })
              return
            }

            // Sync session immediately; never await Supabase inside this callback (deadlock risk).
            set({
              session: newSession,
              user: toAppUser(newSession),
              role: sameSessionUser ? st.role : null,
            })

            const uid = newSession.user.id
            afterAuthCallback(() => {
              void (async () => {
                await applySelfServiceRegistrationGate()
                const { role, fullName, companyName } = await loadProfileForSession(uid)
                set((s) => {
                  if (s.session?.user?.id !== uid) return {}
                  return {
                    role: role ?? s.role,
                    user: toAppUser(s.session, { fullName, companyName }),
                  }
                })
              })()
            })
          })
        }
      } catch (e) {
        const message = e instanceof Error ? e.message : 'Failed to restore session'
        set({ error: message })
      } finally {
        set((s) => (s.initialized ? s : { ...s, loading: false, initialized: true }))
      }
    })()

    initInFlight = run
    try {
      await run
    } finally {
      initInFlight = null
    }
  },

  signIn: async ({ email, password }) => {
    set({ loading: true, error: null })
    const normalizedEmail = email.trim().toLowerCase()
    const { data, error } = await supabase.auth.signInWithPassword({
      email: normalizedEmail,
      password,
    })
    if (error) {
      set({ loading: false, error: error.message })
      return { ok: false, role: null }
    }

    const session = data.session ?? null
    if (!session?.user) {
      set({ loading: false, session, user: null, role: null })
      return { ok: true, role: null }
    }
    await applySelfServiceRegistrationGate()
    const { role, fullName, companyName } = await loadProfileForSession(session.user.id)
    set({ loading: false, session, user: toAppUser(session, { fullName, companyName }), role })
    return { ok: true, role }
  },

  signUp: async ({ email, password, fullName, companyName, inviteToken }) => {
    set({ loading: true, error: null })
    const normalizedEmail = email.trim().toLowerCase()
    const { data, error } = await supabase.auth.signUp({
      email: normalizedEmail,
      password,
      options: {
        data: {
          full_name: fullName,
          company_name: companyName,
          self_registration: inviteToken ? 'false' : 'true',
        },
      },
    })
    if (error) {
      set({ loading: false, error: error.message })
      return { ok: false, role: null }
    }

    const session = data.session ?? null
    if (session && inviteToken) {
      const { error: invErr } = await supabase.rpc('complete_user_invitation', { p_token: inviteToken })
      if (invErr) {
        set({ loading: false, error: invErr.message })
        return { ok: false, role: null }
      }
    }
    if (!session?.user) {
      set({ loading: false, session, user: null, role: null })
      return { ok: true, role: null }
    }
    await applySelfServiceRegistrationGate()
    const { role, fullName: profileFullName, companyName: profileCompanyName } = await loadProfileForSession(
      session.user.id,
    )
    set({
      loading: false,
      session,
      user: toAppUser(session, { fullName: profileFullName, companyName: profileCompanyName }),
      role,
    })
    return { ok: true, role }
  },

  signOut: async () => {
    // Clear local app state first so navigation is never blocked on global `loading` (avoids "Checking session…" hangs).
    set({ error: null, session: null, user: null, role: null })
    // `scope: 'local'` signs out in storage only (no network round-trip); default `global` can block for a long time on bad networks.
    const { error } = await supabase.auth.signOut({ scope: 'local' })
    if (error) set({ error: error.message })
  },
}))

