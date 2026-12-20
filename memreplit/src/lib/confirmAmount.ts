import type { Card, Quantity, Recipe } from './api/types'

export type AmountAction = 'confirm' | 'add' | 'change'

/**
 * What the family can do with a card's amount:
 * - confirm: an estimate is waiting for one tap;
 * - add: nobody measured it (an unknown amount, or a sign with no measurement), so type what she says;
 * - change: the family already set it, so it can be corrected.
 * Amounts heard in her own words are left alone.
 */
export function amountAction(card: Card): AmountAction | null {
  const q = card.quantity
  if (q?.status === 'estimate' && q.value) return 'confirm'
  if (q?.status === 'confirmed' && q.source === 'family') return 'change'
  if ((!q || q.value == null) && (q || card.andaaz)) return 'add'
  return null
}

export const familyAmount = (value: string): Quantity => ({ value, status: 'confirmed', source: 'family', note: 'Confirmed by the family' })

/** What she told you, tidied: one line, at most 40 characters, and it has to say something. */
export function cleanAmount(text: string): string | null {
  const t = text.replace(/\s+/g, ' ').trim().slice(0, 40).trim()
  return /[\p{L}\p{N}]/u.test(t) ? t : null
}

/** The recipe with one card's amount replaced (undefined removes it), marked as reviewed by the family. */
export function withAmount(recipe: Recipe, cardId: string, quantity: Quantity | undefined): Recipe {
  return { ...recipe, cards: recipe.cards.map((c) => (c.id === cardId ? { ...c, quantity, reviewed: true } : c)) }
}
