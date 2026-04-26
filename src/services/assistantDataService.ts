import type { UserRole } from '../types/auth'
import { APP_NAME } from '../lib/branding'
import { formatCurrencyOrDash } from '../lib/currency'
import { getDashboardStats } from './dashboardService'
import { listInventoryItems } from './inventoryService'
import type { ProcurementStatus } from '../types/procurement'
import { listProcurements, listPendingApprovals } from './procurementService'
import { listSuppliers } from './supplierService'
import { getAdminSummary } from './adminService'

export type AssistantDataIntent =
  | { kind: 'help' }
  | { kind: 'inventory_low' }
  | { kind: 'inventory_overview' }
  | { kind: 'pending_approvals' }
  | { kind: 'procurements_list'; status?: ProcurementStatus | 'all' }
  | { kind: 'dashboard_stats' }
  | { kind: 'suppliers_list' }
  | { kind: 'admin_snapshot' }

type Score = { intent: AssistantDataIntent; score: number }

const STOP = new Set([
  'the',
  'a',
  'an',
  'is',
  'are',
  'what',
  'how',
  'can',
  'you',
  'me',
  'my',
  'our',
  'to',
  'and',
  'or',
  'for',
  'of',
  'in',
  'on',
  'it',
  'this',
  'that',
  'do',
  'does',
  'give',
  'tell',
  'get',
  'we',
  'about',
  'from',
  'with',
  'need',
  'any',
  'has',
  'have',
  'be',
  'some',
  'was',
  'there',
])

function wordScore(q: string, terms: { w: string; s: number }[]): number {
  const words = new Set(
    q
      .toLowerCase()
      .split(/[^a-z0-9+]+/g)
      .filter((t) => t && !STOP.has(t) && t.length > 1),
  )
  // phrase bonus
  const lower = q.toLowerCase()
  let total = 0
  for (const { w, s } of terms) {
    if (w.includes(' ')) {
      if (lower.includes(w)) total += s
    } else if (words.has(w) || lower.includes(w)) {
      total += s
    }
  }
  return total
}

/**
 * Picks a data intent from free text. No external model — fast, predictable, and matches how your
 * Access follows the same rules as the rest of the app (no extra permissions).
 */
