/**
 * Mapping between the team's recipe.json (docs/ARCHITECTURE.md on branch features-and-reports)
 * and the UI model in ./types. Pure functions, unit-tested.
 *
 * Server card (as documented):
 *   { id, order, type, title, said, meaning, quantity: {asSaid, display, source: 'spoken'|'estimate', confirmed},
 *     condition: {if, then}, terms: [{term, meaning, source}], segmentIds, clip: {start, end}, editedBy? }
 * Proposed additions MemReplit reads if present (see docs/MEMREPLIT-API.md):
 *   why, important, pins: {wait: {start,end}, now: {start,end}}, expect: {readyCue, notReadyCue, mustSee[]},
 *   timeline: {start, duration}
 * Recipe-level additions: markers[], attempts[], replies[]
 */
import type { Andaaz, Attempt, Card, CardKind, Checkpoint, CheckpointRef, Clip, Gap, Marker, Quantity, Recipe, RecipeSummary, Reply } from './types'

type Obj = Record<string, unknown>
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v)
const str = (v: unknown) => (typeof v === 'string' && v.trim() ? v : undefined)
const num = (v: unknown) => {
  const n = typeof v === 'string' ? Number(v) : v
  return typeof n === 'number' && Number.isFinite(n) ? n : undefined
}
const arr = (v: unknown): unknown[] => (Array.isArray(v) ? v : [])

export function serverClip(v: unknown): Clip | undefined {
  if (!isObj(v)) return undefined
  const s = num(v.start ?? v.startSec)
  const e = num(v.end ?? v.endSec)
  return s != null && e != null && s >= 0 && e > s ? { startSec: s, endSec: e } : undefined
}

const KIND: Record<string, CardKind> = { ingredient: 'ingredient', step: 'step', term: 'term', condition: 'condition', secret: 'secret', checkpoint: 'checkpoint' }

const NUMBER_WORDS: Record<string, string[]> = {
  '0.5': ['half', 'ara', 'aadha', 'adha'],
  '1': ['one', 'okati', 'oka', 'ek', 'a kilo', 'a cup', 'a spoon'],
  '2': ['two', 'rendu', 'do'],
  '3': ['three', 'moodu', 'teen'],
  '4': ['four', 'naalugu', 'chaar'],
  '5': ['five', 'aidu', 'paanch'],
}

const norm = (s: string) => ' ' + s.toLowerCase().replace(/[^\p{L}\p{N}.\s]/gu, ' ').replace(/\s+/g, ' ') + ' '

/** "spoken" amounts must be heard in her words: either the as-said phrase, or the number as digits/words. */
export function amountHeard(display: string, asSaid: string | undefined, said: string) {
  const hay = norm(said)
  const phrase = asSaid ? norm(asSaid).trim() : ''
  if (phrase && hay.includes(` ${phrase} `)) return true
  const n = /(\d+(?:\.\d+)?)/.exec(display)?.[1]
  if (!n) return false
  if (hay.includes(` ${n} `)) return true
  return (NUMBER_WORDS[n] ?? []).some((w) => hay.includes(` ${w} `))
}

function quantity(v: unknown, said: string): Quantity | undefined {
  if (!isObj(v)) return undefined
  const display = str(v.display)
  const source = str(v.source)
  const confirmed = v.confirmed === true
  const asSaid = str(v.asSaid)
  if (!display) return { value: null, status: 'unknown', source: 'none', note: asSaid ? `She said “${asSaid}”` : undefined }
  if (source === 'spoken') {
    return amountHeard(display, asSaid, said)
      ? { value: display, status: 'confirmed', source: 'spoken', note: asSaid ? `She said “${asSaid}”` : 'Said aloud in the recording' }
      : { value: null, status: 'unknown', source: 'none', note: 'An amount was suggested but not found in her words' }
  }
  if (source === 'estimate') {
    return confirmed
      ? { value: display, status: 'confirmed', source: 'family', note: 'Confirmed by the family' }
      : { value: display, status: 'estimate', source: 'family', note: 'Estimate: needs a family confirm' }
  }
  return { value: null, status: 'unknown', source: 'none' }
}

