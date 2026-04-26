export type Status = 'pending' | 'approved' | 'rejected' | 'low' | 'ok'

function statusClasses(status: Status): string {
  switch (status) {
    case 'approved':
    case 'ok':
      return 'bg-emerald-50 text-emerald-700 ring-emerald-200'
    case 'pending':
      return 'bg-amber-50 text-amber-700 ring-amber-200'
    case 'rejected':
    case 'low':
      return 'bg-rose-50 text-rose-700 ring-rose-200'
    default:
      return 'bg-slate-50 text-slate-700 ring-slate-200'
  }
}

export function StatusBadge({ status }: { status: Status }) {
  return (
    <span
      className={[
        'inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ring-1 ring-inset',
        statusClasses(status),
      ].join(' ')}
    >
      {status}
    </span>
  )
}

