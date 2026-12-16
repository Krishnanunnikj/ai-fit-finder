// FILE: results.ts
// The words for every result, and the examples. Only words live here, no maths.

import type { Answers } from '../logic/questions'
import type { VerdictId } from '../logic/scoring'

// ============================================================================
// SECTION 1: WHAT A RESULT TEXT CONTAINS
// Every result has a name, a headline, a short summary and three steps.
// ============================================================================
export interface Verdict {
  /** Short name printed on the map. */
  place: string
  headline: string
  summary: string
  steps: [string, string, string]
}

// ============================================================================
// SECTION 2: THE SIX RESULTS
// The words shown on the result page.
// ============================================================================
export const VERDICTS: Record<VerdictId, Verdict> = {
  leave: {
    place: 'Leave it',
    headline: 'Leave this one alone for now',
    summary: 'It takes less than an hour a week. Building and looking after a tool would cost more time than it gives back.',
    steps: [
      'Write the steps down, so anyone can cover it.',
      'Look for a task that takes ten times longer, and check that one instead.',
      'Come back if the volume grows.',
    ],
  },
  fix: {
    place: 'Fix the process first',
    headline: 'Fix the process before you add a tool',
    summary: 'A tool would copy today’s problems and repeat them faster. Agree on one way to do the task and one quick way to check it. Then come back.',
    steps: [
      'Ask three people to write down how they do it. Circle every difference.',
      'Agree on one version and use it for two weeks.',
      'Add a quick check that shows whether a case was done right.',
    ],
  },
  people: {
    place: 'Keep it with people',
    headline: 'Keep people in charge of this one',
    summary: 'The work needs judgement, and it is not safe to hand over yet. Use tools to clear the small jobs around it, not to make the decision.',
    steps: [
      'List the small jobs around the decision, such as collecting files and filling in forms.',
      'Check one of those small jobs here. They are often a good fit.',
      'Record why each decision was made. Those notes make the next step possible.',
    ],
  },
  automation: {
    place: 'Simple automation',
    headline: 'You don’t need AI. Simple automation will do',
    summary: 'The rules are clear and the input is tidy. Ordinary software will be cheaper, faster and more predictable than AI here.',
    steps: [
      'Write each rule as “when this happens, do that”.',
      'Build it in the tools you already pay for before you buy a new one.',
      'Run it beside the manual way for a week, and compare every result.',
    ],
  },
  agent: {
    place: 'AI agent with approval',
    headline: 'A good fit for an AI agent with approval',
    summary: 'AI can read each case, do the work and prepare the result. A person approves it, and spends time only on the unusual ones.',
    steps: [
      'Test AI on 30 past cases and count how many it gets right.',
      'Start with a person approving every result.',
      'Let the easy cases through on their own only after a month of good numbers.',
    ],
  },
  assistant: {
    place: 'AI assistant',
    headline: 'Use AI as an assistant, not a replacement',
    summary: 'AI can prepare a first draft, a summary or a list of options. A person still does the thinking and makes the final call.',
    steps: [
      'Pick the slowest part of the task, such as reading or drafting.',
      'Give AI only that part, and edit what it produces.',
      'Time ten cases with it and ten without. Keep it only if it helps.',
    ],
  },
}

// ============================================================================
// SECTION 3: THE READY-MADE EXAMPLES
// The example links on the first page. Each number is the position of the chosen
// answer, and counting starts at 0.
// ============================================================================
export const EXAMPLES: { name: string; answers: Required<Answers> }[] = [
  {
    name: 'Sorting support emails',
    answers: { perWeek: 200, minutes: 4, rules: 1, input: 1, variation: 1, consistency: 1, mistake: 0, check: 0, examples: 0, privacy: 2 },
  },
  {
    name: 'Copying orders into a spreadsheet',
    answers: { perWeek: 120, minutes: 5, rules: 0, input: 0, variation: 0, consistency: 0, mistake: 1, check: 0, examples: 0, privacy: 1 },
  },
  {
    name: 'Writing client meeting notes',
    answers: { perWeek: 15, minutes: 40, rules: 2, input: 2, variation: 3, consistency: 1, mistake: 0, check: 1, examples: 0, privacy: 1 },
  },
  {
    name: 'Deciding loan applications',
    answers: { perWeek: 30, minutes: 60, rules: 2, input: 1, variation: 2, consistency: 1, mistake: 2, check: 2, examples: 0, privacy: 2 },
  },
]
