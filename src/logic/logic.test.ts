// FILE: logic.test.ts
// Automatic checks for the rules. Run them with: npm test

import { describe, expect, it } from 'vitest'
import { EXAMPLES, VERDICTS } from '../content/results'
import { QUESTIONS, type Answers } from './questions'
import { evaluate, JUDGEMENT, position, READINESS, regionAt, REGIONS } from './scoring'
import { fromHash, toHash } from './share'

// ============================================================================
// SECTION 1: HELPERS
// Small tools used by the tests below.
// ============================================================================
const base = EXAMPLES[0].answers
const verdictFor = (change: Answers) => evaluate({ ...base, ...change }).verdict

/** Every possible combination of the eight choice questions. */
function* everyCombination(): Generator<Answers> {
  const choices = QUESTIONS.filter((q) => q.kind === 'choice')
  const total = choices.reduce((n, q) => n * q.options.length, 1)
  for (let i = 0; i < total; i++) {
    const answers: Answers = { perWeek: 100, minutes: 30 }
    let rest = i
    for (const q of choices) {
      answers[q.id] = rest % q.options.length
      rest = Math.floor(rest / q.options.length)
    }
    yield answers
  }
}

// ============================================================================
// SECTION 2: THE SCORES AND THE MAP
// Checks the points add up and the map has no holes.
// ============================================================================
describe('scoring', () => {
  it('has weights that add up to 1 and one score per option', () => {
    for (const axis of [JUDGEMENT, READINESS]) {
      expect(axis.reduce((sum, f) => sum + f.weight, 0)).toBeCloseTo(1)
      for (const f of axis) {
        const q = QUESTIONS.find((x) => x.id === f.id)!
        expect(q.kind === 'choice' && q.options.length).toBe(f.scores.length)
      }
    }
  })

  it('covers the whole map with no gaps and no overlaps', () => {
    for (let j = 0; j <= 100; j++) for (let r = 0; r <= 100; r++) expect(() => regionAt(j, r)).not.toThrow()
    const area = REGIONS.flatMap((x) => x.rects).reduce((n, [a, b, c, d]) => n + (b - a) * (d - c), 0)
    expect(area).toBe(100 * 100)
  })

  it('starts in the middle, fully unsure, and ends fully sure', () => {
    expect(position({})).toEqual({ judgement: 50, readiness: 50, uncertainty: 1 })
    expect(position(base).uncertainty).toBeCloseTo(0)
  })
})

// ============================================================================
// SECTION 3: SAFETY RULES
// Tries every possible mix of answers, to be sure the app never gives risky advice.
// ============================================================================
describe('safety rules, checked against every combination of answers', () => {
  const all = [...everyCombination()].map((answers) => ({ answers, result: evaluate(answers) }))

  it('can reach every verdict except "leave", which depends on time', () => {
    const reached = new Set(all.map((x) => x.result.verdict))
    expect([...reached].sort()).toEqual(Object.keys(VERDICTS).filter((v) => v !== 'leave').sort())
  })

  it('never suggests an AI agent when a mistake could harm someone', () => {
    expect(all.some((x) => x.answers.mistake === 2 && x.result.verdict === 'agent')).toBe(false)
  })

  it('never suggests any tool when nobody agrees on the steps', () => {
    const verdicts = all.filter((x) => x.answers.consistency === 2).map((x) => x.result.verdict)
    expect(new Set(verdicts)).toEqual(new Set(['fix', 'people']))
  })

  it('never suggests any tool when mistakes are serious and cannot be checked', () => {
    const risky = all.filter((x) => x.answers.mistake === 2 && x.answers.check === 2)
    expect(new Set(risky.map((x) => x.result.verdict))).toEqual(new Set(['fix', 'people']))
  })

  it('always gives three reasons and at least one safeguard', () => {
    for (const { result } of all) {
      expect(result.reasons.filter(Boolean)).toHaveLength(3)
      expect(result.safeguards.length).toBeGreaterThan(0)
    }
  })
})

// ============================================================================
// SECTION 4: RESULTS
// Checks that known tasks get the result we expect.
// ============================================================================
describe('results', () => {
  it('places the four examples where a person would expect', () => {
    expect(EXAMPLES.map((e) => evaluate(e.answers).verdict)).toEqual(['agent', 'automation', 'assistant', 'people'])
  })

  it('needs AI once the input is free text, even when the rules are clear', () => {
    expect(verdictFor({ rules: 0, variation: 0, input: 0 })).toBe('automation')
    expect(verdictFor({ rules: 0, variation: 0, input: 1 })).toBe('agent')
  })

  it('says leave it below one hour a week, and not at exactly one hour', () => {
    expect(verdictFor({ perWeek: 1, minutes: 59 })).toBe('leave')
    expect(verdictFor({ perWeek: 1, minutes: 60 })).not.toBe('leave')
  })

  it('works out the hours from volume and time', () => {
    const result = evaluate({ ...base, perWeek: 60, minutes: 10 })
    expect(result.hoursPerWeek).toBe(10)
    expect(result.saved).toEqual([4, 7])
  })

  it('refuses to answer when a question is missing', () => {
    expect(() => evaluate({ perWeek: 5 })).toThrow()
  })
})

// ============================================================================
// SECTION 5: SHARED LINKS
// Checks that links work, and that broken links do no harm.
// ============================================================================
describe('share links', () => {
  it('survives a round trip, including special characters', () => {
    const name = 'Refunds & returns #1 – 50% “fast”'
    expect(fromHash(toHash(name, base))).toEqual({ name, answers: base })
  })

  it.each(['', '#', '#a=1-2-3', '#a=20-5-9-0-0-0-0-0-0-0', '#a=0-5-0-0-0-0-0-0-0-0', '#a=20-5-x-0-0-0-0-0-0-0', '#a=-1-5-0-0-0-0-0-0-0'])(
    'ignores a broken link: %s',
    (hash) => expect(fromHash(hash)).toBeNull(),
  )
})
