// FILE: QuestionScreen.tsx
// Shows one question at a time.

import { useRef, useState, type FormEvent } from 'react'
import { QUESTIONS, type Question } from '../logic/questions'
import { shake } from './shake'

// ============================================================================
// SECTION 1: WHAT THIS SCREEN NEEDS
// The app hands these to the screen.
// ============================================================================
interface QuestionProps {
  question: Question
  index: number
  task: string
  current?: number
  onAnswer: (value: number) => void
  onBack: () => void
}

// ============================================================================
// SECTION 2: THE SCREEN
// ============================================================================
export function QuestionScreen({ question, index, task, current, onAnswer, onBack }: QuestionProps) {
  return (
    <div className="step">
      {/* How far along we are */}
      <p className="progress">
        <progress value={index} max={QUESTIONS.length} aria-hidden="true" />
        Question {index + 1} of {QUESTIONS.length} <span className="task">{task}</span>
      </p>
      {/* The question */}
      <h1 className="title" tabIndex={-1}>{question.title}</h1>
      <p className="lead">{question.help}</p>
      {/* The answers: a number box, or a list of buttons */}
      {question.kind === 'number' ? (
        <NumberInput question={question} current={current} onAnswer={onAnswer} />
      ) : (
        <ul className="options">
          {question.options.map((option, i) => (
            <li key={option.label}>
              <button aria-pressed={current === i} onClick={() => onAnswer(i)}>{option.label}</button>
            </li>
          ))}
        </ul>
      )}
      <button className="link" onClick={onBack}>Back</button>
    </div>
  )
}

// ============================================================================
// SECTION 3: THE NUMBER BOX
// Used by the first two questions. People tap a number or type their own.
// ============================================================================
function NumberInput({ question, current, onAnswer }: {
  question: Extract<Question, { kind: 'number' }>
  current?: number
  onAnswer: (value: number) => void
}) {
  const [value, setValue] = useState(current?.toString() ?? '')
  const box = useRef<HTMLInputElement>(null)
  const [tried, setTried] = useState(false)
  const number = Number(value)
  const ok = Number.isInteger(number) && number >= 1 && number <= question.max
  const wrong = tried && !ok

  function submit(e: FormEvent) {
    e.preventDefault()
    setTried(true)
    if (ok) onAnswer(number)
    else shake(box.current)
  }
  return (
    <form onSubmit={submit} noValidate>
      <div className="picks">
        {question.picks.map((n) => (
          <button type="button" key={n} aria-pressed={value === String(n)} onClick={() => setValue(String(n))}>{n}</button>
        ))}
      </div>
      <div className="row">
        <label className="number">
          <input
            ref={box} type="number" inputMode="numeric" min={1} max={question.max} step={1} required
            value={value} onChange={(e) => setValue(e.target.value)}
            aria-invalid={wrong} aria-describedby={wrong ? 'number-error' : undefined}
          />
          {question.unit}
        </label>
        <button className="primary">Next</button>
      </div>
      {wrong && (
        <p className="error" id="number-error" role="alert">
          Type a whole number from 1 to {question.max.toLocaleString('en')}.
        </p>
      )}
    </form>
  )
}
