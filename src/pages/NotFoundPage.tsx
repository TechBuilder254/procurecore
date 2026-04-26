import { Link } from 'react-router-dom'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'

export function NotFoundPage() {
  return (
    <div className="flex min-h-full items-center justify-center bg-slate-50 p-6">
      <Card className="w-full max-w-md p-6">
        <div className="text-lg font-semibold text-slate-900">Page not found</div>
        <div className="mt-1 text-sm text-slate-600">The page you’re looking for doesn’t exist.</div>
        <div className="mt-4">
          <Link to="/dashboard">
            <Button>Go to dashboard</Button>
          </Link>
        </div>
      </Card>
    </div>
  )
}

