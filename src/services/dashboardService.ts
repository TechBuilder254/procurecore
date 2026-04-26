import { supabase } from './supabaseClient'
import { listInventoryItems } from './inventoryService'

/** Turn common PostgREST / Postgres errors into something actionable in the UI */
function humanizeDashboardError(message: string): string {
  if (/stack depth limit exceeded/i.test(message)) {
    return [
      'Database security (row access) rules are hitting a loop — often when two tables’ rules each check the other (e.g. profiles ↔ procurements).',
      'In the Supabase dashboard: SQL Editor or Table editor → check RLS policies on **profiles** and **procurements**; remove circular subqueries or use a small `SECURITY DEFINER` helper function for “current user’s company_id” so policies don’t recurse.',
    ].join(' ')
  }
  return message
}

type ProcurementForStats = {
  status: string
  quantity: number
  estimated_price: number | null
  created_at: string
}

function lineValue(row: ProcurementForStats): number {
  const price = row.estimated_price != null ? Number(row.estimated_price) : 0
  return row.quantity * price
}

export type DashboardStats = {
  totalRequests: number
  approved: number
  pending: number
  totalSpending: number
  /** ISO date (day) -> sum of line values for that day (approved only, when price set) */
  spendingByDay: { date: string; amount: number }[]
  lowStockCount: number
  topInsight: string | null
}

export async function getDashboardStats(): Promise<{ stats: DashboardStats | null; error: string | null }> {
  const { data, error } = await supabase
    .from('procurements')
    .select('status, quantity, estimated_price, created_at')

  if (error) {
    return { stats: null, error: humanizeDashboardError(error.message) }
  }

  const rows = (data as ProcurementForStats[]) ?? []
  const totalRequests = rows.length
  const approved = rows.filter((r) => r.status === 'approved').length
  const pending = rows.filter((r) => r.status === 'pending').length

  const totalSpending = rows
    .filter((r) => r.status === 'approved' && r.estimated_price != null)
    .reduce((sum, r) => sum + lineValue(r), 0)

  const byDay = new Map<string, number>()
  for (const r of rows) {
    if (r.status !== 'approved' || r.estimated_price == null) continue
    const d = r.created_at.slice(0, 10)
    byDay.set(d, (byDay.get(d) ?? 0) + lineValue(r))
  }

  const last14: { date: string; amount: number }[] = []
  const today = new Date()
  for (let i = 13; i >= 0; i--) {
    const t = new Date(today)
    t.setDate(t.getDate() - i)
    const key = t.toISOString().slice(0, 10)
    last14.push({ date: key, amount: byDay.get(key) ?? 0 })
  }

  const inv = await listInventoryItems()
  const lowStockCount = inv.rows.filter((r) => r.quantity <= r.low_stock_threshold).length

  let topInsight: string | null = null
  if (lowStockCount > 0) {
    const names = inv.rows
      .filter((r) => r.quantity <= r.low_stock_threshold)
      .slice(0, 3)
      .map((r) => r.name)
    topInsight = `Low stock: ${names.join(', ')}${lowStockCount > 3 ? ` +${lowStockCount - 3} more` : ''}.`
  } else if (pending > 0) {
    topInsight = `You have ${pending} pending procurement request${pending === 1 ? '' : 's'} to review or wait on.`
  } else {
    topInsight = null
  }

  return {
    stats: {
      totalRequests,
      approved,
      pending,
      totalSpending,
      spendingByDay: last14,
      lowStockCount,
      topInsight,
    },
    error: null,
  }
}
