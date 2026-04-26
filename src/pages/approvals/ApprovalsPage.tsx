import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { PageHeader } from '../../components/PageHeader'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { StatusBadge } from '../../components/ui/StatusBadge'
import { decideProcurement, listPendingApprovals } from '../../services/procurementService'
import { Loader } from '../../components/ui/Loader'

export function ApprovalsPage() {
  const [rows, setRows] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  async function refresh() {
    setLoading(true)
    const { rows, error } = await listPendingApprovals()
    setRows(rows)
    setError(error)
    setLoading(false)
  }

  useEffect(() => {
    void refresh()
  }, [])

  async function decide(id: string, decision: 'approved' | 'rejected') {
    const { error } = await decideProcurement({ procurementId: id, decision })
    if (error) {
      setError(error)
      return
    }
    await refresh()
  }

  return (
    <div>
      <PageHeader title="Approvals" subtitle="Pending approvals (manager/admin)" />
      <Card className="p-4">
        {loading ? <Loader label="Loading approvals…" /> : null}
        {error ? <div className="mb-3 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</div> : null}

        <div className="mt-4 space-y-3">
          {!loading && rows.length === 0 ? (
            <div className="text-sm text-slate-600">No pending approvals.</div>
          ) : null}

          {rows.map((r) => (
            <div
              key={r.id}
              className="flex flex-col gap-2 rounded-xl border border-slate-200 p-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <div className="text-sm font-semibold text-slate-900">
                  Request: {r.item} (x{r.quantity})
                </div>
                <div className="mt-1 text-xs text-slate-500">
                  Created: {new Date(r.created_at).toLocaleString()}
                  {r.requester ? (
                    <span>
                      {' '}
                      · From: {r.requester.full_name || r.requester.email || '—'}
                    </span>
                  ) : null}
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status="pending" />
                <Link
                  to={`/procurements/${r.id}`}
                  className="rounded-lg px-3 py-2 text-sm text-indigo-700 hover:bg-indigo-50"
                >
                  Open
                </Link>
                <Button onClick={() => void decide(r.id, 'approved')}>Approve</Button>
                <Button variant="danger" onClick={() => void decide(r.id, 'rejected')}>
                  Reject
                </Button>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}

