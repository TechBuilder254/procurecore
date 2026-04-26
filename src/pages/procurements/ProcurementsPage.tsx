import { Link, useSearchParams } from 'react-router-dom'
import { useEffect, useMemo, useState } from 'react'
import { PageHeader } from '../../components/PageHeader'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { StatusBadge } from '../../components/ui/StatusBadge'
import type { ProcurementStatus } from '../../types/procurement'
import { deleteProcurement, listProcurements } from '../../services/procurementService'
import { Loader } from '../../components/ui/Loader'
import { useAuthStore } from '../../store/authStore'

export function ProcurementsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const user = useAuthStore((s) => s.user)
  const role = useAuthStore((s) => s.role)
  const [q, setQ] = useState(() => searchParams.get('q') ?? '')
  const [status, setStatus] = useState<ProcurementStatus | ''>('')
  const [rows, setRows] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const debouncedQ = useMemo(() => q.trim(), [q])

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    void (async () => {
      const { rows, error } = await listProcurements({ q: debouncedQ, status })
      if (cancelled) return
      setRows(rows)
      setError(error)
      setLoading(false)
    })()
    return () => {
      cancelled = true
    }
  }, [debouncedQ, status])

  function canDeleteRow(row: { status: string; requester_id: string }) {
    if (row.status !== 'pending') return false
    if (role === 'admin') return true
    return Boolean(user?.id && row.requester_id === user.id)
  }

  async function handleDelete(id: string) {
    if (!window.confirm('Remove this request? This cannot be undone.')) return
    setDeletingId(id)
    setError(null)
    const { error: err } = await deleteProcurement(id)
    if (err) {
      setError(err)
      setDeletingId(null)
      return
    }
    setRows((prev) => prev.filter((r) => r.id !== id))
    setDeletingId(null)
  }

  return (
    <div>
      <PageHeader
        title="Procurements"
        subtitle="All requests with search + filters"
        right={
          <Link to="/procurements/new">
            <Button>Create request</Button>
          </Link>
        }
      />

      <Card className="p-4">
        <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <input
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            placeholder="Search requests…"
            value={q}
            onChange={(e) => {
              const v = e.target.value
              setQ(v)
              setSearchParams(
                (prev) => {
                  const p = new URLSearchParams(prev)
                  if (v.trim()) p.set('q', v.trim())
                  else p.delete('q')
                  return p
                },
                { replace: true },
              )
            }}
          />
          <select
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm sm:w-48"
            value={status}
            onChange={(e) => setStatus((e.target.value as ProcurementStatus) || '')}
          >
            <option value="">All status</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>

        {loading ? (
          <Loader label="Loading procurements…" />
        ) : error ? (
          <div className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</div>
        ) : null}

        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] border-separate border-spacing-0">
            <thead>
              <tr className="text-left text-xs font-semibold text-slate-600">
                <th className="border-b border-slate-200 px-3 py-2">Item</th>
                <th className="border-b border-slate-200 px-3 py-2">Quantity</th>
                <th className="border-b border-slate-200 px-3 py-2">Requester</th>
                <th className="border-b border-slate-200 px-3 py-2">Status</th>
                <th className="border-b border-slate-200 px-3 py-2">Date</th>
                <th className="border-b border-slate-200 px-3 py-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="text-sm text-slate-700">
                  <td className="border-b border-slate-100 px-3 py-3">{row.item}</td>
                  <td className="border-b border-slate-100 px-3 py-3">{row.quantity}</td>
                  <td className="border-b border-slate-100 px-3 py-3">
                    {row.requester?.full_name || row.requester?.email || '—'}
                  </td>
                  <td className="border-b border-slate-100 px-3 py-3">
                    <StatusBadge status={row.status} />
                  </td>
                  <td className="border-b border-slate-100 px-3 py-3">
                    {new Date(row.created_at).toLocaleDateString()}
                  </td>
                  <td className="border-b border-slate-100 px-3 py-3 text-right">
                    <div className="flex flex-wrap items-center justify-end gap-2">
                      <Link to={`/procurements/${row.id}`} className="text-indigo-700 hover:underline">
                        View
                      </Link>
                      {canDeleteRow(row) ? (
                        <Button
                          type="button"
                          variant="danger"
                          className="!px-2 !py-1 text-xs"
                          disabled={deletingId === row.id}
                          onClick={() => void handleDelete(row.id)}
                        >
                          {deletingId === row.id ? '…' : 'Delete'}
                        </Button>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}

