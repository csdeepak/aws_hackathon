/**
 * Demo client: a local, clearly-labelled stand-in for the backend.
 *
 * It exists so the UI can be designed, tested and rehearsed before the real
 * backend is reachable. Everything it returns is marked as demo data in the UI.
 * Never record it for the submission video: the blueprint requires real app runs.
 *
 * Sample timings follow the planned 25-second input (I01–I06 in BLUEPRINT-v6),
 * so a locally chosen copy of that file lines up with the cards.
 */
import type { ApiClient, UploadProgress } from './client'
import {
  ApiError,
  type AskRequest,
  type AskResponse,
  type Card,
  type CheckResponse,
  type CreateJobRequest,
  type CreateUploadRequest,
  type CreateUploadResponse,
  type Evidence,
  type Health,
  type Job,
  type JobStage,
  type Recipe,
  type RecipeSummary,
} from './types'

const STORE_KEY = 'andaaz.demo.v1'

/* Local files chosen in demo mode are kept in IndexedDB so a rehearsal survives a reload. */
const IDB_NAME = 'andaaz-demo'
function idb(): Promise<IDBDatabase | null> {
  return new Promise((resolve) => {
    if (typeof indexedDB === 'undefined') return resolve(null)
    const req = indexedDB.open(IDB_NAME, 1)
    req.onupgradeneeded = () => req.result.createObjectStore('videos')
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => resolve(null)
  })
}
async function idbPut(key: string, file: File) {
  const db = await idb()
  if (!db) return
  await new Promise<void>((resolve) => {
    const tx = db.transaction('videos', 'readwrite')
    tx.objectStore('videos').put(file, key)
    tx.oncomplete = () => resolve()
    tx.onerror = () => resolve()
  })
  db.close()
}
async function idbGet(key: string): Promise<File | null> {
  const db = await idb()
  if (!db) return null
  const file = await new Promise<File | null>((resolve) => {
    const req = db.transaction('videos').objectStore('videos').get(key)
    req.onsuccess = () => resolve((req.result as File) ?? null)
    req.onerror = () => resolve(null)
  })
  db.close()
  return file
}
export const SAMPLE_RECIPE_ID = 'dadi-avakaya'

export const SAMPLE_CARDS: Card[] = [
  {
    id: 'mango',
    order: 1,
    kind: 'ingredient',
    title: 'Raw mango',
    nativeTitle: 'మామిడికాయ',
    body: 'Dry, firm, sour green mango, cut into skin-on pieces.',
    quantity: { value: '1', unit: 'kg', status: 'confirmed', source: 'spoken', note: 'Said aloud during the recording' },
    clip: { startSec: 0, endSec: 4 },
    quotes: [{ original: "That's one kilo of mango.", lang: 'en-IN', speaker: 'Granddaughter' }],
  },
  {
    id: 'aavapindi',
    order: 2,
    kind: 'term',
    title: 'Mustard powder',
    nativeTitle: 'ఆవపిండి',
    body: 'Aavapindi is ground mustard. Two names, one bowl: the pale powder on the left.',
    aliases: ['aavapindi', 'mustard powder', 'ava pindi'],
    quantity: { value: null, status: 'unknown', source: 'none', note: 'No amount was said' },
    clip: { startSec: 4, endSec: 7 },
    quotes: [
      { original: 'Idi aavapindi. Mustard powder.', lang: 'te-IN', translation: 'This is aavapindi. Mustard powder.', speaker: 'Dadi' },
    ],
  },
  {
    id: 'chilli',
    order: 3,
    kind: 'condition',
    title: 'Red chilli powder',
    nativeTitle: 'కారం',
    body: 'No fixed number. Every brand has a different heat: if yours is hotter, use less.',
    why: 'Grams from one brand would be wrong for another. She adjusts by heat.',
    quantity: { value: null, status: 'unknown', source: 'none', note: 'Depends on the heat of your chilli' },
    clip: { startSec: 7, endSec: 15 },
    quotes: [
      { original: 'What if mine’s hotter?', lang: 'en-IN', speaker: 'Granddaughter' },
      {
        original: 'Okko kampenidi okkolaa untundi. Ghaatu ekkuvaite takkuva veyyi.',
        lang: 'te-IN',
        translation: 'Every brand is different. If yours is hotter, use less.',
        speaker: 'Dadi',
        // BLUEPRINT-v6 2:00: the last 5.5 s of I03, her advice with quiet on both sides.
        clip: { startSec: 9.5, endSec: 15 },
      },
    ],
  },
  {
    id: 'chilli-in',
    order: 4,
    kind: 'step',
    title: 'Chilli goes in',
    body: 'The red chilli goes into the mixing vessel.',
    clip: { startSec: 15, endSec: 17 },
  },
  {
    id: 'taati-bellam',
    order: 5,
    kind: 'secret',
    title: 'Grated taati bellam',
    nativeTitle: 'తాటి బెల్లం',
    body: 'The family secret: grated palm jaggery, right after the chilli. No amount is given.',
    why: 'It goes in immediately after the chilli, before mixing.',
    quantity: { value: null, status: 'unknown', source: 'none', note: 'Never give a jaggery amount' },
    clip: { startSec: 16, endSec: 22 },
    quotes: [
      {
        original: 'Ippudu taati bellam. Kaaram vesina ventane, turimi veyyaali.',
        lang: 'te-IN',
        translation: 'Now, taati bellam: palm jaggery. Grated, right after the chilli.',
        speaker: 'Dadi',
      },
    ],
  },
  {
    id: 'mix',
    order: 6,
    kind: 'checkpoint',
    title: 'Mix until coated',
    body: 'Turn the spoon through the pieces until every piece is red.',
    why: 'Coated pieces are the sign to stop, not the clock.',
    clip: { startSec: 22, endSec: 25 },
    reference: { wait: { startSec: 22, endSec: 23 }, now: { startSec: 24, endSec: 25 } },
    quotes: [
      { original: 'Mukka mukkakee baagaa pattaali.', lang: 'te-IN', translation: 'Every piece should be coated.', speaker: 'Dadi' },
    ],
  },
]

