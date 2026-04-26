import { supabase } from './supabaseClient'
import type { ProcurementStatus } from '../types/procurement'
import { logAuditEvent } from './auditService'

export type ProcurementRow = {
  id: string
  item: string
  quantity: number
  estimated_price: number | null
  supplier_id: string | null
  description: string | null
  status: ProcurementStatus
  requester_id: string
  created_at: string
  updated_at: string
}

export async function listProcurements(params?: {
  q?: string
  status?: ProcurementStatus | ''
  limit?: number
}) {
  let query = supabase
    .from('procurements')
    .select(
      'id,item,quantity,estimated_price,description,status,created_at,requester_id,supplier_id, requester:profiles!procurements_requester_id_fkey (full_name, email)',
    )
    .order('created_at', { ascending: false })

  if (params?.status) query = query.eq('status', params.status)
  if (params?.q) query = query.ilike('item', `%${params.q}%`)
  if (params?.limit != null) query = query.limit(params.limit)

  const { data, error } = await query
  return { rows: (data as any[]) ?? [], error: error?.message ?? null }
}

export async function createProcurement(input: {
  item: string
  quantity: number
  estimated_price?: number | null
  supplier_id?: string | null
  description?: string | null
}) {
  const { data: auth } = await supabase.auth.getUser()
  const uid = auth.user?.id
  if (!uid) return { id: null as string | null, error: 'Not authenticated' }

  const { data, error } = await supabase
    .from('procurements')
    .insert({
      item: input.item,
      quantity: input.quantity,
      estimated_price: input.estimated_price ?? null,
      supplier_id: input.supplier_id ?? null,
      description: input.description ?? null,
      requester_id: uid,
    })
    .select('id')
    .single()

  return { id: (data as any)?.id ?? null, error: error?.message ?? null }
}

export async function getProcurement(id: string) {
  const { data, error } = await supabase
    .from('procurements')
    .select('*')
    .eq('id', id)
    .single()

  return { row: (data as ProcurementRow) ?? null, error: error?.message ?? null }
}

export async function listApprovals(procurementId: string) {
  const { data, error } = await supabase
    .from('procurement_approvals')
    .select('id,decision,comment,created_at,decided_by')
    .eq('procurement_id', procurementId)
    .order('created_at', { ascending: false })

  return { rows: (data as any[]) ?? [], error: error?.message ?? null }
}

export async function listComments(procurementId: string) {
  const { data, error } = await supabase
    .from('procurement_comments')
    .select('id,body,created_at,author_id')
    .eq('procurement_id', procurementId)
    .order('created_at', { ascending: false })

  return { rows: (data as any[]) ?? [], error: error?.message ?? null }
}

export async function addComment(procurementId: string, body: string) {
  const { data: auth } = await supabase.auth.getUser()
  const uid = auth.user?.id
  if (!uid) return { error: 'Not authenticated' }

  const { error } = await supabase.from('procurement_comments').insert({
    procurement_id: procurementId,
    author_id: uid,
    body,
  })

  return { error: error?.message ?? null }
}

export async function decideProcurement(input: {
  procurementId: string
  decision: 'approved' | 'rejected'
  comment?: string | null
}) {
  const { data: auth } = await supabase.auth.getUser()
  const uid = auth.user?.id
  if (!uid) return { error: 'Not authenticated' }

  const { error: updErr } = await supabase
    .from('procurements')
    .update({ status: input.decision })
    .eq('id', input.procurementId)

  if (updErr) return { error: updErr.message }

  const { error: insErr } = await supabase.from('procurement_approvals').insert({
    procurement_id: input.procurementId,
    decided_by: uid,
    decision: input.decision,
    comment: input.comment ?? null,
  })
  if (insErr) return { error: insErr.message }
  void logAuditEvent({
    action: `procurement.${input.decision}`,
    entity_type: 'procurement',
    entity_id: input.procurementId,
    details: { comment: input.comment ?? null },
  })
  return { error: null as string | null }
}

export async function deleteProcurement(id: string) {
  const { error } = await supabase.from('procurements').delete().eq('id', id)
  if (error) return { error: error.message }
  void logAuditEvent({ action: 'procurement.delete', entity_type: 'procurement', entity_id: id, details: {} })
  return { error: null as string | null }
}

export async function listProcurementsBySupplier(supplierId: string) {
  const { data, error } = await supabase
    .from('procurements')
    .select('id,item,quantity,status,created_at')
    .eq('supplier_id', supplierId)
    .order('created_at', { ascending: false })

  return { rows: (data as any[]) ?? [], error: error?.message ?? null }
}

export async function listPendingApprovals(options?: { limit?: number }) {
  let q = supabase
    .from('procurements')
    .select(
      'id,item,quantity,created_at,requester_id, requester:profiles!procurements_requester_id_fkey (full_name, email)',
    )
    .eq('status', 'pending')
    .order('created_at', { ascending: false })
  if (options?.limit != null) {
    q = q.limit(options.limit)
  }
  const { data, error } = await q
  return { rows: (data as any[]) ?? [], error: error?.message ?? null }
}

