import { useCallback, useEffect, useState } from 'react'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import {
  getMyProfile,
  listProfiles,
  type Profile,
  updateProfileRole,
  setProfileActive,
  updateProfileCompany,
  approveUserRegistration,
} from '../../services/profileService'
import type { UserRole } from '../../types/auth'
import { Loader } from '../../components/ui/Loader'
import { createCompany, listCompanies } from '../../services/companyService'
import { createUserInvitation, listInvitations, deleteInvitation, type InvitationRow } from '../../services/invitationService'
import { useAuthStore } from '../../store/authStore'

type Row = {
  id: string
  email: string | null
  full_name: string | null
  company_name: string | null
  company_id: string | null
  role: UserRole
  is_active: boolean
  /** false = self-registered, waiting for admin before they can use the app */
  registration_approved: boolean
}

const roleLabel: Record<UserRole, string> = {
  admin: 'Admin',
  manager: 'Manager',
  employee: 'Employee',
}

const roleDescription: Record<UserRole, string> = {
  admin: 'Control center, users, and settings',
  manager: 'Approvals and team workflows',
  employee: 'Requests, inventory, and suppliers (app)',
}

const selectClass =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500'

export function AdminUsersPage() {
  const myId = useAuthStore((s) => s.user?.id)

  const [rows, setRows] = useState<Row[]>([])
  const [companies, setCompanies] = useState<{ id: string; name: string }[]>([])
  const [roles, setRoles] = useState<Record<string, UserRole>>({})
  const [companyIds, setCompanyIds] = useState<Record<string, string>>({})
  const [usersLoading, setUsersLoading] = useState(true)
  const [invitesLoading, setInvitesLoading] = useState(true)
  const [orgName, setOrgName] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [savingId, setSavingId] = useState<string | null>(null)
  const [invites, setInvites] = useState<InvitationRow[]>([])
  const [inviteEmail, setInviteEmail] = useState('')
  const [inviteRole, setInviteRole] = useState<UserRole>('employee')
  const [inviteCompanyId, setInviteCompanyId] = useState<string>('')
  const [inviteBusy, setInviteBusy] = useState(false)
  const [copied, setCopied] = useState<string | null>(null)
  const [selfProfile, setSelfProfile] = useState<Profile | null>(null)
  const [newOrgName, setNewOrgName] = useState('')
  const [orgSetupBusy, setOrgSetupBusy] = useState(false)
  const [linkMyCompanyId, setLinkMyCompanyId] = useState('')

  const multiOrg = companies.length > 1

  const load = useCallback(async () => {
    setError(null)
    setUsersLoading(true)
    setInvitesLoading(true)
    try {
      const { profile: me, error: meErr } = await getMyProfile()
      if (meErr) setError((x) => x ?? meErr)
      setSelfProfile(me)
      if (me?.company_id) {
        setInviteCompanyId(me.company_id)
      }
      setOrgName(me?.company_name?.trim() || null)

      const [{ profiles, error: e1 }, { rows: co, error: e3 }, { rows: inv, error: e2 }] = await Promise.all([
        listProfiles(),
        listCompanies(),
        listInvitations(),
      ])
      if (e1) setError((x) => x ?? e1)
      if (e2) setError((x) => x ?? e2)
      if (e3) setError((x) => x ?? e3)

      if (!me?.company_id) {
        const fallback = co[0]?.id || ''
        setInviteCompanyId((prev) => prev || fallback)
        if (fallback) {
          setLinkMyCompanyId(fallback)
        }
      }

      if (!me?.company_name?.trim() && me?.company_id) {
        const n = co.find((c) => c.id === me.company_id)?.name
        if (n) setOrgName(n)
      }

      setRows(
        (profiles as any[]).map((p) => ({
          id: p.id,
          email: p.email,
          full_name: p.full_name,
          company_name: p.company_name,
          company_id: p.company_id ?? null,
          role: p.role as UserRole,
          is_active: p.is_active !== false,
          registration_approved: p.registration_approved !== false,
        })),
      )
      const r: Record<string, UserRole> = {}
      const c: Record<string, string> = {}
      for (const p of profiles as any[]) {
        r[p.id] = p.role
        c[p.id] = p.company_id ?? ''
      }
      setRoles(r)
      setCompanyIds(c)
      setCompanies(co.map((x) => ({ id: x.id, name: x.name })))
      setInvites(inv as unknown as InvitationRow[])
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load user management data.')
    } finally {
      setUsersLoading(false)
      setInvitesLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  async function saveRole(id: string) {
    setSavingId(id)
    setError(null)
    const { error: err } = await updateProfileRole({ id, role: roles[id] })
    setSavingId(null)
    if (err) setError(err)
    else void load()
  }

  async function saveCompany(id: string) {
    setSavingId(id)
    setError(null)
    const raw = companyIds[id] ?? ''
    const { error: err } = await updateProfileCompany({
      id,
      company_id: raw || null,
    })
    setSavingId(null)
    if (err) setError(err)
    else void load()
  }

  async function toggleActive(id: string, is_active: boolean) {
    setError(null)
    const { error: err } = await setProfileActive({ id, is_active })
    if (err) setError(err)
    else void load()
  }

  async function approveRegistration(id: string) {
    setError(null)
    setSavingId(id)
    const { error: err } = await approveUserRegistration(id)
    setSavingId(null)
    if (err) setError(err)
    else void load()
  }

  async function onSendInvite(e: React.FormEvent) {
    e.preventDefault()
    if (!inviteCompanyId) {
      setError('Your profile needs an organization before you can invite people. Set your company in account settings, or ask support.')
      return
    }
    setInviteBusy(true)
    setError(null)
    const token = crypto.randomUUID().replaceAll('-', '') + crypto.randomUUID().replaceAll('-', '').slice(0, 8)
    const { error: err } = await createUserInvitation({
      email: inviteEmail,
      role: inviteRole,
      companyId: inviteCompanyId,
      token,
    })
    setInviteBusy(false)
    if (err) {
      setError(err)
      return
    }
    setInviteEmail('')
    const link = `${window.location.origin}/register?invite=${token}`
    setCopied(link)
    void navigator.clipboard.writeText(link)
    setTimeout(() => setCopied(null), 5000)
    void load()
  }

  async function revokeInvite(id: string) {
    setError(null)
    const { error: err } = await deleteInvitation(id)
    if (err) setError(err)
    else void load()
  }

  async function onCreateFirstOrg(e: React.FormEvent) {
    e.preventDefault()
    if (!newOrgName.trim() || !selfProfile?.id) return
    setOrgSetupBusy(true)
    setError(null)
    const { id, error: e1 } = await createCompany(newOrgName.trim())
    if (e1 || !id) {
      setError(e1 || 'Could not create organization')
      setOrgSetupBusy(false)
      return
    }
    const { error: e2 } = await updateProfileCompany({ id: selfProfile.id, company_id: id })
    if (e2) {
      setError(e2)
      setOrgSetupBusy(false)
      return
    }
    setNewOrgName('')
    setOrgSetupBusy(false)
    void load()
  }

  async function linkMyAccount() {
    const cid = linkMyCompanyId || companies[0]?.id
    if (!selfProfile?.id || !cid) {
      setError('Pick an organization first.')
      return
    }
    setOrgSetupBusy(true)
    setError(null)
    const { error: err } = await updateProfileCompany({
      id: selfProfile.id,
      company_id: cid,
    })
    setOrgSetupBusy(false)
    if (err) setError(err)
    else void load()
  }

  async function assignToOrg(userId: string, companyId: string) {
    setSavingId(userId)
    setError(null)
    const { error: err } = await updateProfileCompany({ id: userId, company_id: companyId })
    setSavingId(null)
    if (err) setError(err)
    else void load()
  }

  const orgDisplay = orgName || companies.find((c) => c.id === inviteCompanyId)?.name || 'Your organization'
  const selfNeedsCompany = Boolean(
    !usersLoading && selfProfile && !selfProfile.company_id && companies.length > 0,
  )
  const showFirstOrgSetup = !usersLoading && companies.length === 0

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-xl font-bold text-slate-900">User management</h1>
        <p className="mt-1 text-sm text-slate-600">
          Hire into <span className="font-medium text-slate-800">{orgDisplay}</span> with an email invite, then change roles
          (employee → manager, etc.) anytime below.
        </p>
      </div>

      {error ? <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">{error}</div> : null}

      {showFirstOrgSetup ? (
        <Card className="mb-6 p-4">
          <h2 className="text-sm font-semibold text-slate-900">Name your organization (one-time)</h2>
          <p className="mt-1 text-sm text-slate-600">
            There are no companies in the database yet. Add yours once, then your account and invites will be tied to
            it.
          </p>
          <form onSubmit={onCreateFirstOrg} className="mt-3 flex max-w-md flex-col gap-2 sm:flex-row sm:items-end">
            <div className="flex-1">
              <Input
                label="Organization name"
                value={newOrgName}
                onChange={(e) => setNewOrgName(e.target.value)}
                required
                placeholder="e.g. Acme Inc."
              />
            </div>
            <Button type="submit" disabled={orgSetupBusy || !selfProfile}>
              {orgSetupBusy ? 'Saving…' : 'Create & link me'}
            </Button>
          </form>
        </Card>
      ) : null}

      {selfNeedsCompany ? (
        <Card className="mb-6 p-4">
          <h2 className="text-sm font-semibold text-slate-900">Link your account to the organization</h2>
          <p className="mt-1 text-sm text-slate-600">
            Your login is not linked to a company ID yet, so invites stay disabled. Choose your organization, then
            you can send invite links. You can also do this in Settings.
          </p>
          {multiOrg ? (
            <div className="mt-3 max-w-md">
              <label className="text-sm text-slate-700">Organization</label>
              <select
                className={selectClass + ' mt-1'}
                value={linkMyCompanyId}
                onChange={(e) => setLinkMyCompanyId(e.target.value)}
              >
                {companies.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <p className="mt-2 text-sm text-slate-800">
              You will be linked to <span className="font-medium">{companies[0]?.name}</span>.
            </p>
          )}
          <div className="mt-3">
            <Button type="button" disabled={orgSetupBusy} onClick={() => void linkMyAccount()}>
              {orgSetupBusy ? 'Saving…' : 'Link my account'}
            </Button>
          </div>
        </Card>
      ) : null}

      <Card className="mb-6 overflow-hidden p-0">
        <div className="border-b border-slate-200 bg-gradient-to-r from-indigo-50/80 to-violet-50/60 px-5 py-4">
          <h2 className="text-sm font-semibold text-slate-900">Invite a colleague</h2>
          <p className="mt-1 text-xs text-slate-600">
            They complete registration with the link, then use the same procurement app. Access matches the role you
            choose.
          </p>
        </div>
        <form onSubmit={onSendInvite} className="p-5">
          {inviteCompanyId ? (
            <div className="mb-4 flex flex-wrap items-center gap-2 text-sm">
              <span className="text-slate-600">Access scope</span>
              <span className="rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-900">
                {orgDisplay}
              </span>
            </div>
          ) : (
            <p className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
              We couldn’t detect your company on this account. Set it in Settings, or pick an organization if more than
              one exists.
            </p>
          )}

          {multiOrg && inviteCompanyId ? (
            <label className="mb-4 block text-sm">
              <span className="text-slate-700">Organization (for this invite)</span>
              <select
                className={selectClass + ' mt-1'}
                value={inviteCompanyId}
                onChange={(e) => setInviteCompanyId(e.target.value)}
              >
                {companies.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
          ) : null}

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="sm:col-span-2">
              <Input
                type="email"
                label="Work email"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                required
                placeholder="name@company.com"
              />
            </div>
            <div>
              <span className="text-sm text-slate-700">App role</span>
              <p className="text-xs text-slate-500">What they can do in the app after joining</p>
              <select
                className={selectClass + ' mt-1'}
                value={inviteRole}
                onChange={(e) => setInviteRole(e.target.value as UserRole)}
              >
                <option value="employee">Employee — requests & day-to-day</option>
                <option value="manager">Manager — includes approvals</option>
                <option value="admin">Admin — this control center</option>
              </select>
            </div>
          </div>
          <p className="mt-2 text-xs text-slate-500">{roleDescription[inviteRole]}</p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Button type="submit" disabled={inviteBusy || !inviteCompanyId}>
              {inviteBusy ? 'Creating…' : 'Create invite link & copy'}
            </Button>
            {copied ? <span className="text-sm text-emerald-700">Copied to clipboard.</span> : null}
          </div>
          {copied ? <p className="mt-2 break-all text-xs text-slate-500">{copied}</p> : null}
        </form>
      </Card>

      <div className="mb-3 flex items-end justify-between gap-2">
        <h2 className="text-sm font-semibold text-slate-900">Your team</h2>
        <Button type="button" variant="secondary" onClick={() => void load()}>
          Refresh
        </Button>
      </div>

      {usersLoading ? (
        <Card className="p-8">
          <Loader label="Loading people…" />
        </Card>
      ) : rows.length === 0 ? (
        <Card className="p-6 text-sm text-slate-500">No users returned. Check that your admin account can list profiles.</Card>
      ) : (
        <div className="grid gap-4">
          {rows.map((u) => {
            const isSelf = u.id === myId
            return (
              <Card key={u.id} className="p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-base font-semibold text-slate-900">
                        {u.full_name || u.email || 'Unnamed user'}
                      </span>
                      {isSelf ? (
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600">You</span>
                      ) : null}
                    </div>
                    <p className="text-sm text-slate-600">{u.email ?? '—'}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      Organization: <span className="text-slate-700">{u.company_name || '—'}</span>
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {!u.registration_approved ? (
                      <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-900">
                        pending approval
                      </span>
                    ) : u.is_active ? (
                      <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-800">
                        active
                      </span>
                    ) : (
                      <span className="rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                        inactive
                      </span>
                    )}
                  </div>
                </div>

                {multiOrg ? (
                  <div className="mt-4 border-t border-slate-100 pt-4">
                    <label className="block text-xs font-medium text-slate-500">Reassign company</label>
                    <div className="mt-1 flex flex-wrap items-center gap-2">
                      <select
                        className="max-w-xs flex-1 rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-sm"
                        value={companyIds[u.id] ?? ''}
                        onChange={(e) => setCompanyIds((p) => ({ ...p, [u.id]: e.target.value }))}
                      >
                        <option value="">—</option>
                        {companies.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                      <Button type="button" variant="ghost" className="!px-2 !py-1 text-sm" onClick={() => void saveCompany(u.id)}>
                        Apply
                      </Button>
                    </div>
                  </div>
                ) : u.company_id ? null : companies[0] ? (
                  <div className="mt-4 border-t border-slate-100 pt-4">
                    <p className="text-xs text-amber-800">Not linked to the organization — assign to grant app access.</p>
                    <Button
                      type="button"
                      variant="secondary"
                      className="mt-2 !px-3 !py-1.5 text-sm"
                      disabled={savingId === u.id}
                      onClick={() => void assignToOrg(u.id, companies[0].id)}
                    >
                      {savingId === u.id ? '…' : `Assign to ${companies[0].name}`}
                    </Button>
                  </div>
                ) : null}

                <div className="mt-4 grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-2 lg:grid-cols-3">
                  <div>
                    <span className="text-xs font-medium text-slate-500">Access level</span>
                    <p className="text-xs text-slate-500">Promote, demote, or keep the same</p>
                    <select
                      className={selectClass + ' mt-1'}
                      value={roles[u.id] ?? u.role}
                      onChange={(e) => setRoles((p) => ({ ...p, [u.id]: e.target.value as UserRole }))}
                    >
                      <option value="admin">{roleLabel.admin}</option>
                      <option value="manager">{roleLabel.manager}</option>
                      <option value="employee">{roleLabel.employee}</option>
                    </select>
                  </div>
                  <div className="flex flex-col justify-end gap-2 sm:col-span-2 lg:col-span-2 lg:flex-row lg:items-end lg:justify-end">
                    {!u.registration_approved ? (
                      <Button
                        type="button"
                        className="!px-4 w-full sm:w-auto"
                        disabled={savingId === u.id}
                        onClick={() => void approveRegistration(u.id)}
                      >
                        {savingId === u.id ? '…' : 'Approve & enable access'}
                      </Button>
                    ) : null}
                    <Button
                      type="button"
                      className="!px-4 w-full sm:w-auto"
                      disabled={savingId === u.id}
                      onClick={() => void saveRole(u.id)}
                    >
                      {savingId === u.id ? 'Saving…' : 'Save access'}
                    </Button>
                    {u.registration_approved && u.is_active ? (
                      <Button
                        type="button"
                        variant="danger"
                        className="!px-4 w-full sm:w-auto"
                        disabled={isSelf}
                        onClick={() => void toggleActive(u.id, false)}
                      >
                        Deactivate
                      </Button>
                    ) : u.registration_approved && !u.is_active ? (
                      <Button
                        type="button"
                        variant="secondary"
                        className="!px-4 w-full sm:w-auto"
                        onClick={() => void toggleActive(u.id, true)}
                      >
                        Reactivate
                      </Button>
                    ) : null}
                  </div>
                </div>
                {isSelf ? <p className="mt-2 text-xs text-slate-500">You can’t deactivate your own account here.</p> : null}
              </Card>
            )
          })}
        </div>
      )}

      <div className="mt-8">
        <h2 className="mb-3 text-sm font-semibold text-slate-900">Pending invitations</h2>
        <Card className="p-0">
          {invitesLoading ? (
            <div className="p-6">
              <Loader label="Loading invites…" />
            </div>
          ) : invites.filter((i) => !i.used_at).length === 0 ? (
            <p className="p-5 text-sm text-slate-500">No open invites. They appear here after you create a link.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {invites
                .filter((i) => !i.used_at)
                .map((i) => (
                  <li key={i.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <div className="font-medium text-slate-900">{i.email}</div>
                      <div className="text-xs text-slate-500">
                        {String(i.role || '')} · expires {new Date(i.expires_at).toLocaleDateString()}
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        type="button"
                        variant="ghost"
                        onClick={async () => {
                          const link = `${window.location.origin}/register?invite=${i.token}`
                          await navigator.clipboard.writeText(link)
                          setCopied(link)
                          setTimeout(() => setCopied(null), 3000)
                        }}
                      >
                        Copy link
                      </Button>
                      <Button type="button" variant="danger" onClick={() => void revokeInvite(i.id)}>
                        Revoke
                      </Button>
                    </div>
                  </li>
                ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  )
}
