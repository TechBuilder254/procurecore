import { useEffect, useState } from 'react'
import { Card } from '../../components/ui/Card'
import { listAuditLogs, type AuditLogRow } from '../../services/auditService'
import { Loader } from '../../components/ui/Loader'
import { listProfiles } from '../../services/profileService'

export function AdminAuditLogsPage() {
  const [rows, setRows] = useState<AuditLogRow[]>([])
  const [emails, setEmails] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    void (async () => {
      setLoading(true)
      const { profiles } = await listProfiles()
      const map: Record<string, string> = {}
      for (const p of profiles as { id: string; email: string | null }[]) {
        if (p.email) map[p.id] = p.email
      }
      setEmails(map)
      const { rows, error: err } = await listAuditLogs(200)
      setRows(rows)
      setError(err)
      setLoading(false)
    })()
  }, [])

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-xl font-bold text-slate-900">Audit log</h1>
        <p className="mt-1 text-sm text-slate-600">Key actions (role changes, approvals) recorded in the database.</p>
      </div>
      <Card className="p-0">
        {loading ? (
          <div className="p-6">
            <Loader label="Loading logs…" />
          </div>
        ) : null}
        {error ? <div className="p-4 text-sm text-rose-700">{error}</div> : null}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-left text-xs text-slate-500">
                <th className="px-3 py-2">Time</th>
                <th className="px-3 py-2">Action</th>
                <th className="px-3 py-2">Entity</th>
                <th className="px-3 py-2">Actor</th>
                <th className="px-3 py-2">Details</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-b border-slate-100">
                  <td className="px-3 py-2 whitespace-nowrap text-slate-500">
                    {new Date(r.created_at).toLocaleString()}
                  </td>
                  <td className="px-3 py-2 font-medium text-slate-900">{r.action}</td>
                  <td className="px-3 py-2 text-slate-600">
                    {r.entity_type ?? '—'}
                    {r.entity_id ? <span className="ml-1 text-xs text-slate-400">({r.entity_id.slice(0, 8)}…)</span> : null}
                  </td>
                  <td className="px-3 py-2 text-slate-600">
                    {r.actor_id ? (emails[r.actor_id] ?? r.actor_id.slice(0, 8)) : '—'}
                  </td>
                  <td className="max-w-xs truncate px-3 py-2 text-xs text-slate-500" title={JSON.stringify(r.details)}>
                    {r.details ? JSON.stringify(r.details) : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!loading && rows.length === 0 && !error ? (
          <p className="p-6 text-sm text-slate-500">No log entries yet. Approve a request or change a role to generate entries.</p>
        ) : null}
      </Card>
    </div>
  )
}
