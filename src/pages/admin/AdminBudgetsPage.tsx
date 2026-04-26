import { useCallback, useEffect, useId, useState } from 'react'
import { Link } from 'react-router-dom'
import { Card } from '../../components/ui/Card'
import { Input } from '../../components/ui/Input'
import { Button } from '../../components/ui/Button'
import {
  type DepartmentBudgetLine,
  listDepartmentBudgets,
  replaceDepartmentBudgets,
} from '../../services/departmentBudgetsService'
import { getMyProfile } from '../../services/profileService'
import { Loader } from '../../components/ui/Loader'
import { CURRENCY_SYMBOL_LABEL, formatCurrency } from '../../lib/currency'

function newId() {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `b-${Date.now()}-${Math.random().toString(16).slice(2)}`
}

function linePct(b: DepartmentBudgetLine) {
  if (b.limit <= 0) return 0
  return Math.min(100, (b.used / b.limit) * 100)
}

type BudgetEditModalProps = {
  line: DepartmentBudgetLine | null
  titleId: string
  onClose: () => void
  onUpdate: (id: string, patch: Pick<DepartmentBudgetLine, 'name' | 'limit' | 'used'>) => void
  onRemove: (id: string) => void
  onSave: () => void
  saving: boolean
  saved: boolean
  error: string | null
}

function BudgetEditModal({ line, titleId, onClose, onUpdate, onRemove, onSave, saving, saved, error }: BudgetEditModalProps) {
  if (!line) return null
  const pct = linePct(line)
  const over = line.used > line.limit

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
    >
      <button
        type="button"
        className="absolute inset-0 cursor-default bg-slate-900/50"
        aria-label="Close"
        onClick={onClose}
      />
      <Card className="relative z-10 w-full max-w-md p-5 shadow-2xl">
        <h2 id={titleId} className="text-lg font-semibold text-slate-900">
          Edit budget line
        </h2>
        <p className="mt-0.5 text-sm text-slate-500">Edit the fields, then press Save to database to store all budget lines for this organization.</p>
        {error ? <div className="mt-3 rounded-lg bg-rose-50 p-2.5 text-sm text-rose-800">{error}</div> : null}
        {saved && !error ? <div className="mt-3 rounded-lg bg-emerald-50 p-2.5 text-sm text-emerald-800">Saved to database.</div> : null}
        <div className="mt-4 space-y-4">
          <Input
            label="Department"
            name="dept-name"
            value={line.name}
            onChange={(e) => onUpdate(line.id, { name: e.target.value, limit: line.limit, used: line.used })}
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              label={`Budget (${CURRENCY_SYMBOL_LABEL})`}
              name="dept-limit"
              type="number"
              min={0}
              value={line.limit}
              onChange={(e) => {
                const v = Number(e.target.value)
                onUpdate(line.id, { name: line.name, limit: Number.isFinite(v) ? v : 0, used: line.used })
              }}
            />
            <Input
              label={`Used (${CURRENCY_SYMBOL_LABEL})`}
              name="dept-used"
              type="number"
              min={0}
              value={line.used}
              onChange={(e) => {
                const v = Number(e.target.value)
                onUpdate(line.id, { name: line.name, limit: line.limit, used: Number.isFinite(v) ? v : 0 })
              }}
            />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Utilization</p>
            <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-200">
              <div
                className={`h-2 rounded-full ${over ? 'bg-rose-500' : 'bg-violet-500'}`}
                style={{ width: `${pct}%` }}
              />
            </div>
            <p className="mt-2 text-sm text-slate-600">
              {formatCurrency(line.used)} / {formatCurrency(line.limit)} ({pct.toFixed(0)}%)
              {over ? ' — over budget' : ''}
            </p>
          </div>
        </div>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4">
          <Button
            type="button"
            variant="ghost"
            className="!text-rose-700"
            onClick={() => {
              onRemove(line.id)
            }}
          >
            Remove line
          </Button>
          <div className="ml-auto flex flex-wrap justify-end gap-2">
            <Button type="button" variant="secondary" onClick={onClose} disabled={saving}>
              Close
            </Button>
            <Button type="button" onClick={onSave} disabled={saving}>
              {saving ? 'Saving…' : 'Save to database'}
            </Button>
          </div>
        </div>
      </Card>
    </div>
  )
}

