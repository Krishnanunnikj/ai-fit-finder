// FILE: speech.ts
// Records your voice, and asks the speech helper on this computer for the words.

// ============================================================================
// SECTION 1: SETTINGS
// ============================================================================
const HELPER = 'http://127.0.0.1:8756/transcribe'
const RATE = 16000 // The model listens to 16,000 sound points a second.
export const MAX_SECONDS = 30

// ============================================================================
// SECTION 2: RECORD
// Opens the microphone. soFar() gives all the sound up to now. close() ends it.
// ============================================================================
export async function record() {
  const mic = await navigator.mediaDevices.getUserMedia({ audio: true })
  const recorder = new MediaRecorder(mic)
  const parts: Blob[] = []
  recorder.ondataavailable = (e) => parts.push(e.data)
  recorder.start()

  return {
    async soFar() {
      const ready = new Promise((resolve) => recorder.addEventListener('dataavailable', resolve, { once: true }))
      recorder.requestData()
      await ready
      const context = new OfflineAudioContext(1, 1, RATE)
      const sound = await context.decodeAudioData(await new Blob(parts).arrayBuffer())
      return toWav(sound.getChannelData(0))
    },
    close() {
      recorder.stop()
      // Why: this turns off the microphone light in the browser.
      mic.getTracks().forEach((track) => track.stop())
    },
  }
}

// ============================================================================
// SECTION 3: MAKE A WAV FILE
// A WAV file is a short note about the sound (44 bytes), then the sound itself.
// ============================================================================
export function toWav(samples: Float32Array) {
  const view = new DataView(new ArrayBuffer(44 + samples.length * 2))
  const word = (at: number, text: string) => [...text].forEach((c, i) => view.setUint8(at + i, c.charCodeAt(0)))
  word(0, 'RIFF')
  view.setUint32(4, 36 + samples.length * 2, true)
  word(8, 'WAVEfmt ')
  view.setUint32(16, 16, true)
  view.setUint16(20, 1, true) // plain sound, not squeezed
  view.setUint16(22, 1, true) // one channel
  view.setUint32(24, RATE, true)
  view.setUint32(28, RATE * 2, true)
  view.setUint16(32, 2, true)
  view.setUint16(34, 16, true)
  word(36, 'data')
  view.setUint32(40, samples.length * 2, true)
  samples.forEach((s, i) => view.setInt16(44 + i * 2, Math.max(-1, Math.min(1, s)) * 32767, true))
  return new Blob([view.buffer], { type: 'audio/wav' })
}

// ============================================================================
// SECTION 4: ASK FOR THE WORDS
// ============================================================================
export async function toWords(sound: Blob): Promise<string> {
  const answer = await fetch(HELPER, {
    method: 'POST',
    headers: { 'Content-Type': 'audio/wav' },
    body: sound,
  })
  if (!answer.ok) throw new Error('The helper could not read the sound')
  return (await answer.json()).text
}

/** Puts the spoken words after anything that was already typed. */
export function addWords(typed: string, words: string) {
  const text = [typed.trim(), words].filter(Boolean).join(' ')
  return text.charAt(0).toUpperCase() + text.slice(1)
}

// ============================================================================
// SECTION 5: NAME THE LANGUAGE
// The model does not say which language it heard, but the letters tell us.
// ============================================================================
// Why some names are not exact: Hindi, Marathi and others share the same letters.
const LETTERS: [RegExp, string][] = [
  [/[\u0D00-\u0D7F]/g, 'Malayalam'],
  [/[\u0B80-\u0BFF]/g, 'Tamil'],
  [/[\u0C00-\u0C7F]/g, 'Telugu'],
  [/[\u0C80-\u0CFF]/g, 'Kannada'],
  [/[\u0A80-\u0AFF]/g, 'Gujarati'],
  [/[\u0A00-\u0A7F]/g, 'Punjabi'],
  [/[\u0B00-\u0B7F]/g, 'Odia'],
  [/[\u0980-\u09FF]/g, 'Bengali'],
  [/[\u1C50-\u1C7F]/g, 'Santali'],
  [/[\uABC0-\uABFF\uAAE0-\uAAFF]/g, 'Manipuri'],
  [/[\u0600-\u06FF]/g, 'Urdu or Kashmiri'],
  [/[\u0900-\u097F]/g, 'Hindi or a similar language'],
]

export function languageOf(words: string) {
  const counts = LETTERS.map(([letters, name]) => ({ name, count: words.match(letters)?.length ?? 0 }))
  const most = counts.reduce((a, b) => (b.count > a.count ? b : a))
  // Why English comes last: people mix English words into every language.
  if (!most.count) return words ? 'English' : ''
  // These two letters are used in Assamese, but not in Bengali.
  return most.name === 'Bengali' && /[\u09F0\u09F1]/.test(words) ? 'Assamese' : most.name
}
