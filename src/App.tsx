import { useEffect, useRef, useState, type FormEvent } from 'react'
import { EXAMPLES, VERDICTS } from './content'
import { FitMap } from './FitMap'
import { evaluate, position, QUESTIONS, SAVING_SHARE, type Answers, type Question, type Result } from './model'
import { fromHash, MAX_NAME, toHash } from './share'

const START = -1
const RESULT = QUESTIONS.length

const hours = (n: number) => (n >= 10 ? Math.round(n) : Math.round(n * 10) / 10).toLocaleString('en')

export default function App() {
  const [shared] = useState(() => fromHash(window.location.hash))
  const [name, setName] = useState(shared?.name ?? '')
  const [answers, setAnswers] = useState<Answers>(shared?.answers ?? {})
  const [step, setStep] = useState(shared ? RESULT : START)
  const panel = useRef<HTMLElement>(null)
  const firstRender = useRef(true)

  // Why: each step replaces the last one, so keyboard and screen reader users
  // need focus moved to the new heading or they are left nowhere.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    panel.current?.querySelector<HTMLElement>('h1, h2')?.focus({ preventScroll: true })
    // The result starts at the top so phones show where the pin landed, not just the text.
    if (step === RESULT) window.scrollTo(0, 0)
    else panel.current?.scrollIntoView({ block: 'nearest' })
  }, [step])

  // Opening a shared link while the page is already open only changes the hash.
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

  return (
    <div className="page">
      <header>
        <span className="brand">AI Fit Finder</span>
        {step !== START && <button className="link" onClick={restart}>Start again</button>}
      </header>

      <main data-view={result ? 'result' : step === START ? 'start' : 'question'}>
        <FitMap position={position(answers)} verdict={result?.verdict} />
        <section className="panel" ref={panel}>
          {step === START && <Start name={name} setName={setName} onStart={() => setStep(0)} onExample={show} />}
          {step > START && !result && (
            <QuestionStep
              key={step}
              question={QUESTIONS[step]}
              index={step}
              task={name}
              current={answers[QUESTIONS[step].id]}
              onAnswer={answer}
              onBack={() => setStep(step - 1)}
            />
          )}
          {result && <ResultView name={name} result={result} onEdit={() => setStep(0)} />}
        </section>
      </main>

      <footer>
        <p>Your answers stay in your browser. Nothing is sent or saved.</p>
        <p>
          Built by <a href="https://github.com/Krishnanunnikj">Krishnanunni K J</a>
        </p>
      </footer>
    </div>
  )
}

interface StartProps {
  name: string
  setName: (name: string) => void
  onStart: () => void
  onExample: (name: string, answers: Answers) => void
}

function Start({ name, setName, onStart, onExample }: StartProps) {
  function submit(e: FormEvent) {
    e.preventDefault()
    onStart()
  }
  return (
    <div className="step">
      <h1 tabIndex={-1}>Does this task really need AI?</h1>
      <p className="lead">
        Answer ten quick questions about one task at work. The map shows whether it needs AI, simple
        automation, or just a better process.
      </p>
      <form onSubmit={submit}>
        <label htmlFor="task">Which task do you want to check?</label>
        <div className="row">
          <input
            id="task" type="text" value={name} required maxLength={MAX_NAME} autoComplete="off"
            placeholder="Replying to customer emails" onChange={(e) => setName(e.target.value)}
          />
          <button className="primary">Start</button>
        </div>
      </form>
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

interface QuestionProps {
  question: Question
  index: number
  task: string
  current?: number
  onAnswer: (value: number) => void
  onBack: () => void
}

function QuestionStep({ question, index, task, current, onAnswer, onBack }: QuestionProps) {
  return (
    <div className="step">
      <p className="progress">
        <progress value={index} max={QUESTIONS.length} aria-hidden="true" />
        Question {index + 1} of {QUESTIONS.length} <span className="task">{task}</span>
      </p>
      <h2 className="title" tabIndex={-1}>{question.title}</h2>
      <p className="lead">{question.help}</p>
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

function NumberInput({ question, current, onAnswer }: {
  question: Extract<Question, { kind: 'number' }>
  current?: number
  onAnswer: (value: number) => void
}) {
  const [value, setValue] = useState(current?.toString() ?? '')
  function submit(e: FormEvent) {
    e.preventDefault()
    onAnswer(Number(value))
  }
  return (
    <form onSubmit={submit}>
      <div className="picks">
        {question.picks.map((n) => (
          <button type="button" key={n} aria-pressed={value === String(n)} onClick={() => setValue(String(n))}>{n}</button>
        ))}
      </div>
      <div className="row">
        <label className="number">
          <input
            type="number" inputMode="numeric" min={1} max={question.max} step={1} required
            value={value} onChange={(e) => setValue(e.target.value)}
          />
          {question.unit}
        </label>
        <button className="primary">Next</button>
      </div>
    </form>
  )
}

function ResultView({ name, result, onEdit }: { name: string; result: Result; onEdit: () => void }) {
  const { verdict, saved, hoursPerWeek } = result
  const text = VERDICTS[verdict]
  const [low, high] = SAVING_SHARE[verdict]
  return (
    <article className="step result" key={verdict + name}>
      <p className="task">{name || 'Your task'}</p>
      <h2 className="title" tabIndex={-1}>{text.headline}</h2>
      <p className="lead">{text.summary}</p>

      <div className="hours">
        {high > 0 ? (
          <>
            <p className="figure">{hours(saved[0])} to {hours(saved[1])} hours a week</p>
            <p>
              Rough estimate of the time you could free up. You spend about {hours(hoursPerWeek)} hours a week now,
              and this assumes {low * 100}% to {high * 100}% of it goes away. Test it before you promise it.
            </p>
          </>
        ) : (
          <>
            <p className="figure">{hours(hoursPerWeek)} hours a week</p>
            <p>This is what the task takes today. A tool would not safely save time on it yet.</p>
          </>
        )}
      </div>

      <h3>Why the pin landed here</h3>
      <ul>{result.reasons.map((r) => <li key={r}>{r}</li>)}</ul>

      <h3>What to do first</h3>
      <ol>{text.steps.map((s) => <li key={s}>{s}</li>)}</ol>

      <h3>Stay safe</h3>
      <ul>{result.safeguards.map((s) => <li key={s}>{s}</li>)}</ul>

      <div className="actions">
        <CopyLink />
        <button onClick={() => window.print()}>Print</button>
        <button onClick={onEdit}>Change answers</button>
      </div>
      <p className="small">The link contains your task name and answers. Anyone you give it to can see them.</p>
    </article>
  )
}

function CopyLink() {
  const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle')
  async function copy() {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setStatus('copied')
    } catch {
      setStatus('failed')
    }
  }
  return (
    <button className="primary" onClick={copy} aria-live="polite">
      {{ idle: 'Copy link to result', copied: 'Link copied', failed: 'Copy it from the address bar' }[status]}
    </button>
  )
}
