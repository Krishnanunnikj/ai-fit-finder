// FILE: scoring.ts
// The rules that turn ten answers into one result. There is no AI in this file.
// Anyone who doubts a result can read this file and see how it was reached.

import { QUESTIONS, type Answers, type ChoiceId } from './questions'

// ============================================================================
// SECTION 1: POINTS FOR EACH ANSWER
// Every answer is worth 0 to 100 points. The first number in "scores" is for the
// first answer, the second number is for the second answer, and so on.
// "weight" says how much a question matters. The weights in each list add up to 1.
// ============================================================================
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

// ============================================================================
// SECTION 2: THE AREAS ON THE MAP
// The map is cut into areas. The area under the pin is the result.
// ============================================================================
export type VerdictId = 'leave' | 'fix' | 'people' | 'automation' | 'agent' | 'assistant'

// Rect = [judgement from, judgement to, readiness from, readiness to]
type Rect = [number, number, number, number]
export const REGIONS: { id: VerdictId; rects: Rect[] }[] = [
  { id: 'fix', rects: [[0, 50, 0, 40]] },
  { id: 'people', rects: [[50, 100, 0, 40]] },
  { id: 'automation', rects: [[0, 25, 40, 100]] },
  { id: 'agent', rects: [[25, 70, 65, 100]] },
  { id: 'assistant', rects: [[25, 70, 40, 65], [70, 100, 40, 100]] },
]

// ============================================================================
// SECTION 3: WHERE THE PIN GOES
// Turns the answers into a place on the map.
// ============================================================================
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

// ============================================================================
// SECTION 4: WHICH AREA THE PIN IS IN
// Looks up the area at one point on the map.
// ============================================================================
export function regionAt(judgement: number, readiness: number): VerdictId {
  // Upper edges belong to the next region; 100 is kept inside the last one.
  const within = (v: number, from: number, to: number) => v >= from && (v < to || to === 100)
  const hit = REGIONS.find((region) =>
    region.rects.some(([j0, j1, r0, r1]) => within(judgement, j0, j1) && within(readiness, r0, r1)),
  )
  if (!hit) throw new Error(`No region at ${judgement}, ${readiness}`)
  return hit.id
}

// ============================================================================
// SECTION 5: HOW MUCH TIME COULD BE SAVED
// The share of time each result might give back. 0.6 means 60%.
// ============================================================================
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

// ============================================================================
// SECTION 6: THE FINAL RESULT
// Puts everything together once all ten questions are answered.
// ============================================================================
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

// ============================================================================
// SECTION 7: REASONS AND SAFETY TIPS
// Picks the short explanations shown on the result page.
// ============================================================================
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
