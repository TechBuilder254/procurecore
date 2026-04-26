import { Link } from 'react-router-dom'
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

const workflowSteps = [
  { title: 'Create request', sub: 'Items + budget' },
  { title: 'Approve', sub: 'Role-based flow' },
  { title: 'Procure', sub: 'Supplier tracking' },
  { title: 'Receive', sub: 'GRN + updates' },
  { title: 'Inventory', sub: 'Stock levels' },
] as const

function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
}

export function LandingPage() {
  return (
    <div className="min-h-svh bg-[#0B0B0F] text-zinc-100 antialiased">
      {/* Subtle background */}
      <div
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
        aria-hidden
      >
        <div className="absolute -left-1/4 top-0 h-[600px] w-[600px] rounded-full bg-violet-600/10 blur-3xl" />
        <div className="absolute -right-1/4 bottom-0 h-[500px] w-[500px] rounded-full bg-fuchsia-600/5 blur-3xl" />
      </div>

      <header className="sticky top-0 z-50 border-b border-white/5 bg-[#0B0B0F]/70 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-4 sm:px-6 md:flex-row md:items-center md:justify-between md:gap-4">
          <div className="flex items-center justify-between gap-3">
            <a href="#top" className="group flex min-w-0 items-center gap-3">
              <LogoMark className="shrink-0" />
              <div className="min-w-0">
                <p className="text-lg font-semibold tracking-tight text-white">{APP_NAME}</p>
                <p className="text-xs text-zinc-500">{APP_TAGLINE}</p>
              </div>
            </a>
            <div className="flex shrink-0 items-center gap-2 sm:gap-3 md:hidden">
              <Link
                to="/login"
                className="text-sm text-zinc-300 transition hover:text-white"
              >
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
            {(
              [
                ['Home', 'top'],
                ['Modules', 'modules'],
                ['Security', 'security'],
                ['Contact', 'contact'],
              ] as const
            ).map(([label, id]) => (
              <button
                key={id}
                type="button"
                onClick={() => scrollToId(id === 'top' ? 'top' : id)}
                className="shrink-0 rounded-full px-3 py-1.5 text-xs text-zinc-300 transition hover:bg-white/10 hover:text-white sm:px-4 sm:text-sm"
              >
                {label}
              </button>
            ))}
          </nav>

          <div className="hidden shrink-0 items-center gap-3 md:flex">
            <Link
              to="/login"
              className="text-sm text-zinc-300 transition hover:text-white"
            >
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

      <main id="top">
        <section className="relative overflow-hidden px-4 pb-8 pt-10 sm:px-6 sm:pb-12 sm:pt-16 lg:pt-20">
          <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-2 lg:items-center lg:gap-8">
            {/* Left: copy */}
            <div>
              <div className="mb-6 inline-flex max-w-full flex-wrap items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-3 py-1.5 text-xs text-zinc-300">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  Built for operational teams
                </span>
                <span className="text-zinc-500">·</span>
                <span className="text-zinc-400">Procurements</span>
                <span className="text-zinc-600">·</span>
                <span className="text-zinc-400">Approvals</span>
                <span className="text-zinc-600">·</span>
                <span className="text-zinc-400">Inventory</span>
                <span className="text-zinc-600">·</span>
                <span className="text-zinc-400">Suppliers</span>
              </div>

              <h1 className="text-4xl font-bold leading-[1.1] tracking-tight text-white sm:text-5xl lg:text-[3.25rem]">
                Run procurement with clarity —{' '}
                <span className="bg-gradient-to-r from-violet-400 via-violet-300 to-cyan-400 bg-clip-text text-transparent">
                  faster approvals
                </span>
                .
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-zinc-400 sm:text-lg">
                A modern procurement system that helps teams create purchase requests, route
                approvals by role, track suppliers, and keep inventory accurate — all in one place
                with clean audit trails.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  to="/register"
                  className="inline-flex items-center justify-center rounded-full bg-violet-600 px-6 py-3 text-sm font-semibold text-white shadow-xl shadow-violet-600/30 transition hover:bg-violet-500"
                >
                  Request access
                </Link>
                <button
                  type="button"
                  onClick={() => scrollToId('modules')}
                  className="inline-flex items-center justify-center rounded-full border border-white/20 bg-white/[0.04] px-6 py-3 text-sm font-medium text-zinc-100 transition hover:border-white/30 hover:bg-white/[0.08]"
                >
                  Explore modules
                </button>
              </div>

              <div className="mt-10 grid max-w-md grid-cols-2 gap-3 sm:gap-4">
                <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur">
                  <p className="text-2xl font-semibold text-white">RBAC</p>
                  <p className="text-sm text-zinc-400">role-based</p>
                  <p className="text-xs text-zinc-500">approvals & access</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur">
                  <p className="text-2xl font-semibold text-white">Live</p>
                  <p className="text-sm text-zinc-400">inventory</p>
                  <p className="text-xs text-zinc-500">stock & low alerts</p>
                </div>
              </div>
            </div>

            {/* Right: workflow */}
            <div className="relative mx-auto flex min-h-[420px] w-full max-w-lg items-center justify-center lg:max-w-none">
              <div
                className="absolute inset-0 rounded-full bg-violet-600/15 blur-3xl"
                aria-hidden
              />
              <div className="relative h-[min(100vw,28rem)] w-[min(100vw,28rem)] sm:h-[28rem] sm:w-[28rem]">
                <div
                  className="absolute inset-0 rounded-full border border-violet-500/20 bg-gradient-to-b from-violet-950/40 to-[#0B0B0F]/80 shadow-[inset_0_0_60px_rgba(124,58,237,0.12)]"
                  aria-hidden
                />

                {workflowSteps.map((step, i) => {
                  const positions = [
                    'left-1/2 top-2 -translate-x-1/2',
                    'right-0 top-[18%] max-w-[8.5rem] translate-x-0 sm:translate-x-1',
                    'right-2 bottom-24 max-w-[8.5rem] sm:bottom-20',
                    'left-2 bottom-24 max-w-[8.5rem] sm:bottom-20',
                    'left-0 top-[18%] max-w-[8.5rem] -translate-x-0 sm:-translate-x-1',
                  ]
                  return (
                    <div
                      key={step.title}
                      className={`absolute ${positions[i] ?? positions[0]} z-10 rounded-xl border border-white/10 bg-[#1A1A2E]/90 px-2.5 py-2 text-center shadow-lg backdrop-blur-md`}
                    >
                      <p className="text-xs font-medium text-white">{step.title}</p>
                      <p className="text-[0.65rem] leading-tight text-zinc-500">{step.sub}</p>
                    </div>
                  )
                })}

                <div className="absolute left-1/2 top-1/2 z-20 w-[min(85%,16rem)] -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-violet-500/30 bg-gradient-to-b from-violet-950/80 to-[#12121c] p-4 text-center shadow-2xl">
                  <p className="text-[0.65rem] font-medium uppercase tracking-widest text-violet-300/90">
                    How it works
                  </p>
                  <p className="mt-2 text-lg font-bold text-white sm:text-xl">
                    Request → Approve
                  </p>
                  <p className="mt-1 text-xs text-zinc-400 sm:text-sm">Procure → Receive → Track</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Wavy transition */}
        <div className="relative z-10 -mb-px leading-none text-slate-100" aria-hidden>
          <svg
            className="h-16 w-full sm:h-20"
            viewBox="0 0 1440 80"
            preserveAspectRatio="none"
          >
            <path
              fill="currentColor"
              d="M0,40 C240,15 480,60 720,40 C960,20 1200,55 1440,35 L1440,80 L0,80 Z"
            />
          </svg>
        </div>

        <section
          id="modules"
          className="scroll-mt-[5.5rem] bg-slate-100 px-4 pb-20 pt-4 text-slate-900 sm:px-6"
        >
          <div className="mx-auto max-w-6xl">
            <p className="text-center text-sm font-medium text-violet-600">Built for the full flow</p>
            <h2 className="mt-2 text-center text-3xl font-bold tracking-tight sm:text-4xl">
              Procurement, approvals, inventory — connected
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-center text-slate-600">
              Keep requests, approvals, suppliers, and stock in sync so every purchase is visible
              end-to-end.
            </p>

            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {(
                [
                  {
                    title: 'Procurements',
                    body: 'Create and track purchase requests with clear statuses, history, and details per request.',
                  },
                  {
                    title: 'Approvals',
                    body: 'Role-based approvals for managers/admins, with fast decisions and an audit-friendly trail.',
                  },
                  {
                    title: 'Inventory',
                    body: 'Track stock levels, investigate item history, and stay ahead of low-stock risks.',
                  },
                  {
                    title: 'Suppliers',
                    body: 'Maintain supplier records and link them to procurements for cleaner sourcing decisions.',
                  },
                  {
                    title: 'Reports',
                    body: 'Export-ready reporting for spending, activity, and operational visibility.',
                  },
                  {
                    title: 'AI Assistant',
                    body: 'Ask questions like “what’s low in stock?” or “show pending approvals” to move faster.',
                  },
                ] as const
              ).map((card) => (
                <article
                  key={card.title}
                  className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm shadow-slate-200/50"
                >
                  <h3 className="text-lg font-semibold text-slate-900">{card.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600">{card.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section
          id="security"
          className="scroll-mt-[5.5rem] bg-slate-100 px-4 pb-6 text-slate-900 sm:px-6"
        >
          <div className="mx-auto max-w-6xl">
            <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm shadow-slate-200/50">
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="text-sm font-medium text-violet-600">Security & control</p>
                  <h3 className="mt-1 text-xl font-semibold tracking-tight text-slate-900">
                    Role-based access from day one
                  </h3>
                  <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
                    Keep sensitive actions gated: admins manage users, managers approve, and
                    employees submit requests — without clutter or confusion.
                  </p>
                </div>
                <div className="flex gap-3">
                  <Link
                    to="/login"
                    className="rounded-full border border-slate-300 bg-white px-5 py-2 text-sm font-medium text-slate-800 transition hover:bg-slate-50"
                  >
                    Sign in
                  </Link>
                  <Link
                    to="/register"
                    className="rounded-full bg-violet-600 px-5 py-2 text-sm font-semibold text-white shadow-lg shadow-violet-600/20 transition hover:bg-violet-500"
                  >
                    Create account
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        <footer
          id="contact"
          className="scroll-mt-[5.5rem] border-t border-white/10 bg-gradient-to-b from-slate-950 to-[#07070c] text-zinc-300"
        >
          <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-16">
            <div className="grid gap-12 lg:grid-cols-12 lg:gap-8">
              <div className="lg:col-span-5">
                <div className="flex items-start gap-3">
                  <LogoMark className="h-10 w-10 shrink-0" />
                  <div>
                    <p className="text-lg font-semibold tracking-tight text-white">{APP_NAME}</p>
                    <p className="mt-1 text-sm leading-relaxed text-zinc-400">{APP_TAGLINE}</p>
                    <p className="mt-4 max-w-sm text-sm leading-relaxed text-zinc-500">
                      One place for requests, approvals, inventory, and suppliers — built for teams who need speed
                      and control.
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-10 sm:grid-cols-3 lg:col-span-7 lg:grid-cols-3 lg:gap-8">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">Product</p>
                  <ul className="mt-4 space-y-2.5 text-sm">
                    <li>
                      <a
                        href="#top"
                        className="text-zinc-300 transition hover:text-white"
                        onClick={(e) => {
                          e.preventDefault()
                          scrollToId('top')
                        }}
                      >
                        Overview
                      </a>
                    </li>
                    <li>
                      <a
                        href="#modules"
                        className="text-zinc-300 transition hover:text-white"
                        onClick={(e) => {
                          e.preventDefault()
                          scrollToId('modules')
                        }}
                      >
                        Modules
                      </a>
                    </li>
                    <li>
                      <a
                        href="#security"
                        className="text-zinc-300 transition hover:text-white"
                        onClick={(e) => {
                          e.preventDefault()
                          scrollToId('security')
                        }}
                      >
                        Security
                      </a>
                    </li>
                  </ul>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">Account</p>
                  <ul className="mt-4 space-y-2.5 text-sm">
                    <li>
                      <Link to="/login" className="text-zinc-300 transition hover:text-white">
                        Sign in
                      </Link>
                    </li>
                    <li>
                      <Link to="/register" className="text-zinc-300 transition hover:text-white">
                        Create account
                      </Link>
                    </li>
                  </ul>
                </div>

                <div className="col-span-2 sm:col-span-1">
                  <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">Contact</p>
                  <p className="mt-4 text-sm leading-relaxed text-zinc-400">
                    Questions about {APP_NAME} or enterprise setup?
                  </p>
                  <a
                    className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-violet-400 transition hover:text-violet-300"
                    href="mailto:hello@procurecore.com"
                  >
                    <span aria-hidden>✉</span>
                    hello@procurecore.com
                  </a>
                </div>
              </div>
            </div>

            <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-8 sm:flex-row sm:items-center">
              <p className="text-xs text-zinc-500">
                © {new Date().getFullYear()} {APP_NAME}. All rights reserved.
              </p>
              <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-zinc-500">
                <span>Built for modern procurement teams</span>
                <a href="#top" className="text-zinc-500 transition hover:text-zinc-300" onClick={(e) => { e.preventDefault(); scrollToId('top') }}>
                  Back to top ↑
                </a>
              </div>
            </div>
          </div>
        </footer>
      </main>
    </div>
  )
}
