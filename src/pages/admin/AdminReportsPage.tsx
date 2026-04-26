import { useEffect, useState } from 'react'
import { Card } from '../../components/ui/Card'
import { listTopSuppliersBySpend, listAllProcurements } from '../../services/adminService'
import { Button } from '../../components/ui/Button'
import { listProcurements } from '../../services/procurementService'
import { formatCurrency } from '../../lib/currency'

function downloadCsv() {
  void listProcurements().then(({ rows, error }) => {
    if (error) return
    const keys = ['id', 'item', 'quantity', 'status', 'created_at'] as const
    const head = keys.join(',')
    const lines = rows.map((r) => keys.map((k) => String((r as any)[k] ?? '')).join(','))
    const blob = new Blob([[head, ...lines].join('\n')], { type: 'text/csv' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'procurements-export.csv'
    a.click()
  })
}

export function AdminReportsPage() {
  const [items, setItems] = useState<{ name: string; spend: number }[]>([])
  const [topItems, setTopItems] = useState<{ item: string; n: number }[]>([])

  useEffect(() => {
    void (async () => {
      const { items: t } = await listTopSuppliersBySpend()
      setItems(t)
      const { rows } = await listAllProcurements()
      const map = new Map<string, number>()
      for (const r of rows) {
        map.set(r.item, (map.get(r.item) ?? 0) + 1)
      }
      setTopItems(
        [...map.entries()]
          .map(([item, n]) => ({ item, n }))
          .sort((a, b) => b.n - a.n)
          .slice(0, 8),
      )
    })()
  }, [])

  return (
    <div>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">System reports</h1>
          <p className="mt-1 text-sm text-slate-600">Global analytics across all data.</p>
        </div>
        <div className="flex gap-2">
          <Button type="button" variant="secondary" onClick={downloadCsv}>
            Export all requests (CSV)
          </Button>
          <Button type="button" variant="ghost" onClick={() => window.print()}>
            Print
          </Button>
        </div>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-4 print:break-inside-avoid">
          <h2 className="text-sm font-semibold text-slate-900">Spending by supplier (approved, estimated)</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {items.length === 0 ? <li className="text-slate-500">No approved spend data yet.</li> : null}
            {items.map((i) => (
              <li key={i.name} className="flex justify-between border-b border-slate-100 py-1">
                <span>{i.name}</span>
                <span className="font-medium">{formatCurrency(i.spend)}</span>
              </li>
            ))}
          </ul>
        </Card>
        <Card className="p-4">
          <h2 className="text-sm font-semibold text-slate-900">Most requested items (volume)</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {topItems.length === 0 ? <li className="text-slate-500">No requests yet.</li> : null}
            {topItems.map((t) => (
              <li key={t.item} className="flex justify-between">
                <span className="text-slate-800">{t.item}</span>
                <span className="text-slate-500">{t.n} line(s)</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  )
}
