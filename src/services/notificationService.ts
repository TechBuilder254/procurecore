import { supabase } from './supabaseClient'

export async function listMyNotifications() {
  const { data: auth } = await supabase.auth.getUser()
  const uid = auth.user?.id
  if (!uid) return { rows: [] as any[], error: null as string | null }

  const { data, error } = await supabase
    .from('notifications')
    .select('id,title,body,read_at,created_at')
    .eq('user_id', uid)
    .order('created_at', { ascending: false })
  return { rows: (data as any[]) ?? [], error: error?.message ?? null }
}

export async function markNotificationRead(id: string) {
  const { error } = await supabase
    .from('notifications')
    .update({ read_at: new Date().toISOString() })
    .eq('id', id)
  return { error: error?.message ?? null }
}

export async function broadcastNotification(title: string, body: string) {
  const { data, error: listErr } = await supabase.from('profiles').select('id')
  if (listErr) return { count: 0, error: listErr.message }
  const ids = (data as { id: string }[]).map((p) => p.id)
  if (ids.length === 0) return { count: 0, error: null as string | null }
  const rows = ids.map((user_id) => ({ user_id, title, body }))
  const { error: insErr } = await supabase.from('notifications').insert(rows)
  if (insErr) return { count: 0, error: insErr.message }
  return { count: ids.length, error: null as string | null }
}

