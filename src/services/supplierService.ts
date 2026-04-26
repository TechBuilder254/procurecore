import { supabase } from './supabaseClient'

export type SupplierRow = {
  id: string
  name: string
  rating: number
  contact_email: string | null
  contact_phone: string | null
  notes: string | null
  created_at: string
}

export async function listSuppliers(options?: { limit?: number }) {
  let q = supabase
    .from('suppliers')
    .select('id,name,rating,contact_email,created_at')
    .order('created_at', { ascending: false })
  if (options?.limit != null) {
    q = q.limit(options.limit)
  }
  const { data, error } = await q
  return { rows: (data as SupplierRow[]) ?? [], error: error?.message ?? null }
}

export async function getSupplier(id: string) {
  const { data, error } = await supabase.from('suppliers').select('*').eq('id', id).single()
  return { row: (data as SupplierRow) ?? null, error: error?.message ?? null }
}

export async function createSupplier(input: {
  name: string
  rating: number
  contact_email?: string | null
  contact_phone?: string | null
  notes?: string | null
}) {
  const { data: auth } = await supabase.auth.getUser()
  const uid = auth.user?.id
  const { data, error } = await supabase
    .from('suppliers')
    .insert({
      name: input.name,
      rating: input.rating,
      contact_email: input.contact_email ?? null,
      contact_phone: input.contact_phone ?? null,
      notes: input.notes ?? null,
      created_by: uid ?? null,
    })
    .select('id')
    .single()
  return { id: (data as { id: string } | null)?.id ?? null, error: error?.message ?? null }
}

export async function updateSupplier(
  id: string,
  input: Partial<Pick<SupplierRow, 'name' | 'rating' | 'contact_email' | 'contact_phone' | 'notes'>>,
) {
  const { error } = await supabase.from('suppliers').update({ ...input }).eq('id', id)
  return { error: error?.message ?? null }
}

export async function deleteSupplier(id: string) {
  const { error } = await supabase.from('suppliers').delete().eq('id', id)
  return { error: error?.message ?? null }
}