function ref(v: unknown): CheckpointRef | undefined {
  if (!isObj(v)) return undefined
  const atSec = num(v.atSec)
  if (atSec == null || atSec < 0) return undefined
  const expected = isObj(v.expected)
    ? Object.fromEntries(Object.entries(v.expected).filter(([, x]) => x === 'present' || x === 'absent')) as Record<string, 'present' | 'absent'>
    : undefined
  return { atSec, frameId: str(v.frameId), expected }
}

export function checkpoint(v: unknown): Checkpoint | undefined {
  if (!isObj(v)) return undefined
  const facts = isObj(v.facts) ? Object.fromEntries(Object.entries(v.facts).filter(([, x]) => typeof x === 'string')) as Record<string, string> : undefined
  return {
    version: num(v.version) ?? 1,
    mode: v.mode === 'state' ? 'state' : 'decision',
    reviewed: v.reviewed === true,
    requires: arr(v.requires).filter((x): x is string => typeof x === 'string'),
    mustSee: arr(v.mustSee).filter((x): x is string => typeof x === 'string'),
    mustNotSeeYet: arr(v.mustNotSeeYet).filter((x): x is string => typeof x === 'string'),
    facts,
    wait: ref(v.wait),
    now: ref(v.now),
    waitAdvice: str(v.waitAdvice),
    nowAdvice: str(v.nowAdvice),
  }
}

/** A short window of her video around a reference moment, for "show me her Wait/Now". */
const around = (r?: CheckpointRef): Clip | undefined => (r ? { startSec: Math.max(0, r.atSec - 1.2), endSec: r.atSec + 1.2 } : undefined)

function andaaz(v: unknown): Andaaz | undefined {
  if (!isObj(v) || !str(v.cue)) return undefined
  const said = v.from === 'said'
  return {
    cue: str(v.cue)!,
    from: said ? 'said' : 'seen',
    words: said ? str(v.words) : undefined,
    wordsMeaning: said ? str(v.wordsMeaning) : undefined,
    hand: str(v.hand),
    clip: serverClip(v.clip),
  }
}

export function fromServerCard(v: unknown, i: number, nextStart?: number, durationSec?: number): Card | null {
  if (!isObj(v) || !str(v.id) || !str(v.title)) return null
  const said = str(v.said) ?? ''
  const meaning = str(v.meaning)
  const clip = serverClip(v.clip)
  const cond = isObj(v.condition) ? v.condition : undefined
  const terms = arr(v.terms).filter(isObj)
  const cp = checkpoint(v.checkpoint)
  const pins = isObj(v.pins)
    ? { wait: serverClip(v.pins.wait), now: serverClip(v.pins.now) }
    : cp
      ? { wait: around(cp.wait), now: around(cp.now) }
      : undefined
  const hasPins = !!(pins?.wait || pins?.now)
  const type = KIND[str(v.type) ?? ''] ?? 'step'
  const timeline = isObj(v.timeline) ? v.timeline : undefined
  // Her time: the server's timeline if it sends one, else from this clip to the next card's clip.
  const start = num(timeline?.start) ?? (clip ? clip.startSec + 0.5 : undefined)
  const herDuration = num(timeline?.duration) ?? (start != null && nextStart != null ? Math.max(0, nextStart - start) : start != null && durationSec ? Math.max(0, durationSec - start) : undefined)
  const expect = isObj(v.expect)
    ? { readyCue: str(v.expect.readyCue), notReadyCue: str(v.expect.notReadyCue), mustSee: arr(v.expect.mustSee).filter((x): x is string => typeof x === 'string') }
    : undefined
  return {
    id: str(v.id)!,
    order: num(v.order) ?? i + 1,
    kind: hasPins && type === 'step' ? 'checkpoint' : type,
    title: str(v.title)!,
    // The meaning already shows under her words; the body is only for what isn't said there.
    body: cond ? `If ${str(cond.if) ?? '…'}, ${str(cond.then) ?? '…'}.` : said ? '' : (meaning ?? ''),
    why: str(v.why),
    quantity: quantity(v.quantity, said),
    clip,
    quotes: said ? [{ original: said, translation: meaning && meaning !== said ? meaning : undefined, speaker: str(v.speaker) }] : undefined,
    aliases: terms.flatMap((t) => [str(t.term), str(t.meaning)].filter((x): x is string => !!x)),
    reference: hasPins ? pins : undefined,
    reviewed: str(v.editedBy) === 'family',
    segmentIds: arr(v.segmentIds).filter((x): x is string => typeof x === 'string'),
    important: v.important === true || type === 'secret',
    herTime: start != null ? { startSec: start, durationSec: herDuration } : undefined,
    expect,
    checkpoint: cp,
    ingredients: Array.isArray(v.ingredients)
      ? v.ingredients.filter(isObj).flatMap((x) => (str(x.name) ? [{ name: str(x.name)!, native: str(x.native) }] : []))
      : undefined,
    andaaz: andaaz(v.andaaz),
  }
}

