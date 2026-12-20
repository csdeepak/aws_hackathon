/**
 * Demo client: a local, clearly-labelled stand-in for the team's server, for designing and
 * rehearsing. Everything it returns is marked as demo data in the UI. Never film it.
 * Its sample recipe is the team's own samples/recipe.sample.json, mapped by the same code
 * the live client uses.
 */
import type { ApiClient, CheckInput, ReplyInput, UploadProgress } from './client'
import { SAMPLE_RECIPE_JSON, SAMPLE_SEGMENTS_JSON } from './sample'
import { fromServerRecipe, toServerRecipe } from './server-recipe'
import {
  ApiError,
  type AskRequest,
  type YoutubePreview,
  type AskResponse,
  type Attempt,
  type CheckResponse,
  type Evidence,
  type Health,
  type Job,
  type JobStage,
  type Recipe,
  type RecipeSummary,
  type Reply,
  type UploadInput,
} from './types'

const STORE = 'memreplit.demo.v1'
export const SAMPLE_ID = SAMPLE_RECIPE_JSON.id

type Raw = Record<string, unknown>
interface Store {
  recipes: Raw[]
  jobs: { jobId: string; recipeId: string; created: number; title: string; filename: string; markers: number }[]
}

const wait = (ms: number, signal?: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const t = setTimeout(resolve, ms)
    signal?.addEventListener('abort', () => (clearTimeout(t), reject(new DOMException('Aborted', 'AbortError'))), { once: true })
  })

/* Blobs (videos, attempts, replies) live in IndexedDB so a rehearsal survives a reload. */
function idb(): Promise<IDBDatabase | null> {
  return new Promise((resolve) => {
    if (typeof indexedDB === 'undefined') return resolve(null)
    const req = indexedDB.open('memreplit-demo', 1)
    req.onupgradeneeded = () => req.result.createObjectStore('blobs')
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => resolve(null)
  })
}
async function putBlob(key: string, blob: Blob) {
  const db = await idb()
  if (!db) return
  await new Promise<void>((r) => {
    const tx = db.transaction('blobs', 'readwrite')
    tx.objectStore('blobs').put(blob, key)
    tx.oncomplete = () => r()
    tx.onerror = () => r()
  })
  db.close()
}
async function getBlob(key: string): Promise<Blob | null> {
  const db = await idb()
  if (!db) return null
  const b = await new Promise<Blob | null>((r) => {
    const q = db.transaction('blobs').objectStore('blobs').get(key)
    q.onsuccess = () => r((q.result as Blob) ?? null)
    q.onerror = () => r(null)
  })
  db.close()
  return b
}

const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 48) || 'recipe'

export class DemoApiClient implements ApiClient {
  readonly mode = 'demo' as const
  readonly baseUrl = 'local demo'
  private urls = new Map<string, string>()

  private load(): Store {
    try {
      const s = JSON.parse(localStorage.getItem(STORE) ?? 'null') as Store | null
      if (s) {
        // The sample comes from code unless the family has edited it in this browser.
        const edited = s.recipes.find((r) => r.id === SAMPLE_ID && r.__edited)
        return { ...s, recipes: [edited ?? (structuredClone(SAMPLE_RECIPE_JSON) as unknown as Raw), ...s.recipes.filter((r) => r.id !== SAMPLE_ID)] }
      }
    } catch {
      /* start over */
    }
    return { recipes: [structuredClone(SAMPLE_RECIPE_JSON) as unknown as Raw], jobs: [] }
  }
  private save(s: Store) {
    try {
      localStorage.setItem(STORE, JSON.stringify({ ...s, recipes: s.recipes.filter((r) => r.id !== SAMPLE_ID || (r as Raw).__edited) }))
    } catch {
      /* quota */
    }
  }

  private async blobUrl(key: string) {
    if (this.urls.has(key)) return this.urls.get(key)!
    const b = await getBlob(key)
    if (!b) return undefined
    const u = URL.createObjectURL(b)
    this.urls.set(key, u)
    return u
  }

