import { describe, expect, it } from 'vitest'
import { decide, parseObservation, type DecideCheckpoint, type FrameObservation } from './decide'

const cp: DecideCheckpoint = {
  mode: 'decision',
  reviewed: true,
  requires: ['c3', 'c4'],
  mustSee: ['mango'],
  facts: { mango: 'Mango pieces visible', bare: 'Exposed uncoated flesh', coated: 'Every piece coated' },
  wait: { expected: { bare: 'present', coated: 'absent' } },
  now: { expected: { bare: 'absent', coated: 'present' } },
}
const frame = (facts: Record<string, ['present' | 'absent' | 'unknown', number]>, view: FrameObservation['view'] = 'clear', confidence = 0.95): FrameObservation => ({
  view,
  confidence,
  facts: Object.fromEntries(Object.entries(facts).map(([k, [state, c]]) => [k, { state, confidence: c }])),
})
const waitFrame = frame({ mango: ['present', 0.97], bare: ['present', 0.96], coated: ['absent', 0.96] })
const nowFrame = frame({ mango: ['present', 0.98], bare: ['absent', 0.97], coated: ['present', 0.97] })
const done = ['c3', 'c4']

describe('check-pan rule', () => {
  it('Wait when both frames match her not-yet', () => {
    expect(decide({ frames: [waitFrame, waitFrame] }, cp, done)).toEqual({ verdict: 'wait', reason: 'wait_match' })
  })
  it('Now only with high confidence, both frames, and prerequisites done', () => {
    expect(decide({ frames: [nowFrame, nowFrame] }, cp, done)).toEqual({ verdict: 'now', reason: 'now_match' })
    expect(decide({ frames: [nowFrame, nowFrame] }, cp, ['c3']).verdict).toBe('cant_compare')
    const meh = frame({ mango: ['present', 0.98], bare: ['absent', 0.9], coated: ['present', 0.9] })
    expect(decide({ frames: [meh, meh] }, cp, done).verdict).not.toBe('now')
  })
  it('never says Now when a must-see fact is unsure (Codex repro: mango absent at 0.88)', () => {
    const shaky = frame({ mango: ['absent', 0.88], bare: ['absent', 0.97], coated: ['present', 0.97] })
    expect(decide({ frames: [shaky, shaky] }, cp, done).verdict).not.toBe('now')
    const mangoUnsure = frame({ mango: ['present', 0.9], bare: ['absent', 0.97], coated: ['present', 0.97] })
    expect(decide({ frames: [mangoUnsure, mangoUnsure] }, cp, done).verdict).not.toBe('now')
  })

  it('rejects confidences outside 0..1', () => {
    expect(parseObservation({ frames: [{ ...waitFrame, confidence: 1.4 }, waitFrame] }, Object.keys(cp.facts))).toBeNull()
  })

  it('refuses a blocked or dark view, never averaging it with a good one', () => {
    expect(decide({ frames: [nowFrame, frame({}, 'blocked')] }, cp, done)).toEqual({ verdict: 'cant_compare', reason: 'view_blocked' })
    expect(decide({ frames: [frame({}, 'too_dark'), nowFrame] }, cp, done)).toEqual({ verdict: 'cant_compare', reason: 'low_light' })
  })
  it('refuses when the two frames disagree', () => {
    expect(decide({ frames: [waitFrame, nowFrame] }, cp, done)).toEqual({ verdict: 'cant_compare', reason: 'uncertain' })
  })
  it('flags a missing ingredient', () => {
    const noMango = frame({ mango: ['absent', 0.95], bare: ['absent', 0.9], coated: ['absent', 0.9] })
    expect(decide({ frames: [noMango, noMango] }, cp, done)).toEqual({ verdict: 'looks_wrong', reason: 'missing_ingredient' })
  })
  it('refuses unreviewed checkpoints and invalid observations', () => {
    expect(decide({ frames: [waitFrame, waitFrame] }, { ...cp, reviewed: false }, done).reason).toBe('insufficient_evidence')
    expect(decide(null, cp, done).verdict).toBe('cant_compare')
  })
  it('parses only exactly-shaped Bedrock JSON', () => {
    const keys = Object.keys(cp.facts)
    expect(parseObservation({ frames: [waitFrame, waitFrame] }, keys)).not.toBeNull()
    expect(parseObservation({ frames: [waitFrame] }, keys)).toBeNull()
    expect(parseObservation({ frames: [{ ...waitFrame, facts: { ...waitFrame.facts, extra: { state: 'present', confidence: 1 } } }, waitFrame] }, keys)).toBeNull()
    expect(parseObservation({ frames: [{ ...waitFrame, view: 'sunny' }, waitFrame] }, keys)).toBeNull()
  })
})
