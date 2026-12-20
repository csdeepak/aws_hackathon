import { describe, expect, it } from 'vitest'
import { SAMPLE_RECIPE_JSON } from './sample'
import { amountHeard, clipFromPassage, fromServerRecipe, toServerRecipe } from './server-recipe'

const raw = () => structuredClone(SAMPLE_RECIPE_JSON) as unknown as Record<string, unknown>

describe("mapping the team's recipe.json", () => {
  it('maps the sample: order, clips, said/meaning, 1 kg spoken, terms, condition', () => {
    const r = fromServerRecipe(raw(), '"etag-1"', 'https://x/v.mp4')
    expect(r.cards.map((c) => c.id)).toEqual(['c1', 'c2', 'c3', 'c4', 'c5'])
    const mango = r.cards[0]
    expect(mango.clip).toEqual({ startSec: 0.1, endSec: 3.6 })
    expect(mango.quantity).toMatchObject({ value: '1 kg', status: 'confirmed', source: 'spoken' })
    expect(r.cards[1].aliases).toEqual(['aavapindi', 'mustard powder'])
    expect(r.cards[2].kind).toBe('condition')
    expect(r.cards[2].body).toBe('If your chilli powder is hotter, use less.')
    expect(r.cards[3].kind).toBe('secret')
    expect(r.cards[3].important).toBe(true)
    expect(r.etag).toBe('"etag-1"')
    expect(r.video?.url).toBe('https://x/v.mp4')
  })

  it('keeps taati bellam immediately after the chilli', () => {
    const ids = fromServerRecipe(raw()).cards.map((c) => c.id)
    expect(ids.indexOf('c4')).toBe(ids.indexOf('c3') + 1)
  })

  it('reads a checkpoint and derives her Wait/Now clips from it', () => {
    const mix = fromServerRecipe(raw()).cards[4]
    expect(mix.kind).toBe('checkpoint')
    expect(mix.checkpoint?.reviewed).toBe(true)
    expect(mix.checkpoint?.facts?.coated).toMatch(/covered/)
    expect(mix.reference?.wait).toEqual({ startSec: 21.3, endSec: 23.7 })
  })

  it('never shows a spoken amount that is not in her words', () => {
    const r = raw()
    ;(r.cards as Record<string, unknown>[])[2].quantity = { asSaid: 'two hundred grams', display: '200 g', source: 'spoken', confirmed: false }
    const chilli = fromServerRecipe(r).cards[2]
    expect(chilli.quantity?.value).toBeNull()
    expect(amountHeard('1 kg', 'one kilo', "That's one kilo of mango.")).toBe(true)
    expect(amountHeard('1 kg', undefined, "That's one kilo of mango.")).toBe(true)
    expect(amountHeard('200 g', undefined, 'use less')).toBe(false)
  })

  it('labels unconfirmed estimates and confirmed ones differently', () => {
    const r = raw()
    ;(r.cards as Record<string, unknown>[])[1].quantity = { display: '2 tbsp', source: 'estimate', confirmed: false }
    expect(fromServerRecipe(r).cards[1].quantity).toMatchObject({ status: 'estimate' })
    ;(r.cards as Record<string, unknown>[])[1].quantity = { display: '2 tbsp', source: 'estimate', confirmed: true }
    expect(fromServerRecipe(r).cards[1].quantity).toMatchObject({ status: 'confirmed', source: 'family' })
  })

  it('computes her time per step from the clips', () => {
    const cards = fromServerRecipe(raw()).cards
    expect(cards[0].herTime?.startSec).toBeCloseTo(0.6)
    expect(cards[0].herTime?.durationSec).toBeCloseTo(3.6)
    expect(cards[4].herTime?.durationSec).toBeCloseTo(25 - 22.2)
  })

  it('round-trips edits into the server JSON, marking them editedBy family and keeping unknown fields', () => {
    const r0 = raw()
    ;(r0 as Record<string, unknown>).someServerField = 42
    const rec = fromServerRecipe(r0)
    rec.cards[0] = { ...rec.cards[0], title: 'Raw green mango' }
    const out = toServerRecipe(rec) as { someServerField: number; cards: Record<string, unknown>[] }
    expect(out.someServerField).toBe(42)
    expect(out.cards[0].title).toBe('Raw green mango')
    expect(out.cards[0].editedBy).toBe('family')
    expect(out.cards[0].segmentIds).toEqual(['s1'])
    expect(out.cards[1].editedBy).toBeUndefined()
  })

  it('a no-op round trip changes nothing (Codex repro: mango confirmed:false stayed false)', () => {
    const r0 = raw()
    const out = toServerRecipe(fromServerRecipe(r0)) as { cards: Record<string, unknown>[] }
    expect(out.cards).toEqual((r0 as { cards: unknown[] }).cards)
  })

  it('deletes what the family cleared and keeps unknown checkpoint fields', () => {
    const r0 = raw()
    ;((r0.cards as Record<string, unknown>[])[4].checkpoint as Record<string, unknown>).serverOnly = 'keep'
    const rec = fromServerRecipe(r0)
    rec.cards[0] = { ...rec.cards[0], quantity: { value: null, status: 'unknown', source: 'none' } }
    rec.cards[2] = { ...rec.cards[2], why: undefined }
    rec.cards[4] = { ...rec.cards[4], checkpoint: { ...rec.cards[4].checkpoint!, now: { atSec: 24.9, expected: rec.cards[4].checkpoint!.now!.expected } } }
    const out = toServerRecipe(rec) as { cards: Record<string, unknown>[] }
    expect(out.cards[0].quantity).toBeUndefined()
    expect(out.cards[2].why).toBeUndefined()
    expect((out.cards[4].checkpoint as Record<string, unknown>).serverOnly).toBe('keep')
    expect(((out.cards[4].checkpoint as Record<string, unknown>).now as Record<string, unknown>).atSec).toBe(24.9)
    expect(out.cards[4].editedBy).toBe('family')
  })

  it('turns an answer passage into her seconds plus quiet', () => {
    expect(clipFromPassage([{ id: 's4', start: 10, end: 14.5 }])).toEqual({ startSec: 9.5, endSec: 15 })
    expect(clipFromPassage([])).toBeUndefined()
  })
})

