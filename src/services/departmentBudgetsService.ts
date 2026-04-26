import { supabase } from './supabaseClient'

export type DepartmentBudgetLine = { id: string; name: string; limit: number; used: number }

export async function listDepartmentBudgets(companyId: string) {
  const { data, error } = await supabase
    .from('department_budgets')
    .select('id,name,budget_limit,amount_used,sort_order')
    .eq('company_id', companyId)
    .order('sort_order', { ascending: true })
  if (error) return { rows: [] as DepartmentBudgetLine[], error: error.message }
  const rows: DepartmentBudgetLine[] = (data ?? []).map((r: any) => ({
    id: r.id,
    name: r.name,
    limit: Number(r.budget_limit),
    used: Number(r.amount_used),
  }))
  return { rows, error: null as string | null }
}

export async function replaceDepartmentBudgets(companyId: string, rows: DepartmentBudgetLine[]) {
  const { error: dErr } = await supabase.from('department_budgets').delete().eq('company_id', companyId)
  if (dErr) return { error: dErr.message }
  if (rows.length === 0) return { error: null as string | null }
  const now = new Date().toISOString()
  const insert = rows.map((b, i) => ({
    id: b.id,
    company_id: companyId,
    name: b.name,
    budget_limit: b.limit,
    amount_used: b.used,
    sort_order: i,
    updated_at: now,
  }))
  const { error } = await supabase.from('department_budgets').insert(insert)
  return { error: error?.message ?? null }
}
