import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { PageHeader } from '../../components/PageHeader'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { listProcurements } from '../../services/procurementService'
import { formatCurrencyOrDash } from '../../lib/currency'

const CSV_EXPORT_HEADERS = [
  'id',
  'item',
  'quantity',
  'estimated_price',
  'status',
  'created_at',
  'requester_email',
  'requester_name',
  'description',
  'supplier_id',
] as const

type CsvRow = Record<(typeof CSV_EXPORT_HEADERS)[number], string | number | null | undefined>

type ProcListRow = {
  id: string
  item: string
  quantity: number
  status: string
  created_at: string
  estimated_price?: number | null
  description?: string | null
  supplier_id?: string | null
  requester?: { full_name?: string | null; email?: string | null } | null
}

function rowToRecord(r: ProcListRow): CsvRow {
  return {
    id: r.id,
    item: r.item,
    quantity: r.quantity,
    estimated_price: r.estimated_price ?? '',
    status: r.status,
    created_at: r.created_at,
    requester_email: r.requester?.email ?? '',
    requester_name: r.requester?.full_name ?? '',
    description: r.description ?? '',
    supplier_id: r.supplier_id ?? '',
  }
}

function rowsToCsv(headerOrder: readonly string[], rows: CsvRow[]): string {
  const esc = (v: unknown) => {
    const s = v == null ? '' : String(v)
    if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`
    return s
  }
  const header = headerOrder.join(',')
  const lines = rows.map((r) => headerOrder.map((k) => esc(r[k as keyof CsvRow])).join(','))
  return [header, ...lines].join('\n')
}

function downloadText(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export function ReportsPage() {
  const [busy, setBusy] = useState<'csv' | 'pdf' | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const [preview, setPreview] = useState<{ rows: Awaited<ReturnType<typeof listProcurements>>['rows']; loading: boolean; error: string | null }>({
    rows: [],
    loading: true,
    error: null,
  })

  const loadPreview = useCallback(async () => {
    setPreview((p) => ({ ...p, loading: true, error: null }))
    const { rows, error } = await listProcurements({ limit: 25 })
    if (error) {
      setPreview({ rows: [], loading: false, error })
      return
    }
    setPreview({ rows, loading: false, error: null })
  }, [])

  useEffect(() => {
    void loadPreview()
  }, [loadPreview])

  async function exportCsv() {
    setBusy('csv')
    setMessage(null)
    const { rows, error } = await listProcurements({ limit: 10_000 })
    if (error) {
      setMessage(error)
      setBusy(null)
      return
    }

    const flat = rows.map((r) => rowToRecord(r as ProcListRow))
    const csv = rowsToCsv(CSV_EXPORT_HEADERS, flat)
    const withBom = '\uFEFF' + csv
    downloadText(`procurements-${new Date().toISOString().slice(0, 10)}.csv`, withBom, 'text/csv;charset=utf-8')

    if (flat.length === 0) {
      setMessage(
        'Downloaded a CSV with headers only — there are no procurement rows you can see yet. Add requests under Procurements, or check access if you expect data here.',
      )
    } else {
      setMessage(`Exported ${flat.length} row${flat.length === 1 ? '' : 's'}. Check your downloads folder.`)
    }
    setBusy(null)
  }

  function exportPdf() {
    setBusy('pdf')
    setMessage(null)
    window.print()
    setBusy(null)
  }

  return (
    <div>
      <PageHeader
        title="Reports"
        subtitle="Export procurement data (CSV) or use print for PDF"
        right={
          <>
            <Button type="button" variant="secondary" disabled={busy !== null} onClick={() => void exportCsv()}>
              {busy === 'csv' ? 'Preparing…' : 'Export CSV'}
            </Button>
            <Button type="button" variant="ghost" disabled={busy !== null} onClick={exportPdf}>
              {busy === 'pdf' ? '…' : 'Print / PDF'}
            </Button>
          </>
        }
      />
      {message ? (
        <div className="mb-4 rounded-xl bg-slate-100 p-3 text-sm text-slate-800 [word-break:break-word]">{message}</div>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-3 print:hidden">
        <Card className="p-4 lg:col-span-2">
          <div className="text-sm font-semibold text-slate-900">Spending overview</div>
          <p className="mt-2 text-sm text-slate-600">
            Preview of rows you can export (same source as the CSV).{' '}
            <Link to="/procurements" className="font-medium text-indigo-700 hover:underline">
              Open Procurements
            </Link>
          </p>
          <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200">
            {preview.loading ? (
              <div className="min-h-[12rem] animate-pulse bg-slate-100 p-4 text-sm text-slate-500">Loading…</div>
            ) : preview.error ? (
              <div className="p-4 text-sm text-rose-700">{preview.error}</div>
            ) : preview.rows.length === 0 ? (
              <div className="p-6 text-center text-sm text-slate-600">
                No procurement requests found for your account. The CSV will still include column headers. Create data under{' '}
                <Link to="/procurements/new" className="font-medium text-indigo-700 hover:underline">
                  New request
                </Link>
                .
              </div>
            ) : (
              <table className="w-full min-w-[36rem] text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                  <tr>
                    <th className="px-3 py-2">Item</th>
                    <th className="px-3 py-2">Status</th>
                    <th className="px-3 py-2">Est. cost</th>
                    <th className="px-3 py-2">Created</th>
                    <th className="px-3 py-2">Requester</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {preview.rows.map((r) => {
                    const req = (r as { requester?: { full_name?: string | null; email?: string | null } | null })
                      .requester
                    const who = req?.full_name || req?.email || '—'
                    return (
                      <tr key={r.id} className="text-slate-800">
                        <td className="px-3 py-2 font-medium">{r.item}</td>
                        <td className="px-3 py-2 capitalize text-slate-600">{r.status}</td>
                        <td className="px-3 py-2 tabular-nums text-slate-700">
                          {formatCurrencyOrDash((r as { estimated_price?: number | null }).estimated_price)}
                        </td>
                        <td className="px-3 py-2 text-slate-600">
                          {new Date(r.created_at).toLocaleDateString('en-KE')}
                        </td>
                        <td className="max-w-[10rem] truncate px-3 py-2 text-slate-600" title={who}>
                          {who}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            )}
          </div>
        </Card>
        <Card className="p-4">
          <div className="text-sm font-semibold text-slate-900">Export contents</div>
          <p className="mt-2 text-sm text-slate-600">
            CSV includes id, item, quantity, estimated price, status, dates, requester, description, and supplier id. Empty exports still download the header row
            (opens correctly in Excel with UTF-8).
          </p>
        </Card>
      </div>
      <div className="hidden print:block print:p-8">
        <h1 className="text-lg font-bold">Procurement report</h1>
        <p className="text-sm text-slate-600">Generated {new Date().toLocaleString()}</p>
        <p className="mt-4 text-sm">Use the CSV export for full data. This page is a printable cover sheet.</p>
      </div>
    </div>
  )
}