describe('andaaz (v1_podi)', () => {
  const server = {
    id: 'podi', title: 'Podi', cards: [{
      id: 'c1', order: 1, type: 'step', title: 'Add the oil', said: 'చాలు', meaning: 'Pour the oil.', segmentIds: ['s4'], clip: { start: 22.5, end: 26 },
      timeline: { start: 23, duration: 3 }, ingredients: [{ name: 'oil', native: 'నూనె' }],
      andaaz: { cue: 'Stop at a small pool.', from: 'said', words: 'చాలు', wordsMeaning: 'enough', hand: 'pours', look: 'pool', segmentIds: ['s4'], clip: { start: 21, end: 26 } },
    }],
  }
  it('maps her sign, its clip and the ingredients', () => {
    const c = fromServerRecipe(server).cards[0]
    expect(c.andaaz).toMatchObject({ cue: 'Stop at a small pool.', from: 'said', words: 'చాలు', clip: { startSec: 21, endSec: 26 } })
    expect(c.ingredients).toEqual([{ name: 'oil', native: 'నూనె' }])
  })
  it('a family save keeps the sign exactly as the server sent it', () => {
    expect((toServerRecipe(fromServerRecipe(server)).cards as { andaaz: unknown }[])[0].andaaz).toEqual(server.cards[0].andaaz)
  })
  it('old cards have no sign', () => {
    expect(fromServerRecipe({ id: 'a', cards: [{ id: 'c1', title: 'x' }] }).cards[0].andaaz).toBeUndefined()
  })
})
