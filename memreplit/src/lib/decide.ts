/**
 * Reference implementation of the check-pan rule: Bedrock describes, this code decides.
 * From docs/design/memreplit-research.md §1 (Codex, GPT-6.3-Astra). Pure and dependency-free so
 * the team's Lambda can copy it as-is, and the mock server runs exactly this code.
 *
 * Thresholds are starting values, NOT calibrated against real footage. Bedrock's self-reported
 * confidence is uncalibrated; test with real clips (≥3/4 clear checks right, 0 early Now, 2/2 blocked refused).
 */

export type FactState = 'present' | 'absent' | 'unknown'
export type View = 'clear' | 'blocked' | 'too_dark' | 'blurred' | 'out_of_frame' | 'glare'

export interface FrameObservation {
  view: View
  confidence: number
  facts: Record<string, { state: FactState; confidence: number }>
}

export interface Observation {
  frames: FrameObservation[]
}

export interface DecideCheckpoint {
  mode: 'decision' | 'state'
  reviewed: boolean
  requires?: string[]
  /** Facts that must be visibly present (e.g. "mango"). */
  mustSee?: string[]
  /** Facts that must NOT be visible yet (a later ingredient). */
  mustNotSeeYet?: string[]
  facts: Record<string, string>
  wait?: { expected?: Record<string, 'present' | 'absent'> }
  now?: { expected?: Record<string, 'present' | 'absent'> }
}

export type Verdict = 'on_track' | 'wait' | 'now' | 'looks_wrong' | 'cant_compare'

export interface Decision {
  verdict: Verdict
  reason: string
}

export const THRESHOLDS = { frame: 0.85, fact: 0.85, wrong: 0.9, now: 0.95 } as const

const VIEW_REASON: Record<Exclude<View, 'clear'>, string> = {
  blocked: 'view_blocked',
  too_dark: 'low_light',
  blurred: 'blurred',
  out_of_frame: 'poor_view',
  glare: 'poor_view',
}

/** Validate Bedrock's JSON strictly: anything off becomes null (→ can't compare). */
export function parseObservation(v: unknown, factKeys: string[]): Observation | null {
  if (typeof v !== 'object' || v === null) return null
  const frames = (v as { frames?: unknown }).frames
  if (!Array.isArray(frames) || frames.length !== 2) return null
  const views = new Set(['clear', 'blocked', 'too_dark', 'blurred', 'out_of_frame', 'glare'])
  const out: FrameObservation[] = []
  for (const f of frames) {
    if (typeof f !== 'object' || f === null) return null
    const { view, confidence, facts } = f as Record<string, unknown>
    if (typeof view !== 'string' || !views.has(view) || typeof confidence !== 'number' || !(confidence >= 0 && confidence <= 1)) return null
    if (typeof facts !== 'object' || facts === null) return null
    const keys = Object.keys(facts)
    // Returned fact keys must equal the checkpoint's registered keys exactly.
    if (keys.length !== factKeys.length || !factKeys.every((k) => keys.includes(k))) return null
    const parsed: FrameObservation['facts'] = {}
    for (const k of factKeys) {
      const fact = (facts as Record<string, unknown>)[k] as { state?: unknown; confidence?: unknown } | undefined
      if (!fact || !['present', 'absent', 'unknown'].includes(fact.state as string) || typeof fact.confidence !== 'number' || !(fact.confidence >= 0 && fact.confidence <= 1)) return null
      parsed[k] = { state: fact.state as FactState, confidence: fact.confidence }
    }
    out.push({ view: view as View, confidence, facts: parsed })
  }
  return { frames: out }
}

const sure = (f: FrameObservation, key: string, state: FactState, min: number) => f.facts[key]?.state === state && f.facts[key].confidence >= min
const matches = (f: FrameObservation, expected: Record<string, 'present' | 'absent'>, min: number) =>
  Object.entries(expected).every(([k, s]) => sure(f, k, s, min))
const contradicts = (f: FrameObservation, expected: Record<string, 'present' | 'absent'>) =>
  Object.entries(expected).some(([k, s]) => f.facts[k] && f.facts[k].state !== 'unknown' && f.facts[k].state !== s)

