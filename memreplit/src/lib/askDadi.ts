import type { Card } from './api/types'
import { quantityText } from './format'

/** Cards worth asking her about: an amount nobody has confirmed, or a sign with no measurement. */
export function needsAsking(card: Card): boolean {
  if (card.quantity) return card.quantity.status !== 'confirmed'
  return !!card.andaaz
}

/**
 * A short, kind question for her, ready to send on WhatsApp. Built only from the card:
 * her own words in her own script, never an amount we made up. Asks for a voice note,
 * because her voice is what the app keeps.
 */
export function askDadiMessage(card: Card, recipe: string, cook?: string): string {
  const who = cook?.trim() || 'Dadi'
  const words = card.andaaz?.words ?? card.quotes?.[0]?.original
  const meaning = card.andaaz?.wordsMeaning ?? card.quotes?.[0]?.translation
  const same = (a?: string, b?: string) => !!a && !!b && a.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '') === b.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '')
  const showMeaning = meaning && !same(meaning, words) && !same(meaning, card.title)
  const said = words ? `You said “${clip(words, 120)}”${showMeaning ? ` (${clip(meaning, 120)})` : ''}.` : ''
  const lines = [`${who}, a quick question about your ${recipe} 🙏`, '']
  const q = card.quantity
  const amount = quantityText(q)
  if (q && q.status !== 'confirmed' && amount) {
    lines.push(`*${card.title}*: I wrote down about ${amount}. Is that right?`)
  } else if (q && q.status === 'unknown') {
    lines.push(`*${card.title}*: how much do you put in?`)
  } else if (card.andaaz?.from === 'seen') {
    lines.push(`*${card.title}*: in your video it looks like this: ${card.andaaz.cue}. How do you know it is enough?`)
  } else if (card.andaaz) {
    lines.push(`*${card.title}*: how much do you use, and how do you know it is ready?`)
  } else {
    lines.push(`*${card.title}*: how much do you use, in spoons or handfuls?`)
  }
  if (said) lines.push(said)
  lines.push('', 'A voice note is perfect 🎙️', '— sent from MemReplit, our family recipe book')
  return lines.join('\n')
}

/** Long transcript passages get cut at a word boundary, so the message stays short. */
function clip(text: string, max: number) {
  if (text.length <= max) return text
  const cut = text.slice(0, max)
  return `${cut.slice(0, Math.max(cut.lastIndexOf(' '), max * 0.6)).trimEnd()}…`
}

/** wa.me with no number opens WhatsApp's own contact picker: we never store her number. */
export function whatsappLink(text: string): string {
  return `https://wa.me/?text=${encodeURIComponent(text)}`
}
