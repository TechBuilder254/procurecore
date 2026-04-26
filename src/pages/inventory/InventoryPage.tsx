import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { PageHeader } from '../../components/PageHeader'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { StatusBadge } from '../../components/ui/StatusBadge'
import { createInventoryItem, deleteInventoryItem, listInventoryItems } from '../../services/inventoryService'
import { Loader } from '../../components/ui/Loader'
import { useAuthStore } from '../../store/authStore'

export function InventoryPage() {
  const role = useAuthStore((s) => s.role)
  const canManage = role === 'admin' || role === 'manager'
  const [rows, setRows] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [newItem, setNewItem] = useState({
    name: '',
    sku: '',
    quantity: 0,
    low_stock_threshold: 0,
  })

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    void (async () => {
      const { rows: data, error: err } = await listInventoryItems()
      if (cancelled) return
      setRows(data)
      setError(err)
      setLoading(false)
    })()
    return () => {
      cancelled = true
    }
  }, [])

  async function onCreateItem(e: React.FormEvent) {
    e.preventDefault()
    if (!newItem.name.trim()) return
    setSaving(true)
    setError(null)
    const { error: err } = await createInventoryItem({
      name: newItem.name.trim(),
      sku: newItem.sku.trim() || null,
      quantity: Number(newItem.quantity) || 0,
      low_stock_threshold: Number(newItem.low_stock_threshold) || 0,
    })
    if (err) {
      setError(err)
      setSaving(false)
      return
    }
    setNewItem({ name: '', sku: '', quantity: 0, low_stock_threshold: 0 })
    setSaving(false)
    const { rows: data, error: err2 } = await listInventoryItems()
    setRows(data)
    if (err2) setError(err2)
  }

  async function handleDelete(id: string) {
    if (!window.confirm('Delete this stock item?')) return
    setDeletingId(id)
    setError(null)
    const { error: err } = await deleteInventoryItem(id)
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
      <PageHeader title="Inventory" subtitle="Stock levels + low stock alerts" />
      {canManage ? (
        <Card className="mb-4 p-4">
          <div className="text-sm font-semibold text-slate-900">Add item</div>
          <p className="mt-1 text-xs text-slate-500">Managers and admins can create and remove stock lines.</p>
          <form onSubmit={onCreateItem} className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="text-xs font-medium text-slate-600">Name</label>
              <input
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                value={newItem.name}
                onChange={(e) => setNewItem((f) => ({ ...f, name: e.target.value }))}
                required
                placeholder="e.g. Toner"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600">SKU (optional)</label>
              <input
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                value={newItem.sku}
                onChange={(e) => setNewItem((f) => ({ ...f, sku: e.target.value }))}
                placeholder="SKU-001"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600">Quantity</label>
              <input
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                type="number"
                min={0}
                value={newItem.quantity}
                onChange={(e) => setNewItem((f) => ({ ...f, quantity: Number(e.target.value) }))}
              />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600">Low stock at</label>
              <input
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                type="number"
                min={0}
                value={newItem.low_stock_threshold}
                onChange={(e) => setNewItem((f) => ({ ...f, low_stock_threshold: Number(e.target.value) }))}
              />
            </div>
            <div className="sm:col-span-2 lg:col-span-4">
              <Button type="submit" disabled={saving}>
                {saving ? 'Adding…' : 'Add to inventory'}
              </Button>
            </div>
          </form>
        </Card>
      ) : null}
      <Card className="p-4">
        {loading ? <Loader label="Loading inventory…" /> : null}
        {error ? <div className="mb-3 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</div> : null}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-separate border-spacing-0">
            <thead>
              <tr className="text-left text-xs font-semibold text-slate-600">
                <th className="border-b border-slate-200 px-3 py-2">Item</th>
                <th className="border-b border-slate-200 px-3 py-2">Quantity</th>
                <th className="border-b border-slate-200 px-3 py-2">Status</th>
                <th className="border-b border-slate-200 px-3 py-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const status = row.quantity <= row.low_stock_threshold ? ('low' as const) : ('ok' as const)
                return (
                <tr key={row.id} className="text-sm text-slate-700">
                  <td className="border-b border-slate-100 px-3 py-3">{row.name}</td>
                  <td className="border-b border-slate-100 px-3 py-3">{row.quantity}</td>
                  <td className="border-b border-slate-100 px-3 py-3">
                    <StatusBadge status={status} />
                  </td>
                  <td className="border-b border-slate-100 px-3 py-3 text-right">
                    <div className="flex flex-wrap items-center justify-end gap-2">
                      <Link to={`/inventory/${row.id}`} className="text-indigo-700 hover:underline">
                        View
                      </Link>
                      {canManage ? (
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
              )})}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}

