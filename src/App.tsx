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

// -1 is the first page, 0 to 9 are the questions, and after that comes the result.
const START = -1
const RESULT = QUESTIONS.length

export default function App() {
  const [shared] = useState(() => fromHash(window.location.hash))
  const [name, setName] = useState(shared?.name ?? '')
  const [answers, setAnswers] = useState<Answers>(shared?.answers ?? {})
  const [step, setStep] = useState(shared ? RESULT : START)
  const panel = useRef<HTMLElement>(null)
  const firstRender = useRef(true)

  // Each step replaces the one before it. Without this, people using a keyboard or
  // a screen reader would be left nowhere, so move them to the new heading.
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

  // If the page is already open, a shared link only changes the part after the #,
  // and the page does not reload. So watch for that.
  useEffect(() => {
    const onHash = () => {
      const link = fromHash(window.location.hash)
      if (link) show(link.name, link.answers)
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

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

  const result = step === RESULT ? evaluate(answers) : null
  // The example numbers are made up, so the result page has to say so.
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
