import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Card } from '../../components/ui/Card'
import { StatusBadge } from '../../components/ui/StatusBadge'
import { Button } from '../../components/ui/Button'
import { listAllProcurements } from '../../services/adminService'
import { decideProcurement, deleteProcurement } from '../../services/procurementService'
import { Loader } from '../../components/ui/Loader'

export function AdminProcurementsPage() {
  const [rows, setRows] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  async function load() {
    setLoading(true)
    const { rows, error: err } = await listAllProcurements()
    setRows(rows)
    setError(err)
    setLoading(false)
  }

  useEffect(() => {
    void load()
  }, [])

  async function forceDecide(id: string, d: 'approved' | 'rejected') {
    setError(null)
    const { error: err } = await decideProcurement({ procurementId: id, decision: d })
    if (err) {
      setError(err)
      return
    }
    await load()
  }

  async function removeRow(id: string) {
    if (!window.confirm('Delete this procurement record? This cannot be undone.')) return
    setDeletingId(id)
    setError(null)
    const { error: err } = await deleteProcurement(id)
    if (err) {
      setError(err)
      setDeletingId(null)
      return
    }
    setDeletingId(null)
    await load()
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-xl font-bold text-slate-900">Global procurements</h1>
        <p className="mt-1 text-sm text-slate-600">All requests in the org — override approve/reject as admin.</p>
      </div>
      <Card className="p-4">
        {loading ? <Loader label="Loading…" /> : null}
        {error ? <div className="mb-3 rounded-lg bg-rose-50 p-3 text-sm text-rose-800">{error}</div> : null}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px] text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-xs text-slate-500">
                <th className="px-2 py-2">Item</th>
                <th className="px-2 py-2">Requester</th>
                <th className="px-2 py-2">Qty</th>
                <th className="px-2 py-2">Status</th>
                <th className="px-2 py-2">Date</th>
                <th className="px-2 py-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-b border-slate-100">
                  <td className="px-2 py-2 font-medium text-slate-900">{r.item}</td>
                  <td className="px-2 py-2 text-slate-600">
                    {r.requester?.full_name || r.requester?.email || '—'}
                  </td>
                  <td className="px-2 py-2">{r.quantity}</td>
                  <td className="px-2 py-2">
                    <StatusBadge status={r.status} />
                  </td>
                  <td className="px-2 py-2 text-slate-500">
                    {new Date(r.created_at).toLocaleString()}
                  </td>
                  <td className="px-2 py-2 text-right">
                    <div className="flex flex-wrap justify-end gap-1">
                      <Link
                        to={`/procurements/${r.id}`}
                        className="rounded-md px-2 py-1 text-indigo-700 hover:bg-indigo-50"
                      >
                        Open
                      </Link>
                      {r.status === 'pending' ? (
                        <>
                          <Button type="button" onClick={() => void forceDecide(r.id, 'approved')}>
                            Approve
                          </Button>
                          <Button type="button" variant="danger" onClick={() => void forceDecide(r.id, 'rejected')}>
                            Reject
                          </Button>
                        </>
                      ) : null}
                      <Button
                        type="button"
                        variant="ghost"
                        className="!text-rose-700 hover:!bg-rose-50"
                        disabled={deletingId === r.id}
                        onClick={() => void removeRow(r.id)}
                      >
                        {deletingId === r.id ? '…' : 'Delete'}
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!loading && rows.length === 0 ? (
          <p className="text-sm text-slate-500">No procurement records yet.</p>
        ) : null}
      </Card>
    </div>
  )
}
