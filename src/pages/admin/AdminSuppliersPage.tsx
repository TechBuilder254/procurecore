import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Card } from '../../components/ui/Card'
import { Input } from '../../components/ui/Input'
import { Button } from '../../components/ui/Button'
import {
  listSuppliers,
  createSupplier,
  updateSupplier,
  deleteSupplier,
  type SupplierRow,
} from '../../services/supplierService'
import { Loader } from '../../components/ui/Loader'

export function AdminSuppliersPage() {
  const [rows, setRows] = useState<SupplierRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [editing, setEditing] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [form, setForm] = useState({ name: '', rating: 4, contact_email: '', contact_phone: '' })

  async function load() {
    setLoading(true)
    const { rows, error: e } = await listSuppliers()
    setRows(rows)
    setError(e)
    setLoading(false)
  }

  useEffect(() => {
    void load()
  }, [])

  async function onCreate(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    const { error: err } = await createSupplier({
      name: form.name,
      rating: form.rating,
      contact_email: form.contact_email || null,
      contact_phone: form.contact_phone || null,
    })
    if (err) {
      setError(err)
      return
    }
    setForm({ name: '', rating: 4, contact_email: '', contact_phone: '' })
    await load()
  }

  async function removeSupplier(id: string) {
    if (!window.confirm('Delete this supplier?')) return
    setDeletingId(id)
    setError(null)
    const { error: err } = await deleteSupplier(id)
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
        <h1 className="text-xl font-bold text-slate-900">Supplier management</h1>
        <p className="mt-1 text-sm text-slate-600">Add, rate, and maintain supplier master data.</p>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-4">
          <h2 className="text-sm font-semibold text-slate-900">Add supplier</h2>
          <form onSubmit={onCreate} className="mt-3 space-y-3">
            <Input label="Name" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} required />
            <Input
              label="Rating (0–5)"
              type="number"
              min={0}
              max={5}
              step={0.1}
              value={form.rating}
              onChange={(e) => setForm((f) => ({ ...f, rating: Number(e.target.value) }))}
            />
            <Input
              label="Email"
              type="email"
              value={form.contact_email}
              onChange={(e) => setForm((f) => ({ ...f, contact_email: e.target.value }))}
            />
            <Input
              label="Phone"
              value={form.contact_phone}
              onChange={(e) => setForm((f) => ({ ...f, contact_phone: e.target.value }))}
            />
            <Button type="submit">Add supplier</Button>
          </form>
        </Card>
        <Card className="p-4">
          {loading ? <Loader label="Loading…" /> : null}
          {error ? <div className="mb-2 text-sm text-rose-700">{error}</div> : null}
          <h2 className="text-sm font-semibold text-slate-900">All suppliers</h2>
          <ul className="mt-2 divide-y divide-slate-100">
            {rows.map((s) => (
              <li key={s.id} className="flex items-center justify-between py-2 text-sm">
                <div>
                  <div className="font-medium text-slate-900">{s.name}</div>
                  <div className="text-xs text-slate-500">Rating: {s.rating}</div>
                </div>
                <div className="flex items-center gap-2">
                  {editing === s.id ? (
                    <>
                      <input
                        type="number"
                        className="w-16 rounded border border-slate-300 px-1 py-0.5 text-sm"
                        defaultValue={s.rating}
                        onBlur={async (e) => {
                          const v = Number(e.target.value)
                          await updateSupplier(s.id, { rating: v })
                          setEditing(null)
                          await load()
                        }}
                      />
                    </>
                  ) : (
                    <Button type="button" variant="ghost" onClick={() => setEditing(s.id)}>
                      Edit rating
                    </Button>
                  )}
                  <Link to={`/suppliers/${s.id}`} className="text-indigo-700 hover:underline">
                    App view
                  </Link>
                  <Button
                    type="button"
                    variant="danger"
                    className="!px-2 !py-1 text-xs"
                    disabled={deletingId === s.id}
                    onClick={() => void removeSupplier(s.id)}
                  >
                    {deletingId === s.id ? '…' : 'Delete'}
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  )
}
