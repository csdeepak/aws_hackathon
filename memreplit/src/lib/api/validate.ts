/**
 * Validation at the HTTP boundary. A misconfigured endpoint (e.g. an SPA returning
 * HTTP 200 HTML) or a half-filled record must fail loudly here, not crash a screen,
 * and nothing may reach the UI that would show an amount nobody said.
 */
import {
  ApiError,
  type AskResponse,
  type Card,
  type CheckResponse,
  type Clip,
  type Evidence,
  type Health,
  type Job,
  type Quantity,
  type Recipe,
  type RecipeSummary,
} from './types'

type Obj = Record<string, unknown>

const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v)
const str = (v: unknown): string | undefined => (typeof v === 'string' ? v : undefined)
const num = (v: unknown): number | undefined => {
  const n = typeof v === 'string' ? Number(v) : v
  return typeof n === 'number' && Number.isFinite(n) ? n : undefined
}
const arr = (v: unknown): unknown[] => (Array.isArray(v) ? v : [])

function fail(what: string, detail: string): never {
  throw new ApiError(`The server sent an unexpected ${what} (${detail}). Check the backend URL and version.`, 200, 'bad_response')
}

export function clip(v: unknown): Clip | undefined {
  if (!isObj(v)) return undefined
  const startSec = num(v.startSec)
  const endSec = num(v.endSec)
  if (startSec == null || endSec == null || startSec < 0 || endSec <= startSec) return undefined
  return { startSec, endSec }
}

/** Anything not clearly said or confirmed by a person becomes "not specified". */
export function quantity(v: unknown): Quantity | undefined {
  if (!isObj(v)) return undefined
  const value = v.value == null ? null : String(v.value).trim()
  const status = str(v.status)
  const source = str(v.source)
  const note = str(v.note)
  if (value && (status === 'confirmed' || status === 'estimate') && (source === 'spoken' || source === 'family')) {
    return { value, unit: str(v.unit), status, source, note }
  }
  return { value: null, status: 'unknown', source: 'none', note }
}

const KINDS = new Set(['ingredient', 'term', 'condition', 'secret', 'step', 'checkpoint'])

const NUMBER_WORDS: Record<string, string[]> = {
  '0.5': ['half', 'ara', 'aadha', 'adha', 'sagam'],
  '1': ['one', 'a kilo', 'okati', 'oka', 'ek', 'ekka'],
  '2': ['two', 'rendu', 'do'],
  '3': ['three', 'moodu', 'teen'],
  '4': ['four', 'naalugu', 'chaar', 'char'],
  '5': ['five', 'aidu', 'paanch', 'panch'],
  '6': ['six', 'aaru', 'chhe', 'che'],
  '7': ['seven', 'edu', 'saat'],
  '8': ['eight', 'enimidi', 'aath'],
  '9': ['nine', 'tommidi', 'nau'],
  '10': ['ten', 'padi', 'das'],
}

/** A "spoken" amount must be findable in the card's own quotes, as digits or a number word. */
export function spokenInQuotes(value: string, quotes: { original: string; translation?: string }[]) {
  const hay = ' ' + quotes.map((q) => `${q.original} ${q.translation ?? ''}`).join(' ').toLowerCase().replace(/[^\p{L}\p{N}.\s]/gu, ' ') + ' '
  const v = value.trim().toLowerCase()
  if (hay.includes(` ${v} `) || new RegExp(`(^|\\D)${v.replace('.', '\\.')}(\\D|$)`).test(hay)) return true
  return (NUMBER_WORDS[v] ?? []).some((w) => hay.includes(` ${w} `))
}

function card(v: unknown, i: number): Card | null {
  if (!isObj(v)) return null
  const id = str(v.id)
  const title = str(v.title)
  if (!id || !title) return null
  const quotes = arr(v.quotes)
    .filter(isObj)
    .map((q) => ({
      original: str(q.original) ?? '',
      lang: str(q.lang),
      translation: str(q.translation),
      speaker: str(q.speaker),
      speakerId: str(q.speakerId),
      clip: clip(q.clip),
    }))
    .filter((q) => q.original)
  const ref = isObj(v.reference) ? { wait: clip(v.reference.wait), now: clip(v.reference.now) } : undefined
  let q = v.quantity === undefined ? undefined : quantity(v.quantity)
  if (q?.value != null && q.source === 'spoken' && !spokenInQuotes(q.value, quotes)) {
    // Claimed as said aloud, but her words don't contain it: never show it as an amount.
    q = { value: null, status: 'unknown', source: 'none', note: 'An amount was suggested but not found in the recording' }
  }
  return {
    id,
    order: num(v.order) ?? i + 1,
    kind: (KINDS.has(str(v.kind) ?? '') ? v.kind : 'step') as Card['kind'],
    title,
    nativeTitle: str(v.nativeTitle),
    body: str(v.body) ?? '',
    why: str(v.why),
    quantity: q,
    clip: clip(v.clip),
    quotes: quotes.length ? quotes : undefined,
    aliases: arr(v.aliases).filter((a): a is string => typeof a === 'string'),
    reference: ref && (ref.wait || ref.now) ? ref : undefined,
    reviewed: v.reviewed === true,
  }
}

