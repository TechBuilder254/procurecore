import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'

function initials(nameOrEmail: string) {
  const s = nameOrEmail.trim()
  if (!s) return 'U'
  const parts = s.split(/\s+/).filter(Boolean)
  if (parts.length >= 2) return `${parts[0][0] ?? ''}${parts[1][0] ?? ''}`.toUpperCase()
  return (s[0] ?? 'U').toUpperCase()
}

export function Topbar() {
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)

  const displayName = user?.fullName?.trim() || user?.email?.trim() || 'User'
  const avatarText = initials(displayName)

  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b border-slate-900/10 bg-gradient-to-r from-emerald-950 via-teal-900 to-slate-950 px-4">
      <div className="flex min-w-0 items-center gap-3">
        <form
          className="hidden w-[min(520px,48vw)] items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-2 text-white/70 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.02)] sm:flex"
          onSubmit={(e) => {
            e.preventDefault()
            const form = e.currentTarget
            const q = new FormData(form).get('q')?.toString().trim() ?? ''
            navigate(q ? `/procurements?q=${encodeURIComponent(q)}` : '/procurements')
          }}
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 21l-4.3-4.3" />
            <circle cx="11" cy="11" r="7" />
          </svg>
          <input
            name="q"
            className="w-full bg-transparent text-sm text-white/80 placeholder:text-white/40 focus:outline-none"
            placeholder="Search requests…"
            aria-label="Search requests"
          />
        </form>
      </div>

      <div className="flex items-center gap-2">
        <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-2 py-1.5">
          <span className="hidden text-xs font-medium text-white/75 sm:block">{displayName}</span>
          <span className="grid h-7 w-7 place-items-center rounded-full bg-white/10 text-xs font-semibold text-white/80">
            {avatarText}
          </span>
        </div>
      </div>
    </header>
  )
}

