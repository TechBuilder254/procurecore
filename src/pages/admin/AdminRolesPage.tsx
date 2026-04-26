import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import {
  getRolePermissions,
  saveRolePermissions,
  type Perms,
  type PermissionMatrix,
} from '../../services/rolePermissionsService'
import { getMyProfile } from '../../services/profileService'
import { Loader } from '../../components/ui/Loader'

export function AdminRolesPage() {
  const [state, setState] = useState<PermissionMatrix | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)
  const [companyId, setCompanyId] = useState<string | null>(null)

  const load = useCallback(async () => {
    setError(null)
    setLoading(true)
    const { profile } = await getMyProfile()
    const cid = profile?.company_id ?? null
    setCompanyId(cid)
    if (!cid) {
      setLoading(false)
      return
    }
    const { matrix, error: e } = await getRolePermissions(cid)
    if (e) setError(e)
    if (matrix) setState(matrix)
    setLoading(false)
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const save = useCallback(() => {
    if (!companyId || !state) return
    setSaving(true)
    setError(null)
    setSaved(false)
    void (async () => {
      const { error: err } = await saveRolePermissions(companyId, state)
      setSaving(false)
      if (err) {
        setError(err)
        return
      }
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    })()
  }, [companyId, state])

  const permLabels: { k: keyof Perms; label: string }[] = [
    { k: 'canCreateRequest', label: 'Create procurement requests' },
    { k: 'canApprove', label: 'Approve / reject requests' },
    { k: 'canManageInventory', label: 'Manage inventory' },
    { k: 'canViewReports', label: 'View org reports' },
    { k: 'canManageSuppliers', label: 'Manage suppliers' },
  ]

  if (loading) {
    return <Loader label="Loading permissions…" />
  }

  if (!companyId || !state) {
    return (
      <div>
        <div className="mb-6">
          <h1 className="text-xl font-bold text-slate-900">Roles & permissions</h1>
        </div>
        <Card className="p-4 text-sm text-amber-900">
          <p className="font-medium">Link an organization first</p>
          <p className="mt-1 text-slate-600">
            Open{' '}
            <Link to="/settings" className="text-indigo-700 underline">
              Settings
            </Link>{' '}
            or{' '}
            <Link to="/admin/users" className="text-indigo-700 underline">
              User management
            </Link>
            . The permission matrix is stored in the database per company. Enforcement in the UI still uses your
            account role; this table is the source of truth for future RLS and checks.
          </p>
        </Card>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-xl font-bold text-slate-900">Roles & permissions</h1>
        <p className="mt-1 text-sm text-slate-600">Permission matrix stored in Postgres for your organization. Save to apply.</p>
      </div>
      {error ? <div className="mb-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</div> : null}
      <Card className="overflow-x-auto p-0">
        <table className="w-full min-w-[640px] text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-left text-xs font-semibold uppercase text-slate-500">
              <th className="px-4 py-3">Permission</th>
              <th className="px-4 py-3">Employee</th>
              <th className="px-4 py-3">Manager</th>
              <th className="px-4 py-3">Admin</th>
            </tr>
          </thead>
          <tbody>
            {permLabels.map((row) => (
              <tr key={row.k} className="border-b border-slate-100">
                <td className="px-4 py-3 text-slate-800">{row.label}</td>
                {(['employee', 'manager', 'admin'] as const).map((role) => (
                  <td key={role} className="px-4 py-3">
                    <input
                      type="checkbox"
                      className="h-4 w-4 rounded border-slate-300"
                      checked={state[role][row.k]}
                      onChange={(e) =>
                        setState((s) =>
                          s
                            ? {
                                ...s,
                                [role]: { ...s[role], [row.k]: e.target.checked },
                              }
                            : s,
                        )
                      }
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <div className="border-t border-slate-200 bg-slate-50/80 p-4">
          <div className="flex flex-wrap items-center gap-3">
            <Button type="button" disabled={saving} onClick={save}>
              {saving ? 'Saving…' : 'Save to database'}
            </Button>
            {saved ? <span className="text-sm text-emerald-700">Saved.</span> : null}
            <span className="text-xs text-slate-500">Same matrix on every device for this org.</span>
          </div>
        </div>
      </Card>
    </div>
  )
}
