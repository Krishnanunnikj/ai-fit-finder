// FILE: StartScreen.tsx
// The first page. People type a task, or open a finished example.

import { useRef, useState, type FormEvent } from 'react'
import { EXAMPLES } from '../content/results'
import type { Answers } from '../logic/questions'
import { MAX_NAME } from '../logic/share'
import { shake } from './shake'
import { SpeakButton } from './SpeakButton'

// ============================================================================
// SECTION 1: WHAT THIS SCREEN NEEDS
// The app hands these to the screen.
// ============================================================================
interface StartProps {
  name: string
  setName: (name: string) => void
  onStart: () => void
  onExample: (name: string, answers: Answers) => void
}

// ============================================================================
// SECTION 2: THE SCREEN
// ============================================================================
export function StartScreen({ name, setName, onStart, onExample }: StartProps) {
  const box = useRef<HTMLInputElement>(null)
  const [tried, setTried] = useState(false)
  const wrong = tried && !name.trim()

  function submit(e: FormEvent) {
    e.preventDefault()
    setTried(true)
    if (name.trim()) onStart()
    else shake(box.current)
  }
  return (
    <div className="step">
      {/* Title and short explanation */}
      <h1 tabIndex={-1}>Does this task really need AI?</h1>
      <p className="lead">
        Answer ten quick questions about one task at work. The map shows whether it needs AI, simple
        automation, or just a better process.
      </p>
      {/* The box where people type their task */}
      <form onSubmit={submit} noValidate>
        <label htmlFor="task">Which task do you want to check?</label>
        <div className="row">
          <input
            ref={box} id="task" type="text" value={name} required maxLength={MAX_NAME} autoComplete="off"
            placeholder="Replying to customer emails" onChange={(e) => setName(e.target.value)}
            aria-invalid={wrong} aria-describedby={wrong ? 'task-error' : undefined}
          />
          <button className="primary">Start</button>
        </div>
        {wrong && <p className="error" id="task-error" role="alert">Type the name of a task first.</p>}
        {/* Or say the task. People can still fix the words before they press Start */}
        <SpeakButton
          onWords={(text) => {
            setName(text.slice(0, MAX_NAME))
            box.current?.focus()
          }}
        />
      </form>
      {/* Links to finished examples */}
      <div className="examples">
        <h2>Or see a finished example</h2>
        <ul>
          {EXAMPLES.map((e) => (
            <li key={e.name}><button onClick={() => onExample(e.name, e.answers)}>{e.name}</button></li>
          ))}
        </ul>
      </div>
    </div>
  )
}
