import { supabase } from './supabaseClient'

export type AppSettings = {
  approval_levels: 1 | 2
  require_manager_for_all: boolean
  email_digest: boolean
}

const defaults: AppSettings = { approval_levels: 1, require_manager_for_all: false, email_digest: true }

function mapRow(data: {
  approval_levels: number
  require_manager_for_all: boolean
  email_digest: boolean
}): AppSettings {
  return {
    approval_levels: (data.approval_levels === 2 ? 2 : 1) as 1 | 2,
    require_manager_for_all: data.require_manager_for_all,
    email_digest: data.email_digest,
  }
}

export async function getAppSettings(companyId: string) {
  const { data, error } = await supabase
    .from('app_settings')
    .select('approval_levels,require_manager_for_all,email_digest')
    .eq('company_id', companyId)
    .maybeSingle()
  if (error) return { settings: null as AppSettings | null, error: error.message }
  if (!data) return { settings: defaults, error: null as string | null }
  return { settings: mapRow(data as any), error: null as string | null }
}

export async function saveAppSettings(companyId: string, s: AppSettings) {
  const { error } = await supabase.from('app_settings').upsert(
    {
      company_id: companyId,
      approval_levels: s.approval_levels,
      require_manager_for_all: s.require_manager_for_all,
      email_digest: s.email_digest,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'company_id' },
  )
  return { error: error?.message ?? null }
}
