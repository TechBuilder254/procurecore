import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { PageHeader } from '../../components/PageHeader'
import { Card } from '../../components/ui/Card'
import { getSupplier } from '../../services/supplierService'
import { listProcurementsBySupplier } from '../../services/procurementService'
import { StatusBadge } from '../../components/ui/StatusBadge'
import { Loader } from '../../components/ui/Loader'

export function SupplierDetailsPage() {
  const { id } = useParams()
  const [row, setRow] = useState<any | null>(null)
  const [orders, setOrders] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!id) return
    let cancelled = false
    void (async () => {
      const [{ row, error: err1 }, { rows: o, error: err2 }] = await Promise.all([
        getSupplier(id),
        listProcurementsBySupplier(id),
      ])
      if (cancelled) return
      setRow(row)
      setOrders(o)
      setError(err1 ?? err2)
      setLoading(false)
    })()
    return () => {
      cancelled = true
    }
  }, [id])

  return (
    <div>
      <PageHeader title="Supplier details" subtitle={`Supplier ID: ${id ?? '—'}`} />
      {loading ? <Loader label="Loading supplier…" /> : null}
      {error ? <div className="mb-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</div> : null}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="p-4 lg:col-span-2">
          <div className="text-sm font-semibold text-slate-900">Supplier & orders</div>
          <div className="mt-2 text-sm text-slate-700">
            <span className="font-medium">Name:</span> {row?.name ?? '—'}
          </div>
          <div className="mt-2 text-sm text-slate-700">
            <span className="font-medium">Contact:</span> {row?.contact_email ?? '—'}
          </div>
          <div className="mt-4 text-sm font-medium text-slate-800">Procurements linked to this supplier</div>
          {orders.length === 0 ? (
            <div className="mt-2 text-sm text-slate-600">No procurement requests for this supplier yet.</div>
          ) : (
            <ul className="mt-2 space-y-2">
              {orders.map((p) => (
                <li
                  key={p.id}
                  className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-3 text-sm"
                >
                  <div>
                    <div className="font-medium text-slate-900">{p.item}</div>
                    <div className="text-xs text-slate-500">
                      {new Date(p.created_at).toLocaleString()} · qty {p.quantity}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={p.status} />
                    <Link to={`/procurements/${p.id}`} className="text-indigo-700 hover:underline">
                      Open
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card className="p-4">
          <div className="text-sm font-semibold text-slate-900">Performance</div>
          <div className="mt-2 text-sm text-slate-600">Stub: delivery time stats + score.</div>
        </Card>
      </div>
    </div>
  )
}

