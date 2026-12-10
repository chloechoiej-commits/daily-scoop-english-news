// Read-aloud with the browser's built-in speech (Web Speech API). Nothing is sent to this site's servers.

export type Accent = 'us' | 'gb' | 'au'
export const ACCENTS: { id: Accent; lang: string; label: string; en: string }[] = [
  { id: 'us', lang: 'en-US', label: '미국식', en: 'American' },
  { id: 'gb', lang: 'en-GB', label: '영국식', en: 'British' },
  { id: 'au', lang: 'en-AU', label: '호주식', en: 'Australian' },
]

export const speechSupported = () => typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window

/** Voices load asynchronously in some browsers. */
export function loadVoices(timeout = 1500): Promise<SpeechSynthesisVoice[]> {
  if (!speechSupported()) return Promise.resolve([])
  const now = speechSynthesis.getVoices()
  if (now.length) return Promise.resolve(now)
  return new Promise(resolve => {
    const done = () => { speechSynthesis.removeEventListener('voiceschanged', done); resolve(speechSynthesis.getVoices()) }
    speechSynthesis.addEventListener('voiceschanged', done)
    setTimeout(done, timeout)
  })
}

const norm = (lang: string) => lang.replace('_', '-').toLowerCase()
// Novelty voices on macOS that are poor for learners.
const novelty = /bells|boing|bubbles|cellos|deranged|good news|bad news|hysterical|jester|organ|superstar|trinoids|whisper|wobble|zarvox|albert|bahh|fred|junior|ralph|kathy|grandpa|grandma|rocko|shelley|flo|eddy|reed|sandy/i

/** Best voice for an accent: exact locale, preferring natural/online voices. Null if the device has none. */
export function pickVoice(voices: SpeechSynthesisVoice[], lang: string): SpeechSynthesisVoice | null {
  const matches = voices.filter(v => norm(v.lang) === norm(lang) && !novelty.test(v.name))
  const score = (v: SpeechSynthesisVoice) => (/natural|neural|online|enhanced|premium/i.test(v.name) ? 4 : 0) + (/google/i.test(v.name) ? 3 : 0) + (v.localService ? 0 : 1)
  return matches.sort((a, b) => score(b) - score(a))[0] || null
}

/** Splits a paragraph into sentences so each utterance stays short (Chrome stops long ones). */
export function sentencesOf(paragraph: string): string[] {
  const parts = paragraph.match(/[^.!?]+[.!?]+["”’)]*\s*|[^.!?]+$/g) || [paragraph]
  return parts.map(s => s.trim()).filter(Boolean)
}

export type Reader = { pause(): void; resume(): void; stop(): void }

/**
 * Reads the title and paragraphs in order. `onParagraph(-1)` = title; `onEnd` fires after the last sentence
 * or when stopped.
 */
export function readAloud(title: string, paragraphs: string[], voice: SpeechSynthesisVoice | null, lang: string, rate: number, onParagraph: (i: number) => void, onEnd: () => void): Reader {
  speechSynthesis.cancel()
  const queue: { text: string; paragraph: number }[] = [
    ...sentencesOf(title).map(text => ({ text, paragraph: -1 })),
    ...paragraphs.flatMap((p, i) => sentencesOf(p).map(text => ({ text, paragraph: i }))),
  ]
  let index = 0
  let stopped = false
  const next = () => {
    if (stopped) return
    if (index >= queue.length) { onEnd(); return }
    const item = queue[index++]
    const u = new SpeechSynthesisUtterance(item.text)
    u.lang = voice?.lang || lang
    if (voice) u.voice = voice
    u.rate = rate
    u.onstart = () => onParagraph(item.paragraph)
    u.onend = next
    u.onerror = e => { if (e.error === 'interrupted' || e.error === 'canceled') return; next() }
    speechSynthesis.speak(u)
  }
  next()
  return {
    pause: () => speechSynthesis.pause(),
    resume: () => speechSynthesis.resume(),
    stop: () => { stopped = true; speechSynthesis.cancel(); onEnd() },
  }
}
