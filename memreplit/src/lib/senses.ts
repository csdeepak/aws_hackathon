import type { Card } from './api/types'

export type Sense = 'smell' | 'sound' | 'look' | 'touch' | 'taste'

export interface SenseCue {
  sense: Sense
  /** The words the cue came from: a clause of her translated words, or what the video shows. */
  text: string
  /** said: from her words (translated) · seen: from the video, never presented as something she said. */
  from: 'said' | 'seen'
}

export const SENSE_ORDER: Sense[] = ['smell', 'sound', 'look', 'touch', 'taste']

/** "Smell for…", "Listen for…": how a cook-along prompt reads. */
export const SENSE_PROMPT: Record<Sense, string> = {
  smell: 'Smell for',
  sound: 'Listen for',
  look: 'Look for',
  touch: 'Feel for',
  taste: 'Taste for',
}

// English: the translated meaning of her words. Whole words only, so "hotter" is not "hot pan".
const EN: Record<Sense, RegExp> = {
  smell: /\b(smell\w*|aroma\w*|fragran\w*|scent\w*|raw smell|nutty)\b/i,
  sound: /\b(crackl\w*|splutter\w*|sputter\w*|sizzl\w*|pop(s|ping)?|hiss\w*|sound\w*|noise|quiet\w*|silent)\b/i,
  look: /\b(colou?r\w*|golden|brown\w*|reddish|(turns?|goes|becomes) red|shin(y|e|es)|glossy|bubbl\w*|pool|(turns?|goes|becomes) (white|pink|dark|light|golden|brown)|translucent|transparent|thick\w*|oil (rises|separates|floats))\b/i,
  touch: /\b(soft\w*|crisp\w*|crunch\w*|stick(y|s)?|feel\w*|touch\w*|textur\w*|smooth\w*|dry|firm|tender)\b/i,
  taste: /\b(tast\w*|salt(y|ier)|sour\w*|sweet\w*|spic(y|ier)|hotter|bitter\w*|tangy)\b/i,
}

// Her own words in Telugu or Hindi, for when the translation is too short to carry the sense.
const NATIVE: Record<Sense, RegExp> = {
  smell: /(వాసన|ఘుమ|స్మెల్|సువాసన|खुशबू|महक|सुगंध|गंध)/u,
  sound: /(చిటపట|సౌండ్|శబ్దం|चटक|चटर|आवाज़|आवाज)/u,
  look: /(రంగు|కలర్|ఎర్రగా|బంగారు|గోల్డెన్|रंग|सुनहर)/u,
  touch: /(మెత్తగా|కరకర|గట్టిగా|ముట్టుకు|नरम|कुरकुर|छू)/u,
  taste: /(రుచి|టేస్ట్|కారంగా|పుల్ల|తీపి|स्वाद|तीखा|खट्टा|मीठा)/u,
}

/** Split a sentence into clauses: "It crackles and the smell comes." → "It crackles", "the smell comes". */
function clauses(text: string) {
  return text
    .split(/(?<=[.!?;])\s+|,\s+|\s+(?:and|then|but|or)\s+/i)
    .map((s) => s.replace(/^[\s“"']+|[\s.”"'!?;]+$/g, '').replace(/^(?:she says:\s*)?(?:(?:it(?:'s| is)\s+)?(?:ready|done|stop)\s+when\s+)/i, '').trim())
    .filter((s) => s.length > 2)
}

export const key = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '')

/**
 * The senses she cooks by on this card: smell, sound, look, touch, taste.
 * Only from her words (and their translation), plus what the video plainly shows, marked as seen.
 * Nothing is added from general cooking knowledge.
 */
export function senseCues(card: Card): SenseCue[] {
  const a = card.andaaz
  const english = [a?.from === 'said' ? a.cue : undefined, a?.wordsMeaning, ...(card.quotes ?? []).map((q) => q.translation), card.kind === 'condition' ? card.body : undefined]
    .filter((s): s is string => !!s)
  const native = [a?.words, ...(card.quotes ?? []).map((q) => q.original)].filter((s): s is string => !!s).join(' ')

  const out: SenseCue[] = []
  const seen = new Set<string>()
  const add = (cue: SenseCue) => {
    const k = `${cue.sense}:${key(cue.text)}`
    // Skip repeats, and a shorter clause already inside a longer one of the same sense.
    if (seen.has(k) || out.some((o) => o.sense === cue.sense && key(o.text).includes(key(cue.text)))) return
    seen.add(k)
    out.push(cue)
  }

  for (const sentence of english)
    for (const clause of clauses(sentence))
      for (const sense of SENSE_ORDER) if (EN[sense].test(clause)) add({ sense, text: clause, from: 'said' })

  // A sense heard only in her own language: credit the whole translated sign rather than invent words.
  for (const sense of SENSE_ORDER)
    if (!out.some((c) => c.sense === sense) && NATIVE[sense].test(native)) {
      const text = (a?.from === 'said' && a.wordsMeaning) || card.quotes?.find((q) => NATIVE[sense].test(q.original))?.translation
      if (text) add({ sense, text: clauses(text)[0] ?? text, from: 'said' })
    }

  // A sign read from the video is a look, never a smell or sound, and it is labelled as seen.
  if (a?.from === 'seen' && !out.some((c) => c.sense === 'look')) add({ sense: 'look', text: a.cue, from: 'seen' })

  return out.sort((x, y) => SENSE_ORDER.indexOf(x.sense) - SENSE_ORDER.indexOf(y.sense))
}

/** One spoken line for cook-along: "Listen for: it crackles. Smell for: the smell comes." */
export function senseLine(cues: SenseCue[]) {
  return cues
    .filter((c) => c.from === 'said')
    .map((c) => `${SENSE_PROMPT[c.sense]}: ${c.text.charAt(0).toLowerCase()}${c.text.slice(1)}.`)
    .join(' ')
}
