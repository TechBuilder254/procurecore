import { supabase } from './supabaseClient'
import type { UserRole } from '../types/auth'

export type Profile = {
  id: string
  email: string | null
  full_name: string | null
  company_name: string | null
  company_id: string | null
  role: UserRole
  is_active: boolean
  /** false = self-registered, waiting for org admin to approve (cannot use the app) */
  registration_approved: boolean
}

/**
 * Role + display fields for the signed-in user, straight from the DB.
 * Use this for the shell UI so **company** comes from the org that linked the user (profile / companies), not from stale `user_metadata`.
 */
export async function getSessionProfileForAuth(userId: string) {
  const { data, error } = await supabase
    .from('profiles')
    .select('role, full_name, company_name, company_id')
    .eq('id', userId)
    .single()

  if (error || !data) {
    return { role: null as UserRole | null, fullName: null as string | null, companyName: null as string | null, error: error?.message ?? null }
  }
  const row = data as {
    role: UserRole
    full_name: string | null
    company_name: string | null
    company_id: string | null
  }
  let companyName = row.company_name?.trim() || null
  if (!companyName && row.company_id) {
    const { data: co } = await supabase.from('companies').select('name').eq('id', row.company_id).single()
    companyName = (co as { name?: string } | null)?.name?.trim() ?? null
  }
  return {
    role: (row.role ?? null) as UserRole | null,
    fullName: row.full_name?.trim() || null,
    companyName,
    error: null as string | null,
  }
}

export async function getMyProfile() {
  const { data: auth } = await supabase.auth.getUser()
  const uid = auth.user?.id
  if (!uid) return { profile: null as Profile | null, error: null as string | null }

  const { data, error } = await supabase
    .from('profiles')
    .select('id,email,full_name,company_name,company_id,role,is_active,registration_approved')
    .eq('id', uid)
    .single()

  return { profile: (data as Profile) ?? null, error: error?.message ?? null }
}

export async function getProfileById(id: string) {
  const { data, error } = await supabase
    .from('profiles')
    .select('id,email,full_name,company_name,company_id,role,is_active,registration_approved')
    .eq('id', id)
    .single()
  return { profile: (data as Profile) ?? null, error: error?.message ?? null }
}

/** After login/signup, apply pending state for self-service users (no invite), then clear metadata so this runs once. */
export async function applySelfServiceRegistrationGate() {
  const { data: auth } = await supabase.auth.getUser()
  const u = auth.user
  if (!u) return { error: null as string | null }
  if (u.user_metadata?.self_registration !== 'true') {
    return { error: null as string | null }
  }
  const { error: rpcErr } = await supabase.rpc('apply_self_service_registration')
  if (rpcErr) return { error: rpcErr.message }
  const meta = { ...(u.user_metadata as Record<string, unknown>) }
  meta.self_registration = false
  const { error: mErr } = await supabase.auth.updateUser({ data: meta as { [k: string]: unknown } })
  if (mErr) return { error: mErr.message }
  return { error: null as string | null }
}

/** Admin: allow a self-registered user to use the app. */
export async function approveUserRegistration(id: string) {
  const { error } = await supabase
    .from('profiles')
    .update({ registration_approved: true, is_active: true, updated_at: new Date().toISOString() })
    .eq('id', id)
  if (error) return { error: error.message }
  try {
    const { logAuditEvent } = await import('./auditService')
    await logAuditEvent({ action: 'user.approve_registration', entity_type: 'profile', entity_id: id, details: {} })
  } catch {
    /* best-effort */
  }
  return { error: null as string | null }
}

export async function updateMyProfile(updates: { full_name: string; company_id?: string | null }) {
  const { data: auth } = await supabase.auth.getUser()
  const uid = auth.user?.id
  if (!uid) return { error: 'Not authenticated' as string | null }

  const patch: Record<string, unknown> = {
    full_name: updates.full_name,
    updated_at: new Date().toISOString(),
  }

  let metaCompanyName: string | null | undefined
  if (updates.company_id !== undefined) {
    let company_name: string | null = null
    if (updates.company_id) {
      const { data: co } = await supabase.from('companies').select('name').eq('id', updates.company_id).single()
      company_name = (co as { name?: string } | null)?.name ?? null
    }
    patch.company_id = updates.company_id || null
    patch.company_name = company_name
    metaCompanyName = company_name
  }

  const { error } = await supabase.from('profiles').update(patch).eq('id', uid)
  if (error) return { error: error.message }

  const { error: metaErr } = await supabase.auth.updateUser({
    data: {
      full_name: updates.full_name,
      ...(metaCompanyName !== undefined ? { company_name: metaCompanyName ?? undefined } : {}),
    },
  })
  if (metaErr) return { error: metaErr.message }

  return { error: null as string | null }
}

export async function listProfiles() {
  const { data, error } = await supabase
    .from('profiles')
    .select('id,email,full_name,company_name,company_id,role,is_active,registration_approved,created_at')
    .order('created_at', { ascending: false })

  return { profiles: (data as any[]) ?? [], error: error?.message ?? null }
}

export async function updateProfileRole(params: { id: string; role: UserRole }) {
  const { error } = await supabase.from('profiles').update({ role: params.role }).eq('id', params.id)
  if (error) return { error: error.message }
  try {
    const { logAuditEvent } = await import('./auditService')
    await logAuditEvent({
      action: 'role.update',
      entity_type: 'profile',
      entity_id: params.id,
      details: { role: params.role },
    })
  } catch {
    /* audit best-effort */
  }
  return { error: null as string | null }
}

export async function setProfileActive(params: { id: string; is_active: boolean }) {
  const { error } = await supabase.from('profiles').update({ is_active: params.is_active }).eq('id', params.id)
  if (error) return { error: error.message }
  try {
    const { logAuditEvent } = await import('./auditService')
    await logAuditEvent({
      action: params.is_active ? 'user.activate' : 'user.deactivate',
      entity_type: 'profile',
      entity_id: params.id,
      details: {},
    })
  } catch {
    /* empty */
  }
  return { error: null as string | null }
}

export async function updateProfileCompany(params: { id: string; company_id: string | null }) {
  let company_name: string | null = null
  if (params.company_id) {
    const { data } = await supabase.from('companies').select('name').eq('id', params.company_id).single()
    company_name = (data as { name?: string } | null)?.name ?? null
  }
  const { error } = await supabase
    .from('profiles')
    .update({ company_id: params.company_id, company_name, updated_at: new Date().toISOString() })
    .eq('id', params.id)
  return { error: error?.message ?? null }
}