export function fromServerRecipe(v: unknown, etag?: string, videoUrl?: string): Recipe {
  if (!isObj(v) || !str(v.id)) throw new Error('The server sent a recipe without an id.')
  const src = isObj(v.source) ? v.source : {}
  const durationSec = num(src.durationSec)
  const rawCards = arr(v.cards).filter(isObj).sort((a, b) => (num(a.order) ?? 0) - (num(b.order) ?? 0))
  const starts = rawCards.map((c) => {
    const cl = serverClip(c.clip)
    return num(isObj(c.timeline) ? c.timeline.start : undefined) ?? (cl ? cl.startSec + 0.5 : undefined)
  })
  const cards = rawCards.map((c, i) => fromServerCard(c, i, starts.slice(i + 1).find((x) => x != null), durationSec)).filter((c): c is Card => c !== null)
  const gaps: Gap[] = arr(v.gaps).map((g) => (isObj(g) ? { cardId: str(g.cardId), reason: str(g.reason) ?? str(g.code) ?? 'Needs a check', detail: str(g.detail) ?? str(g.message) } : { reason: String(g) }))
  const attempts: Attempt[] = arr(v.attempts).filter(isObj).map((a) => ({ id: String(a.id), cardId: String(a.cardId), createdAt: str(a.createdAt) ?? '', note: str(a.note), mediaId: str(a.mediaId) }))
  const replies: Reply[] = arr(v.replies)
    .filter(isObj)
    .map((r): Reply => ({ id: String(r.id), cardId: String(r.cardId), when: r.when === 'now' ? 'now' : 'wait', attemptId: str(r.attemptId), createdAt: str(r.createdAt) ?? '', durationSec: num(r.durationSec), mediaId: str(r.mediaId), version: num(r.version) }))
  const status = str(v.status)
  return {
    id: str(v.id)!,
    title: str(v.title) ?? 'Untitled recipe',
    dish: str(v.dish),
    cookName: str(v.cookName),
    createdAt: str(v.createdAt) ?? new Date(0).toISOString(),
    cardCount: cards.length,
    languages: arr(src.languagesDetected).filter((x): x is string => typeof x === 'string'),
    video: videoUrl ? { url: videoUrl, durationSec, filename: str(src.fileName), expiresAt: new Date(Date.now() + 9 * 60_000).toISOString() } : undefined,
    cards,
    jobId: str(src.transcribeJob),
    status: status === 'processing' || status === 'failed' ? status : 'ready',
    revision: num(v.revision),
    etag,
    gaps,
    attempts,
    replies,
    markers: arr(v.markers)
      .filter(isObj)
      .map((m) => ({ kind: m.kind === 'wait' || m.kind === 'now' ? m.kind : 'step', atSec: num(m.atSec) ?? -1 }) as Marker)
      .filter((m) => m.atSec >= 0),
    raw: v,
  }
}

