import { supabase } from './supabaseClient'

export type CompanyRow = { id: string; name: string; created_at?: string }

export async function listCompanies() {
  const { data, error } = await supabase.from('companies').select('id,name,created_at').order('name')
  return { rows: (data as CompanyRow[]) ?? [], error: error?.message ?? null }
}

export async function createCompany(name: string) {
  const trimmed = name.trim()
  if (!trimmed) return { id: null as string | null, error: 'Name required' }
  const { data, error } = await supabase.from('companies').insert({ name: trimmed }).select('id').single()
  return { id: (data as { id: string } | null)?.id ?? null, error: error?.message ?? null }
}
