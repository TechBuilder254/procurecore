import { Card } from '../../components/ui/Card'
import { Link } from 'react-router-dom'
import { APP_NAME } from '../../lib/branding'

export function AdminAiPage() {
  return (
    <div>
      <div className="mb-6">
        <h1 className="text-xl font-bold text-slate-900">AI control</h1>
        <p className="mt-1 text-sm text-slate-600">How the in-app assistant works: live data, keyword routing, no third-party “chat brain” by default.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="p-4">
          <h2 className="text-sm font-semibold text-slate-900">Current mode</h2>
          <p className="mt-2 text-sm text-slate-600">
            The assistant loads real {APP_NAME} data and routes questions by topic (e.g. low stock, pending requests). No
            outside AI is required.
          </p>
        </Card>
        <Card className="p-4">
          <h2 className="text-sm font-semibold text-slate-900">Next step</h2>
          <p className="mt-2 text-sm text-slate-600">Later you can add a server step for more natural phrasing, while keeping who-can-see-what on the server.</p>
          <Link to="/assistant" className="mt-3 inline-block text-sm font-medium text-violet-700 hover:underline">
            Open end-user AI assistant
          </Link>
        </Card>
      </div>
    </div>
  )
}
