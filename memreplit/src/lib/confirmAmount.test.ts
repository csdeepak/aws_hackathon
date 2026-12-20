import { describe, expect, it } from 'vitest'
import type { Card, Recipe } from './api/types'
import { amountAction, cleanAmount, familyAmount, withAmount } from './confirmAmount'

const base = { id: 'c1', order: 1, kind: 'ingredient', title: 'Mustard powder' } as Card

describe('tap to confirm an amount', () => {
  it('offers one tap for an estimate', () => {
    expect(amountAction({ ...base, quantity: { value: '1 cup', status: 'estimate', source: 'family' } })).toBe('confirm')
  })
  it('asks for her amount when nobody measured it', () => {
    expect(amountAction({ ...base, quantity: { value: null, status: 'unknown', source: 'none' } })).toBe('add')
    expect(amountAction({ ...base, andaaz: { cue: 'until it smells', from: 'said' } } as Card)).toBe('add')
  })
  it('lets the family change their own amount but never her spoken one', () => {
    expect(amountAction({ ...base, quantity: familyAmount('2 spoons') })).toBe('change')
    expect(amountAction({ ...base, quantity: { value: '1 kg', status: 'confirmed', source: 'spoken' } })).toBeNull()
    expect(amountAction(base)).toBeNull()
  })
  it('tidies what was typed and refuses empty answers', () => {
    expect(cleanAmount('  2   heaped\nspoons ')).toBe('2 heaped spoons')
    expect(cleanAmount(' — ')).toBeNull()
    expect(cleanAmount('x'.repeat(60))).toHaveLength(40)
  })
  it('changes only the tapped card and marks it reviewed', () => {
    const r = { id: 'r', title: 'R', cards: [base, { ...base, id: 'c2' }] } as Recipe
    const next = withAmount(r, 'c2', familyAmount('a handful'))
    expect(next.cards[0]).toBe(base)
    expect(next.cards[1].quantity).toEqual({ value: 'a handful', status: 'confirmed', source: 'family', note: 'Confirmed by the family' })
    expect(next.cards[1].reviewed).toBe(true)
  })
})
