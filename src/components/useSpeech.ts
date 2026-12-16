// FILE: useSpeech.ts
// Listens while you talk, and writes the words live.

import { useEffect, useRef, useState } from 'react'
import { addWords, languageOf, MAX_SECONDS, record, toWords } from '../logic/speech'

// ============================================================================
// SECTION 1: WHAT THE SCREEN CAN SEE
// off: not listening. on: listening. ending: writing the last words.
// ============================================================================
type State = 'off' | 'on' | 'ending'
const PAUSE = 250 // A short rest between two looks at the sound, in milliseconds.

export function useSpeech(text: string, setText: (text: string) => void, maxLength: number) {
  const [state, setState] = useState<State>('off')
  const [language, setLanguage] = useState('')
  const [problem, setProblem] = useState('')
  const stopping = useRef(false)
  const gone = useRef(false)
  const busy = useRef(false)

  // --- If people leave this page while talking: turn the microphone off ---
  useEffect(() => {
    gone.current = false
    return () => void (gone.current = true)
  }, [])

  // ============================================================================
  // SECTION 2: LISTEN AND WRITE
  // Again and again, it sends all the sound so far and shows the new words.
  // ============================================================================
  // Why all the sound each time: the model understands a whole sentence better
  // than small pieces, so it can also fix words it got wrong at the start.
  async function start() {
    if (busy.current) return
    busy.current = true
    stopping.current = false
    setProblem('')
    setLanguage('')
    let mic
    try {
      mic = await record()
    } catch {
      busy.current = false
      return setProblem('The microphone is off. Allow it in your browser, or type the task.')
    }
    setState('on')
    const end = Date.now() + MAX_SECONDS * 1000
    let words = ''
    try {
      for (let last = false; !last && !gone.current; ) {
        await new Promise((resolve) => setTimeout(resolve, PAUSE))
        last = stopping.current || Date.now() > end || addWords(text, words).length >= maxLength
        if (last) setState('ending')
        words = await toWords(await mic.soFar())
        if (gone.current) break
        setLanguage(languageOf(words))
        if (words) setText(addWords(text, words).slice(0, maxLength))
      }
      if (!words) setProblem('I did not hear any words. Please try again.')
    } catch (error) {
      // Why TypeError: that is what the browser reports when nobody answers.
      setProblem(
        error instanceof TypeError
          ? 'The speech helper is not running. The README shows how to start it. You can still type.'
          : 'I could not understand that sound. Please try again.',
      )
    }
    mic.close()
    busy.current = false
    setState('off')
  }

  return { state, language, problem, start, stop: () => void (stopping.current = true) }
}