export function fromServerSummary(v: unknown): RecipeSummary | null {
  if (!isObj(v) || !str(v.id)) return null
  const src = isObj(v.source) ? v.source : {}
  return {
    id: str(v.id)!,
    title: str(v.title) ?? str(v.id)!,
    cookName: str(v.cookName),
    dish: str(v.dish),
    createdAt: str(v.createdAt) ?? new Date(0).toISOString(),
    cardCount: num(v.cardCount) ?? arr(v.cards).length,
    languages: arr(src.languagesDetected ?? v.languages).filter((x): x is string => typeof x === 'string'),
  }
}

const toServerClip = (c?: Clip) => (c ? { start: c.startSec, end: c.endSec } : undefined)
const same = (a: unknown, b: unknown) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null)

/**
 * Merge the family's edits back into the server's own JSON, field by field. A field is written
 * only if the person changed it (compared with what this same mapping produced from the server's
 * JSON), cleared fields are deleted, and unknown fields (top-level and nested) are kept verbatim.
 * Changed cards get editedBy: "family".
 */
export function toServerRecipe(recipe: Recipe): Obj {
  const raw = (isObj(recipe.raw) ? structuredClone(recipe.raw) : { id: recipe.id }) as Obj
  raw.title = recipe.title
  const rawCards = arr(raw.cards).filter(isObj)
  raw.cards = recipe.cards.map((card, i) => {
    const prev = rawCards.find((c) => c.id === card.id) ?? { id: card.id, type: card.kind }
    const orig = fromServerCard(prev, i)
    const next: Obj = { ...prev }
    let changed = !rawCards.some((c) => c.id === card.id)
    const put = (key: string, value: unknown) => {
      if (value === undefined || value === null || value === '') delete next[key]
      else next[key] = value
      changed = true
    }
    if (card.order !== orig?.order) put('order', card.order)
    if (card.title !== orig?.title) put('title', card.title)
    const q = card.quotes?.[0]
    const oq = orig?.quotes?.[0]
    if ((q?.original ?? '') !== (oq?.original ?? '')) put('said', q?.original)
    if ((q?.translation ?? '') !== (oq?.translation ?? '')) put('meaning', q?.translation)
    if ((card.why ?? '') !== (orig?.why ?? '')) put('why', card.why)
    if (!!card.important !== !!orig?.important) put('important', card.important ? true : prev.type === 'secret' ? false : undefined)
    if (!same(card.quantity, orig?.quantity)) {
      const pq = isObj(prev.quantity) ? prev.quantity : {}
      put(
        'quantity',
        card.quantity?.value == null
          ? undefined
          : { ...pq, display: card.quantity.value, source: card.quantity.source === 'spoken' ? 'spoken' : 'estimate', confirmed: card.quantity.status === 'confirmed' },
      )
    }
    if (!same(card.checkpoint, orig?.checkpoint)) {
      const pc = isObj(prev.checkpoint) ? prev.checkpoint : {}
      const c = card.checkpoint
      put(
        'checkpoint',
        c
          ? {
              ...pc,
              ...c,
              wait: c.wait ? { ...(isObj(pc.wait) ? pc.wait : {}), ...c.wait } : undefined,
              now: c.now ? { ...(isObj(pc.now) ? pc.now : {}), ...c.now } : undefined,
            }
          : undefined,
      )
    }
    if (!card.checkpoint && !same(card.reference, orig?.reference)) put('pins', card.reference ? { wait: toServerClip(card.reference.wait), now: toServerClip(card.reference.now) } : undefined)
    if (!same(card.expect, orig?.expect)) put('expect', card.expect)
    if (changed || (card.reviewed && !orig?.reviewed)) next.editedBy = 'family'
    return next
  })
  return raw
}

/** The seconds that answer a question: her cited segments plus 0.5 s of quiet each side. */
export function clipFromPassage(passage: unknown): Clip | undefined {
  const segs = arr(passage).filter(isObj)
  const starts = segs.map((s) => num(s.start ?? s.startSec)).filter((n): n is number => n != null)
  const ends = segs.map((s) => num(s.end ?? s.endSec)).filter((n): n is number => n != null)
  if (!starts.length || !ends.length) return undefined
  return { startSec: Math.max(0, Math.min(...starts) - 0.5), endSec: Math.max(...ends) + 0.5 }
}
