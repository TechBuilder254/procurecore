import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Card } from '../../components/ui/Card'
import { Input } from '../../components/ui/Input'
import { Button } from '../../components/ui/Button'
import { useAuth } from '../../hooks/useAuth'
import { getInvitationPublic } from '../../services/invitationService'

export function RegisterPage() {
  const { signUp, error, clearError, loading } = useAuth()
  const [searchParams] = useSearchParams()
  const inviteToken = searchParams.get('invite') ?? ''
  const [fullName, setFullName] = useState('')
  const [companyName, setCompanyName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [inviteInfo, setInviteInfo] = useState<'loading' | 'invalid' | 'ok'>('loading')
  const [inviteEmail, setInviteEmail] = useState<string | null>(null)
  const [inviteRole, setInviteRole] = useState<string>('')
  const [lockCompany, setLockCompany] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    if (!inviteToken) {
      setInviteInfo('ok')
      return
    }
    let cancelled = false
    void (async () => {
      const { preview } = await getInvitationPublic(inviteToken)
      if (cancelled) return
      if (!preview.valid || !preview.email) {
        setInviteInfo('invalid')
        return
      }
      setInviteInfo('ok')
      setEmail(preview.email)
      setInviteEmail(preview.email)
      if (preview.company_name) {
        setCompanyName(preview.company_name)
        setLockCompany(true)
      }
      if (preview.role) setInviteRole(preview.role)
    })()
    return () => {
      cancelled = true
    }
  }, [inviteToken])

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    clearError()
    const { ok, role } = await signUp({
      email,
      password,
      fullName,
      companyName,
      inviteToken: inviteToken || undefined,
    })
    if (!ok) return

    if (inviteToken) {
      if (role === 'admin') {
        navigate('/admin', { replace: true })
        return
      }
      navigate('/dashboard', { replace: true })
      return
    }

    navigate('/login', {
      replace: true,
      state: {
        message:
          'If your organization requires it, an administrator will approve your account before you can use the app. You can sign in after approval (or once your email is confirmed, if applicable).',
      },
    })
  }

  if (inviteToken && inviteInfo === 'loading') {
    return (
      <Card className="p-6 sm:p-7">
        <p className="text-sm text-slate-600">Checking invitation…</p>
      </Card>
    )
  }

  if (inviteToken && inviteInfo === 'invalid') {
    return (
      <Card className="p-6 sm:p-7">
        <p className="text-sm text-rose-700">This invitation is invalid or expired. Ask your admin for a new link.</p>
        <Link to="/register" className="mt-4 inline-block text-sm text-indigo-700 hover:underline">
          Open standard registration
        </Link>
      </Card>
    )
  }

  return (
    <Card className="p-6 sm:p-7">
      <form onSubmit={onSubmit} className="space-y-5">
        <div>
          <div className="text-lg font-semibold text-slate-900">
            {inviteToken ? 'Accept invitation' : 'Create account'}
          </div>
          <div className="mt-1 text-sm text-slate-600">
            {inviteToken
              ? 'Set your password to join your organization. Role and company are set by the invite.'
              : 'Create an account with your name and company. An organization admin may need to approve you before you can use the app.'}
          </div>
        </div>

        {inviteToken && inviteRole ? (
          <div className="rounded-lg bg-slate-100 p-3 text-sm text-slate-700">
            Role: <span className="font-medium">{inviteRole}</span>
            {companyName ? (
              <span>
                {' '}
                · Company: <span className="font-medium">{companyName}</span>
              </span>
            ) : null}
          </div>
        ) : null}

        <Input
          label="Full name"
          name="fullName"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
        />
        <Input
          label="Company name"
          name="companyName"
          value={companyName}
          onChange={(e) => setCompanyName(e.target.value)}
          disabled={lockCompany}
        />
        <Input
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          disabled={Boolean(inviteEmail)}
        />
        <Input
          label="Password"
          name="password"
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        {error ? <div className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{error}</div> : null}

        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? 'Creating…' : inviteToken ? 'Join organization' : 'Create account'}
        </Button>

        <div className="text-center text-sm text-slate-600">
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-indigo-700 hover:underline">
            Sign in
          </Link>
        </div>
      </form>
    </Card>
  )
}
