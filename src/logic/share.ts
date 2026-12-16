// FILE: share.ts
// Lets people share a result by copying a link.

import { QUESTIONS, type Answers } from './questions'

// ============================================================================
// SECTION 1: MAKE A LINK
// Puts the task name and the answers at the end of the web address.
// ============================================================================
// Why the part after "#": browsers never send it to a server, so a shared link
// keeps the answers between the people who have the link.
export const MAX_NAME = 80

export function toHash(name: string, answers: Answers) {
  const params = new URLSearchParams({ task: name, a: QUESTIONS.map((q) => answers[q.id]).join('-') })
  return `#${params}`
}

// ============================================================================
// SECTION 2: READ A LINK
// Takes the answers back out of a web address, and checks each one is allowed.
// ============================================================================
/** Returns null for anything incomplete or edited by hand into nonsense. */
export function fromHash(hash: string): { name: string; answers: Answers } | null {
  const params = new URLSearchParams(hash.replace(/^#/, ''))
  const parts = params.get('a')?.split('-') ?? []
  if (parts.length !== QUESTIONS.length) return null

  const answers: Answers = {}
  for (const [i, q] of QUESTIONS.entries()) {
    if (!/^\d+$/.test(parts[i])) return null
    const value = Number(parts[i])
    const [min, max] = q.kind === 'number' ? [1, q.max] : [0, q.options.length - 1]
    if (value < min || value > max) return null
    answers[q.id] = value
  }
  return { name: (params.get('task') ?? '').slice(0, MAX_NAME), answers }
}
