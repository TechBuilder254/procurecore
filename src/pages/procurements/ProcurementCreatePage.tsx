import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { PageHeader } from '../../components/PageHeader'
import { Card } from '../../components/ui/Card'
import { Input } from '../../components/ui/Input'
import { Button } from '../../components/ui/Button'
import { createProcurement } from '../../services/procurementService'
import { listSuppliers } from '../../services/supplierService'

export function ProcurementCreatePage() {
  const navigate = useNavigate()
  const [item, setItem] = useState('')
  const [quantity, setQuantity] = useState(1)
  const [estimatedPrice, setEstimatedPrice] = useState<number | ''>('')
  const [supplierId, setSupplierId] = useState<string>('')
  const [description, setDescription] = useState('')
  const [suppliers, setSuppliers] = useState<{ id: string; name: string }[]>([])
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    void (async () => {
      const { rows } = await listSuppliers()
      if (cancelled) return
      setSuppliers(rows.map((r) => ({ id: r.id, name: r.name })))
    })()
    return () => {
      cancelled = true
    }
  }, [])

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    const { id, error } = await createProcurement({
      item,
      quantity,
      estimated_price: estimatedPrice === '' ? null : estimatedPrice,
      supplier_id: supplierId || null,
      description: description || null,
    })
    setSubmitting(false)
    if (error) {
      setError(error)
      return
    }
    navigate(id ? `/procurements/${id}` : '/procurements')
  }

  const aiSuggestion =
    item.toLowerCase().includes('laptop') ? 'Suggested: 16GB RAM / 512GB SSD baseline.' : null

  return (
    <div>
      <PageHeader title="Create request" subtitle="Submit a new procurement request" />
      <Card className="max-w-2xl p-4">
        <form onSubmit={onSubmit} className="space-y-4">
          <Input
            label="Item name"
            name="item"
            value={item}
            onChange={(e) => setItem(e.target.value)}
            required
          />
          {aiSuggestion ? (
            <div className="rounded-xl bg-indigo-50 p-3 text-sm text-indigo-900">{aiSuggestion}</div>
          ) : null}

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Quantity"
              name="quantity"
              type="number"
              min={1}
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value))}
              required
            />
            <Input
              label="Estimated price (KSh)"
              name="estimatedPrice"
              type="number"
              min={0}
              value={estimatedPrice}
              onChange={(e) => setEstimatedPrice(e.target.value === '' ? '' : Number(e.target.value))}
            />
          </div>

          <label className="block">
            <span className="mb-1 block text-sm font-medium text-slate-700">Supplier (optional)</span>
            <select
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              value={supplierId}
              onChange={(e) => setSupplierId(e.target.value)}
            >
              <option value="">—</option>
              {suppliers.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-1 block text-sm font-medium text-slate-700">Description</span>
            <textarea
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/15"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </label>

          <div className="flex items-center gap-2">
            <Button type="submit" disabled={submitting}>
              {submitting ? 'Submitting…' : 'Submit request'}
            </Button>
            <Button type="button" variant="ghost" onClick={() => navigate(-1)}>
              Cancel
            </Button>
          </div>

          {error ? <div className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</div> : null}
        </form>
      </Card>
    </div>
  )
}

