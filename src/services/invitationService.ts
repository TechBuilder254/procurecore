import { supabase } from './supabaseClient'
import type { UserRole } from '../types/auth'

export type InvitationRow = {
  id: string
  email: string
  role: UserRole
  company_id: string | null
  token: string
  expires_at: string
  used_at: string | null
  created_at: string
}

export type InvitationPreview = {
  valid: boolean
  email?: string
  role?: UserRole
  company_id?: string | null
  company_name?: string | null
}

export async function getInvitationPublic(token: string) {
  const { data, error } = await supabase.rpc('get_invitation', { p_token: token })
  if (error) return { preview: { valid: false } as InvitationPreview, error: error.message }
  const j = data as { valid?: boolean; email?: string; role?: string; company_id?: string | null; company_name?: string | null }
  if (!j?.valid) return { preview: { valid: false } as InvitationPreview, error: null as string | null }
  return {
    preview: {
      valid: true,
      email: j.email,
      role: j.role as UserRole,
      company_id: j.company_id ?? null,
      company_name: j.company_name ?? null,
    },
    error: null as string | null,
  }
}

export async function createUserInvitation(input: {
  email: string
  role: UserRole
  companyId: string | null
  token: string
}) {
  const { data: auth } = await supabase.auth.getUser()
  const uid = auth.user?.id
  if (!uid) return { error: 'Not authenticated' as string | null }
  const { error } = await supabase.from('user_invitations').insert({
    email: input.email.trim().toLowerCase(),
    role: input.role,
    company_id: input.companyId,
    invited_by: uid,
    token: input.token,
  })
  return { error: error?.message ?? null }
}

export async function listInvitations() {
  const { data, error } = await supabase
    .from('user_invitations')
    .select('id,email,role,company_id,token,expires_at,used_at,created_at')
    .order('created_at', { ascending: false })
  return { rows: (data as InvitationRow[]) ?? [], error: error?.message ?? null }
}

export async function deleteInvitation(id: string) {
  const { error } = await supabase.from('user_invitations').delete().eq('id', id)
  return { error: error?.message ?? null }
}
