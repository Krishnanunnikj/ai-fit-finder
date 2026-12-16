// FILE: speech.test.ts
// Automatic checks for the voice part. Run them with: npm test

import { afterEach, describe, expect, it, vi } from 'vitest'
import { LANGUAGES, toWav, toWords } from './speech'

afterEach(() => vi.unstubAllGlobals())

// ============================================================================
// SECTION 1: LANGUAGES
// ============================================================================
describe('languages', () => {
  it('has the 22 official Indian languages and English, once each', () => {
    expect(new Set(LANGUAGES.map((l) => l.code)).size).toBe(23)
    expect(LANGUAGES).toHaveLength(23)
    expect(LANGUAGES.every((l) => l.name && l.own)).toBe(true)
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
  it('starts with a capital letter and leaves Indian scripts alone', async () => {
    for (const [heard, shown] of [['reply to emails', 'Reply to emails'], ['ईमेल', 'ईमेल'], ['', '']]) {
      vi.stubGlobal('fetch', async () => Response.json({ text: heard }))
      expect(await toWords(new Blob(), 'en')).toBe(shown)
    }
  })
  it('reports a problem in the helper', async () => {
    vi.stubGlobal('fetch', async () => Response.json({}, { status: 500 }))
    await expect(toWords(new Blob(), 'en')).rejects.toThrow()
  })
})
