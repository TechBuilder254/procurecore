import { supabase } from './supabaseClient'

export type AuditLogRow = {
  id: string
  action: string
  entity_type: string | null
  entity_id: string | null
  actor_id: string | null
  details: Record<string, unknown> | null
  created_at: string
}

export async function listAuditLogs(limit = 100) {
  const { data, error } = await supabase
    .from('audit_logs')
    .select('id,action,entity_type,entity_id,actor_id,details,created_at')
    .order('created_at', { ascending: false })
    .limit(limit)
  return { rows: (data as AuditLogRow[]) ?? [], error: error?.message ?? null }
}

export async function logAuditEvent(input: {
  action: string
  entity_type?: string | null
  entity_id?: string | null
  details?: Record<string, unknown> | null
}) {
  const { data: auth } = await supabase.auth.getUser()
  const uid = auth.user?.id
  if (!uid) return { error: 'Not authenticated' as string | null }
  const { error } = await supabase.from('audit_logs').insert({
    action: input.action,
    entity_type: input.entity_type ?? null,
    entity_id: input.entity_id ?? null,
    actor_id: uid,
    details: input.details ?? null,
  })
  return { error: error?.message ?? null }
}
