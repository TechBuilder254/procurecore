import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { PageHeader } from '../../components/PageHeader'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { deleteInventoryItem, getInventoryItem, listMovements } from '../../services/inventoryService'
import { Loader } from '../../components/ui/Loader'
import { useAuthStore } from '../../store/authStore'

export function InventoryDetailsPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const role = useAuthStore((s) => s.role)
  const canManage = role === 'admin' || role === 'manager'
  const [row, setRow] = useState<any | null>(null)
  const [moves, setMoves] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    if (!id) return
    let cancelled = false
    void (async () => {
      const [a, b] = await Promise.all([getInventoryItem(id), listMovements(id)])
      if (cancelled) return
      setRow(a.row)
      setMoves(b.rows)
      setError(a.error ?? b.error)
      setLoading(false)
    })()
    return () => {
      cancelled = true
    }
  }, [id])

  async function removeItem() {
    if (!id || !canManage) return
    if (!window.confirm('Delete this item from inventory?')) return
    setDeleting(true)
    setError(null)
    const { error: err } = await deleteInventoryItem(id)
    if (err) {
      setError(err)
      setDeleting(false)
      return
    }
    void navigate('/inventory', { replace: true })
  }

  return (
    <div>
      <PageHeader title="Inventory details" subtitle={`Item ID: ${id ?? '—'}`} />
      {loading ? <Loader label="Loading item…" /> : null}
      {error ? <div className="mb-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</div> : null}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="p-4 lg:col-span-2">
          <div className="text-sm font-semibold text-slate-900">Stock history</div>
          <div className="mt-2 text-sm text-slate-700">
            <span className="font-medium">Name:</span> {row?.name ?? '—'}
          </div>
          <div className="mt-2 text-sm text-slate-700">
            <span className="font-medium">Quantity:</span> {row?.quantity ?? '—'}
          </div>
          {canManage && id ? (
            <div className="mt-4 border-t border-slate-200 pt-4">
              <Button type="button" variant="danger" className="!px-3 !py-1.5 text-sm" disabled={deleting} onClick={() => void removeItem()}>
                {deleting ? 'Deleting…' : 'Delete item'}
              </Button>
            </div>
          ) : null}
          <div className="mt-4 space-y-2">
            {moves.length === 0 ? (
              <div className="text-sm text-slate-600">No movements yet.</div>
            ) : (
              moves.map((m) => (
                <div key={m.id} className="flex items-center justify-between rounded-xl border border-slate-200 p-3 text-sm">
                  <div className="text-slate-900">
                    {m.delta > 0 ? `+${m.delta}` : m.delta} {m.reason ? `• ${m.reason}` : ''}
                  </div>
                  <div className="text-xs text-slate-500">{new Date(m.created_at).toLocaleString()}</div>
                </div>
              ))
            )}
          </div>
        </Card>
        <Card className="p-4">
          <div className="text-sm font-semibold text-slate-900">AI prediction</div>
          <div className="mt-2 text-sm text-slate-600">
            Stub: predict when this item will run out based on usage trends.
          </div>
        </Card>
      </div>
    </div>
  )
}

