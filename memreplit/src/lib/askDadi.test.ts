import { describe, expect, it } from 'vitest'
import type { Card } from './api/types'
import { askDadiMessage, needsAsking, whatsappLink } from './askDadi'

const base = { id: 'c1', kind: 'ingredient', title: 'Mustard powder' } as Card

describe('Ask Dadi on WhatsApp', () => {
  it('asks only about amounts nobody confirmed, and signs without a measurement', () => {
    expect(needsAsking({ ...base, quantity: { value: '1', unit: 'kg', status: 'confirmed', source: 'spoken' } })).toBe(false)
    expect(needsAsking({ ...base, quantity: { value: '2', unit: 'tbsp', status: 'estimate', source: 'family' } })).toBe(true)
    expect(needsAsking({ ...base, quantity: { value: null, status: 'unknown', source: 'none' } })).toBe(true)
    expect(needsAsking({ ...base, andaaz: { cue: 'a small pool of oil', from: 'said' } })).toBe(true)
    expect(needsAsking(base)).toBe(false)
  })

  it('checks an estimate without inventing a new amount', () => {
    const m = askDadiMessage({ ...base, quantity: { value: '2', unit: 'tbsp', status: 'estimate', source: 'family' } }, 'avakaya', 'Ammamma')
    expect(m).toContain('Ammamma, a quick question about your avakaya')
    expect(m).toContain('I wrote down about 2 tbsp. Is that right?')
  })

  it('quotes her own words in her own script', () => {
    const m = askDadiMessage({ ...base, andaaz: { cue: 'enough to coat', from: 'said', words: 'ఆవపిండి', wordsMeaning: 'ground mustard seed' } }, 'avakaya')
    expect(m.startsWith('Dadi,')).toBe(true)
    expect(m).toContain('You said “ఆవపిండి” (ground mustard seed).')
    expect(m).toContain('voice note')
  })

  it('keeps long passages short and skips a meaning that only repeats the title', () => {
    const long = 'పదం '.repeat(80)
    const m = askDadiMessage({ ...base, title: 'Roast the urad dal', quotes: [{ original: long, translation: 'Roast the urad dal.' }], andaaz: { cue: 'smell comes', from: 'said' } } as Card, 'sambar podi')
    expect(m).toMatch(/You said “[^”]{40,125}…”\./)
    expect(m).not.toContain('(Roast the urad dal.)')
    expect(m).toContain('how do you know it is ready?')
  })

  it('builds a WhatsApp link with no phone number', () => {
    expect(whatsappLink('a b&c')).toBe('https://wa.me/?text=a%20b%26c')
  })
})
