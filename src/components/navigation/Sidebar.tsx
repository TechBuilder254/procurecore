import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { APP_NAME } from '../../lib/branding'

type NavItem = {
  to: string
  label: string
  end?: boolean
  icon: (props: { className?: string }) => React.ReactNode
  allow?: Array<'admin' | 'manager' | 'employee'>
}

function IconGrid({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" />
    </svg>
  )
}

function IconDoc({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M7 3h8l4 4v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" />
      <path d="M15 3v5h5" />
      <path d="M8 13h8M8 17h6" />
    </svg>
  )
}

function IconCheck({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M9 11l3 3 8-8" />
      <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
    </svg>
  )
}

function IconBoxes({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M21 16V8a2 2 0 0 0-1-1.7l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.7l7 4a2 2 0 0 0 2 0l7-4a2 2 0 0 0 1-1.7z" />
      <path d="M3.3 7.5L12 12l8.7-4.5" />
      <path d="M12 22V12" />
    </svg>
  )
}

function IconUsers({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M17 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <path d="M9.5 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  )
}

function IconSparkle({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 2l1.2 4.1L17 7.3l-3.8 1.2L12 12l-1.2-3.5L7 7.3l3.8-1.2L12 2z" />
      <path d="M5 13l.8 2.7L8 16.5l-2.2.8L5 20l-.8-2.7L2 16.5l2.2-.8L5 13z" />
      <path d="M19 13l.8 2.7 2.2.8-2.2.8L19 20l-.8-2.7-2.2-.8 2.2-.8L19 13z" />
    </svg>
  )
}

function IconBell({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 7h18s-3 0-3-7" />
      <path d="M13.7 21a2 2 0 0 1-3.4 0" />
    </svg>
  )
}

function IconCog({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z" />
      <path d="M19.4 15a7.9 7.9 0 0 0 .1-2l2-1.5-2-3.5-2.4.7a8 8 0 0 0-1.7-1L15 4h-6l-.4 2.7a8 8 0 0 0-1.7 1L4.5 7l-2 3.5 2 1.5a7.9 7.9 0 0 0 .1 2l-2 1.5 2 3.5 2.4-.7a8 8 0 0 0 1.7 1L9 20h6l.4-2.7a8 8 0 0 0 1.7-1l2.4.7 2-3.5-2-1.5z" />
    </svg>
  )
}

function IconLogout({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <path d="M16 17l5-5-5-5" />
      <path d="M21 12H9" />
    </svg>
  )
}

function initials(nameOrEmail: string) {
  const s = nameOrEmail.trim()
  if (!s) return 'U'
  const parts = s.split(/\s+/).filter(Boolean)
  if (parts.length >= 2) return `${parts[0][0] ?? ''}${parts[1][0] ?? ''}`.toUpperCase()
  return (s[0] ?? 'U').toUpperCase()
}

const nav: NavItem[] = [
  { to: '/dashboard', label: 'Dashboard', end: true, icon: (p) => <IconGrid {...p} /> },
  { to: '/procurements', label: 'Procurements', icon: (p) => <IconDoc {...p} /> },
  { to: '/approvals', label: 'Approvals', icon: (p) => <IconCheck {...p} />, allow: ['admin', 'manager'] },
  { to: '/inventory', label: 'Inventory', icon: (p) => <IconBoxes {...p} /> },
  { to: '/suppliers', label: 'Suppliers', icon: (p) => <IconUsers {...p} /> },
  { to: '/assistant', label: 'AI Assistant', icon: (p) => <IconSparkle {...p} /> },
  { to: '/reports', label: 'Reports', icon: (p) => <IconDoc {...p} /> },
  { to: '/notifications', label: 'Notifications', icon: (p) => <IconBell {...p} /> },
  { to: '/settings', label: 'Settings', icon: (p) => <IconCog {...p} /> },
]

export function Sidebar() {
  const { user, role, signOut, loading } = useAuth()
  const navigate = useNavigate()
  const appTitle = user?.companyName?.trim() || APP_NAME
  const displayName = user?.fullName?.trim() || user?.email?.trim() || 'User'
  const avatarText = initials(displayName)

  const items = nav.filter((item) => {
    if (!item.allow || item.allow.length === 0) return true
    if (!role) return false
    return item.allow.includes(role)
  })

  return (
    <aside
      className="fixed top-0 left-0 z-40 hidden h-dvh w-72 flex-col overflow-hidden border-r border-slate-900/10 bg-gradient-to-b from-emerald-950 via-teal-900 to-slate-950 text-white shadow-xl shadow-slate-900/20 md:flex"
      aria-label="Main navigation"
    >
      <div className="flex h-16 shrink-0 items-center gap-3 px-4">
        <div className="grid h-9 w-9 place-items-center rounded-xl bg-white/10 text-xs font-semibold text-white/90">
          {avatarText}
        </div>
        <div className="min-w-0">
          <div className="truncate text-sm font-semibold text-white/90" title={appTitle}>
            {appTitle}
          </div>
          <div className="truncate text-xs text-white/60" title={displayName}>
            Welcome, {displayName}
          </div>
        </div>
      </div>

      <nav className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-2 pb-2 [scrollbar-gutter:stable]">
        {role === 'admin' ? (
          <Link
            to="/admin"
            className="mb-2 flex items-center gap-3 rounded-xl border border-violet-500/30 bg-violet-500/15 px-3 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-900/20"
          >
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-violet-500/30 text-xs">A</span>
            Control center
          </Link>
        ) : null}
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              [
                'flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium',
                isActive
                  ? 'bg-white/10 text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.06)]'
                  : 'text-white/75 hover:bg-white/5 hover:text-white',
              ].join(' ')
            }
          >
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-white/0">
              {item.icon({ className: 'h-4 w-4' })}
            </span>
            <span className="truncate">{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="shrink-0 border-t border-white/10 px-3 pt-2 pb-3">
        <button
          type="button"
          onClick={async () => {
            await signOut()
            navigate('/login', { replace: true })
          }}
          disabled={loading}
          className={[
            'flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium',
            'text-white/75 hover:bg-white/5 hover:text-white',
            'disabled:cursor-not-allowed disabled:opacity-60',
          ].join(' ')}
        >
          <span className="grid h-8 w-8 place-items-center rounded-lg">
            <IconLogout className="h-4 w-4" />
          </span>
          <span className="truncate">{loading ? 'Signing out…' : 'Logout'}</span>
        </button>
        <div className="mt-3 px-1 text-xs text-white/45">© {new Date().getFullYear()}</div>
      </div>
    </aside>
  )
}

