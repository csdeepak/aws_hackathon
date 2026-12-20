import { describe, expect, it } from 'vitest'
import { SAMPLE_CARDS } from './demo'
import * as V from './validate'

describe('validate', () => {
  it('rejects HTML or non-object bodies with a readable error', () => {
    expect(() => V.recipe('<!doctype html>')).toThrow(/unexpected recipe/)
    expect(() => V.job({})).toThrow(/unexpected job/)
    expect(() => V.recipeList({ nope: 1 })).toThrow(/recipe list/)
  })

  it('never lets an unsupported quantity through', () => {
    expect(V.quantity({ value: '200', unit: 'g', status: 'confirmed', source: 'visual' })).toEqual({ value: null, status: 'unknown', source: 'none', note: undefined })
    expect(V.quantity({ value: '50', unit: 'g', status: 'unknown', source: 'none' })?.value).toBeNull()
    expect(V.quantity({ value: 1, unit: 'kg', status: 'confirmed', source: 'spoken' })).toMatchObject({ value: '1', unit: 'kg', status: 'confirmed' })
  })

  it('drops invalid clips and keeps valid ones', () => {
    expect(V.clip({ startSec: 5, endSec: 3 })).toBeUndefined()
    expect(V.clip({ startSec: '1.5', endSec: '4' })).toEqual({ startSec: 1.5, endSec: 4 })
  })

  it('treats "ready" without a recipe id as still working', () => {
    expect(V.job({ jobId: 'j1', status: 'ready', stages: [] }).status).toBe('extracting')
  })

  it('drops citations to cards that do not exist and un-grounds the answer', () => {
    const r = V.ask({ answer: 'x', grounded: true, citations: [{ cardId: 'ghost', clip: { startSec: 1, endSec: 2 } }] }, SAMPLE_CARDS)
    expect(r.citations).toHaveLength(0)
    expect(r.grounded).toBe(false)
    const ok = V.ask({ answer: 'x', grounded: true, citations: [{ cardId: 'chilli', clip: { startSec: 9.5, endSec: 15 } }] }, SAMPLE_CARDS)
    expect(ok.grounded).toBe(true)
  })

  it('normalises a recipe and its cards', () => {
    const r = V.recipe({ id: 'r1', title: 'T', cards: [{ id: 'a', title: 'A', kind: 'weird' }, { title: 'no id' }], video: { url: 'https://x/v.mp4' } })
    expect(r.cards).toHaveLength(1)
    expect(r.cards[0].kind).toBe('step')
    expect(r.video?.url).toBe('https://x/v.mp4')
  })
})

describe('integrity rules (Codex round 2)', () => {
  it('only accepts a spoken amount that appears in her words', () => {
    expect(V.spokenInQuotes('1', [{ original: "That's one kilo of mango." }])).toBe(true)
    expect(V.spokenInQuotes('200', [{ original: 'Okko kampenidi okkolaa untundi.' }])).toBe(false)
    expect(V.spokenInQuotes('2', [{ original: 'rendu chemchalu' }])).toBe(true)
    const r = V.recipe({
      id: 'r',
      title: 't',
      cards: [{ id: 'c', title: 'Chilli', quantity: { value: '200', unit: 'g', status: 'confirmed', source: 'spoken' }, quotes: [{ original: 'If yours is hotter, use less.' }] }],
    })
    expect(r.cards[0].quantity?.value).toBeNull()
  })

  it('un-grounds citations from another recipe or outside the card', () => {
    const outside = V.ask({ answer: 'x', grounded: true, citations: [{ cardId: 'chilli', clip: { startSec: 20, endSec: 24 } }] }, SAMPLE_CARDS, 'dadi')
    expect(outside.grounded).toBe(false)
    const other = V.ask({ answer: 'x', grounded: true, recipeId: 'someone-else', citations: [{ cardId: 'chilli', clip: { startSec: 9.5, endSec: 15 } }] }, SAMPLE_CARDS, 'dadi')
    expect(other.grounded).toBe(false)
    const reversed = V.ask({ answer: 'x', grounded: true, citations: [{ cardId: 'chilli', clip: { startSec: 15, endSec: 9.5 } }] }, SAMPLE_CARDS, 'dadi')
    expect(reversed.grounded).toBe(false)
  })

  it('rejects malformed jobs, recipes and health', () => {
    expect(() => V.job({ jobId: 'j', status: 'banana', stages: [] })).toThrow(/unknown status/)
    expect(() => V.recipe({ id: 'r', title: 't' })).toThrow(/cards/)
    expect(() => V.health({ ok: true })).toThrow(/services/)
  })

  it('drops transcript segments without real times instead of inventing zeros', () => {
    const ev = V.evidence({ jobName: 'j', segments: [{ text: 'no times' }, { text: 'ok', startSec: 1, endSec: 2 }] })
    expect(ev.segments).toHaveLength(1)
  })
})
