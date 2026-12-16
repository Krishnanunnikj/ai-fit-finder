// FILE: SpeakButton.tsx
// Lets people say the task instead of typing it.

import { useEffect, useRef, useState } from 'react'
import { LANGUAGES, MAX_SECONDS, record, toWords } from '../logic/speech'

// ============================================================================
// SECTION 1: ICONS AND WORDS
// What the button shows at each moment.
// ============================================================================
const MIC = 'M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3ZM5 11a7 7 0 0 0 14 0M12 18v3'
const STOP = 'M7 7h10v10H7Z'
const WAIT = 'M5 12h.01M12 12h.01M19 12h.01'
const LOOK = {
  idle: { icon: MIC, text: 'Speak' },
  listening: { icon: STOP, text: 'Tap to stop' },
  writing: { icon: WAIT, text: 'Writing...' },
}

// ============================================================================
// SECTION 2: THE FIRST LANGUAGE
// Last time's choice, or the language of the browser, or English.
// ============================================================================
function firstLanguage() {
  let saved: string | null = null
  // Why try: some browsers block storage. The button must still work there.
  try {
    saved = localStorage.getItem('speech-language')
  } catch {
    // Nothing was saved.
  }
  const wanted = [saved, navigator.language.split('-')[0]]
  return wanted.find((code) => LANGUAGES.some((l) => l.code === code)) ?? 'en'
}

// ============================================================================
// SECTION 3: THE BUTTON
// ============================================================================
export function SpeakButton({ onWords }: { onWords: (text: string) => void }) {
  const [language, setLanguage] = useState(firstLanguage)
  const [state, setState] = useState<keyof typeof LOOK>('idle')
  const [problem, setProblem] = useState('')
  const stop = useRef<(() => Promise<Blob>) | null>(null)
  const timer = useRef(0)
  const gone = useRef(false)

  // --- If people leave this page while talking: turn the microphone off ---
  useEffect(() => {
    gone.current = false
    return () => {
      gone.current = true
      clearTimeout(timer.current)
      stop.current?.().catch(() => {})
      stop.current = null
    }
  }, [])

  function choose(code: string) {
    setLanguage(code)
    try {
      localStorage.setItem('speech-language', code)
    } catch {
      // The choice is simply forgotten when the page closes.
    }
  }

  // --- First tap: start listening ---
  async function start() {
    setProblem('')
    try {
      stop.current = await record()
    } catch {
      return setProblem('The microphone is off. Allow it in your browser, or type the task.')
    }
    if (gone.current) return void stop.current()
    setState('listening')
    timer.current = window.setTimeout(finish, MAX_SECONDS * 1000)
  }

  // --- Second tap: stop, and turn the sound into words ---
  async function finish() {
    clearTimeout(timer.current)
    const getSound = stop.current
    stop.current = null
    if (!getSound) return
    setState('writing')
    try {
      const words = await toWords(await getSound(), language)
      if (gone.current) return
      if (words) onWords(words)
      else setProblem('I did not hear any words. Please try again.')
    } catch (error) {
      // Why TypeError: that is what the browser reports when nobody answers.
      setProblem(
        error instanceof TypeError
          ? 'The speech helper is not running. The README shows how to start it. You can still type.'
          : 'I could not understand that sound. Please try again.',
      )
    }
    setState('idle')
  }

  return (
    <div className="speak">
      {/* The language list */}
      <label htmlFor="language">Or say it in</label>
      <select id="language" value={language} disabled={state !== 'idle'} onChange={(e) => choose(e.target.value)}>
        {LANGUAGES.map((l) => (
          <option key={l.code} value={l.code}>{l.own === l.name ? l.name : `${l.name} (${l.own})`}</option>
        ))}
      </select>
      {/* The microphone button */}
      <button
        type="button" className="mic" data-state={state} disabled={state === 'writing'}
        onClick={state === 'listening' ? finish : start}
      >
        <svg
          key={state} className="swap" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"
          fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"
        >
          <path d={LOOK[state].icon} />
        </svg>
        <span aria-live="polite">{LOOK[state].text}</span>
      </button>
      {problem && <p className="error" role="alert">{problem}</p>}
    </div>
  )
}
