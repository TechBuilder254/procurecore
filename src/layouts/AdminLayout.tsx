import { NavLink, Outlet, Link } from 'react-router-dom'
import type { ReactNode } from 'react'
import { useAuth } from '../hooks/useAuth'
import { useAuthStore } from '../store/authStore'

function navIconBox(children: ReactNode) {
  return <span className="grid h-8 w-8 place-items-center rounded-lg text-violet-200/90">{children}</span>
}

const adminNav: { to: string; label: string; end?: boolean; icon: ReactNode }[] = [
  { to: '/admin', label: 'Dashboard', end: true, icon: navIconBox(<span className="text-lg">◆</span>) },
  { to: '/admin/users', label: 'Users', icon: navIconBox('👤') },
  { to: '/admin/roles', label: 'Roles & permissions', icon: navIconBox('◎') },
  { to: '/admin/procurements', label: 'Procurements', icon: navIconBox('📦') },
  { to: '/admin/budgets', label: 'Budgets', icon: navIconBox(<span className="text-[10px] font-bold">KSh</span>) },
  { to: '/admin/suppliers', label: 'Suppliers', icon: navIconBox('🏭') },
  { to: '/admin/reports', label: 'Reports', icon: navIconBox('📊') },
  { to: '/admin/logs', label: 'Audit logs', icon: navIconBox('📜') },
  { to: '/admin/ai', label: 'AI control', icon: navIconBox('🤖') },
  { to: '/admin/notifications', label: 'Notifications', icon: navIconBox('🔔') },
  { to: '/admin/settings', label: 'System settings', icon: navIconBox('⚙') },
]

function initials(s: string) {
  const t = s.trim()
  if (!t) return 'A'
  return t[0]!.toUpperCase()
}

export function AdminLayout() {
  const { user } = useAuth()
  const signOut = useAuthStore((s) => s.signOut)
  const loading = useAuthStore((s) => s.loading)
  const displayName = user?.fullName?.trim() || user?.email || 'Admin'
  const org = user?.companyName?.trim() || 'Organization'

  return (
    <div className="flex min-h-0 min-h-svh flex-col overflow-x-hidden bg-slate-50 lg:h-dvh lg:min-h-0 lg:overflow-hidden">
      <aside className="flex w-full flex-col overflow-hidden border-b border-slate-800/80 bg-gradient-to-b from-slate-900 via-slate-950 to-black text-slate-100 lg:fixed lg:top-0 lg:left-0 lg:z-40 lg:h-dvh lg:w-72 lg:shrink-0 lg:border-b-0 lg:border-r">
        <div className="shrink-0 border-b border-white/5 px-4 py-4">
          <p className="text-[0.65rem] font-semibold uppercase tracking-widest text-violet-300/80">Control center</p>
          <p className="mt-1 truncate text-sm font-bold text-white">{org}</p>
          <p className="truncate text-xs text-slate-400">Administrator — {displayName}</p>
        </div>
        <nav className="min-h-0 space-y-0.5 overflow-y-auto px-2 py-3 [scrollbar-gutter:stable] lg:flex-1">
          {adminNav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                [
                  'flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition',
                  isActive
                    ? 'bg-violet-600/25 text-white ring-1 ring-inset ring-violet-500/40'
                    : 'text-slate-300 hover:bg-white/5 hover:text-white',
                ].join(' ')
              }
            >
              {item.icon}
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="shrink-0 border-t border-white/5 p-3">
          <Link
            to="/dashboard"
            className="mb-2 block w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-center text-sm font-medium text-white/90 transition hover:bg-white/10"
          >
            Open procurement app
          </Link>
          <button
            type="button"
            onClick={async () => {
              await signOut()
              window.location.href = '/login'
            }}
            disabled={loading}
            className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-sm text-slate-400 hover:bg-white/5 hover:text-white disabled:opacity-50"
          >
            <span className="grid h-7 w-7 place-items-center rounded-md bg-white/5 text-xs">⎋</span>
            {loading ? 'Signing out…' : 'Log out'}
          </button>
        </div>
      </aside>
      <div className="flex min-h-0 min-w-0 flex-1 flex-col lg:pl-72 lg:min-h-0 lg:overflow-hidden">
        <header className="flex h-14 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4">
          <div className="min-w-0 text-sm text-slate-500">
            <span className="font-semibold text-slate-900">Admin</span> — system control
          </div>
          <div className="flex items-center gap-2">
            <div className="grid h-8 w-8 place-items-center rounded-full bg-violet-100 text-sm font-bold text-violet-800">
              {initials(displayName)}
            </div>
          </div>
        </header>
        <main className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-y-contain p-4 md:p-6 [scrollbar-gutter:stable]">
          <div className="mx-auto max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}
