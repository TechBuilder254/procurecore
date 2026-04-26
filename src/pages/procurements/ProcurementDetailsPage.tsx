import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { PageHeader } from '../../components/PageHeader'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { StatusBadge } from '../../components/ui/StatusBadge'
import { useAuthStore } from '../../store/authStore'
import {
  addComment,
  decideProcurement,
  deleteProcurement,
  getProcurement,
  listApprovals,
  listComments,
} from '../../services/procurementService'
import { getProfileById } from '../../services/profileService'
import { Loader } from '../../components/ui/Loader'

export function ProcurementDetailsPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)
  const role = useAuthStore((s) => s.role)

  const canApprove = role === 'admin' || role === 'manager'
  const [row, setRow] = useState<any | null>(null)
  const [approvals, setApprovals] = useState<any[]>([])
  const [comments, setComments] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [comment, setComment] = useState('')
  const [requesterLabel, setRequesterLabel] = useState('—')
  const [deleting, setDeleting] = useState(false)

  const canDeleteRequest = Boolean(
    row &&
      row.status === 'pending' &&
      (role === 'admin' || (user?.id && row.requester_id === user.id)),
  )

  async function refresh() {
    if (!id) return
    setLoading(true)
    const [p, a, c] = await Promise.all([getProcurement(id), listApprovals(id), listComments(id)])
    setRow(p.row)
    setApprovals(a.rows)
    setComments(c.rows)
    setError(p.error ?? a.error ?? c.error)
    if (p.row?.requester_id) {
      const { profile } = await getProfileById(p.row.requester_id as string)
      setRequesterLabel(profile?.full_name || profile?.email || '—')
    } else {
      setRequesterLabel('—')
    }
    setLoading(false)
  }

  useEffect(() => {
    void refresh()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  async function decide(decision: 'approved' | 'rejected') {
    if (!id) return
    const { error } = await decideProcurement({ procurementId: id, decision })
    if (error) {
      setError(error)
      return
    }
    await refresh()
  }

  async function submitComment() {
    if (!id) return
    const body = comment.trim()
    if (!body) return
    const { error } = await addComment(id, body)
    if (error) {
      setError(error)
      return
    }
    setComment('')
    await refresh()
  }

  async function removeRequest() {
    if (!id || !canDeleteRequest) return
    if (!window.confirm('Remove this request? This cannot be undone.')) return
    setDeleting(true)
    setError(null)
    const { error: err } = await deleteProcurement(id)
    if (err) {
      setError(err)
      setDeleting(false)
      return
    }
    void navigate('/procurements', { replace: true })
  }

  return (
    <div>
      <PageHeader title="Request details" subtitle={`Request ID: ${id ?? '—'}`} />

      {loading ? <Loader label="Loading request…" /> : null}
      {error ? <div className="mb-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</div> : null}

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="p-4 lg:col-span-2">
          <div className="text-sm font-semibold text-slate-900">Request</div>
          <div className="mt-3 grid gap-3 text-sm text-slate-700 sm:grid-cols-2">
            <div>
              <div className="text-xs font-medium text-slate-500">Item</div>
              <div className="mt-1">{row?.item ?? '—'}</div>
            </div>
            <div>
              <div className="text-xs font-medium text-slate-500">Quantity</div>
              <div className="mt-1">{row?.quantity ?? '—'}</div>
            </div>
            <div>
              <div className="text-xs font-medium text-slate-500">Status</div>
              <div className="mt-1">
                <StatusBadge status={(row?.status as any) ?? 'pending'} />
              </div>
            </div>
            <div>
              <div className="text-xs font-medium text-slate-500">Requester</div>
              <div className="mt-1">{requesterLabel}</div>
            </div>
          </div>
          {canDeleteRequest ? (
            <div className="mt-4 border-t border-slate-200 pt-4">
              <Button
                type="button"
                variant="danger"
                className="!px-3 !py-1.5 text-sm"
                disabled={deleting}
                onClick={() => void removeRequest()}
              >
                {deleting ? 'Removing…' : 'Delete request'}
              </Button>
              <p className="mt-2 text-xs text-slate-500">
                Only pending requests can be removed. As the requester you may withdraw; admins can remove any pending
                request.
              </p>
            </div>
          ) : null}
        </Card>

        <Card className="p-4">
          <div className="text-sm font-semibold text-slate-900">Approval</div>
          <div className="mt-2 text-sm text-slate-600">
            Approval actions are role-based (manager/admin).
          </div>
          <div className="mt-4 flex flex-col gap-2">
            <Button disabled={!canApprove} onClick={() => void decide('approved')}>
              Approve
            </Button>
            <Button variant="danger" disabled={!canApprove} onClick={() => void decide('rejected')}>
              Reject
            </Button>
          </div>
          {!canApprove ? (
            <div className="mt-3 text-xs text-slate-500">You don’t have permission to approve.</div>
          ) : null}
        </Card>
      </div>

      <div className="mt-4">
        <Card className="p-4">
          <div className="text-sm font-semibold text-slate-900">Comments</div>
          <div className="mt-2 space-y-2">
            <div className="flex gap-2">
              <input
                className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                placeholder="Add a comment…"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
              />
              <Button onClick={() => void submitComment()}>Post</Button>
            </div>
            <div className="space-y-2">
              {comments.length === 0 ? (
                <div className="text-sm text-slate-600">No comments yet.</div>
              ) : (
                comments.map((c) => (
                  <div key={c.id} className="rounded-xl border border-slate-200 bg-white p-3 text-sm">
                    <div className="text-slate-900">{c.body}</div>
                    <div className="mt-1 text-xs text-slate-500">
                      {new Date(c.created_at).toLocaleString()}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </Card>
      </div>

      <div className="mt-4">
        <Card className="p-4">
          <div className="text-sm font-semibold text-slate-900">Approval history</div>
          <div className="mt-2 space-y-2">
            {approvals.length === 0 ? (
              <div className="text-sm text-slate-600">No decisions yet.</div>
            ) : (
              approvals.map((a) => (
                <div key={a.id} className="flex items-center justify-between rounded-xl border border-slate-200 p-3">
                  <StatusBadge status={a.decision} />
                  <div className="text-xs text-slate-500">{new Date(a.created_at).toLocaleString()}</div>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  )
}