function summary(v: unknown): RecipeSummary | null {
  if (!isObj(v) || !str(v.id) || !str(v.title)) return null
  return {
    id: str(v.id)!,
    title: str(v.title)!,
    dish: str(v.dish),
    cookName: str(v.cookName),
    createdAt: str(v.createdAt) ?? new Date(0).toISOString(),
    cardCount: num(v.cardCount) ?? arr(v.cards).length,
    languages: arr(v.languages).filter((l): l is string => typeof l === 'string'),
    coverColor: str(v.coverColor),
  }
}

export function health(v: unknown): Health {
  if (!isObj(v)) fail('health response', 'not a JSON object')
  if (!Array.isArray(v.services)) fail('health response', 'missing "services"')
  return {
    ok: v.ok === true,
    version: str(v.version),
    region: str(v.region),
    services: arr(v.services)
      .filter(isObj)
      .map((s) => ({
        name: str(s.name) ?? 'Unknown service',
        status: (['ok', 'degraded', 'down'].includes(str(s.status) ?? '') ? s.status : 'unknown') as Health['services'][number]['status'],
        detail: str(s.detail),
      })),
  }
}

export function recipeList(v: unknown): RecipeSummary[] {
  const items = Array.isArray(v) ? v : isObj(v) && Array.isArray(v.items) ? v.items : null
  if (!items) fail('recipe list', 'expected an array')
  return items.map(summary).filter((r): r is RecipeSummary => r !== null)
}

export function recipe(v: unknown): Recipe {
  const base = summary(v)
  if (!base || !isObj(v)) fail('recipe', 'missing id or title')
  if (!Array.isArray(v.cards)) fail('recipe', 'missing "cards"')
  const cards = arr(v.cards)
    .map(card)
    .filter((c): c is Card => c !== null)
  const video = isObj(v.video) && str(v.video.url)
    ? {
        url: str(v.video.url)!,
        durationSec: num(v.video.durationSec),
        posterUrl: str(v.video.posterUrl),
        filename: str(v.video.filename),
        expiresAt: str(v.video.expiresAt),
        disclosure: str(v.video.disclosure),
      }
    : undefined
  return { ...base, cardCount: cards.length, description: str(v.description), video, cards, jobId: str(v.jobId) }
}

const JOB_STATUS = new Set(['queued', 'transcribing', 'extracting', 'ready', 'failed'])
const STAGE_STATUS = new Set(['pending', 'running', 'done', 'failed', 'skipped'])

export function job(v: unknown): Job {
  if (!isObj(v) || !str(v.jobId)) fail('job', 'missing jobId')
  if (!JOB_STATUS.has(str(v.status) ?? '')) fail('job', `unknown status "${String(v.status)}"`)
  if (!Array.isArray(v.stages)) fail('job', 'missing "stages"')
  const status = v.status as Job['status']
  const recipeId = str(v.recipeId)
  const err = isObj(v.error) ? { code: str(v.error.code) ?? 'error', message: str(v.error.message) ?? 'Processing failed.' } : undefined
  return {
    jobId: str(v.jobId)!,
    filename: str(v.filename),
    title: str(v.title),
    // "ready" without a recipe can't be opened: treat it as still working.
    status: status === 'ready' && !recipeId ? 'extracting' : status,
    createdAt: str(v.createdAt) ?? new Date().toISOString(),
    updatedAt: str(v.updatedAt),
    stages: arr(v.stages)
      .filter(isObj)
      .filter((st) => str(st.key))
      .map((st) => ({
        key: st.key as Job['stages'][number]['key'],
        status: (STAGE_STATUS.has(str(st.status) ?? '') ? st.status : 'pending') as Job['stages'][number]['status'],
        service: str(st.service),
        operation: str(st.operation),
        startedAt: str(st.startedAt),
        endedAt: str(st.endedAt),
        detail: str(st.detail),
      })),
    recipeId,
    transcribeJobName: str(v.transcribeJobName),
    error: err,
  }
}

/**
 * Citations must point at this recipe's real cards, with seconds that sit inside that
 * card's clip (±1 s), or they are dropped. Grounding needs at least one valid, playable citation.
 */
