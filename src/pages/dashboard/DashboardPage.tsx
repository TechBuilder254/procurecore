import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Card } from '../../components/ui/Card'
import { PageHeader } from '../../components/PageHeader'
import { Button } from '../../components/ui/Button'
import { Loader } from '../../components/ui/Loader'
import { getDashboardStats } from '../../services/dashboardService'
import { useAuth } from '../../hooks/useAuth'
import { formatCurrencyOrDash } from '../../lib/currency'

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <Card className="p-4">
      <div className="text-xs font-medium text-slate-500">{label}</div>
      <div className="mt-1 text-xl font-semibold text-slate-900">{value}</div>
    </Card>
  )
}

export function DashboardPage() {
  const { user } = useAuth()
  const first = user?.fullName?.split(/\s+/)[0] || user?.email?.split('@')[0] || 'there'
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [stats, setStats] = useState<Awaited<ReturnType<typeof getDashboardStats>>['stats']>(null)

  useEffect(() => {
    let cancelled = false
    void (async () => {
      setLoading(true)
      const { stats: s, error: err } = await getDashboardStats()
      if (cancelled) return
      setStats(s)
      setError(err)
      setLoading(false)
    })()
    return () => {
      cancelled = true
    }
  }, [])

  const byDay = stats?.spendingByDay ?? []
  const maxSpend = byDay.length ? Math.max(1, ...byDay.map((d) => d.amount)) : 1

  return (
    <div>
      <PageHeader
        title="Dashboard"
        subtitle="Your procurement intelligence hub"
        right={
          <div className="flex flex-wrap justify-end gap-2">
            <Link to="/procurements">
              <Button variant="secondary">View requests</Button>
            </Link>
            <Link to="/procurements/new">
              <Button>New request</Button>
            </Link>
          </div>
        }
      />

      <p className="mb-4 text-slate-700">
        Welcome back, <span className="font-medium text-slate-900">{first}</span>. Here&apos;s a snapshot
        of activity.
      </p>

      {loading ? <Loader label="Loading dashboard…" /> : null}
      {error ? <div className="mb-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</div> : null}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total requests" value={stats ? String(stats.totalRequests) : '—'} />
        <StatCard label="Approved" value={stats ? String(stats.approved) : '—'} />
        <StatCard label="Pending" value={stats ? String(stats.pending) : '—'} />
        <StatCard label="Total spending (approved)" value={stats ? formatCurrencyOrDash(stats.totalSpending) : '—'} />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <Card className="p-4 lg:col-span-2">
          <div className="flex items-center justify-between gap-2">
            <div className="text-sm font-semibold text-slate-900">Spending trend</div>
            <span className="text-xs text-slate-500">Last 14 days (approved w/ price)</span>
          </div>
          <div className="relative mt-4 flex h-48 items-end gap-1">
            {byDay.map((d) => {
              const h = Math.max(4, (d.amount / maxSpend) * 100)
              return (
                <div
                  key={d.date}
                  className="group flex-1"
                  title={`${d.date}: ${d.amount > 0 ? formatCurrencyOrDash(d.amount) : '—'}`}
                >
                  <div
                    className="w-full rounded-t bg-teal-600/80 transition group-hover:bg-teal-500"
                    style={{ height: `${h}%` }}
                  />
                </div>
              )
            })}
            {!loading && byDay.every((d) => d.amount === 0) ? (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-sm text-slate-500">
                No approved spend with amounts in the last 14 days.
              </div>
            ) : null}
          </div>
        </Card>
        <Card className="p-4">
          <div className="text-sm font-semibold text-slate-900">AI insights</div>
          <div className="mt-2 rounded-xl bg-indigo-50 p-3 text-sm text-indigo-900">
            {stats?.topInsight
              ? stats.topInsight
              : 'All clear — no low-stock alerts. Create procurement requests to see activity here.'}
          </div>
          <div className="mt-3 flex flex-col gap-2 text-xs text-slate-500">
            <span>Low-stock items: {stats?.lowStockCount ?? 0}</span>
            <Link to="/assistant" className="font-medium text-indigo-700 hover:underline">
              Open AI assistant
            </Link>
          </div>
        </Card>
      </div>
    </div>
  )
}
