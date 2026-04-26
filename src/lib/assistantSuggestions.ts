const STORAGE_KEY = 'riara_assistant_suggestions_v1'
const MAX_STORED = 30

type Entry = { text: string; count: number; lastAt: number }

const DEFAULT_SUGGESTIONS: string[] = [
  "What’s low in stock?",
  "How many pending requests?",
  "Spending and request summary",
  "My recent requests",
  "List suppliers",
  "Approved requests with amounts",
]

function load(): Entry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as Entry[]
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function save(entries: Entry[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries))
  } catch {
    /* private mode, etc. */
  }
}

/** Remember questions users type so chips can surface popular phrasing (this device only). */
export function recordAssistantQuery(text: string) {
  const t = text.trim()
  if (t.length < 4 || t.length > 200) return
  const list = load()
  const i = list.findIndex((e) => e.text.toLowerCase() === t.toLowerCase())
  if (i >= 0) {
    list[i] = { ...list[i], count: list[i]!.count + 1, lastAt: Date.now() }
  } else {
    list.push({ text: t, count: 1, lastAt: Date.now() })
  }
  list.sort((a, b) => b.count - a.count || b.lastAt - a.lastAt)
  save(list.slice(0, MAX_STORED))
}

/** Merged: defaults first, then top learned queries not already in defaults. */
export function getSmartSuggestions(limit = 8): string[] {
  const learned = load()
  const byPopularity = [...learned].sort((a, b) => b.count - a.count)
  const set = new Set<string>()
  const out: string[] = []
  for (const s of DEFAULT_SUGGESTIONS) {
    const k = s.toLowerCase()
    if (set.has(k)) continue
    set.add(k)
    out.push(s)
  }
  for (const e of byPopularity) {
    if (out.length >= limit) break
    const k = e.text.toLowerCase()
    if (set.has(k)) continue
    if (DEFAULT_SUGGESTIONS.some((d) => d.toLowerCase() === k)) continue
    set.add(k)
    out.push(e.text)
  }
  return out.slice(0, limit)
}