export function AdminBudgetsPage() {
  const modalTitleId = useId()
  const [rows, setRows] = useState<DepartmentBudgetLine[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)
  const [companyId, setCompanyId] = useState<string | null>(null)
  const [modalLineId, setModalLineId] = useState<string | null>(null)

  const modalLine = modalLineId ? rows.find((r) => r.id === modalLineId) ?? null : null

  const updateLine = useCallback(
    (id: string, patch: Pick<DepartmentBudgetLine, 'name' | 'limit' | 'used'>) => {
      setRows((r) => r.map((x) => (x.id === id ? { ...x, ...patch } : x)))
    },
    [],
  )

  const removeLine = useCallback(
    (id: string) => {
      if (!window.confirm('Remove this budget line?')) return
      setRows((r) => r.filter((x) => x.id !== id))
      setModalLineId((open) => (open === id ? null : open))
    },
    [],
  )

  useEffect(() => {
    let c = true
    void (async () => {
      setLoading(true)
      setError(null)
      const { profile } = await getMyProfile()
      const cid = profile?.company_id ?? null
      if (!c) return
      setCompanyId(cid)
      if (!cid) {
        setLoading(false)
        return
      }
      const { rows: data, error: e } = await listDepartmentBudgets(cid)
      if (!c) return
      if (e) setError(e)
      setRows(data)
      setLoading(false)
    })()
    return () => {
      c = false
    }
  }, [])

  useEffect(() => {
    if (!modalLineId) return
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setModalLineId(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [modalLineId])

  useEffect(() => {
    if (modalLineId) {
      const prev = document.body.style.overflow
      document.body.style.overflow = 'hidden'
      return () => {
        document.body.style.overflow = prev
      }
    }
  }, [modalLineId])

  const save = useCallback(async () => {
    if (!companyId) return
    setSaving(true)
    setError(null)
    setSaved(false)
    const { error: err } = await replaceDepartmentBudgets(companyId, rows)
    setSaving(false)
    if (err) {
      setError(err)
      return
    }
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }, [companyId, rows])

  function addDepartment() {
    const id = newId()
    setRows((r) => [...r, { id, name: 'New department', limit: 1000, used: 0 }])
    setModalLineId(id)
  }

  if (loading) {
    return <Loader label="Loading budgets…" />
  }

  if (!companyId) {
    return (
      <div>
        <h1 className="text-xl font-bold text-slate-900">Department budgets</h1>
        <Card className="mt-4 p-4 text-sm text-amber-900">
          <p className="font-medium">No organization on your account</p>
          <p className="mt-1 text-slate-600">
            <Link to="/settings" className="text-indigo-700 underline">
              Settings
            </Link>{' '}
            or{' '}
            <Link to="/admin/users" className="text-indigo-700 underline">
              User management
            </Link>
            , then return here. Budgets are stored per company in the database.
          </p>
        </Card>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Department budgets</h1>
          <p className="mt-1 text-sm text-slate-600">Planned spend by department (saved to Postgres for this organization).</p>
        </div>
        <Button type="button" onClick={addDepartment}>
          Add department
        </Button>
      </div>
      {error && !modalLineId ? (
        <div className="mb-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</div>
      ) : null}

      {rows.length === 0 ? (
        <Card className="p-6 text-sm text-slate-600">No budget lines yet. Use “Add department” to create one, then save.</Card>
      ) : (
        <Card className="overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[32rem] text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="w-10 px-4 py-3">#</th>
                  <th className="px-3 py-3">Department</th>
                  <th className="px-3 py-3">Budget</th>
                  <th className="px-3 py-3">Used</th>
                  <th className="px-3 py-3">Utilization</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {rows.map((b, index) => {
                  const pct = linePct(b)
                  const over = b.used > b.limit
                  return (
                    <tr
                      key={b.id}
                      onClick={() => setModalLineId(b.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault()
                          setModalLineId(b.id)
                        }
                      }}
                      role="button"
                      tabIndex={0}
                      className="cursor-pointer text-slate-800 transition hover:bg-violet-50/80 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-violet-400"
                    >
                      <td className="px-4 py-3 tabular-nums text-slate-500">{index + 1}</td>
                      <td className="px-3 py-3 font-medium text-slate-900">{b.name || '—'}</td>
                      <td className="px-3 py-3 tabular-nums text-slate-700">{formatCurrency(b.limit)}</td>
                      <td className="px-3 py-3 tabular-nums text-slate-700">{formatCurrency(b.used)}</td>
                      <td className="px-3 py-3">
                        <div className="flex min-w-[8rem] items-center gap-2">
                          <div className="h-1.5 min-w-0 flex-1 overflow-hidden rounded-full bg-slate-200">
                            <div
                              className={`h-1.5 rounded-full ${over ? 'bg-rose-500' : 'bg-violet-500'}`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span className="shrink-0 text-xs text-slate-500">{pct.toFixed(0)}%</span>
                        </div>
                        {over ? <span className="mt-1 block text-xs text-rose-600">Over budget</span> : null}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          <p className="border-t border-slate-100 px-4 py-2.5 text-xs text-slate-500">Click a row to edit in a pop-up. Press Esc to close the editor.</p>
        </Card>
      )}

      <div className="mt-4">
        <Button type="button" disabled={saving} onClick={() => void save()}>
          {saving ? 'Saving…' : 'Save to database'}
        </Button>
        {saved ? <span className="ml-3 text-sm text-emerald-700">Saved.</span> : null}
      </div>

      <BudgetEditModal
        line={modalLine}
        titleId={modalTitleId}
        onClose={() => setModalLineId(null)}
        onUpdate={updateLine}
        onRemove={removeLine}
        onSave={() => void save()}
        saving={saving}
        saved={saved}
        error={error}
      />
    </div>
  )
}
