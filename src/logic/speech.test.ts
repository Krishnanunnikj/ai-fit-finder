// FILE: speech.test.ts
// Automatic checks for the voice part. Run them with: npm test

import { afterEach, describe, expect, it, vi } from 'vitest'
import { addWords, languageOf, toWav, toWords } from './speech'

afterEach(() => vi.unstubAllGlobals())

// ============================================================================
// SECTION 1: LANGUAGES
// ============================================================================
describe('language name', () => {
  it('knows each language by its letters', () => {
    const tests = {
      'ഉപഭോക്താക്കളുടെ ഇമെയിലുകൾ': 'Malayalam', 'வாடிக்கையாளர் மின்னஞ்சல்': 'Tamil', 'కస్టమర్ ఇమెయిల్': 'Telugu',
      'ಗ್ರಾಹಕರ ಇಮೇಲ್': 'Kannada', 'ગ્રાહક ઇમેઇલ': 'Gujarati', 'ਗਾਹਕ ਈਮੇਲ': 'Punjabi', 'ଗ୍ରାହକ ଇମେଲ': 'Odia',
      'গ্রাহকের ইমেল': 'Bengali', 'গ্ৰাহকৰ ইমেইল': 'Assamese', 'ᱥᱟᱱᱛᱟᱲᱤ': 'Santali', 'ꯃꯤꯇꯩ': 'Manipuri',
      'گاہک ای میل': 'Urdu or Kashmiri', 'ग्राहक ईमेल': 'Hindi or a similar language', 'customer emails': 'English', '': '',
    }
    for (const [words, name] of Object.entries(tests)) expect(languageOf(words)).toBe(name)
  })
  it('is not confused by English words inside a sentence', () => {
    expect(languageOf('customer support emails ന് മറുപടി')).toBe('Malayalam')
  })
})

// ============================================================================
// SECTION 2: THE SOUND FILE
// ============================================================================
describe('sound file', () => {
  it('has a correct note and keeps loud sound inside the limits', async () => {
    const view = new DataView(await toWav(new Float32Array([0, 1, -1, 5])).arrayBuffer())
    expect(view.byteLength).toBe(52)
    expect(view.getUint32(24, true)).toBe(16000)
    expect(view.getUint32(40, true)).toBe(8)
    expect([0, 1, 2, 3].map((i) => view.getInt16(44 + i * 2, true))).toEqual([0, 32767, -32767, 32767])
  })
})

// ============================================================================
// SECTION 3: THE WORDS
// ============================================================================
describe('words', () => {
  it('come after typed text and start with a capital letter', () => {
    expect(addWords('', 'reply to emails')).toBe('Reply to emails')
    expect(addWords('Reply to ', 'emails')).toBe('Reply to emails')
    expect(addWords('', 'ईमेल')).toBe('ईमेल')
    expect(addWords('', '')).toBe('')
  })
  it('come from the helper, and a problem is reported', async () => {
    vi.stubGlobal('fetch', async () => Response.json({ text: 'ईमेल' }))
    expect(await toWords(new Blob())).toBe('ईमेल')
    vi.stubGlobal('fetch', async () => Response.json({}, { status: 500 }))
    await expect(toWords(new Blob())).rejects.toThrow()
  })
})
