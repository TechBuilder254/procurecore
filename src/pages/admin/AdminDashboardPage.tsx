import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Card } from '../../components/ui/Card'
import { getAdminSummary, listAllProcurements } from '../../services/adminService'
import { Loader } from '../../components/ui/Loader'
import { formatCurrencyOrDash } from '../../lib/currency'

function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <Card className="p-4">
      <div className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</div>
      <div className="mt-1 text-2xl font-bold text-slate-900">{value}</div>
      {hint ? <div className="mt-1 text-xs text-amber-700">{hint}</div> : null}
    </Card>
  )
}

export function AdminDashboardPage() {
  const [loading, setLoading] = useState(true)
  const [err, setErr] = useState<string | null>(null)
  const [users, setUsers] = useState(0)
  const [pending, setPending] = useState(0)
  const [totals, setTotals] = useState({ r: 0, app: 0, spend: 0 })
  const [feed, setFeed] = useState<{ id: string; t: string; s: string }[]>([])

  useEffect(() => {
    void (async () => {
      setLoading(true)
      const sum = await getAdminSummary()
      if (sum.error) setErr(sum.error)
      setUsers(sum.userCount)
      setPending(sum.pendingCount)
      if (sum.stats) {
        setTotals({
          r: sum.stats.totalRequests,
          app: sum.stats.approved,
          spend: sum.stats.totalSpending,
        })
      }
      const { rows } = await listAllProcurements()
      setFeed(
        rows.slice(0, 8).map((x) => ({
          id: x.id,
          t: x.item,
          s: x.status,
        })),
      )
      setLoading(false)
    })()
  }, [])

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">System overview</h1>
        <p className="mt-1 text-slate-600">Global metrics — this is the control center, not the employee dashboard.</p>
      </div>

      {loading ? <Loader label="Loading control center…" /> : null}
      {err ? <div className="mb-4 rounded-lg bg-rose-50 p-3 text-sm text-rose-800">{err}</div> : null}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Users" value={String(users)} />
        <Stat label="All requests" value={String(totals.r)} />
        <Stat label="Pending (urgent)" value={String(pending)} hint={pending > 0 ? 'Route to Approvals' : undefined} />
        <Stat
          label="Total spend (approved est.)"
          value={formatCurrencyOrDash(totals.spend)}
        />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <Card className="p-4 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">Activity</h2>
            <Link to="/admin/procurements" className="text-sm font-medium text-violet-700 hover:underline">
              Full queue
            </Link>
          </div>
          <ul className="mt-3 divide-y divide-slate-100 text-sm">
            {feed.length === 0 && !loading ? (
              <li className="py-2 text-slate-500">No requests yet.</li>
            ) : null}
            {feed.map((f) => (
              <li key={f.id} className="flex items-center justify-between py-2">
                <span className="text-slate-800">{f.t}</span>
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600">{f.s}</span>
              </li>
            ))}
          </ul>
        </Card>
        <Card className="p-4">
          <h2 className="text-sm font-semibold text-slate-900">AI summary</h2>
          <p className="mt-2 text-sm text-slate-600">
            Spending and volume are estimated from <strong>approved</strong> lines with a unit price. Add estimated
            prices to requests to improve analytics.
          </p>
          <p className="mt-2 text-sm text-slate-600">Approved (count): {totals.app}</p>
        </Card>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <Link
          to="/admin/users"
          className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
        >
          User management
        </Link>
        <Link
          to="/admin/logs"
          className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-800"
        >
          Audit log
        </Link>
        <Link
          to="/admin/reports"
          className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-800"
        >
          System reports
        </Link>
      </div>
    </div>
  )
}