export function ask(v: unknown, cards?: Card[], recipeId?: string): AskResponse {
  if (!isObj(v) || typeof v.answer !== 'string') fail('answer', 'missing "answer"')
  const byId = cards ? new Map(cards.map((c) => [c.id, c])) : null
  const sameRecipe = !recipeId || !str(v.recipeId) || str(v.recipeId) === recipeId
  const citations = arr(v.citations)
    .filter(isObj)
    .map((c) => ({ cardId: str(c.cardId) ?? '', clip: clip(c.clip), quote: str(c.quote), segmentIds: arr(c.segmentIds) as (string | number)[] }))
    .filter((c) => {
      if (!c.cardId || !sameRecipe) return false
      if (!byId) return true
      const card = byId.get(c.cardId)
      if (!card) return false
      if (c.clip && card.clip && (c.clip.startSec < card.clip.startSec - 1 || c.clip.endSec > card.clip.endSec + 1)) c.clip = undefined
      return true
    })
  const refused = v.refused === true
  return {
    answer: v.answer,
    // An answer that claims grounding but cites nothing real and playable is not shown as grounded.
    grounded: v.grounded === true && !refused && sameRecipe && citations.some((c) => c.clip),
    refused,
    noAmount: v.noAmount === true,
    citations,
    audioUrl: str(v.audioUrl),
    latencyMs: num(v.latencyMs),
    model: str(v.model),
    recipeId: str(v.recipeId),
  }
}

const VERDICTS = new Set(['on_track', 'wait', 'now', 'looks_wrong', 'cant_compare'])

/** Anything unexpected becomes "can't compare": the app never guesses a verdict. */
export function check(v: unknown): CheckResponse {
  if (!isObj(v)) fail('check result', 'not a JSON object')
  const verdict = VERDICTS.has(str(v.verdict) ?? '') ? (v.verdict as CheckResponse['verdict']) : 'cant_compare'
  const observation = typeof v.observation === 'string' ? v.observation : isObj(v.observation) ? JSON.stringify(v.observation) : undefined
  return {
    verdict,
    // Codex contract: { verdict, reason: "wait_match", ... }; older shape: { reason: text, reasonCode }.
    reason: str(v.message) ?? (str(v.reasonCode) ? (str(v.reason) ?? '') : ''),
    reasonCode: str(v.reasonCode) ?? str(v.reason),
    replyId: str(v.replyId),
    observation,
    confidence: num(v.confidence),
    replay: clip(v.replay),
    latencyMs: num(v.latencyMs),
    model: str(v.model),
    requestId: str(v.requestId),
  }
}

export function evidence(v: unknown): Evidence {
  if (!isObj(v) || !str(v.jobName)) fail('evidence', 'missing jobName')
  return {
    service: str(v.service) ?? 'Amazon Transcribe',
    operation: str(v.operation) ?? '',
    jobName: str(v.jobName)!,
    region: str(v.region),
    mediaUri: str(v.mediaUri) ?? '',
    status: str(v.status) ?? '',
    createdAt: str(v.createdAt),
    completedAt: str(v.completedAt),
    languages: arr(v.languages)
      .filter(isObj)
      .map((l) => ({ code: str(l.code) ?? '', durationSec: num(l.durationSec) }))
      .filter((l) => l.code),
    segments: arr(v.segments)
      .filter(isObj)
      .filter((sg) => num(sg.startSec) != null && num(sg.endSec) != null && num(sg.endSec)! > num(sg.startSec)!)
      .map((sg) => ({
        startSec: num(sg.startSec)!,
        endSec: num(sg.endSec)!,
        text: str(sg.text) ?? '',
        lang: str(sg.lang),
        speaker: str(sg.speaker),
        words: arr(sg.words)
          .filter(isObj)
          .filter((w) => num(w.startSec) != null && num(w.endSec) != null)
          .map((w) => ({ text: str(w.text) ?? '', startSec: num(w.startSec)!, endSec: num(w.endSec)!, confidence: num(w.confidence) }))
          .filter((w) => w.text),
      })),
    mappings: arr(v.mappings)
      .filter(isObj)
      .map((m) => ({ cardId: str(m.cardId) ?? '', cardTitle: str(m.cardTitle) ?? str(m.cardId) ?? '', clip: clip(m.clip), text: str(m.text) ?? '' }))
      .filter((m): m is Evidence['mappings'][number] => !!m.cardId && !!m.clip),
    trace: arr(v.trace)
      .filter(isObj)
      .map((t) => ({ service: str(t.service) ?? '', operation: str(t.operation) ?? '', at: str(t.at), ms: num(t.ms), id: str(t.id) })),
  }
}