export function resolveAssistantQuery(raw: string, role: UserRole | null): AssistantDataIntent {
  const q = raw.trim()
  if (!q) return { kind: 'help' }
  const isAdmin = role === 'admin'

  const lower = q.toLowerCase()
  if (lower === 'help' || /^what (can|do) (i|we)/.test(lower) || (lower.includes('suggest') && lower.includes('ask'))) {
    return { kind: 'help' }
  }

  const patterns: { intent: AssistantDataIntent; terms: { w: string; s: number }[]; min: number }[] = [
    {
      intent: { kind: 'admin_snapshot' },
      terms: [
        { w: 'user count', s: 8 },
        { w: 'how many user', s: 6 },
        { w: 'how many people', s: 4 },
        { w: 'system overview', s: 8 },
        { w: 'control center', s: 3 },
        { w: 'all organization', s: 2 },
        { w: 'org summary', s: 5 },
        { w: 'admin summary', s: 6 },
        { w: 'registered users', s: 4 },
        { w: 'employees', s: 2 },
      ],
      min: 5,
    },
    {
      intent: { kind: 'inventory_low' },
      terms: [
        { w: 'low stock', s: 8 },
        { w: 'reorder', s: 5 },
        { w: 'stockout', s: 6 },
        { w: 'out of stock', s: 8 },
        { w: 'below threshold', s: 7 },
        { w: 'running low', s: 6 },
        { w: 'critical stock', s: 6 },
        { w: 'shortage', s: 4 },
        { w: 'restock', s: 3 },
        { w: 'depleting', s: 3 },
        { w: 'warn', s: 2 },
      ],
      min: 5,
    },
    {
      intent: { kind: 'inventory_overview' },
      terms: [
        { w: 'all inventory', s: 8 },
        { w: 'stock levels', s: 7 },
        { w: 'inventory list', s: 7 },
        { w: 'every item', s: 3 },
        { w: 'sku', s: 3 },
        { w: 'on hand', s: 5 },
        { w: 'warehouse', s: 2 },
        { w: 'quantities', s: 4 },
      ],
      min: 5,
    },
    {
      intent: { kind: 'pending_approvals' },
      terms: [
        { w: 'pending', s: 3 },
        { w: 'awaiting', s: 4 },
        { w: 'approval', s: 4 },
        { w: 'waiting', s: 2 },
        { w: 'queue', s: 3 },
        { w: 'not approved', s: 5 },
        { w: 'still open', s: 3 },
      ],
      min: 6,
    },
    {
      intent: { kind: 'suppliers_list' },
      terms: [
        { w: 'supplier', s: 5 },
        { w: 'suppliers', s: 5 },
        { w: 'vendor', s: 5 },
        { w: 'vendors', s: 5 },
        { w: 'rating', s: 2 },
        { w: 'contact', s: 1 },
      ],
      min: 4,
    },
    {
      intent: { kind: 'dashboard_stats' },
      terms: [
        { w: 'spend', s: 4 },
        { w: 'spending', s: 4 },
        { w: 'total', s: 2 },
        { w: 'summary', s: 4 },
        { w: 'overview', s: 3 },
        { w: 'stats', s: 4 },
        { w: 'statistics', s: 3 },
        { w: 'ksh', s: 2 },
        { w: 'approved value', s: 3 },
        { w: 'how much', s: 4 },
        { w: 'dashboard', s: 2 },
        { w: 'trend', s: 2 },
        { w: 'volume', s: 1 },
        { w: 'counts', s: 2 },
      ],
      min: 4,
    },
    {
      intent: { kind: 'procurements_list', status: 'approved' },
      terms: [
        { w: 'approved', s: 4 },
        { w: 'signed off', s: 2 },
        { w: 'accepted', s: 2 },
      ],
      min: 4,
    },
    {
      intent: { kind: 'procurements_list', status: 'rejected' },
      terms: [{ w: 'rejected', s: 5 }, { w: 'declined', s: 4 }, { w: 'denied', s: 3 }],
      min: 4,
    },
    {
      intent: { kind: 'procurements_list', status: 'pending' },
      terms: [
        { w: 'pending', s: 2 },
        { w: 'not yet', s: 1 },
        { w: 'open request', s: 2 },
        { w: 'submitted', s: 1 },
      ],
      min: 4,
    },
    {
      intent: { kind: 'procurements_list', status: 'all' },
      terms: [
        { w: 'list', s: 1 },
        { w: 'recent', s: 2 },
        { w: 'latest', s: 2 },
        { w: 'history', s: 2 },
        { w: 'lines', s: 1 },
        { w: 'orders', s: 2 },
        { w: 'procurement', s: 2 },
        { w: 'request', s: 2 },
        { w: 'show', s: 1 },
        { w: 'every', s: 1 },
        { w: 'all', s: 1 },
      ],
      min: 4,
    },
  ]

  const scored: Score[] = []
  for (const p of patterns) {
    const sc = wordScore(q, p.terms)
    if (sc >= p.min) {
      if (p.intent.kind === 'pending_approvals') {
        // If they clearly only want a list and said "list pending", procurement_list pending might be better
        if (sc >= 8) scored.push({ intent: p.intent, score: sc + 2 })
        else if (wordScore(q, [{ w: 'how many', s: 1 }]) > 0 && sc >= 6) {
          // prefer pending_approvals for "how many pending"
          scored.push({ intent: p.intent, score: sc + 3 })
        } else {
          scored.push({ intent: p.intent, score: sc })
        }
      } else {
        scored.push({ intent: p.intent, score: sc })
      }
    }
  }

  if (lower.includes('low') && lower.includes('stock')) {
    const invLow: Score = { intent: { kind: 'inventory_low' }, score: 15 }
    const existing = scored.find((x) => x.intent.kind === 'inventory_low')
    if (existing) existing.score = Math.max(existing.score, invLow.score)
    else scored.push(invLow)
  }
  if (lower.includes('pending') && (lower.includes('request') || lower.includes('procurement'))) {
    if (!lower.includes('list') && /how many|count|number/.test(lower)) {
      const existing = scored.find((x) => x.intent.kind === 'pending_approvals')
      if (existing) existing.score += 3
      else scored.push({ intent: { kind: 'pending_approvals' }, score: 9 })
    }
  }

  // Conflict: low stock vs "all inventory" — prefer low if "low" appears
  if (lower.includes('low') && lower.includes('stock')) {
    for (const s of scored) {
      if (s.intent.kind === 'inventory_overview') s.score = Math.max(0, s.score - 4)
    }
  }

  // Strong nudges: common short phrasing that keyword scores miss
  if (/(^|[^a-z])pending([^a-z]|$)/.test(lower) && (/(how many|count|#|number of)/.test(lower) || /(queue|awaiting|approv|needs approval)/.test(lower))) {
    scored.push({ intent: { kind: 'pending_approvals' }, score: 20 })
  }
  if (/(^|[^a-z])suppliers?([^a-z]|$)/.test(lower) && /(list|show|who|our|vendors?)/.test(lower)) {
    const has = scored.some((x) => x.intent.kind === 'suppliers_list')
    if (!has) scored.push({ intent: { kind: 'suppliers_list' }, score: 12 })
  }

  if (scored.length === 0) {
    return fallbackIntentFromText(q, role)
  }

  scored.sort((a, b) => b.score - a.score)
  let best = scored[0]!.intent
  if (best.kind === 'admin_snapshot' && !isAdmin) {
    const next = scored.find((s) => s.intent.kind !== 'admin_snapshot')
    best = next?.intent ?? fallbackIntentFromText(q, role)
  }
  return best
}

/**
 * If keyword scores miss (short questions, different wording), use loose phrase hints
 * so simple questions still get a real data lookup or a clear "try this" help answer.
 */
export function fallbackIntentFromText(q: string, role: UserRole | null): AssistantDataIntent {
  const lower = q.toLowerCase()
  if (
    (/\b(hi|hello|hey|thanks|thank you)\b/.test(lower) && q.length < 40) ||
    (lower.length < 3 && /^(ok|yes|no|cool)+$/i.test(q.trim()))
  ) {
    return { kind: 'help' }
  }
  if (role === 'admin' && /(user count|how many (users|people|staff)|org summary|system overview|registered users|total users)/.test(lower)) {
    return { kind: 'admin_snapshot' }
  }
  if (/^\s*stock\s*$/.test(lower)) {
    return { kind: 'inventory_overview' }
  }
  if (
    /(out of stock|low stock|reorder|shortage|running low|below (the )?threshold|critical stock|need(s)? (a )?restock|warn(ing)?( at| when))/.test(
      lower,
    ) ||
    (lower.includes('low') && lower.includes('stock'))
  ) {
    return { kind: 'inventory_low' }
  }
  if (
    /(all (the )?inventory|stock level|on hand|sku|what do we (have|carry)|item(s)? in stock|warehouse|how much (do we|stock))/.test(lower) ||
    (lower.includes('inventory') && !/low|reorder|shortage|threshold/.test(lower))
  ) {
    return { kind: 'inventory_overview' }
  }
  if (/(pending|awaiting|approval|approvals|in the queue|need(s)? (to be )?approved|sign[- ]?off|who needs)/.test(lower)) {
    return { kind: 'pending_approvals' }
  }
  if (/(^|\b)(how many|count|#)\b.*(request|order|pend)/.test(lower) || (/(pending|outstanding|open)/.test(lower) && /(request|procurement|order)\b/.test(lower))) {
    return { kind: 'pending_approvals' }
  }
  if (/(spend|spent|spending|how much|total (money|cost|value)|summary|stat|ksh|budget|revenue|costs?|value of)/.test(lower)) {
    return { kind: 'dashboard_stats' }
  }
  if (/(supplier|vendors?|who (do we|we) (buy|order) from)/.test(lower)) {
    return { kind: 'suppliers_list' }
  }
  if (/(list|show|last|recent|all|any|my|what are).*(request|procurement|order|purchase|requisit|buy)/.test(lower) || /(request|procurement|purchase|requisit|order).*(list|recent|last|show|any|status)/.test(lower)) {
    if (/\bapproved\b/.test(lower) && !/not approved|non-approved|unapproved|pending|reject/.test(lower)) {
      return { kind: 'procurements_list', status: 'approved' }
    }
    if (/(rejected|declined|denied)/.test(lower)) {
      return { kind: 'procurements_list', status: 'rejected' }
    }
    if (/pending|awaiting|not yet|submitted( for)?|open request/.test(lower)) {
      return { kind: 'procurements_list', status: 'pending' }
    }
    return { kind: 'procurements_list', status: 'all' }
  }
  if (/(procurement|request|requisition|purchase order|po\b)/.test(lower)) {
    return { kind: 'procurements_list', status: 'all' }
  }
  return { kind: 'help' }
}

export function describeDataScopeForRole(
  role: UserRole | null,
): { title: string; summary: string; privacy: string } {
  const r = role ?? 'employee'
  return {
    title: 'What you can ask about',
    summary:
      r === 'admin'
        ? `**Inventory, procurement, spending, and suppliers** — same as elsewhere in **${APP_NAME}**. You can also ask for a quick **admin** snapshot (users, pending counts) like in the control center.`
        : `**Inventory, procurement, spending, and suppliers** — the same data you can open elsewhere in **${APP_NAME}**.`,
    privacy: `Nothing leaves ${APP_NAME}; if your account cannot open a record in the app, you will not see it here either.`,
  }
}

type RunResult = {
  text: string
  dataSources: string[]
  note?: string
}

function statusLabel(s: ProcurementStatus): string {
  if (s === 'pending') return 'Pending'
  if (s === 'approved') return 'Approved'
  return 'Rejected'
}

export async function runAssistantIntent(
  intent: AssistantDataIntent,
  role: UserRole | null,
): Promise<RunResult> {
  try {
    return await runAssistantIntentCore(intent, role)
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Unknown error'
    return {
      text: `Couldn’t load that (**${msg}**). Try again, or use the left menu.`,
      dataSources: [],
    }
  }
}

async function runAssistantIntentCore(
  intent: AssistantDataIntent,
  role: UserRole | null,
): Promise<RunResult> {
  const r = role ?? 'employee'
  if (intent.kind === 'admin_snapshot' && r !== 'admin') {
    return {
      text: 'That org-wide snapshot is only available to **admin** users. You can still ask for pending requests, spending summaries, and inventory for the data you already have access to.',
      dataSources: [],
    }
  }

  switch (intent.kind) {
    case 'help': {
      return {
        text: [
          'Try one of these:',
          '• What’s **low in stock**?',
          '• **How many pending** requests?',
          '• **Spending** summary and request counts',
          '• **List recent** procurement requests or **suppliers**',
          r === 'admin' ? '• **How many users** / org summary (admin)' : '',
        ]
          .filter(Boolean)
          .join('\n'),
        dataSources: [],
      }
    }
    case 'admin_snapshot': {
      const { stats, userCount, pendingCount, error } = await getAdminSummary()
      if (error) {
        return {
          text: `I couldn’t load the admin summary (**${error}**). Open the **Control center** dashboard, or try again in a bit.`,
          dataSources: ['getAdminSummary'],
        }
      }
      const lines: string[] = [
        '**Admin snapshot** (data your policies allow):',
        `• **Users in directory:** ${userCount}`,
        `• **Pending requests (org):** ${pendingCount}`,
        stats
          ? [
              `• **Total spend (approved, est.):** ${formatCurrencyOrDash(stats.totalSpending)}`,
              `• **Requests (all / approved / pending):** ${stats.totalRequests} / ${stats.approved} / ${stats.pending}`,
              `• **Low-stock SKUs (count):** ${stats.lowStockCount}`,
            ].join('\n')
          : '',
        stats?.topInsight ? `• **Insight:** ${stats.topInsight}` : '',
      ]
      return { text: lines.filter(Boolean).join('\n'), dataSources: ['profiles', 'procurements', 'dashboard aggregate'] }
    }
    case 'dashboard_stats': {
      const { stats, error } = await getDashboardStats()
      if (error) {
        return {
          text: `I couldn’t load spending and request counts right now (**${error}**). Check your connection and try again — or open **Dashboard** for the same summary.`,
          dataSources: ['procurements'],
        }
      }
      if (!stats) {
        return {
          text: '**No summary available yet** — there may be no procurement rows you can see, or the numbers are still loading. Open **Dashboard** to double-check.',
          dataSources: [],
        }
      }
      const emptyNote =
        stats.totalRequests === 0
          ? '\n\n**Note:** There are **no procurement requests** in the data I can read. Your team can add them under **Procurements** → **New request**.'
          : ''
      return {
        text: [
          '**Procurement & spending** (what I can see for your account):',
          `• **Total spend (approved, estimated):** ${formatCurrencyOrDash(stats.totalSpending)}`,
          `• **Requests:** ${stats.totalRequests} total — **${stats.approved}** approved, **${stats.pending}** pending`,
          `• **Low-stock items:** ${stats.lowStockCount}`,
          stats.topInsight ? `• **Heads-up:** ${stats.topInsight}` : '',
          emptyNote,
        ]
          .filter(Boolean)
          .join('\n'),
        dataSources: ['procurements (aggregated)', 'inventory'],
      }
    }
    case 'inventory_low': {
      const { rows, error } = await listInventoryItems({ limit: 2000 })
      if (error) {
        return {
          text: `I couldn’t read inventory (**${error}**). Try **Inventory** in the menu, or try again shortly.`,
          dataSources: [],
        }
      }
      if (rows.length === 0) {
        return {
          text: '**No inventory items found** — nothing is set up yet under **Inventory**. Add items there (with a low-stock level) and I can flag what’s running short.',
          dataSources: ['inventory_items'],
        }
      }
      const low = rows.filter((x) => x.quantity <= x.low_stock_threshold)
      if (low.length === 0) {
        return {
          text: '**Low-stock check:** nothing is at or **below the warning level** right now. If you add more stock lines in **Inventory**, I’ll watch those thresholds.',
          dataSources: ['inventory_items'],
        }
      }
      const body = low
        .slice(0, 20)
        .map((i) => `• **${i.name}** — qty **${i.quantity}** (warn at ${i.low_stock_threshold})`)
        .join('\n')
      return {
        text: `**Items at or below threshold** (${low.length} total):\n${body}${low.length > 20 ? `\n… and **${low.length - 20}** more.` : ''}`,
        dataSources: ['inventory_items'],
      }
    }
    case 'inventory_overview': {
      const { rows, error } = await listInventoryItems({ limit: 2000 })
      if (error) {
        return {
          text: `I couldn’t load inventory (**${error}**). Open the **Inventory** page to browse items, or try again in a bit.`,
          dataSources: [],
        }
      }
      if (rows.length === 0) {
        return {
          text: '**No inventory to show** — your org doesn’t have items yet (or I can’t see them). Add stock under **Inventory** and I’ll list it here next time.',
          dataSources: ['inventory_items'],
        }
      }
      const body = rows
        .slice(0, 25)
        .map((i) => `• **${i.name}** — **${i.quantity}** on hand (warn ${i.low_stock_threshold})`)
        .join('\n')
      return {
        text: `**Inventory overview** (${rows.length} line${rows.length === 1 ? '' : 's'})\n${body}${rows.length > 25 ? `\n… and **${rows.length - 25}** more.` : ''}`,
        dataSources: ['inventory_items'],
      }
    }
    case 'pending_approvals': {
      const { rows, error } = await listPendingApprovals({ limit: 120 })
      if (error) {
        return {
          text: `I couldn’t load pending requests (**${error}**). Check **Approvals** or **Procurements** in the menu, or try again later.`,
          dataSources: [],
        }
      }
      if (rows.length === 0) {
        return {
          text: '**Nothing waiting for approval** — there are **0 pending** requests in the data I can read. If something was just submitted, refresh or look under **Procurements** (filter: Pending).',
          dataSources: ['procurements'],
        }
      }
      const countLine = `**${rows.length}** pending request${rows.length === 1 ? '' : 's'}:`
      const body = rows
        .slice(0, 12)
        .map((x) => {
          const req = (x as any).requester
          const who = req?.email ?? req?.full_name ?? 'requester'
          return `• **${x.item}** ×${x.quantity} — **${who}**`
        })
        .join('\n')
      return {
        text: `${countLine}\n${body}${rows.length > 12 ? `\n… and **${rows.length - 12}** more in **Approvals** or **Procurements** list.` : ''}`,
        dataSources: ['procurements', 'profiles (requester)'],
      }
    }
    case 'procurements_list': {
      const raw = intent.status
      const st: ProcurementStatus | undefined =
        raw === 'all' || raw == null ? undefined : raw
      const { rows, error } = await listProcurements(
        st ? { status: st, limit: 100 } : { limit: 100 },
      )
      if (error) {
        return {
          text: `I couldn’t list procurement requests (**${error}**). Open **Procurements** to browse them, or try again shortly.`,
          dataSources: [],
        }
      }
      if (rows.length === 0) {
        return {
          text: `**No requests match**${st ? ` (status: **${st}**)` : ' what I can list'} — the list is empty in your data. Create one from **Procurements** → **New request**, or check filters on that page.`,
          dataSources: ['procurements'],
        }
      }
      const label = st ? `(${statusLabel(st)})` : '(recent)'
      const body = rows
        .slice(0, 12)
        .map((x) => {
          const who = (x as any).requester?.full_name || (x as any).requester?.email || '—'
          return `• **${x.item}** [${x.status}] — ${new Date(x.created_at).toLocaleDateString('en-KE')} — **${who}**`
        })
        .join('\n')
      return {
        text: `**Procurement lines ${label}** — showing up to 12 of **${rows.length}** total:\n${body}${
          rows.length > 12 ? `\n… and **${rows.length - 12}** more.` : ''
        }`,
        dataSources: ['procurements', 'profiles (requester)'],
        note: 'Requester details follow what you are allowed to see in the list view.',
      }
    }
    case 'suppliers_list': {
      const { rows, error } = await listSuppliers({ limit: 80 })
      if (error) {
        return {
          text: `I couldn’t load suppliers (**${error}**). Try the **Suppliers** page, or try again in a moment.`,
          dataSources: [],
        }
      }
      if (rows.length === 0) {
        return {
          text: '**No suppliers on file** — add them under **Suppliers** (or admin) so I can list names, ratings, and contacts here.',
          dataSources: ['suppliers'],
        }
      }
      const body = rows
        .slice(0, 15)
        .map(
          (s) =>
            `• **${s.name}** — rating **${s.rating}/5**${s.contact_email ? ` — ${s.contact_email}` : ''}`,
        )
        .join('\n')
      return {
        text: `**Suppliers** (${rows.length}):\n${body}${rows.length > 15 ? `\n… and **${rows.length - 15}** more.` : ''}`,
        dataSources: ['suppliers'],
      }
    }
    default: {
      return { text: "I’m not sure how to read that. Try the suggestions below, or rephrase (e.g. “low stock”, “pending requests”).", dataSources: [] }
    }
  }
}