const SAMPLE_RECIPE: Recipe = {
  id: SAMPLE_RECIPE_ID,
  title: 'Dadi’s Avakaya',
  dish: 'Andhra mango pickle',
  cookName: 'Dadi',
  description: 'A teaching excerpt: chilli check, chilli in, grated taati bellam, mix.',
  createdAt: '2026-12-19T10:30:00.000Z',
  cardCount: SAMPLE_CARDS.length,
  languages: ['te-IN', 'en-IN'],
  coverColor: '#c8452c',
  cards: SAMPLE_CARDS,
  video: undefined,
}

interface DemoJob {
  job: Job
  createdMs: number
  title: string
  filename: string
  uploadId: string
}

interface Store {
  recipes: Recipe[]
  jobs: DemoJob[]
}

const wait = (ms: number, signal?: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const t = setTimeout(resolve, ms)
    signal?.addEventListener(
      'abort',
      () => {
        clearTimeout(t)
        reject(new DOMException('Aborted', 'AbortError'))
      },
      { once: true },
    )
  })

const STAGE_PLAN: { key: JobStage['key']; service: string; operation: string; ms: number }[] = [
  { key: 'upload', service: 'Amazon S3', operation: 'PutObject', ms: 0 },
  { key: 'transcribe', service: 'Amazon Transcribe', operation: 'StartTranscriptionJob', ms: 2600 },
  { key: 'understand', service: 'Amazon Bedrock', operation: 'Converse', ms: 2000 },
  { key: 'cards', service: 'AWS Lambda', operation: 'BuildCards', ms: 1400 },
  { key: 'save', service: 'Amazon DynamoDB', operation: 'PutItem', ms: 600 },
]

function tokens(s: string) {
  return s
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2)
}

const STOP = new Set(['what', 'did', 'dadi', 'say', 'about', 'the', 'and', 'how', 'much', 'should', 'mine', 'my', 'is', 'does', 'she', 'her', 'do', 'when', 'which', 'with', 'for', 'that', 'this', 'you', 'your'])

export class DemoApiClient implements ApiClient {
  readonly mode = 'demo' as const
  readonly baseUrl = 'local demo'
  /** Object URLs for files chosen in this tab, keyed by recipe id. Not persisted. */
  private videos = new Map<string, { url: string; filename: string }>()
  private pendingFiles = new Map<string, File>()

  private load(): Store {
    try {
      const raw = localStorage.getItem(STORE_KEY)
      if (raw) {
        const s = JSON.parse(raw) as Store
        // The sample always comes from code, never a stale saved copy.
        s.recipes = [SAMPLE_RECIPE, ...s.recipes.filter((r) => r.id !== SAMPLE_RECIPE_ID)]
        return s
      }
    } catch {
      /* corrupted store: start over */
    }
    return { recipes: [SAMPLE_RECIPE], jobs: [] }
  }

