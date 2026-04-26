import { useEffect, useState } from 'react'
import { PageHeader } from '../../components/PageHeader'
import { Card } from '../../components/ui/Card'
import { Input } from '../../components/ui/Input'
import { Button } from '../../components/ui/Button'
import { getMyProfile, updateMyProfile } from '../../services/profileService'
import { listCompanies } from '../../services/companyService'
import { useAuth } from '../../hooks/useAuth'
import { Loader } from '../../components/ui/Loader'
import { Link } from 'react-router-dom'

const selectClass =
  'mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500'

export function SettingsPage() {
  const { refreshSession, user } = useAuth()
  const [fullName, setFullName] = useState('')
  const [companyId, setCompanyId] = useState<string>('')
  const [companies, setCompanies] = useState<{ id: string; name: string }[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    let cancelled = false
    void (async () => {
      setLoading(true)
      setError(null)
      const [{ profile, error: err }, { rows: co, error: coErr }] = await Promise.all([getMyProfile(), listCompanies()])
      if (cancelled) return
      if (err) setError(err)
      if (coErr) setError((e) => e ?? coErr)
      setFullName(profile?.full_name ?? user?.fullName ?? '')
      setCompanyId(profile?.company_id ?? '')
      setCompanies(co.map((c) => ({ id: c.id, name: c.name })))
      setLoading(false)
    })()
    return () => {
      cancelled = true
    }
  }, [user?.fullName])

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError(null)
    setSuccess(false)
    if (companies.length > 0 && !companyId) {
      setError('Choose your organization, or go to the control center to set one up first.')
      setSaving(false)
      return
    }
    const { error: err } = await updateMyProfile(
      companies.length > 0
        ? { full_name: fullName.trim(), company_id: companyId || null }
        : { full_name: fullName.trim() },
    )
    setSaving(false)
    if (err) {
      setError(err)
      return
    }
    setSuccess(true)
    await refreshSession()
  }

  return (
    <div>
      <PageHeader title="Settings" subtitle="Profile and organization" />
      {loading ? <Loader label="Loading profile…" /> : null}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="p-4 lg:col-span-2">
          <form onSubmit={onSubmit} className="space-y-4">
            <div className="text-sm font-semibold text-slate-900">Profile</div>
            <Input label="Full name" name="fullName" value={fullName} onChange={(e) => setFullName(e.target.value)} />
            {companies.length > 0 ? (
              <label className="block text-sm text-slate-700">
                <span>Organization</span>
                <p className="text-xs font-normal text-slate-500">
                  This links your account in the database so invites and access match your company.
                </p>
                <select
                  className={selectClass}
                  value={companyId}
                  onChange={(e) => setCompanyId(e.target.value)}
                  required
                >
                  <option value="">— Select —</option>
                  {companies.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>
            ) : (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
                <p className="font-medium">No organization in the system yet</p>
                <p className="mt-1 text-xs">
                  An admin can create the first one under{' '}
                  <Link to="/admin/users" className="text-indigo-800 underline">
                    User management
                  </Link>
                  . Then return here to select it.
                </p>
              </div>
            )}
            {error ? <div className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</div> : null}
            {success ? <div className="text-sm text-emerald-700">Saved.</div> : null}
            <div>
              <Button type="submit" disabled={saving}>
                {saving ? 'Saving…' : 'Save changes'}
              </Button>
            </div>
          </form>
        </Card>
        <Card className="p-4">
          <div className="text-sm font-semibold text-slate-900">Account</div>
          <p className="mt-2 text-sm text-slate-600">
            Email is managed by your login provider. To change it, use Supabase auth settings or support.
          </p>
          <p className="mt-2 break-all text-sm text-slate-800">{user?.email ?? '—'}</p>
        </Card>
      </div>
    </div>
  )
}
