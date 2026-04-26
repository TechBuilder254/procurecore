import { useState } from 'react'
import { Card } from '../../components/ui/Card'
import { Input } from '../../components/ui/Input'
import { Button } from '../../components/ui/Button'
import { broadcastNotification } from '../../services/notificationService'

export function AdminBroadcastPage() {
  const [title, setTitle] = useState('System message')
  const [body, setBody] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  async function send() {
    setBusy(true)
    setMessage(null)
    const { count, error } = await broadcastNotification(title.trim() || 'Notice', body.trim() || '')
    setBusy(false)
    if (error) {
      setMessage(error)
      return
    }
    setMessage(`Sent to ${count} user(s).`)
    setBody('')
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-xl font-bold text-slate-900">Notification broadcast</h1>
        <p className="mt-1 text-sm text-slate-600">Create an in-app notification for every profile. Requires RLS to allow this insert in production.</p>
      </div>
      <Card className="max-w-xl p-4">
        <Input label="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
        <label className="mt-3 block text-sm">
          <span className="mb-1 block font-medium text-slate-800">Message</span>
          <textarea
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            rows={4}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Your announcement…"
          />
        </label>
        <div className="mt-3">
          <Button type="button" disabled={busy} onClick={() => void send()}>
            {busy ? 'Sending…' : 'Broadcast to all users'}
          </Button>
        </div>
        {message ? <p className="mt-3 text-sm text-slate-600">{message}</p> : null}
      </Card>
    </div>
  )
}
