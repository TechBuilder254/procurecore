import { supabase } from './supabaseClient'

export type InventoryItemRow = {
  id: string
  name: string
  sku: string | null
  quantity: number
  low_stock_threshold: number
  created_at: string
  updated_at: string
}

export async function listInventoryItems(options?: { limit?: number }) {
  let q = supabase
    .from('inventory_items')
    .select('id,name,quantity,low_stock_threshold')
    .order('name', { ascending: true })
  if (options?.limit != null) {
    q = q.limit(options.limit)
  }
  const { data, error } = await q
  return { rows: (data as InventoryItemRow[]) ?? [], error: error?.message ?? null }
}

export async function getInventoryItem(id: string) {
  const { data, error } = await supabase.from('inventory_items').select('*').eq('id', id).single()
  return { row: (data as InventoryItemRow) ?? null, error: error?.message ?? null }
}

export async function listMovements(itemId: string) {
  const { data, error } = await supabase
    .from('inventory_movements')
    .select('id,delta,reason,created_at,created_by')
    .eq('item_id', itemId)
    .order('created_at', { ascending: false })
  return { rows: (data as any[]) ?? [], error: error?.message ?? null }
}

export async function createInventoryItem(input: { name: string; sku?: string | null; quantity: number; low_stock_threshold: number }) {
  const { data, error } = await supabase
    .from('inventory_items')
    .insert({
      name: input.name,
      sku: input.sku ?? null,
      quantity: input.quantity,
      low_stock_threshold: input.low_stock_threshold,
    })
    .select('id')
    .single()
  return { id: (data as { id: string } | null)?.id ?? null, error: error?.message ?? null }
}

export async function deleteInventoryItem(id: string) {
  const { error } = await supabase.from('inventory_items').delete().eq('id', id)
  return { error: error?.message ?? null }
}

