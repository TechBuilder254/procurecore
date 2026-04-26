import { useEffect, useMemo, useRef, useState } from 'react'
import { PageHeader } from '../../components/PageHeader'
import { Button } from '../../components/ui/Button'
import { useAuth } from '../../hooks/useAuth'
import { getSmartSuggestions, recordAssistantQuery } from '../../lib/assistantSuggestions'
import {
  describeDataScopeForRole,
  resolveAssistantQuery,
  runAssistantIntent,
} from '../../services/assistantDataService'
import { RichAssistantText } from '../../components/assistant/RichAssistantText'
import { APP_NAME } from '../../lib/branding'

type Message = {
  id: string
  role: 'user' | 'assistant'
  content: string
  dataSources?: string[]
}

export function AssistantPage() {
  const { role, user } = useAuth()
  const displayName = user?.fullName?.trim() || user?.email?.split('@')[0] || 'there'
  const org = user?.companyName?.trim() ?? null
  const scope = useMemo(() => describeDataScopeForRole(role ?? null), [role])

  const [input, setInput] = useState('')
  const [messages, setMessages] = useState<Message[]>(() => [
    {
      id: 'm0',
      role: 'assistant',
      content: `Hi **${displayName}**${org ? ` — **${org}**` : ''}. Ask about **stock**, **procurement requests**, **spending**, or **suppliers** in **${APP_NAME}** — or tap a suggestion below.`,
    },
  ])
  const [busy, setBusy] = useState(false)
  const [chips, setChips] = useState(() => getSmartSuggestions(8))
  const [showScope, setShowScope] = useState(false)
  const endRef = useRef<HTMLDivElement>(null)
  const mounted = useRef(true)
  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
    }
  }, [])

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, busy])

  async function send(raw?: string) {
    const trimmed = (raw ?? input).trim()
    if (!trimmed || busy) return
    setInput('')
    try {
      recordAssistantQuery(trimmed)
    } catch {
      /* localStorage etc. */
    }
    setChips(getSmartSuggestions(8))

    const userMsg: Message = { id: crypto.randomUUID(), role: 'user', content: trimmed }
    setMessages((m) => [...m, userMsg])

    // Let the user bubble paint first, then start the data request.
    await new Promise<void>((r) => requestAnimationFrame(() => r()))

    setBusy(true)
    const TIMEOUT_MS = 28_000
    const timeoutError = 'That took too long. Check your connection and try again.'
    let intent
    try {
      intent = resolveAssistantQuery(trimmed, role ?? null)
    } catch (err) {
      setBusy(false)
      if (mounted.current) {
        const msg = err instanceof Error ? err.message : 'Something went wrong while understanding your message.'
        setMessages((m) => [...m, { id: crypto.randomUUID(), role: 'assistant', content: msg }])
      }
      return
    }
    try {
      const result = await new Promise<Awaited<ReturnType<typeof runAssistantIntent>>>(
        (resolve, reject) => {
          const t = setTimeout(() => reject(new Error(timeoutError)), TIMEOUT_MS)
          void runAssistantIntent(intent, role ?? null)
            .then((r) => {
              clearTimeout(t)
              resolve(r)
            })
            .catch((err) => {
              clearTimeout(t)
              reject(err)
            })
        },
      )
      if (!mounted.current) return
      const text = result.text?.trim() || 'No data came back. Try again or open the same topic from the left menu.'
      setMessages((m) => [
        ...m,
        {
          id: crypto.randomUUID(),
          role: 'assistant',
          content: text,
          dataSources: result.dataSources,
        },
      ])
    } catch (e) {
      if (mounted.current) {
        setMessages((m) => [
          ...m,
          {
            id: crypto.randomUUID(),
            role: 'assistant',
            content: e instanceof Error ? e.message : 'Something went wrong.',
          },
        ])
      }
    } finally {
      if (mounted.current) {
        setBusy(false)
      }
    }
  }

  return (
    <div className="pb-8">
      <PageHeader
        title="AI Assistant"
        subtitle={`Answers from your ${APP_NAME} data only — not sent to an external chat service`}
      />

      <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
        <section className="flex h-[min(40rem,78dvh)] min-h-[20rem] flex-col overflow-hidden rounded-3xl border border-violet-200/50 bg-gradient-to-br from-white via-violet-50/40 to-emerald-50/30 shadow-xl shadow-violet-900/10">
          <div className="flex items-center gap-3 border-b border-slate-200/80 bg-white/90 px-5 py-4 backdrop-blur-sm">
            <div className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-violet-600 to-emerald-600 text-lg shadow-lg shadow-violet-600/25">
              ✦
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-900">Chat</h2>
              {busy ? <p className="text-xs text-amber-700">Getting your answer…</p> : null}
            </div>
          </div>

          <div className="flex min-h-0 flex-1 flex-col overflow-hidden bg-gradient-to-b from-slate-50/80 to-white">
            <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-4 sm:px-6">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={['flex gap-3', m.role === 'user' ? 'flex-row-reverse' : 'flex-row'].join(' ')}
                >
                  <div
                    className={[
                      'grid h-9 w-9 flex-none place-items-center rounded-full text-xs font-bold',
                      m.role === 'user'
                        ? 'bg-gradient-to-br from-indigo-600 to-violet-700 text-white shadow-md'
                        : 'border border-violet-200 bg-white text-violet-800 shadow-sm',
                    ].join(' ')}
                    aria-hidden
                  >
                    {m.role === 'user' ? displayName.slice(0, 1).toUpperCase() : 'AI'}
                  </div>
                  <div
                    className={[
                      'max-w-[min(100%,42rem)] rounded-2xl px-4 py-3 text-sm shadow-sm',
                      m.role === 'user'
                        ? 'bg-gradient-to-br from-indigo-600 to-violet-700 text-white'
                        : 'border border-slate-200/90 bg-white text-slate-800',
                    ].join(' ')}
                  >
                    {m.role === 'user' ? (
                      <p className="whitespace-pre-wrap leading-relaxed">{m.content}</p>
                    ) : (
                      <>
                        <RichAssistantText text={m.content} className="whitespace-pre-wrap leading-relaxed" />
                        {m.dataSources && m.dataSources.length > 0 ? (
                          <details className="mt-2 text-[11px] text-slate-400">
                            <summary className="cursor-pointer select-none text-slate-500 hover:text-slate-600">
                              Where this came from
                            </summary>
                            <p className="mt-1 pl-1 text-slate-500">{m.dataSources.join(' · ')}</p>
                          </details>
                        ) : null}
                      </>
                    )}
                  </div>
                </div>
              ))}
              {busy ? (
                <div className="flex gap-3">
                  <div className="grid h-9 w-9 flex-none place-items-center rounded-full border border-violet-200 bg-white text-xs font-bold text-violet-800">
                    AI
                  </div>
                  <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-500">
                    <span className="inline-flex gap-1">
                      <span className="h-2 w-2 animate-bounce rounded-full bg-violet-400 [animation-delay:-0.2s]" />
                      <span className="h-2 w-2 animate-bounce rounded-full bg-violet-400 [animation-delay:-0.1s]" />
                      <span className="h-2 w-2 animate-bounce rounded-full bg-violet-400" />
                    </span>
                    One moment…
                  </div>
                </div>
              ) : null}
              <div ref={endRef} />
            </div>

            <div className="border-t border-slate-200/90 bg-white/95 p-4 backdrop-blur">
              <p className="mb-2 text-xs font-medium text-slate-500">Suggestions</p>
              <div className="mb-3 flex flex-wrap gap-2">
                {chips.map((c) => (
                  <button
                    key={c}
                    type="button"
                    disabled={busy}
                    onClick={() => void send(c)}
                    className="rounded-full border border-violet-200/80 bg-violet-50/80 px-3 py-1.5 text-left text-xs font-medium text-violet-900 transition hover:border-violet-400 hover:bg-violet-100 disabled:opacity-50"
                  >
                    {c}
                  </button>
                ))}
              </div>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
                <label className="sr-only" htmlFor="assistant-input">
                  Message
                </label>
                <textarea
                  id="assistant-input"
                  rows={2}
                  className="min-h-[3rem] flex-1 resize-y rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm shadow-inner outline-none ring-violet-400/30 placeholder:text-slate-400 focus:border-violet-400 focus:ring-2"
                  placeholder="E.g. What’s low in stock? How many requests pending? Spending this month in KES?"
                  value={input}
                  disabled={busy}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault()
                      void send()
                    }
                  }}
                />
                <Button type="button" className="shrink-0 rounded-2xl px-6" disabled={busy} onClick={() => void send()}>
                  {busy ? '…' : 'Send'}
                </Button>
              </div>
            </div>
          </div>
        </section>

        <aside className="space-y-4">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-md shadow-slate-900/5">
            <button
              type="button"
              className="flex w-full items-center justify-between text-left text-sm font-semibold text-slate-900 xl:pointer-events-none"
              onClick={() => setShowScope((s) => !s)}
            >
              {scope.title}
              <span className="text-slate-400 xl:hidden">{showScope ? '−' : '+'}</span>
            </button>
            <div className={showScope ? 'mt-3 block' : 'mt-0 hidden xl:block'}>
              <RichAssistantText text={scope.summary} className="text-sm text-slate-600" />
              <p className="mt-3 text-xs text-slate-500">{scope.privacy}</p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
