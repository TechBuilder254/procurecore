import { useEffect, useState } from 'react'
import { PageHeader } from '../../components/PageHeader'
import { Card } from '../../components/ui/Card'
import { listMyNotifications, markNotificationRead } from '../../services/notificationService'
import { Button } from '../../components/ui/Button'
import { Loader } from '../../components/ui/Loader'

export function NotificationsPage() {
  const [rows, setRows] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  async function refresh() {
    setLoading(true)
    const { rows, error } = await listMyNotifications()
    setRows(rows)
    setError(error)
    setLoading(false)
  }

  useEffect(() => {
    void refresh()
  }, [])

  async function markRead(id: string) {
    const { error } = await markNotificationRead(id)
    if (error) {
      setError(error)
      return
    }
    await refresh()
  }

  return (
    <div>
      <PageHeader title="Notifications" subtitle="Alerts and updates" />
      <Card className="p-4">
        {loading ? <Loader label="Loading notifications…" /> : null}
        {error ? <div className="mb-3 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</div> : null}
        <div className="space-y-2">
          {!loading && rows.length === 0 ? (
            <div className="text-sm text-slate-600">No notifications yet.</div>
          ) : null}
          {rows.map((n) => {
            const unread = !n.read_at
            return (
            <div
              key={n.id}
              className={[
                'flex items-center justify-between rounded-xl border p-3 text-sm',
                unread ? 'border-indigo-200 bg-indigo-50' : 'border-slate-200 bg-white',
              ].join(' ')}
            >
              <div>
                <div className="text-slate-900">{n.title}</div>
                {n.body ? <div className="mt-1 text-xs text-slate-600">{n.body}</div> : null}
              </div>
              <div className="flex items-center gap-2">
                <div className="text-xs text-slate-500">{unread ? 'Unread' : 'Read'}</div>
                {unread ? (
                  <Button variant="ghost" onClick={() => void markRead(n.id)}>
                    Mark read
                  </Button>
                ) : null}
              </div>
            </div>
          )})}
        </div>
      </Card>
    </div>
  )
}

