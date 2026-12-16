// Listens while you talk, and writes the words live.

import { useEffect, useRef, useState } from 'react'
import { addWords, languageOf, MAX_SECONDS, record, toWords } from '../logic/speech'

// 'ending' is the short moment after you tap stop, while the last words come in.
type State = 'off' | 'on' | 'ending'
const PAUSE = 250 // milliseconds to wait before asking again

export function useSpeech(text: string, setText: (text: string) => void, maxLength: number) {
  const [state, setState] = useState<State>('off')
  const [language, setLanguage] = useState('')
  const [problem, setProblem] = useState('')
  const stopping = useRef(false)
  const gone = useRef(false)
  const busy = useRef(false)

  // Leaving the page while talking has to turn the mic off too.
  useEffect(() => {
    gone.current = false
    return () => void (gone.current = true)
  }, [])

  // Keeps sending the sound so far and shows whatever comes back.
  // It sends everything each time, not just the new bit. The model is better with whole
  // sentences, and this lets it fix words it got wrong at the start.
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
      // A TypeError here means nobody answered, so the helper is not running.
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
