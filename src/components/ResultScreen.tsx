// FILE: ResultScreen.tsx
// The last page. Shows the result, the reasons and what to do next.

import { useState } from 'react'
import { VERDICTS } from '../content/results'
import { SAVING_SHARE, type Result } from '../logic/scoring'

// ============================================================================
// SECTION 1: SMALL HELPER
// Writes hours in a tidy way, such as 5.3 or 12.
// ============================================================================
const hours = (n: number) => (n >= 10 ? Math.round(n) : Math.round(n * 10) / 10).toLocaleString('en')

// ============================================================================
// SECTION 2: THE SCREEN
// ============================================================================
interface ResultProps {
  name: string
  isExample: boolean
  result: Result
  onEdit: () => void
}

export function ResultScreen({ name, isExample, result, onEdit }: ResultProps) {
  const { verdict, saved, hoursPerWeek } = result
  const text = VERDICTS[verdict]
  const [low, high] = SAVING_SHARE[verdict]
  return (
    <article className="step result" key={verdict + name}>
      {/* The result in one sentence */}
      <p className="task">{isExample && 'Example: '}{name || 'Your task'}</p>
      <h1 className="title" tabIndex={-1}>{text.headline}</h1>
      <p className="lead">{text.summary}</p>

      {/* The time it takes now, or could save */}
      <div className="hours">
        {high > 0 ? (
          <>
            <p className="figure">{hours(saved[0])} to {hours(saved[1])} hours a week</p>
            <p>
              Rough estimate of the time you could free up. You spend about {hours(hoursPerWeek)} hours a week now,
              and this assumes {low * 100}% to {high * 100}% of it goes away. Test it before you promise it.
            </p>
          </>
        ) : (
          <>
            <p className="figure">{hours(hoursPerWeek)} hours a week</p>
            <p>This is what the task takes today. A tool would not safely save time on it yet.</p>
          </>
        )}
      </div>

      {/* Why this result */}
      <h2>Why the pin landed here</h2>
      <ul>{result.reasons.map((r) => <li key={r}>{r}</li>)}</ul>

      {/* The first three steps */}
      <h2>What to do first</h2>
      <ol>{text.steps.map((s) => <li key={s}>{s}</li>)}</ol>

      {/* Safety tips */}
      <h2>Stay safe</h2>
      <ul>{result.safeguards.map((s) => <li key={s}>{s}</li>)}</ul>

      {/* Buttons: copy, print, change */}
      <div className="actions">
        <CopyLink />
        <button onClick={() => window.print()}>Print</button>
        <button onClick={onEdit}>Change answers</button>
      </div>
      <p className="small">The link contains your task name and answers. Anyone you give it to can see them.</p>
    </article>
  )
}

// ============================================================================
// SECTION 3: THE COPY BUTTON
// Copies the web address, then says whether it worked. The icon turns into a tick.
// ============================================================================
function CopyLink() {
  const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle')
  async function copy() {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setStatus('copied')
    } catch {
      setStatus('failed')
    }
  }
  return (
    <button className="primary copy" onClick={copy}>
      <svg
        key={status} className="swap" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"
        fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"
      >
        <path d={status === 'copied' ? 'M4 12.5l5.500 5.500L20 7' : 'M9 9h11v11H9ZM5 15H4V4h11v1'} />
      </svg>
      <span aria-live="polite">
        {{ idle: 'Copy link to result', copied: 'Link copied', failed: 'Copy it from the address bar' }[status]}
      </span>
    </button>
  )
}