  /** Let the sample recipe play a local copy of the 25 s input. */
  async attachVideo(recipeId: string, file: Blob) {
    await putBlob(`video:${recipeId}`, file)
    const old = this.urls.get(`video:${recipeId}`)
    if (old) URL.revokeObjectURL(old)
    this.urls.delete(`video:${recipeId}`)
  }

  async health(): Promise<Health> {
    await wait(150)
    return { ok: true, version: 'demo', region: 'local', services: ['Amazon S3', 'Amazon Transcribe', 'Amazon Bedrock', 'AWS Lambda'].map((name) => ({ name, status: 'unknown', detail: 'Demo mode: not connected' })) }
  }

  async previewYoutube(): Promise<YoutubePreview> {
    throw new ApiError('YouTube links need the live server. Connect to it from the status pill, top right.', 501, 'demo_mode')
  }

  async importYoutube(): Promise<{ jobId: string; recipeId: string }> {
    throw new ApiError('YouTube links need the live server. Connect to it from the status pill, top right.', 501, 'demo_mode')
  }

  async uploadRecording(input: UploadInput, onProgress?: (p: UploadProgress) => void, signal?: AbortSignal) {
    if (!/^(video|audio)\//.test(input.file.type || 'video/webm')) throw new ApiError('Choose a video or audio file.', 400, 'bad_type')
    const total = input.file.size || 1
    const step = Math.max(256 * 1024, Math.ceil(total / 20))
    for (let loaded = 0; loaded < total; loaded += step) {
      signal?.throwIfAborted()
      await input.file.slice(loaded, Math.min(total, loaded + step)).arrayBuffer()
      onProgress?.({ loaded: Math.min(total, loaded + step), total })
      await wait(30, signal)
    }
    const s = this.load()
    const recipeId = `${slug(input.title)}-${Date.now().toString(36).slice(-4)}`
    await putBlob(`video:${recipeId}`, input.file)
    const jobId = `demo|${recipeId}`
    s.jobs.push({ jobId, recipeId, created: Date.now(), title: input.title, filename: input.filename, markers: input.markers?.length ?? 0 })
    // The demo "processing" result is the sample cards, retitled. Clearly not from a model.
    const r = structuredClone(SAMPLE_RECIPE_JSON) as unknown as Raw
    Object.assign(r, { id: recipeId, title: input.title, cookName: input.cookName, createdAt: new Date().toISOString(), status: 'processing', markers: input.markers ?? [] })
    ;(r.source as Raw).fileName = input.filename
    s.recipes.unshift(r)
    this.save(s)
    return { jobId, recipeId }
  }

  async getJob(jobId: string, signal?: AbortSignal): Promise<Job> {
    await wait(120, signal)
    const s = this.load()
    const j = s.jobs.find((x) => x.jobId === jobId)
    if (!j) throw new ApiError('That processing job was not found.', 404, 'not_found')
    const t = Date.now() - j.created
    const at = (ms: number) => new Date(j.created + ms).toISOString()
    const st = (from: number, to: number): Pick<JobStage, 'status' | 'startedAt' | 'endedAt'> =>
      t >= to ? { status: 'done', startedAt: at(from), endedAt: at(to) } : t >= from ? { status: 'running', startedAt: at(from) } : { status: 'pending' }
    const stages: JobStage[] = [
      { key: 'upload', status: 'done', service: 'Amazon S3', operation: 'Upload (simulated)', endedAt: at(0) },
      { key: 'transcribe', service: 'Amazon Transcribe', operation: 'StartTranscriptionJob', detail: 'Simulated (demo)', ...st(0, 3000) },
      { key: 'cards', service: 'AWS Lambda → Amazon Bedrock', operation: 'process-recording · build', detail: 'Simulated (demo)', ...st(3000, 5500) },
    ]
    const ready = t >= 5500
    if (ready) {
      const r = s.recipes.find((x) => x.id === j.recipeId)
      if (r && r.status !== 'ready') {
        r.status = 'ready'
        this.save(s)
      }
    }
    return { jobId, status: ready ? 'ready' : t < 3000 ? 'transcribing' : 'extracting', createdAt: at(0), stages, recipeId: ready ? j.recipeId : undefined, transcribeJobName: `andaaz-${j.recipeId}-demo`, filename: j.filename, title: j.title }
  }

  async listRecipes(signal?: AbortSignal): Promise<RecipeSummary[]> {
    await wait(150, signal)
    const s = this.load()
    for (const j of s.jobs) await this.getJob(j.jobId, signal).catch(() => undefined)
    return this.load()
      .recipes.filter((r) => r.status !== 'processing')
      .map((r) => {
        const rec = fromServerRecipe(r)
        return { id: rec.id, title: rec.title, cookName: rec.cookName, dish: rec.dish, createdAt: rec.createdAt, cardCount: rec.cardCount, languages: rec.languages }
      })
  }

  async getRecipe(id: string, signal?: AbortSignal): Promise<Recipe> {
    await wait(150, signal)
    const raw = this.load().recipes.find((r) => r.id === id)
    if (!raw) throw new ApiError('That recipe was not found.', 404, 'not_found')
    const url = await this.blobUrl(`video:${id}`)
    return fromServerRecipe(raw, `demo-${(raw.revision as number) ?? 1}`, url)
  }

  async saveRecipe(recipe: Recipe, signal?: AbortSignal): Promise<Recipe> {
    await wait(250, signal)
    const s = this.load()
    const i = s.recipes.findIndex((r) => r.id === recipe.id)
    if (i < 0) throw new ApiError('That recipe was not found.', 404, 'not_found')
    const current = s.recipes[i]
    if (recipe.etag && recipe.etag !== `demo-${(current.revision as number) ?? 1}`) throw new ApiError('Someone else saved this recipe first. Reload to see their changes.', 409, 'conflict')
    const next = toServerRecipe(recipe)
    next.revision = ((current.revision as number) ?? 1) + 1
    next.__edited = true
    s.recipes[i] = next
    this.save(s)
    return this.getRecipe(recipe.id, signal)
  }

  async ask(recipeId: string, req: AskRequest, signal?: AbortSignal): Promise<AskResponse> {
    await wait(600, signal)
    const r = await this.getRecipe(recipeId, signal)
    const q = req.question.toLowerCase()
    const pick = (re: RegExp) => r.cards.find((c) => re.test(`${c.title} ${c.body} ${c.quotes?.[0]?.original ?? ''} ${c.aliases?.join(' ') ?? ''}`.toLowerCase()))
    const card = /chilli|chili|hot|strong|spic|heat/.test(q) ? pick(/chilli|kaaram|heat/) : /jaggery|bellam|secret|after the chilli/.test(q) ? pick(/bellam|jaggery/) : /mustard|aava/.test(q) ? pick(/mustard|aava/) : /mango/.test(q) ? pick(/mango/) : undefined
    if (!card) return { answer: 'Dadi didn’t talk about that in this recording.', grounded: false, refused: true, citations: [], model: 'demo-keyword-match', recipeId }
    const amount = /how much|how many|grams?|kg|spoon|cup|amount/.test(q)
    const answer =
      card.kind === 'condition'
        ? `Every brand is different, she said: ${card.body.replace(/^If/, 'if')}`
        : amount && card.quantity?.value == null
          ? `${card.title}: she didn’t say how much.`
          : (card.quotes?.[0]?.translation ?? card.body)
    return { answer, grounded: true, noAmount: amount && card.quantity?.value == null, citations: [{ cardId: card.id, clip: card.clip }], model: 'demo-keyword-match', recipeId }
  }

  async checkPan(recipeId: string, input: CheckInput, signal?: AbortSignal): Promise<CheckResponse> {
    await wait(700, signal)
    const r = await this.getRecipe(recipeId, signal)
    const card = r.cards.find((c) => c.id === input.cardId)
    if (input.frames.some((f) => f.size < 4000)) return { verdict: 'cant_compare', reasonCode: 'too_dark', reason: 'The frames are too dark or empty to compare.', model: 'demo' }
    return {
      verdict: 'cant_compare',
      reasonCode: card?.reference ? 'low_confidence' : 'no_reference',
      reason: 'Demo mode has no vision model. Compare with her moments by eye.',
      replay: card?.reference?.now ?? card?.clip,
      model: 'demo',
    }
  }

  async setReferences(recipeId: string, cardId: string, waitSec: number | undefined, nowSec: number | undefined, signal?: AbortSignal) {
    await wait(200, signal)
    const s = this.load()
    const r = s.recipes.find((x) => x.id === recipeId)
    const card = (r?.cards as Raw[] | undefined)?.find((c) => c.id === cardId)
    if (!r || !card) throw new ApiError('That step was not found.', 404, 'not_found')
    if (waitSec != null && nowSec != null && Math.abs(waitSec - nowSec) < 0.5) throw new ApiError('Wait and Now must be different moments.', 400, 'invalid_marker')
    const cp = { ...((card.checkpoint as Raw) ?? { mode: 'decision', reviewed: false }) }
    const version = ((cp.version as number) ?? 0) + 1
    card.checkpoint = { ...cp, version, wait: waitSec != null ? { ...((cp.wait as Raw) ?? {}), atSec: waitSec, frameId: `demo-w-${version}` } : cp.wait, now: nowSec != null ? { ...((cp.now as Raw) ?? {}), atSec: nowSec, frameId: `demo-n-${version}` } : cp.now }
    r.revision = ((r.revision as number) ?? 1) + 1
    r.__edited = true
    this.save(s)
    return { version, waitFrameId: `demo-w-${version}`, nowFrameId: `demo-n-${version}` }
  }

  async addAttempt(recipeId: string, cardId: string, clip: Blob, _filename: string, signal?: AbortSignal): Promise<Attempt> {
    await wait(200, signal)
    const s = this.load()
    const r = s.recipes.find((x) => x.id === recipeId)
    if (!r) throw new ApiError('That recipe was not found.', 404, 'not_found')
    const id = `att-${Date.now().toString(36)}`
    const a: Attempt = { id, cardId, createdAt: new Date().toISOString(), mediaId: `m-${id}` }
    await putBlob(`media:${a.mediaId}`, clip)
    r.attempts = [...((r.attempts as Attempt[]) ?? []), a]
    r.__edited = true
    this.save(s)
    return a
  }

  async addReply(recipeId: string, input: ReplyInput, signal?: AbortSignal): Promise<Reply> {
    await wait(200, signal)
    const s = this.load()
    const r = s.recipes.find((x) => x.id === recipeId)
    if (!r) throw new ApiError('That recipe was not found.', 404, 'not_found')
    const id = `rep-${Date.now().toString(36)}`
    const rep: Reply = { id, cardId: input.cardId, when: input.when, attemptId: input.attemptId, createdAt: new Date().toISOString(), mediaId: `m-${id}`, version: input.version }
    await putBlob(`media:${rep.mediaId}`, input.audio)
    r.replies = [...((r.replies as Reply[]) ?? []), rep]
    r.__edited = true
    this.save(s)
    return rep
  }

  async mediaUrl(_recipeId: string, mediaId: string): Promise<string> {
    const u = await this.blobUrl(`media:${mediaId}`)
    if (!u) throw new ApiError('That recording is not in this browser.', 404, 'not_found')
    return u
  }

  async getEvidence(recipeId: string, signal?: AbortSignal): Promise<Evidence> {
    const r = await this.getRecipe(recipeId, signal)
    return {
      service: 'Amazon Transcribe',
      operation: 'StartTranscriptionJob',
      jobName: SAMPLE_SEGMENTS_JSON.jobName,
      region: 'ap-south-1',
      mediaUri: `recipes/${r.id}/source.mp4`,
      status: 'SAMPLE · not an AWS record',
      languages: SAMPLE_SEGMENTS_JSON.languagesDetected.map((code) => ({ code })),
      segments: SAMPLE_SEGMENTS_JSON.segments.map((s) => ({ startSec: s.start, endSec: s.end, text: s.text, lang: s.lang })),
      mappings: r.cards.filter((c) => c.clip).map((c) => ({ cardId: c.id, cardTitle: c.title, clip: c.clip!, text: c.quotes?.[0]?.original ?? c.body })),
      trace: [{ service: 'AWS Lambda', operation: 'process-recording · build', id: 'sample' }],
    }
  }
}
