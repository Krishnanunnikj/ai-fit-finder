// The whole decision lives in this file: questions, scores, map regions and the result.
// Why one file: anyone who doubts a result can read exactly how it was reached.

export type ChoiceId =
  | 'rules' | 'input' | 'variation' | 'consistency' | 'mistake' | 'check' | 'examples' | 'privacy'
export type NumberId = 'perWeek' | 'minutes'
export type Answers = Partial<Record<ChoiceId | NumberId, number>>
export type VerdictId = 'leave' | 'fix' | 'people' | 'automation' | 'agent' | 'assistant'

interface Option {
  label: string
  /** How this answer moves the pin, shown on the result page. */
  note: string
}
export type Question =
  | { id: NumberId; kind: 'number'; title: string; help: string; unit: string; max: number; picks: number[] }
  | { id: ChoiceId; kind: 'choice'; title: string; help: string; options: Option[] }

export const QUESTIONS: Question[] = [
  {
    id: 'perWeek', kind: 'number', unit: 'times a week', max: 5000, picks: [5, 20, 100],
    title: 'How often does this task happen?',
    help: 'Count the whole team, not just one person.',
  },
  {
    id: 'minutes', kind: 'number', unit: 'minutes each time', max: 480, picks: [5, 15, 45],
    title: 'How long does it take each time?',
    help: 'Hands-on time only. Leave out waiting.',
  },
  {
    id: 'rules', kind: 'choice',
    title: 'Could you write the rules on one page?',
    help: 'Imagine explaining the task to someone on their first day.',
    options: [
      { label: 'Yes, all of them', note: 'The rules are clear, so software can follow them.' },
      { label: 'Most of them', note: 'Most of the rules are clear.' },
      { label: 'Only some', note: 'Only part of the work follows written rules.' },
      { label: 'No, it takes judgement', note: 'The work depends on judgement, which fixed rules cannot copy.' },
    ],
  },
  {
    id: 'input', kind: 'choice',
    title: 'What does the task start with?',
    help: 'Pick what people mostly read or open first.',
    options: [
      { label: 'A form, spreadsheet or system record', note: 'The input is already tidy, so nothing needs interpreting.' },
      { label: 'Emails or documents', note: 'Someone has to read free text. Reading is something AI does well.' },
      { label: 'Calls, photos or a mix of everything', note: 'The input comes in many shapes, which adds interpretation.' },
    ],
  },
  {
    id: 'variation', kind: 'choice',
    title: 'How often is a case unusual?',
    help: 'Unusual means the normal steps do not quite work.',
    options: [
      { label: 'Rarely', note: 'Cases look alike.' },
      { label: 'Sometimes', note: 'A few cases break the pattern.' },
      { label: 'Often', note: 'Many cases break the pattern.' },
      { label: 'Every case is different', note: 'No two cases match, so there is little pattern to learn.' },
    ],
  },
  {
    id: 'consistency', kind: 'choice',
    title: 'Does everyone do it the same way?',
    help: 'If two people would give two answers, so would a machine.',
    options: [
      { label: 'Yes, the same steps', note: 'The team already agrees on the steps.' },
      { label: 'Small differences', note: 'People do it slightly differently.' },
      { label: 'Everyone has their own way', note: 'There is no agreed way to do it yet. Automating now would lock in the confusion.' },
    ],
  },
  {
    id: 'mistake', kind: 'choice',
    title: 'What happens if it goes wrong?',
    help: 'Think of a bad day, not an average one.',
    options: [
      { label: 'We notice and fix it quickly', note: 'Mistakes are cheap to fix.' },
      { label: 'It costs money or upsets someone', note: 'Mistakes have a real cost.' },
      { label: 'Someone could be harmed, or we break the law', note: 'Mistakes are serious, so a person must make the final decision.' },
    ],
  },
  {
    id: 'check', kind: 'choice',
    title: 'How fast can someone check the result?',
    help: 'A result you can check at a glance is much safer to hand over.',
    options: [
      { label: 'In seconds', note: 'A person can check each result at a glance.' },
      { label: 'In a few minutes', note: 'Checking takes a few minutes, which eats some of the time saved.' },
      { label: 'Only by doing the work again', note: 'You can only check it by redoing it, so errors would slip through.' },
    ],
  },
  {
    id: 'examples', kind: 'choice',
    title: 'Do you have past examples with the right answer?',
    help: 'Finished cases you could use to test a new tool.',
    options: [
      { label: 'Yes, plenty', note: 'You have past cases to test against.' },
      { label: 'A handful', note: 'You have a few past cases to test against.' },
      { label: 'None', note: 'Without past cases, you cannot tell whether a tool works.' },
    ],
  },
  {
    id: 'privacy', kind: 'choice',
    title: 'What kind of data is involved?',
    help: 'This does not move the pin. It changes the safety steps you get.',
    options: [
      { label: 'Nothing sensitive', note: '' },
      { label: 'Internal company information', note: '' },
      { label: 'Personal or confidential data', note: '' },
    ],
  },
]

// Each axis is a weighted average of answers. Every score runs from 0 to 100,
// and the weights on each axis add up to 1.
type Factor = { id: ChoiceId; weight: number; scores: number[] }

