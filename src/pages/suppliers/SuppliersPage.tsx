import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { PageHeader } from '../../components/PageHeader'
import { Card } from '../../components/ui/Card'
import { listSuppliers } from '../../services/supplierService'
import { Loader } from '../../components/ui/Loader'

export function SuppliersPage() {
  const [rows, setRows] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    void (async () => {
      const { rows, error } = await listSuppliers()
      if (cancelled) return
      setRows(rows)
      setError(error)
      setLoading(false)
    })()
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <div>
      <PageHeader title="Suppliers" subtitle="Supplier list + ratings + contacts" />
      <Card className="p-4">
        {loading ? <Loader label="Loading suppliers…" /> : null}
        {error ? <div className="mb-3 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</div> : null}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] border-separate border-spacing-0">
            <thead>
              <tr className="text-left text-xs font-semibold text-slate-600">
                <th className="border-b border-slate-200 px-3 py-2">Supplier</th>
                <th className="border-b border-slate-200 px-3 py-2">Rating</th>
                <th className="border-b border-slate-200 px-3 py-2">Contact</th>
                <th className="border-b border-slate-200 px-3 py-2"></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="text-sm text-slate-700">
                  <td className="border-b border-slate-100 px-3 py-3">{row.name}</td>
                  <td className="border-b border-slate-100 px-3 py-3">{row.rating}</td>
                  <td className="border-b border-slate-100 px-3 py-3">{row.contact_email ?? '—'}</td>
                  <td className="border-b border-slate-100 px-3 py-3 text-right">
                    <Link to={`/suppliers/${row.id}`} className="text-indigo-700 hover:underline">
                      View
                    </Link>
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

