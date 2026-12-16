// FILE: App.tsx
// The control room. It remembers the answers and decides which screen to show.

import { useEffect, useRef, useState } from 'react'
import { FitMap } from './components/FitMap'
import { QuestionScreen } from './components/QuestionScreen'
import { ResultScreen } from './components/ResultScreen'
import { StartScreen } from './components/StartScreen'
import { ThemeButton } from './components/ThemeButton'
import { EXAMPLES } from './content/results'
import { QUESTIONS, type Answers } from './logic/questions'
import { evaluate, position } from './logic/scoring'
import { fromHash, toHash } from './logic/share'

// ============================================================================
// SECTION 1: STEP NUMBERS
// Step -1 is the first page. Steps 0 to 9 are the questions. Step 10 is the result.
// ============================================================================
const START = -1
const RESULT = QUESTIONS.length

// ============================================================================
// SECTION 2: THE APP
// ============================================================================
export default function App() {
  // --- What the app remembers: the task, the answers and the current step ---
  const [shared] = useState(() => fromHash(window.location.hash))
  const [name, setName] = useState(shared?.name ?? '')
  const [answers, setAnswers] = useState<Answers>(shared?.answers ?? {})
  const [step, setStep] = useState(shared ? RESULT : START)
  const panel = useRef<HTMLElement>(null)
  const firstRender = useRef(true)

  // --- When the step changes: move to the new heading ---
  // Why: each step replaces the last one, so keyboard and screen reader users
  // need focus moved to the new heading or they are left nowhere.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    panel.current?.querySelector<HTMLElement>('h1')?.focus({ preventScroll: true })
    // The result starts at the top so phones show where the pin landed, not just the text.
    if (step === RESULT) window.scrollTo(0, 0)
    else panel.current?.scrollIntoView({ block: 'nearest' })
  }, [step])

  // --- When a shared link is opened: show its result ---
  // Opening a shared link while the page is already open only changes the hash.
  useEffect(() => {
    const onHash = () => {
      const link = fromHash(window.location.hash)
      if (link) show(link.name, link.answers)
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  // --- Actions: show a result, save one answer, start again ---
  function show(newName: string, newAnswers: Answers) {
    setName(newName)
    setAnswers(newAnswers)
    setStep(RESULT)
    history.replaceState(null, '', toHash(newName, newAnswers))
  }

  function answer(value: number) {
    const next = { ...answers, [QUESTIONS[step].id]: value }
    if (step + 1 === RESULT) return show(name, next)
    setAnswers(next)
    setStep(step + 1)
  }

  function restart() {
    setName('')
    setAnswers({})
    setStep(START)
    history.replaceState(null, '', window.location.pathname)
  }

  // --- What people see: top bar, map, current screen, bottom bar ---
  const result = step === RESULT ? evaluate(answers) : null
  // Why: example numbers are made up, so the result page must say it is an example.
  const isExample = EXAMPLES.some((e) => toHash(e.name, e.answers) === toHash(name, answers))

  return (
    <div className="page">
      <header>
        <span className="brand">AI Fit Finder</span>
        <div className="top-buttons">
          {step !== START && <button className="link" onClick={restart}>Start again</button>}
          <ThemeButton />
        </div>
      </header>

      <main data-view={result ? 'result' : step === START ? 'start' : 'question'}>
        <FitMap position={position(answers)} verdict={result?.verdict} />
        <section className="panel" ref={panel}>
          {step === START && <StartScreen name={name} setName={setName} onStart={() => setStep(0)} onExample={show} />}
          {step > START && !result && (
            <QuestionScreen
              key={step}
              question={QUESTIONS[step]}
              index={step}
              task={name}
              current={answers[QUESTIONS[step].id]}
              onAnswer={answer}
              onBack={() => setStep(step - 1)}
            />
          )}
          {result && <ResultScreen name={name} isExample={isExample} result={result} onEdit={() => setStep(0)} />}
        </section>
      </main>

      <footer>
        <p>Your answers stay in your browser. They are never sent or saved.</p>
        <p>
          Built by <a href="https://github.com/Krishnanunnikj">Krishnanunni K J</a>
        </p>
      </footer>
    </div>
  )
}