/** Left to right on the map: 0 = follows rules, 100 = needs judgement. */
export const JUDGEMENT: Factor[] = [
  { id: 'rules', weight: 0.35, scores: [0, 30, 65, 100] },
  { id: 'input', weight: 0.35, scores: [0, 75, 90] },
  { id: 'variation', weight: 0.3, scores: [0, 30, 70, 100] },
]
/** Bottom to top on the map: 0 = not ready, 100 = ready to hand over. */
export const READINESS: Factor[] = [
  { id: 'consistency', weight: 0.35, scores: [100, 60, 10] },
  { id: 'check', weight: 0.3, scores: [100, 60, 10] },
  { id: 'mistake', weight: 0.2, scores: [100, 55, 10] },
  { id: 'examples', weight: 0.15, scores: [100, 50, 0] },
]

// The map is the rulebook: the region under the pin IS the verdict.
// Rect = [judgement from, judgement to, readiness from, readiness to]
type Rect = [number, number, number, number]
export const REGIONS: { id: VerdictId; rects: Rect[] }[] = [
  { id: 'fix', rects: [[0, 50, 0, 40]] },
  { id: 'people', rects: [[50, 100, 0, 40]] },
  { id: 'automation', rects: [[0, 25, 40, 100]] },
  { id: 'agent', rects: [[25, 70, 65, 100]] },
  { id: 'assistant', rects: [[25, 70, 40, 65], [70, 100, 40, 100]] },
]

function average(factors: Factor[], answers: Answers) {
  let sum = 0
  let known = 0
  for (const f of factors) {
    const answer = answers[f.id]
    if (answer === undefined) continue
    sum += f.weight * f.scores[answer]
    known += f.weight
  }
  // Why 50: with no answers yet, the pin waits in the middle of the map.
  return { value: known ? sum / known : 50, known }
}

export interface Position {
  judgement: number
  readiness: number
  /** 1 = nothing answered, 0 = everything answered. Drives the search circle. */
  uncertainty: number
}

export function position(answers: Answers): Position {
  const j = average(JUDGEMENT, answers)
  const r = average(READINESS, answers)
  let readiness = r.value
  // Why limits: an average can hide one serious problem, so these answers set a ceiling.
  if (answers.mistake === 2) readiness = Math.min(readiness, 60)
  if (answers.mistake === 2 && answers.check === 2) readiness = Math.min(readiness, 35)
  if (answers.consistency === 2) readiness = Math.min(readiness, 35)
  return { judgement: j.value, readiness, uncertainty: 1 - (j.known + r.known) / 2 }
}

export function regionAt(judgement: number, readiness: number): VerdictId {
  // Upper edges belong to the next region; 100 is kept inside the last one.
  const within = (v: number, from: number, to: number) => v >= from && (v < to || to === 100)
  const hit = REGIONS.find((region) =>
    region.rects.some(([j0, j1, r0, r1]) => within(judgement, j0, j1) && within(readiness, r0, r1)),
  )
  if (!hit) throw new Error(`No region at ${judgement}, ${readiness}`)
  return hit.id
}

// Planning assumptions, not measurements: the share of time each approach might free up.
export const SAVING_SHARE: Record<VerdictId, [number, number]> = {
  leave: [0, 0],
  fix: [0, 0],
  people: [0, 0],
  automation: [0.6, 0.9],
  agent: [0.4, 0.7],
  assistant: [0.2, 0.4],
}

/** Below this, building and looking after a tool costs more time than it returns. */
export const MIN_HOURS_PER_WEEK = 1

export interface Result {
  verdict: VerdictId
  position: Position
  hoursPerWeek: number
  saved: [number, number]
  reasons: string[]
  safeguards: string[]
}

export function isComplete(answers: Answers) {
  return QUESTIONS.every((q) => answers[q.id] !== undefined)
}

export function evaluate(answers: Answers): Result {
  if (!isComplete(answers)) throw new Error('Every question needs an answer first')
  const pos = position(answers)
  const hoursPerWeek = (answers.perWeek! * answers.minutes!) / 60
  const verdict = hoursPerWeek < MIN_HOURS_PER_WEEK ? 'leave' : regionAt(pos.judgement, pos.readiness)
  const [low, high] = SAVING_SHARE[verdict]
  return {
    verdict,
    position: pos,
    hoursPerWeek,
    saved: [hoursPerWeek * low, hoursPerWeek * high],
    reasons: topReasons(answers),
    safeguards: safeguards(answers),
  }
}

/** The three answers that pulled the pin furthest from the middle. */
function topReasons(answers: Answers) {
  return [...JUDGEMENT, ...READINESS]
    .map((f) => ({ id: f.id, pull: f.weight * Math.abs(f.scores[answers[f.id]!] - 50) }))
    .sort((a, b) => b.pull - a.pull)
    .slice(0, 3)
    .map(({ id }) => {
      const q = QUESTIONS.find((x) => x.id === id)!
      return q.kind === 'choice' ? q.options[answers[id]!].note : ''
    })
}

function safeguards(a: Answers) {
  const list: string[] = []
  if (a.privacy === 2) list.push('Remove names and account details before any outside tool sees the data, or run the tool on your own computers.')
  if (a.privacy === 1) list.push('Check that the tool does not keep your company information or train on it.')
  if (a.mistake === 2) list.push('Keep a named person responsible for every final decision.')
  if (a.mistake === 1) list.push('Set a limit. Anything above it goes to a person.')
  if (a.examples === 2) list.push('Save the next 30 finished cases with their right answers. You will need them for testing.')
  if (a.check === 2) list.push('Find a faster way to check results before you hand anything over.')
  if (a.variation! >= 2) list.push('Decide now what counts as unusual, and send those cases to a person.')
  if (list.length === 0) list.push('Check a random 5 results each week, so small errors do not build up.')
  return list
}
