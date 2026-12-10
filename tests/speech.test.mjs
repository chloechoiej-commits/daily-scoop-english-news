import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

// speech.ts is TypeScript; test its pure helpers by stripping types with a tiny transform.
const src = readFileSync(new URL('../src/speech.ts', import.meta.url), 'utf8')
const js = src
  .replace(/export type [^\n]+\n/g, '')
  .replace(/: \{ id: Accent; lang: string; label: string; en: string \}\[\]/, '')
  .replace(/\(timeout = 1500\): Promise<SpeechSynthesisVoice\[\]>/, '(timeout = 1500)')
  .replace(/\(lang: string\)/g, '(lang)')
  .replace(/\(voices: SpeechSynthesisVoice\[\], lang: string\): SpeechSynthesisVoice \| null/, '(voices, lang)')
  .replace(/\(v: SpeechSynthesisVoice\)/g, '(v)')
  .replace(/\(paragraph: string\): string\[\]/, '(paragraph)')
  .replace(/export function readAloud[\s\S]*$/, '')
const mod = await import('data:text/javascript,' + encodeURIComponent(js))

const v = (name, lang, localService = true) => ({ name, lang, localService })
const voices = [v('Alex', 'en-US'), v('Google US English', 'en-US', false), v('Zarvox', 'en-US'), v('Daniel', 'en-GB'), v('Microsoft Natasha Online (Natural)', 'en-AU', false), v('Karen', 'en_AU')]

test('picks a natural voice for each accent and skips novelty voices', () => {
  assert.equal(mod.pickVoice(voices, 'en-US').name, 'Google US English')
  assert.equal(mod.pickVoice(voices, 'en-GB').name, 'Daniel')
  assert.equal(mod.pickVoice(voices, 'en-AU').name, 'Microsoft Natasha Online (Natural)')
  assert.equal(mod.pickVoice([v('Zarvox', 'en-US')], 'en-US'), null)
  assert.equal(mod.pickVoice(voices, 'en-IN'), null)
})

test('splits paragraphs into short sentences without losing text', () => {
  const p = 'Scientists found a snake. It rolls like a wheel! Why? “Because it is scared,” she said. no end'
  const parts = mod.sentencesOf(p)
  assert.equal(parts.length, 5)
  assert.equal(parts.join(' '), p)
  assert.equal(mod.ACCENTS.map(a => a.lang).join(), 'en-US,en-GB,en-AU')
})
