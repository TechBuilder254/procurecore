import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { getAppSettings, saveAppSettings, type AppSettings } from '../../services/appSettingsService'
import { getMyProfile } from '../../services/profileService'
import { Loader } from '../../components/ui/Loader'

// Map service shape to form (camelCase)
type FormS = { approvalLevels: 1 | 2; requireManagerForAll: boolean; emailDigest: boolean }

function toForm(s: AppSettings): FormS {
  return {
    approvalLevels: s.approval_levels,
    requireManagerForAll: s.require_manager_for_all,
    emailDigest: s.email_digest,
  }
}
function fromForm(f: FormS): AppSettings {
  return {
    approval_levels: f.approvalLevels,
    require_manager_for_all: f.requireManagerForAll,
    email_digest: f.emailDigest,
  }
}

export function AdminSystemSettingsPage() {
  const [s, setS] = useState<FormS>(() =>
    toForm({ approval_levels: 1, require_manager_for_all: false, email_digest: true }),
  )
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)
  const [companyId, setCompanyId] = useState<string | null>(null)

  useEffect(() => {
    let c = true
    void (async () => {
      setLoading(true)
      setError(null)
      const { profile } = await getMyProfile()
      const cid = profile?.company_id ?? null
      if (!c) return
      setCompanyId(cid)
      if (!cid) {
        setLoading(false)
        return
      }
      const { settings, error: e } = await getAppSettings(cid)
      if (!c) return
      if (e) setError(e)
      if (settings) setS(toForm(settings))
      setLoading(false)
    })()
    return () => {
      c = false
    }
  }, [])

  async function save() {
    if (!companyId) return
    setSaving(true)
    setError(null)
    setSaved(false)
    const { error: err } = await saveAppSettings(companyId, fromForm(s))
    setSaving(false)
    if (err) {
      setError(err)
      return
    }
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  if (loading) {
    return <Loader label="Loading settings…" />
  }

  if (!companyId) {
    return (
      <div>
        <div className="mb-6">
          <h1 className="text-xl font-bold text-slate-900">System settings</h1>
        </div>
        <Card className="p-4 text-sm text-amber-900">
          <p className="font-medium">Link an organization to your account first</p>
          <p className="mt-1 text-slate-600">
            Open{' '}
            <Link to="/settings" className="text-indigo-700 underline">
              Settings
            </Link>{' '}
            or{' '}
            <Link to="/admin/users" className="text-indigo-700 underline">
              User management
            </Link>
            , then return here to save org-wide policies.
          </p>
        </Card>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-xl font-bold text-slate-900">System settings</h1>
        <p className="mt-1 text-sm text-slate-600">Policy toggles for your organization (stored in the database).</p>
      </div>
      {error ? <div className="mb-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</div> : null}
      <div className="max-w-lg space-y-4">
        <Card className="p-4">
          <label className="block text-sm font-medium text-slate-800">Approval depth</label>
          <select
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            value={s.approvalLevels}
            onChange={(e) => setS((p) => ({ ...p, approvalLevels: Number(e.target.value) as 1 | 2 }))}
          >
            <option value={1}>Single approver (manager or admin)</option>
            <option value={2}>Two levels (manager then admin) — not enforced in app yet</option>
          </select>
        </Card>
        <Card className="p-4">
          <label className="flex items-center gap-2 text-sm text-slate-800">
            <input
              type="checkbox"
              className="h-4 w-4 rounded"
              checked={s.requireManagerForAll}
              onChange={(e) => setS((p) => ({ ...p, requireManagerForAll: e.target.checked }))}
            />
            Route all new requests to a manager first
          </label>
        </Card>
        <Card className="p-4">
          <label className="flex items-center gap-2 text-sm text-slate-800">
            <input
              type="checkbox"
              className="h-4 w-4 rounded"
              checked={s.emailDigest}
              onChange={(e) => setS((p) => ({ ...p, emailDigest: e.target.checked }))}
            />
            Daily digest to admins (requires email integration)
          </label>
        </Card>
        <Button type="button" disabled={saving} onClick={() => void save()}>
          {saving ? 'Saving…' : 'Save to database'}
        </Button>
        {saved ? <span className="ml-3 text-sm text-emerald-700">Saved.</span> : null}
      </div>
    </div>
  )
}