/** Evaluate in priority order. Never averages a poor frame into a good result; never uses elapsed time. */
export function decide(obs: Observation | null, cp: DecideCheckpoint | null | undefined, completedIds: string[]): Decision {
  // 1. Invalid observation, unreviewed or missing references.
  if (!obs || !cp || !cp.reviewed || !cp.facts || Object.keys(cp.facts).length === 0) return { verdict: 'cant_compare', reason: 'insufficient_evidence' }
  const [a, b] = obs.frames
  // 2. Either view unclear, or a frame below the confidence floor.
  for (const f of [a, b]) {
    if (f.view !== 'clear') return { verdict: 'cant_compare', reason: VIEW_REASON[f.view] }
    if (f.confidence < THRESHOLDS.frame) return { verdict: 'cant_compare', reason: 'poor_view' }
  }
  // 3. Decisive facts unknown, unsure, or the two frames disagree.
  const decisive = new Set([...Object.keys(cp.wait?.expected ?? {}), ...Object.keys(cp.now?.expected ?? {}), ...(cp.mustSee ?? [])])
  for (const k of decisive) {
    const fa = a.facts[k]
    const fb = b.facts[k]
    if (!fa || !fb || fa.state === 'unknown' || fb.state === 'unknown' || fa.confidence < THRESHOLDS.fact || fb.confidence < THRESHOLDS.fact || fa.state !== fb.state) {
      return { verdict: 'cant_compare', reason: 'uncertain' }
    }
  }
  const both = (fn: (f: FrameObservation) => boolean) => fn(a) && fn(b)
  // 4. A later ingredient is visible while a prerequisite is visibly absent.
  const later = cp.mustNotSeeYet ?? []
  const missing = cp.mustSee ?? []
  if (later.some((k) => both((f) => sure(f, k, 'present', THRESHOLDS.wrong))) && missing.some((k) => both((f) => sure(f, k, 'absent', THRESHOLDS.wrong)))) {
    return { verdict: 'looks_wrong', reason: 'wrong_order' }
  }
  // 5. A required, normally visible ingredient is absent.
  if (missing.some((k) => both((f) => sure(f, k, 'absent', THRESHOLDS.wrong)))) return { verdict: 'looks_wrong', reason: 'missing_ingredient' }
  // 6. State checkpoint matches all expected facts.
  if (cp.mode === 'state' && cp.now?.expected && both((f) => matches(f, cp.now!.expected!, THRESHOLDS.fact))) return { verdict: 'on_track', reason: 'expected_state' }
  // 7. Matches Wait completely and contradicts Now.
  if (cp.wait?.expected && cp.now?.expected && both((f) => matches(f, cp.wait!.expected!, THRESHOLDS.fact) && contradicts(f, cp.now!.expected!))) {
    return { verdict: 'wait', reason: 'wait_match' }
  }
  // 8. Matches Now completely, contradicts Wait, prerequisites done, and EVERY decisive fact
  //    (Now facts, Wait facts and must-see facts) at ≥ 0.95, with must-see facts visibly present.
  const prereqsDone = (cp.requires ?? []).every((id) => completedIds.includes(id))
  const allDecisiveSure = (f: FrameObservation) => [...decisive].every((k) => (f.facts[k]?.confidence ?? 0) >= THRESHOLDS.now)
  const mustSeePresent = (f: FrameObservation) => missing.every((k) => sure(f, k, 'present', THRESHOLDS.now))
  if (
    cp.now?.expected &&
    cp.wait?.expected &&
    prereqsDone &&
    both((f) => matches(f, cp.now!.expected!, THRESHOLDS.now) && contradicts(f, cp.wait!.expected!) && allDecisiveSure(f) && mustSeePresent(f))
  ) {
    return { verdict: 'now', reason: 'now_match' }
  }
  if (cp.now?.expected && !prereqsDone && both((f) => matches(f, cp.now!.expected!, THRESHOLDS.now))) return { verdict: 'cant_compare', reason: 'unconfirmed_prerequisite' }
  // 9. Everything else.
  return { verdict: 'cant_compare', reason: 'ambiguous' }
}
