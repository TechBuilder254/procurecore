import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Card } from '../../components/ui/Card'
import { Input } from '../../components/ui/Input'
import { Button } from '../../components/ui/Button'
import { supabase } from '../../services/supabaseClient'

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [sent, setSent] = useState(false)

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/login`,
    })

    setLoading(false)

    if (error) {
      setError(error.message)
      return
    }

    setSent(true)
  }

  return (
    <div className="space-y-6">
      <div>
        <div className="text-2xl font-semibold tracking-tight text-slate-900">Reset password</div>
        <div className="mt-1 text-sm text-slate-600">
          We’ll email you a link to reset your password.
        </div>
      </div>

      <Card className="p-6 sm:p-7">
        {sent ? (
          <div className="space-y-3">
            <div className="rounded-lg border border-emerald-100 bg-emerald-50 p-3 text-sm text-emerald-800">
              If an account exists for <span className="font-medium">{email}</span>, a reset link has been sent.
            </div>
            <Link to="/login" className="text-sm font-medium text-emerald-700 hover:underline">
              Back to sign in
            </Link>
          </div>
        ) : (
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
              {loading ? 'Sending…' : 'Send reset link'}
            </Button>

            <div className="text-center text-sm text-slate-600">
              Remembered it?{' '}
              <Link to="/login" className="font-medium text-emerald-700 hover:underline">
                Sign in
              </Link>
            </div>
          </form>
        )}
      </Card>
    </div>
  )
}