  private save(s: Store) {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(s))
    } catch {
      /* quota or private mode: keep in memory only */
    }
  }

  /** Let the demo play a local file for the sample recipe (e.g. the 25 s input). */
  attachLocalVideo(recipeId: string, file: File) {
    const prev = this.videos.get(recipeId)
    if (prev) URL.revokeObjectURL(prev.url)
    this.videos.set(recipeId, { url: URL.createObjectURL(file), filename: file.name })
    void idbPut(recipeId, file)
  }

  private async withVideo(r: Recipe): Promise<Recipe> {
    let v = this.videos.get(r.id)
    if (!v) {
      const file = await idbGet(r.id)
      if (file) {
        v = { url: URL.createObjectURL(file), filename: file.name }
        this.videos.set(r.id, v)
      }
    }
    return v ? { ...r, video: { url: v.url, filename: v.filename } } : r
  }

  async health(): Promise<Health> {
    await wait(250)
    return {
      ok: true,
      version: 'demo',
      region: 'local',
      services: [
        { name: 'Amazon S3', status: 'unknown', detail: 'Demo mode: not connected' },
        { name: 'Amazon Transcribe', status: 'unknown', detail: 'Demo mode: not connected' },
        { name: 'Amazon Bedrock', status: 'unknown', detail: 'Demo mode: not connected' },
        { name: 'AWS Lambda', status: 'unknown', detail: 'Demo mode: not connected' },
      ],
    }
  }

  async createUpload(req: CreateUploadRequest, signal?: AbortSignal): Promise<CreateUploadResponse> {
    if (!req.contentType.startsWith('video/') && !req.contentType.startsWith('audio/')) {
      throw new ApiError('Choose a video or audio file.', 400, 'bad_type')
    }
    await wait(200, signal)
    const uploadId = `demo-up-${Date.now().toString(36)}`
    return { uploadId, uploadUrl: `demo://${uploadId}`, key: `uploads/${uploadId}/${req.filename}`, bucket: 'demo-bucket' }
  }

  async putFile(upload: CreateUploadResponse, file: File, onProgress?: (p: UploadProgress) => void, signal?: AbortSignal) {
    // Local only: reading the file gives real byte progress without sending it anywhere.
    signal?.throwIfAborted()
    signal?.addEventListener('abort', () => this.pendingFiles.delete(upload.uploadId), { once: true })
    this.pendingFiles.set(upload.uploadId, file)
    const total = file.size || 1
    const chunk = Math.max(256 * 1024, Math.ceil(total / 20))
    for (let loaded = 0; loaded < total; loaded += chunk) {
      if (signal?.aborted) throw new DOMException('Upload cancelled', 'AbortError')
      await file.slice(loaded, Math.min(total, loaded + chunk)).arrayBuffer()
      onProgress?.({ loaded: Math.min(total, loaded + chunk), total })
      await wait(40, signal)
    }
    onProgress?.({ loaded: total, total })
  }

  async createJob(req: CreateJobRequest, signal?: AbortSignal): Promise<Job> {
    await wait(200, signal)
    const s = this.load()
    const file = this.pendingFiles.get(req.uploadId)
    const jobId = `demo-job-${Date.now().toString(36)}`
    const job: Job = {
      jobId,
      status: 'queued',
      createdAt: new Date().toISOString(),
      stages: STAGE_PLAN.map((p) => ({ key: p.key, status: 'pending', service: p.service, operation: p.operation })),
      transcribeJobName: `andaaz-${jobId}`,
      filename: file?.name,
      title: req.title,
    }
    s.jobs.push({ job, createdMs: Date.now(), title: req.title || 'Untitled recipe', filename: file?.name ?? 'video', uploadId: req.uploadId })
    this.save(s)
    return this.computeJob(s.jobs[s.jobs.length - 1])
  }

  private computeJob(dj: DemoJob): Job {
    const elapsed = Date.now() - dj.createdMs
    let t = 0
    let allDone = true
    const stages: JobStage[] = STAGE_PLAN.map((p) => {
      const start = t
      t += p.ms
      if (elapsed >= t) return { key: p.key, status: 'done', service: p.service, operation: p.operation, detail: 'Simulated (demo)' }
      allDone = false
      if (elapsed >= start) return { key: p.key, status: 'running', service: p.service, operation: p.operation, detail: 'Simulated (demo)' }
      return { key: p.key, status: 'pending', service: p.service, operation: p.operation }
    })
    const running = stages.find((x) => x.status === 'running')?.key
    const status: Job['status'] = allDone ? 'ready' : running === 'transcribe' ? 'transcribing' : running ? 'extracting' : 'queued'
    const recipeId = allDone ? `r-${dj.job.jobId}` : undefined
    if (allDone && recipeId) this.materialise(dj, recipeId)
    return { ...dj.job, status, stages, recipeId, updatedAt: new Date().toISOString() }
  }

  private materialise(dj: DemoJob, recipeId: string) {
    const s = this.load()
    if (s.recipes.some((r) => r.id === recipeId)) return
    const recipe: Recipe = {
      ...SAMPLE_RECIPE,
      id: recipeId,
      title: dj.title,
      createdAt: new Date().toISOString(),
      jobId: dj.job.jobId,
      coverColor: undefined,
      description: 'Demo result: the sample cards, aligned to the 25-second input. Not produced by a model.',
    }
    s.recipes.unshift(recipe)
    this.save(s)
    const file = this.pendingFiles.get(dj.uploadId)
    if (file) this.attachLocalVideo(recipeId, file)
    this.pendingFiles.delete(dj.uploadId)
  }

  async getJob(jobId: string, signal?: AbortSignal): Promise<Job> {
    await wait(150, signal)
    const s = this.load()
    const dj = s.jobs.find((j) => j.job.jobId === jobId)
    if (!dj) throw new ApiError('That processing job was not found.', 404, 'not_found')
    return this.computeJob(dj)
  }

  async listRecipes(signal?: AbortSignal): Promise<RecipeSummary[]> {
    await wait(220, signal)
    // Finish any job that completed while nobody was watching its page.
    for (const dj of this.load().jobs) this.computeJob(dj)
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    return this.load().recipes.map(({ cards, video, ...rest }) => ({ ...rest, cardCount: cards.length }))
  }

  async getRecipe(id: string, signal?: AbortSignal): Promise<Recipe> {
    await wait(220, signal)
    const r = this.load().recipes.find((x) => x.id === id)
    if (!r) throw new ApiError('That recipe was not found.', 404, 'not_found')
    return this.withVideo(r)
  }

  async ask(recipeId: string, req: AskRequest, signal?: AbortSignal): Promise<AskResponse> {
    const started = performance.now()
    await wait(700, signal)
    const r = await this.getRecipe(recipeId, signal)
    const q = tokens(req.question).filter((w) => !STOP.has(w))
    const scored = r.cards
      .map((c) => {
        const hay = tokens([c.title, c.body, c.why ?? '', ...(c.aliases ?? []), ...(c.quotes ?? []).map((x) => `${x.original} ${x.translation ?? ''}`)].join(' '))
        const set = new Set(hay)
        const score = q.reduce((n, w) => n + (set.has(w) ? 2 : hay.some((h) => h.startsWith(w.slice(0, 5))) ? 1 : 0), 0)
        return { c, score }
      })
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)

    const lower = req.question.toLowerCase()
    const asksAmount = /\b(how much|how many|grams?|gm|kg|kilo|spoons?|tsp|tbsp|cups?|quantity|amount)\b/.test(lower)
    const latencyMs = Math.round(performance.now() - started)

    if (scored.length === 0) {
      return {
        answer: 'Dadi doesn’t talk about that in this recording, so I can’t answer it. Try asking about the chilli, the mustard powder or the taati bellam.',
        grounded: false,
        refused: true,
        citations: [],
        latencyMs,
        model: 'demo-keyword-match',
      }
    }
    const top = scored[0].c
    const dadi = top.quotes?.find((x) => x.speaker === 'Dadi') ?? top.quotes?.[0]
    let answer: string
    let noAmount = false
    if (top.id === 'chilli') {
      answer = 'Every brand is different, Dadi said: if yours is hotter, use less.'
    } else if (top.id === 'taati-bellam') {
      answer = 'Grated taati bellam goes in right after the chilli. Dadi didn’t say how much.'
      noAmount = asksAmount
    } else if (asksAmount && top.quantity?.value == null) {
      noAmount = true
      answer = `Dadi didn’t give an amount for ${top.title.toLowerCase()}. ${dadi?.translation ?? top.body}`
    } else if (top.quantity?.value) {
      answer = `${top.title}: ${top.quantity.value} ${top.quantity.unit ?? ''}. ${top.quantity.note ?? ''}`.trim()
    } else {
      answer = dadi?.translation ? `Dadi said: “${dadi.translation}”` : top.body
    }
    return {
      answer,
      grounded: true,
      noAmount,
      recipeId,
      // Cite the seconds of her own words when known, not the whole card.
      citations: [{ cardId: top.id, clip: dadi?.clip ?? top.clip, quote: dadi?.translation ?? dadi?.original }],
      latencyMs,
      model: 'demo-keyword-match',
    }
  }

  async check(_recipeId: string, cardId: string, frame: Blob, signal?: AbortSignal): Promise<CheckResponse> {
    await wait(600, signal)
    if (frame.size < 2000) {
      return { verdict: 'cant_compare', reason: 'The frame is too dark or empty to compare. Move the light or the phone and try again.', model: 'demo' }
    }
    const card = SAMPLE_CARDS.find((c) => c.id === cardId)
    return {
      verdict: 'cant_compare',
      reason: 'Demo mode has no vision model. Replay Dadi’s Wait and Now moments and compare by eye.',
      replay: card?.reference?.now ?? card?.clip,
      model: 'demo',
    }
  }

  async getEvidence(recipeId: string, signal?: AbortSignal): Promise<Evidence> {
    const r = await this.getRecipe(recipeId, signal)
    return {
      service: 'Amazon Transcribe',
      operation: 'StartTranscriptionJob',
      jobName: `andaaz-${r.jobId ?? 'sample'}`,
      region: 'ap-south-1',
      mediaUri: `s3://demo-bucket/uploads/${r.id}/input.mp4`,
      status: 'SAMPLE · not an AWS record',
      languages: [
        { code: 'te-IN', durationSec: 15.5 },
        { code: 'en-IN', durationSec: 6 },
      ],
      segments: [
        { startSec: 1.1, endSec: 3.4, text: "That's one kilo of mango.", lang: 'en-IN', speaker: 'spk_1' },
        { startSec: 4.3, endSec: 6.6, text: 'Idi aavapindi. Mustard powder.', lang: 'te-IN', speaker: 'spk_0' },
        { startSec: 7.5, endSec: 9.4, text: 'What if mine’s hotter?', lang: 'en-IN', speaker: 'spk_1' },
        {
          startSec: 10.0,
          endSec: 14.4,
          text: 'Okko kampenidi okkolaa untundi. Ghaatu ekkuvaite takkuva veyyi.',
          lang: 'te-IN',
          speaker: 'spk_0',
          words: [
            { text: 'Okko', startSec: 10.0, endSec: 10.4 },
            { text: 'kampenidi', startSec: 10.4, endSec: 11.1 },
            { text: 'okkolaa', startSec: 11.1, endSec: 11.6 },
            { text: 'untundi.', startSec: 11.6, endSec: 12.2 },
            { text: 'Ghaatu', startSec: 12.5, endSec: 12.9 },
            { text: 'ekkuvaite', startSec: 12.9, endSec: 13.5 },
            { text: 'takkuva', startSec: 13.5, endSec: 13.9 },
            { text: 'veyyi.', startSec: 13.9, endSec: 14.4 },
          ],
        },
        { startSec: 17.3, endSec: 21.6, text: 'Ippudu taati bellam. Kaaram vesina ventane, turimi veyyaali.', lang: 'te-IN', speaker: 'spk_0' },
        { startSec: 22.2, endSec: 24.6, text: 'Mukka mukkakee baagaa pattaali.', lang: 'te-IN', speaker: 'spk_0' },
      ],
      mappings: r.cards
        .filter((c) => c.clip)
        .map((c) => ({ cardId: c.id, cardTitle: c.title, clip: c.clip!, text: c.quotes?.map((q) => q.original).join(' ') ?? c.body })),
      trace: [
        { service: 'Amazon S3', operation: 'PutObject', id: 'sample' },
        { service: 'Amazon Transcribe', operation: 'StartTranscriptionJob', id: 'sample' },
        { service: 'Amazon Bedrock', operation: 'Converse', id: 'sample' },
        { service: 'Amazon DynamoDB', operation: 'PutItem', id: 'sample' },
      ],
    }
  }
}
