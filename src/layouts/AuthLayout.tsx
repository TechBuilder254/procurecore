import { Link, Outlet, useLocation } from 'react-router-dom'
import { APP_NAME, APP_TAGLINE } from '../lib/branding'

function LogoMark({ className = '' }: { className?: string }) {
  return (
    <div
      className={`flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-600 shadow-lg shadow-violet-500/30 ${className}`}
    >
      <svg viewBox="0 0 24 24" className="h-5 w-5 text-white" fill="currentColor" aria-hidden>
        <path d="M13 2L3 14h8l-1 8 10-12h-8l1-8z" />
      </svg>
    </div>
  )
}

export function AuthLayout() {
  const location = useLocation()
  const path = location.pathname

  const rightLink =
    path === '/register'
      ? { to: '/login', label: 'Login' }
      : path === '/forgot-password'
        ? { to: '/login', label: 'Login' }
        : { to: '/register', label: 'Get started' }

  return (
    <div className="min-h-svh bg-gradient-to-br from-slate-950 via-indigo-950 to-violet-950 text-zinc-100 antialiased">
      {/* Subtle background (match landing) */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden>
        <div className="absolute -left-1/4 top-0 h-[600px] w-[600px] rounded-full bg-violet-600/10 blur-3xl" />
        <div className="absolute -right-1/4 bottom-0 h-[500px] w-[500px] rounded-full bg-fuchsia-600/5 blur-3xl" />
      </div>

      {/* Top header (exact landing style) */}
      <header className="sticky top-0 z-50 border-b border-white/5 bg-slate-950/50 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-4 sm:px-6 md:flex-row md:items-center md:justify-between md:gap-4">
          <div className="flex items-center justify-between gap-3">
            <Link to="/" className="group flex min-w-0 items-center gap-3">
              <LogoMark className="shrink-0" />
              <div className="min-w-0">
                <p className="text-lg font-semibold tracking-tight text-white">{APP_NAME}</p>
                <p className="text-xs text-zinc-500">{APP_TAGLINE}</p>
              </div>
            </Link>
            <div className="flex shrink-0 items-center gap-2 sm:gap-3 md:hidden">
              <Link to="/login" className="text-sm text-zinc-300 transition hover:text-white">
                Login
              </Link>
              <Link
                to="/register"
                className="rounded-full bg-violet-600 px-4 py-2 text-sm font-medium text-white shadow-lg shadow-violet-600/25 transition hover:bg-violet-500"
              >
                Get started
              </Link>
            </div>
          </div>

          <nav
            className="flex w-full min-w-0 items-center justify-center gap-0 overflow-x-auto rounded-full border border-white/10 bg-white/[0.04] p-1 md:mx-0 md:w-auto"
            aria-label="Primary"
          >
            <Link
              to="/"
              className="shrink-0 rounded-full px-3 py-1.5 text-xs text-zinc-300 transition hover:bg-white/10 hover:text-white sm:px-4 sm:text-sm"
            >
              Home
            </Link>
            <Link
              to={rightLink.to}
              className="shrink-0 rounded-full px-3 py-1.5 text-xs text-zinc-300 transition hover:bg-white/10 hover:text-white sm:px-4 sm:text-sm"
            >
              {rightLink.label}
            </Link>
          </nav>

          <div className="hidden shrink-0 items-center gap-3 md:flex">
            <Link to="/login" className="text-sm text-zinc-300 transition hover:text-white">
              Login
            </Link>
            <Link
              to="/register"
              className="rounded-full bg-violet-600 px-4 py-2 text-sm font-medium text-white shadow-lg shadow-violet-600/25 transition hover:bg-violet-500"
            >
              Get started
            </Link>
          </div>
        </div>
      </header>

      <div className="mx-auto flex min-h-[calc(100svh-80px)] max-w-6xl items-center px-4 py-10 sm:px-6 lg:py-16">
        <div className="w-full overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04] shadow-2xl shadow-black/30 backdrop-blur">
          <div className="grid lg:grid-cols-2">
            {/* Left: brand/benefits */}
            <section className="relative hidden overflow-hidden lg:block">
              <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-indigo-950 to-violet-950" aria-hidden />
              <div
                className="absolute -left-32 -top-24 h-80 w-80 rounded-full bg-violet-500/25 blur-3xl"
                aria-hidden
              />
              <div
                className="absolute -bottom-24 -right-32 h-80 w-80 rounded-full bg-emerald-400/20 blur-3xl"
                aria-hidden
              />

              <div className="relative flex h-full flex-col justify-between p-10">
                <div>
                  <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs text-white/80">
                    <span className="h-2 w-2 rounded-full bg-emerald-400" />
                    {APP_NAME}
                  </div>

                  <h1 className="mt-6 text-4xl font-semibold tracking-tight text-white">
                    Keep spend under control — without slowing teams down.
                  </h1>
                  <p className="mt-4 max-w-md text-sm leading-relaxed text-white/70">
                    Submit requests, route approvals, track suppliers, and maintain accurate stock.
                    Designed to be fast for employees and safe for managers.
                  </p>

                  <div className="mt-7 flex flex-wrap gap-2">
                    {(
                      [
                        'Fast requests',
                        'Approval workflow',
                        'Inventory alerts',
                        'Audit trail',
                      ] as const
                    ).map((t) => (
                      <span
                        key={t}
                        className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs text-white/80"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-10 text-xs text-white/50">© {new Date().getFullYear()}</div>
              </div>
            </section>

            {/* Right: form */}
            <section className="flex flex-col justify-center p-6 sm:p-10">
              <div className="mx-auto w-full max-w-md">
                <Outlet />
                <div className="mt-8 text-center text-xs text-zinc-500 lg:hidden">
                  © {new Date().getFullYear()}
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  )
}

