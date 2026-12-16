// FILE: questions.ts
// The ten questions the app asks. Only words live here, no maths.

// ============================================================================
// SECTION 1: NAMES AND SHAPES
// The name of every question, and what a question and its answers look like.
// ============================================================================
export type ChoiceId =
  | 'rules' | 'input' | 'variation' | 'consistency' | 'mistake' | 'check' | 'examples' | 'privacy'
export type NumberId = 'perWeek' | 'minutes'
export type Answers = Partial<Record<ChoiceId | NumberId, number>>

interface Option {
  label: string
  /** How this answer moves the pin, shown on the result page. */
  note: string
}
export type Question =
  | { id: NumberId; kind: 'number'; title: string; help: string; unit: string; max: number; picks: number[] }
  | { id: ChoiceId; kind: 'choice'; title: string; help: string; options: Option[] }

// ============================================================================
// SECTION 2: THE TEN QUESTIONS
// The words people see. They are asked in this order.
// To change the wording, edit it here. If you add or remove an answer,
// also update its score in scoring.ts.
// ============================================================================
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
