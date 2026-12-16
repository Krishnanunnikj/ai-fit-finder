// Lets people share a result by copying a link.

import { QUESTIONS, type Answers } from './questions'

// Packs the task name and answers into the end of the web address.
// It goes after the # because browsers never send that part to a server.
export const MAX_NAME = 80

export function toHash(name: string, answers: Answers) {
  const params = new URLSearchParams({ task: name, a: QUESTIONS.map((q) => answers[q.id]).join('-') })
  return `#${params}`
}

// Reads them back. People can edit a link by hand, so nothing in it is trusted.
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
