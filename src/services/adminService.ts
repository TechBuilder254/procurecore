import { supabase } from './supabaseClient'
import { getDashboardStats } from './dashboardService'
import { listProfiles } from './profileService'

export async function getAdminSummary() {
  const [{ stats, error: dashErr }, { profiles, error: profErr }, pendingRes] = await Promise.all([
    getDashboardStats(),
    listProfiles(),
    supabase.from('procurements').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
  ])

  return {
    stats,
    userCount: profiles.length,
    pendingCount: pendingRes.count ?? 0,
    error: dashErr ?? profErr ?? (pendingRes.error?.message ?? null),
  }
}

export async function listAllProcurements() {
  const { data, error } = await supabase
    .from('procurements')
    .select(
      'id,item,quantity,status,created_at,estimated_price, requester:profiles!procurements_requester_id_fkey (full_name, email)',
    )
    .order('created_at', { ascending: false })
  return { rows: (data as any[]) ?? [], error: error?.message ?? null }
}

export async function listTopSuppliersBySpend() {
  const { data, error } = await supabase
    .from('procurements')
    .select('quantity, estimated_price, status, suppliers (name)')
    .eq('status', 'approved')
  if (error) return { items: [] as { name: string; spend: number }[], error: error.message }
  const map = new Map<string, number>()
  for (const r of (data as any[]) ?? []) {
    const name = (r as any).suppliers?.name ?? 'Unassigned'
    const price = r.estimated_price != null ? Number(r.estimated_price) : 0
    map.set(name, (map.get(name) ?? 0) + r.quantity * price)
  }
  const items = [...map.entries()]
    .map(([name, spend]) => ({ name, spend }))
    .sort((a, b) => b.spend - a.spend)
  return { items, error: null as string | null }
}
