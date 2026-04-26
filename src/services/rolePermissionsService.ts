import { supabase } from './supabaseClient'

export type RoleName = 'employee' | 'manager' | 'admin'

export type Perms = {
  canCreateRequest: boolean
  canApprove: boolean
  canManageInventory: boolean
  canViewReports: boolean
  canManageSuppliers: boolean
}

export const defaultPerms: Record<RoleName, Perms> = {
  employee: {
    canCreateRequest: true,
    canApprove: false,
    canManageInventory: false,
    canViewReports: true,
    canManageSuppliers: false,
  },
  manager: {
    canCreateRequest: true,
    canApprove: true,
    canManageInventory: true,
    canViewReports: true,
    canManageSuppliers: false,
  },
  admin: {
    canCreateRequest: true,
    canApprove: true,
    canManageInventory: true,
    canViewReports: true,
    canManageSuppliers: true,
  },
}

export type PermissionMatrix = Record<RoleName, Perms>

function mergeMatrixFromDb(
  base: PermissionMatrix,
  rows: { role: string; permissions: unknown }[],
): PermissionMatrix {
  const out: PermissionMatrix = {
    employee: { ...base.employee },
    manager: { ...base.manager },
    admin: { ...base.admin },
  }
  for (const r of rows) {
    const role = r.role as RoleName
    if (role !== 'employee' && role !== 'manager' && role !== 'admin') continue
    const p = r.permissions
    if (p && typeof p === 'object' && !Array.isArray(p)) {
      out[role] = { ...out[role], ...(p as Partial<Perms>) }
    }
  }
  return out
}

export async function getRolePermissions(companyId: string) {
  const { data, error } = await supabase
    .from('org_role_permissions')
    .select('role,permissions')
    .eq('company_id', companyId)
  if (error) return { matrix: null as PermissionMatrix | null, error: error.message }
  if (!data?.length) {
    return { matrix: JSON.parse(JSON.stringify(defaultPerms)) as PermissionMatrix, error: null as string | null }
  }
  return {
    matrix: mergeMatrixFromDb(JSON.parse(JSON.stringify(defaultPerms)) as PermissionMatrix, data as any),
    error: null as string | null,
  }
}

export async function saveRolePermissions(companyId: string, matrix: PermissionMatrix) {
  const roles: RoleName[] = ['employee', 'manager', 'admin']
  const now = new Date().toISOString()
  const rows = roles.map((role) => ({
    company_id: companyId,
    role,
    permissions: matrix[role],
    updated_at: now,
  }))
  const { error } = await supabase.from('org_role_permissions').upsert(rows, { onConflict: 'company_id,role' })
  return { error: error?.message ?? null }
}
