// FILE: speech.ts
// Records your voice, and asks the speech helper on this computer for the words.

import LANGUAGES from '../../speech/languages.json'

export { LANGUAGES }

// ============================================================================
// SECTION 1: SETTINGS
// ============================================================================
const HELPER = 'http://127.0.0.1:8756/transcribe'
const RATE = 16000 // The model listens to 16,000 sound points a second.
export const MAX_SECONDS = 30

// ============================================================================
// SECTION 2: RECORD
// Opens the microphone. Call stop() to close it and get the sound.
// ============================================================================
export async function record() {
  const mic = await navigator.mediaDevices.getUserMedia({ audio: true })
  const recorder = new MediaRecorder(mic)
  const parts: Blob[] = []
  recorder.ondataavailable = (e) => parts.push(e.data)
  recorder.start()

  return async function stop() {
    const done = new Promise((resolve) => (recorder.onstop = resolve))
    recorder.stop()
    await done
    // Why: this turns off the microphone light in the browser.
    mic.getTracks().forEach((track) => track.stop())
    const context = new AudioContext({ sampleRate: RATE })
    try {
      const sound = await context.decodeAudioData(await new Blob(parts).arrayBuffer())
      return toWav(sound.getChannelData(0))
    } finally {
      void context.close()
    }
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
export async function toWords(sound: Blob, language: string): Promise<string> {
  const answer = await fetch(`${HELPER}?language=${language}`, {
    method: 'POST',
    headers: { 'Content-Type': 'audio/wav' },
    body: sound,
  })
  if (!answer.ok) throw new Error('The helper could not read the sound')
  const { text } = await answer.json()
  return text.charAt(0).toUpperCase() + text.slice(1)
}
