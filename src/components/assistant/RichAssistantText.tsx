import { Fragment } from 'react'

/** Renders `**bold**` segments in assistant output (we avoid HTML injection). */
export function RichAssistantText({ text, className }: { text: string | null | undefined; className?: string }) {
  const safe = String(text ?? '')
  const lines = safe.split('\n')
  return (
    <div className={className}>
      {lines.map((line, i) => (
        <Fragment key={i}>
          {i > 0 ? <br /> : null}
          <LinePart text={line} />
        </Fragment>
      ))}
    </div>
  )
}

function LinePart({ text }: { text: string }) {
  if (!text.trim()) {
    return <span>&nbsp;</span>
  }
  if (lineStartsWithBullet(text)) {
    return (
      <span className="flex gap-2 pl-0">
        <span className="mt-1.5 h-1.5 w-1.5 flex-none rounded-full bg-violet-500/90" />
        <span>
          <BoldParts s={lineTrimBullet(text)} />
        </span>
      </span>
    )
  }
  return <BoldParts s={text} />
}

function lineStartsWithBullet(s: string) {
  return /^[•\-\*]\s/.test(s) || s.startsWith('•')
}

function lineTrimBullet(s: string) {
  return s.replace(/^[•\-\*]\s*/, '').replace(/^•\s*/, '')
}

function BoldParts({ s }: { s: string }) {
  if (!s.includes('**')) {
    return <span>{s}</span>
  }
  const parts = s.split('**')
  return (
    <>
      {parts.map((p, j) => (j % 2 === 1 ? <strong key={j} className="font-semibold text-slate-900">{p}</strong> : <span key={j}>{p}</span>))}
    </>
  )
}
