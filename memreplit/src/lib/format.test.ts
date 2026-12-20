import { describe, expect, it } from 'vitest'
import { fmtBytes, fmtClip, fmtTime, quantityLabel, quantityText } from './format'

describe('format', () => {
  it('formats times and clips', () => {
    expect(fmtTime(0)).toBe('0:00')
    expect(fmtTime(75.9)).toBe('1:15')
    expect(fmtTime(Number.NaN)).toBe('0:00')
    expect(fmtClip({ startSec: 7, endSec: 15 })).toBe('0:07–0:15')
  })

  it('formats bytes', () => {
    expect(fmtBytes(512)).toBe('512 B')
    expect(fmtBytes(2 * 1024 ** 2)).toBe('2.0 MB')
  })

  it('never turns a missing amount into an estimate', () => {
    expect(quantityLabel(undefined).label).toBe('Not specified')
    expect(quantityLabel({ value: null, status: 'estimate', source: 'none' } as never).label).toBe('Not specified')
    expect(quantityLabel({ value: '1', unit: 'kg', status: 'confirmed', source: 'spoken' }).label).toBe('Confirmed')
    expect(quantityLabel({ value: '2', unit: 'tbsp', status: 'estimate', source: 'family' }).label).toBe('Estimated')
    expect(quantityText({ value: '1', unit: 'kg', status: 'confirmed', source: 'spoken' })).toBe('1 kg')
    expect(quantityText({ value: null, status: 'unknown', source: 'none' })).toBeNull()
  })
})
