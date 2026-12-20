import { describe, expect, it } from 'vitest'
import { PALETTES, contrast, getPalette, DEFAULT_PALETTE_ID } from './palettes'

describe('palettes', () => {
  it('has twelve palettes with unique ids', () => {
    expect(PALETTES).toHaveLength(12)
    expect(new Set(PALETTES.map((p) => p.id)).size).toBe(12)
  })

  it.each(PALETTES.map((p) => [p.name, p] as const))('%s passes WCAG AA for every text pair', (_name, p) => {
    expect(contrast(p.ink, p.bg)).toBeGreaterThanOrEqual(4.5)
    expect(contrast(p.ink, p.surface)).toBeGreaterThanOrEqual(4.5)
    expect(contrast(p.inkMuted, p.surface)).toBeGreaterThanOrEqual(4.5)
    expect(contrast(p.inkMuted, p.surface2)).toBeGreaterThanOrEqual(4.5)
    expect(contrast(p.accentInk, p.accent)).toBeGreaterThanOrEqual(4.5)
  })

  it('accent is visible as a UI colour on the background (3:1)', () => {
    for (const p of PALETTES) expect(contrast(p.accent, p.bg), p.name).toBeGreaterThanOrEqual(3)
  })

  it('falls back to the default palette for unknown ids', () => {
    expect(getPalette('nope').id).toBe(DEFAULT_PALETTE_ID)
    expect(getPalette(null).id).toBe(DEFAULT_PALETTE_ID)
  })

  it('computes known contrast ratios', () => {
    expect(contrast('#000000', '#ffffff')).toBeCloseTo(21, 0)
    expect(contrast('#ffffff', '#ffffff')).toBeCloseTo(1, 5)
  })
})
