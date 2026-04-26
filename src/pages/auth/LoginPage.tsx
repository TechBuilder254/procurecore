import { useMemo, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Card } from '../../components/ui/Card'
import { Input } from '../../components/ui/Input'
import { Button } from '../../components/ui/Button'
import { useAuth } from '../../hooks/useAuth'

export function LoginPage() {
  const { signIn, error, clearError, loading } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(true)
  const navigate = useNavigate()
  const location = useLocation()

  const redirectTo = useMemo(() => {
    const state = location.state as { from?: string } | null
    return state?.from ?? '/dashboard'
  }, [location.state])
  const notice = (location.state as { message?: string } | null)?.message

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    clearError()
    const { ok, role } = await signIn({ email, password })
    if (!ok) return

    // Keep admin experience separate from employee pages
    if (role === 'admin') {
      navigate('/admin', { replace: true })
      return
    }

    navigate(redirectTo, { replace: true })
  }

  return (
    <div className="space-y-6">
      <div>
        <div className="text-2xl font-semibold tracking-tight text-slate-900">Welcome back</div>
        <div className="mt-1 text-sm text-slate-600">Sign in to continue.</div>
      </div>

      <Card className="p-6 sm:p-7">
        {notice ? (
          <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
            {notice}
          </div>
        ) : null}
        <form onSubmit={onSubmit} className="space-y-5">
          <Input
            label="Email"
            name="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label className="block">
            <span className="mb-1 block text-sm font-medium text-slate-700">Password</span>
            <div className="relative">
              <input
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className={[
                  'w-full rounded-lg border bg-white px-3 py-2 pr-20 text-sm text-slate-900',
                  'border-slate-300 placeholder:text-slate-400',
                  'focus:border-emerald-600 focus:outline-none focus:ring-4 focus:ring-emerald-600/15',
                  error ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/15' : '',
                ].join(' ')}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute inset-y-0 right-1 my-1 rounded-md px-3 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </label>

          <div className="flex items-center justify-between gap-3">
            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500/20"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
              />
              Remember me
            </label>
            <Link to="/forgot-password" className="text-sm font-medium text-emerald-700 hover:underline">
              Forgot password?
            </Link>
          </div>

          {error ? (
            <div className="rounded-lg border border-rose-100 bg-rose-50 p-3 text-sm text-rose-700">
              {error}
            </div>
          ) : null}

          <Button
            type="submit"
            className="w-full bg-emerald-700 hover:bg-emerald-600 focus-visible:outline-emerald-700"
            disabled={loading}
          >
            {loading ? 'Signing in…' : 'Sign in'}
          </Button>

          <div className="flex items-center justify-between text-sm text-slate-600">
            <span>
              Don&apos;t have an account?{' '}
              <Link to="/register" className="font-medium text-emerald-700 hover:underline">
                Create account
              </Link>
            </span>
          </div>
        </form>
      </Card>
    </div>
  )
}

