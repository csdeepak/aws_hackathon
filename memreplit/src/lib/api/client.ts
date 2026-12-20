import * as V from './validate'
import { clipFromPassage, fromServerRecipe, fromServerSummary, toServerRecipe } from './server-recipe'
import {
  ApiError,
  type AskRequest,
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
  type YoutubeInput,
  type YoutubePreview,
} from './types'

export interface UploadProgress {
  loaded: number
  total: number
}

export interface ReplyInput {
  cardId: string
  when: 'wait' | 'now'
  attemptId: string
  audio: Blob
  filename: string
  /** Checkpoint version the reply is pinned against. */
  version?: number
}

export interface References {
  version: number
  waitFrameId?: string
  nowFrameId?: string
}

export interface CheckInput {
  cardId: string
  frames: [Blob, Blob]
  intervalMs: number
  /** Card ids the learner has completed in this run (their own navigation history). */
  completedIds: string[]
  version?: number
}

/** Everything MemReplit needs from a backend. Two implementations: the team's Express server, and a labelled local demo. */
export interface ApiClient {
  readonly mode: 'live' | 'demo'
  readonly baseUrl: string
  health(signal?: AbortSignal): Promise<Health>
  /** Send the recording (and its live markers) and start processing. */
  uploadRecording(input: UploadInput, onProgress?: (p: UploadProgress) => void, signal?: AbortSignal): Promise<{ jobId: string; recipeId: string }>
  /** Look up a YouTube link (title, channel, length) without importing it. */
  previewYoutube(url: string, signal?: AbortSignal): Promise<YoutubePreview>
  /** Import a YouTube video into the same pipeline as an upload. */
  importYoutube(input: YoutubeInput, signal?: AbortSignal): Promise<{ jobId: string; recipeId: string }>
  getJob(jobId: string, signal?: AbortSignal): Promise<Job>
  listRecipes(signal?: AbortSignal): Promise<RecipeSummary[]>
  getRecipe(id: string, signal?: AbortSignal): Promise<Recipe>
  /** Save family edits. Throws ApiError code "conflict" if someone else saved first. */
  saveRecipe(recipe: Recipe, signal?: AbortSignal): Promise<Recipe>
  ask(recipeId: string, req: AskRequest, signal?: AbortSignal): Promise<AskResponse>
  /** Two camera frames ~1.5 s apart → Lambda check-pan: Bedrock describes, our rule decides. */
  checkPan(recipeId: string, input: CheckInput, signal?: AbortSignal): Promise<CheckResponse>
  /** Cut her Wait/Now reference frames from the source video at the reviewed seconds. */
  setReferences(recipeId: string, cardId: string, waitSec: number | undefined, nowSec: number | undefined, signal?: AbortSignal): Promise<References>
  addAttempt(recipeId: string, cardId: string, clip: Blob, filename: string, signal?: AbortSignal): Promise<Attempt>
  addReply(recipeId: string, input: ReplyInput, signal?: AbortSignal): Promise<Reply>
  /** Short-lived playback link for an attempt or a reply. */
  mediaUrl(recipeId: string, mediaId: string, signal?: AbortSignal): Promise<string>
  getEvidence(recipeId: string, signal?: AbortSignal): Promise<Evidence>
}

/* ───────────── The team's Express server (docs/ARCHITECTURE.md) ───────────── */

interface JobState {
  recipeId: string
  jobName: string
  title?: string
  filename?: string
  uploadedAt: string
  transcribe: { startedAt: string; endedAt?: string; status: 'running' | 'done' | 'failed'; detail?: string; lastPoll?: number }
  build?: { startedAt: string; endedAt?: string; status: 'running' | 'done' | 'failed'; detail?: string; requestId?: string; recoveryPolls?: number }
}

const JOBS_KEY = 'memreplit.jobs.v1'

/** Jobs this browser started that haven't finished, for the Recipes page. */
export function pendingJobs(): { jobId: string; title?: string; uploadedAt: string }[] {
  return Object.entries(loadJobs())
    .filter(([, j]) => j.transcribe.status !== 'failed' && j.build?.status !== 'done' && j.build?.status !== 'failed')
    .map(([jobId, j]) => ({ jobId, title: j.title, uploadedAt: j.uploadedAt }))
}

function loadJobs(): Record<string, JobState> {
  try {
    return JSON.parse(localStorage.getItem(JOBS_KEY) ?? '{}') as Record<string, JobState>
  } catch {
    return {}
  }
}
function saveJobs(j: Record<string, JobState>) {
  try {
    localStorage.setItem(JOBS_KEY, JSON.stringify(j))
  } catch {
    /* private mode */
  }
}

export class ServerApiClient implements ApiClient {
  readonly mode = 'live' as const
  readonly baseUrl: string
  private builds = new Map<string, Promise<void>>()
  /** One poll/build step per job at a time, even if several callers ask. */
  private inflight = new Map<string, Promise<Job>>()

  /** baseUrl "" means same origin (the Vite proxy forwards /api and /health). */
  constructor(baseUrl: string) {
    this.baseUrl = baseUrl === 'same-origin' ? '' : baseUrl.replace(/\/+$/, '')
  }

  private async raw(path: string, init: RequestInit = {}): Promise<{ body: unknown; res: Response }> {
    let res: Response
    try {
      res = await fetch(`${this.baseUrl}${path}`, {
        ...init,
        headers: init.body instanceof FormData ? init.headers : { 'Content-Type': 'application/json', Accept: 'application/json', ...init.headers },
      })
    } catch (err) {
      if ((err as Error).name === 'AbortError') throw err
      throw new ApiError(`Can't reach the MemReplit server${this.baseUrl ? ` at ${this.baseUrl}` : ''}. Is it running?`, 0, 'network')
    }
    const requestId = res.headers.get('x-request-id') ?? undefined
    const text = await res.text()
    let body: unknown
    let parsed = false
    try {
      body = text ? JSON.parse(text) : null
      parsed = true
    } catch {
      body = text
    }
    if (!res.ok) {
      const b = (parsed && body && typeof body === 'object' ? body : {}) as { error?: string; message?: string }
      throw new ApiError(b.message ?? b.error ?? `${res.status} ${res.statusText}`, res.status, res.status === 409 ? 'conflict' : (b.error ?? 'http_error'), requestId)
    }
    if (!parsed) throw new ApiError(`${path} did not return JSON. Is this the MemReplit server?`, res.status, 'not_json', requestId)
    return { body, res }
  }

  private async json(path: string, init?: RequestInit) {
    return (await this.raw(path, init)).body
  }

  async health(signal?: AbortSignal): Promise<Health> {
    const b = (await this.json('/health', { signal })) as Record<string, unknown> | null
    // Accept {services:[{name,status}]} or {services:{"Amazon S3":"ok"}}.
    const svc = b && typeof b === 'object' ? b.services : undefined
    const services = Array.isArray(svc)
      ? svc
      : svc && typeof svc === 'object'
        ? Object.entries(svc as Record<string, unknown>).map(([name, status]) => ({ name, status: typeof status === 'string' ? status : (status as { status?: string })?.status }))
        : []
    return V.health({ ...b, services, ok: b?.ok ?? services.every((s) => (s as { status?: string }).status === 'ok') })
  }

  uploadRecording(input: UploadInput, onProgress?: (p: UploadProgress) => void, signal?: AbortSignal) {
    return new Promise<{ jobId: string; recipeId: string }>((resolve, reject) => {
      if (signal?.aborted) return reject(new DOMException('Upload cancelled', 'AbortError'))
      const form = new FormData()
      form.append('title', input.title)
      if (input.cookName) form.append('cookName', input.cookName)
      if (input.languageHints?.length) form.append('languages', input.languageHints.join(','))
      if (input.markers?.length) form.append('markers', JSON.stringify(input.markers))
      form.append('video', input.file, input.filename)
      const xhr = new XMLHttpRequest()
      xhr.open('POST', `${this.baseUrl}/api/recipes`)
      xhr.upload.onprogress = (e) => e.lengthComputable && onProgress?.({ loaded: e.loaded, total: e.total })
      xhr.onerror = () => reject(new ApiError('Upload failed: the server closed the connection.', 0, 'upload_network'))
      xhr.onabort = () => reject(new DOMException('Upload cancelled', 'AbortError'))
      signal?.addEventListener('abort', () => xhr.abort(), { once: true })
      xhr.onload = async () => {
        let body: { id?: string; recipe?: { id?: string }; message?: string; error?: string } = {}
        try {
          body = JSON.parse(xhr.responseText || '{}')
        } catch {
          /* not JSON */
        }
        if (xhr.status < 200 || xhr.status >= 300) {
          return reject(new ApiError(body.message ?? body.error ?? `Upload failed (${xhr.status}).`, xhr.status, body.error ?? 'upload_failed', xhr.getResponseHeader('x-request-id') ?? undefined))
        }
        const recipeId = body.id ?? body.recipe?.id
        if (!recipeId) return reject(new ApiError('The server accepted the video but returned no recipe id.', xhr.status, 'bad_response'))
        this.startJob(recipeId, input.title, input.filename, signal).then(resolve, reject)
      }
      xhr.send(form)
    })
  }

  /** F2: start Amazon Transcribe straight away, and remember the job in this browser. */
  private async startJob(recipeId: string, title: string, filename: string, signal?: AbortSignal) {
    const started = (await this.json(`/api/recipes/${encodeURIComponent(recipeId)}/process`, { method: 'POST', body: '{}', signal })) as { jobName?: string }
    if (!started?.jobName) throw new ApiError('Processing did not start (no job name).', 200, 'bad_response')
    const jobId = `${recipeId}|${started.jobName}`
    const jobs = loadJobs()
    jobs[jobId] = {
      recipeId,
      jobName: started.jobName,
      title,
      filename,
      uploadedAt: new Date().toISOString(),
      transcribe: { startedAt: new Date().toISOString(), status: 'running' },
    }
    saveJobs(jobs)
    return { jobId, recipeId }
  }

  async previewYoutube(url: string, signal?: AbortSignal): Promise<YoutubePreview> {
    return (await this.json('/api/youtube/preview', { method: 'POST', body: JSON.stringify({ url }), signal })) as YoutubePreview
  }

  async importYoutube(input: YoutubeInput, signal?: AbortSignal) {
    const body = (await this.json('/api/recipes/from-youtube', { method: 'POST', body: JSON.stringify(input), signal })) as { id?: string; title?: string; fileName?: string }
    if (!body?.id) throw new ApiError('The server imported the video but returned no recipe id.', 201, 'bad_response')
    return this.startJob(body.id, body.title ?? input.title ?? 'YouTube recipe', body.fileName ?? 'youtube.mp4', signal)
  }

  /** Start → poll → build, driven from the page, as ARCHITECTURE.md describes. Survives a reload. */
  getJob(jobId: string, signal?: AbortSignal): Promise<Job> {
    // The shared step is never tied to one caller's signal (StrictMode remounts abort the first caller).
    let p = this.inflight.get(jobId)
    if (!p) {
      p = this.step(jobId).finally(() => this.inflight.delete(jobId))
      this.inflight.set(jobId, p)
    }
    if (!signal) return p
    const shared = p
    return new Promise<Job>((resolve, reject) => {
      const abort = () => reject(new DOMException('Aborted', 'AbortError'))
      if (signal.aborted) return abort()
      signal.addEventListener('abort', abort, { once: true })
      shared.then(resolve, reject)
    })
  }

  private async step(jobId: string, signal?: AbortSignal): Promise<Job> {
    const jobs = loadJobs()
    const st = jobs[jobId]
    if (!st) throw new ApiError('This processing job is not known in this browser. Open the recipe from Recipes.', 404, 'not_found')
    const id = encodeURIComponent(st.recipeId)

    if (st.transcribe.status === 'running' && Date.now() - (st.transcribe.lastPoll ?? 0) > 4000) {
      st.transcribe.lastPoll = Date.now()
      const r = (await this.json(`/api/recipes/${id}/process?job=${encodeURIComponent(st.jobName)}`, { signal })) as { status?: string; reason?: string }
      if (r?.status === 'COMPLETED') {
        st.transcribe.status = 'done'
        st.transcribe.endedAt = new Date().toISOString()
      } else if (r?.status === 'FAILED') {
        st.transcribe.status = 'failed'
        st.transcribe.detail = r.reason ?? 'Amazon Transcribe could not process this recording.'
      }
    }

    if (st.transcribe.status === 'done' && !st.build) {
      st.build = { startedAt: new Date().toISOString(), status: 'running' }
      const p = this.json(`/api/recipes/${id}/build`, { method: 'POST', body: '{}' })
        .then((b) => {
          const all = loadJobs()
          const s = all[jobId]
          if (s?.build) {
            s.build.status = 'done'
            s.build.endedAt = new Date().toISOString()
            s.build.requestId = (b as { requestId?: string })?.requestId
          }
          saveJobs(all)
        })
        .catch((e: Error) => {
          const all = loadJobs()
          const s = all[jobId]
          if (s?.build) {
            s.build.status = 'failed'
            s.build.detail = e.message
          }
          saveJobs(all)
        })
        .finally(() => this.builds.delete(jobId))
      this.builds.set(jobId, p)
      // Persist "build started" now, so a second tab or a reload never POSTs /build again.
      jobs[jobId] = st
      saveJobs(jobs)
    } else if (st.build?.status === 'running' && !this.builds.has(jobId)) {
      // Page reloaded mid-build: ask the server whether the recipe is ready (bounded: about 5 minutes).
      st.build.recoveryPolls = (st.build.recoveryPolls ?? 0) + 1
      try {
        const b = (await this.json(`/api/recipes/${id}`, { signal })) as { status?: string; recipe?: { status?: string } }
        const status = b?.recipe?.status ?? b?.status
        if (status === 'ready') Object.assign(st.build, { status: 'done', endedAt: new Date().toISOString() })
        else if (status === 'failed') Object.assign(st.build, { status: 'failed', detail: 'Building the cards failed on the server.' })
      } catch (e) {
        if ((e as Error).name === 'AbortError') throw e
      }
      if (st.build.status === 'running' && st.build.recoveryPolls > 75) {
        Object.assign(st.build, { status: 'failed', detail: 'Lost track of the card build after a reload. Open the recipe from Recipes, or record again.' })
      }
    }
    // Re-read: the build promise may have finished meanwhile. Only a finished state wins; counters keep the higher value.
    const fresh = loadJobs()[jobId]
    if (fresh?.build && st.build && fresh.build.status !== 'running') {
      st.build = { ...st.build, ...fresh.build, recoveryPolls: Math.max(st.build.recoveryPolls ?? 0, fresh.build.recoveryPolls ?? 0) }
    }
    jobs[jobId] = st
    saveJobs(jobs)

    const stage = (key: JobStage['key'], s: { status: string; startedAt?: string; endedAt?: string; detail?: string } | undefined, service: string, operation: string): JobStage => ({
      key,
      status: !s ? 'pending' : s.status === 'done' ? 'done' : s.status === 'failed' ? 'failed' : 'running',
      service,
      operation,
      startedAt: s?.startedAt,
      endedAt: s?.endedAt,
      detail: s?.detail,
    })
    const stages: JobStage[] = [
      { key: 'upload', status: 'done', service: 'Amazon S3', operation: 'Upload (via server)', endedAt: st.uploadedAt },
      stage('transcribe', st.transcribe, 'Amazon Transcribe', 'StartTranscriptionJob'),
      stage('cards', st.build, 'AWS Lambda → Amazon Bedrock', 'process-recording · build'),
    ]
    const failed = st.transcribe.status === 'failed' || st.build?.status === 'failed'
    const ready = st.build?.status === 'done'
    return {
      jobId,
      status: failed ? 'failed' : ready ? 'ready' : st.transcribe.status === 'running' ? 'transcribing' : 'extracting',
      createdAt: st.uploadedAt,
      stages,
      recipeId: ready ? st.recipeId : undefined,
      transcribeJobName: st.jobName,
      filename: st.filename,
      title: st.title,
      error: failed ? { code: 'failed', message: st.transcribe.detail ?? st.build?.detail ?? 'Processing failed.' } : undefined,
    }
  }

  async listRecipes(signal?: AbortSignal): Promise<RecipeSummary[]> {
    const b = (await this.json('/api/recipes', { signal })) as unknown
    const items = Array.isArray(b) ? b : ((b as { items?: unknown[]; recipes?: unknown[] })?.items ?? (b as { recipes?: unknown[] })?.recipes ?? [])
    return items.map(fromServerSummary).filter((r): r is RecipeSummary => r !== null)
  }

  async getRecipe(id: string, signal?: AbortSignal): Promise<Recipe> {
    const enc = encodeURIComponent(id)
    const [{ body, res }, video] = await Promise.all([
      this.raw(`/api/recipes/${enc}`, { signal }),
      this.json(`/api/recipes/${enc}/video`, { signal }).catch(() => null) as Promise<{ url?: string } | null>,
    ])
    const recipeJson = (body as { recipe?: unknown })?.recipe ?? body
    return fromServerRecipe(recipeJson, res.headers.get('etag') ?? undefined, video?.url)
  }

  async saveRecipe(recipe: Recipe, signal?: AbortSignal): Promise<Recipe> {
    await this.raw(`/api/recipes/${encodeURIComponent(recipe.id)}`, {
      method: 'PUT',
      body: JSON.stringify(toServerRecipe(recipe)),
      headers: recipe.etag ? { 'If-Match': recipe.etag } : undefined,
      signal,
    })
    return this.getRecipe(recipe.id, signal)
  }

  async ask(recipeId: string, req: AskRequest, signal?: AbortSignal): Promise<AskResponse> {
    const b = (await this.json(`/api/recipes/${encodeURIComponent(recipeId)}/ask`, { method: 'POST', body: JSON.stringify(req), signal })) as Record<string, unknown>
    // ARCHITECTURE.md: { answer, cardId, segmentIds, passage, grounded, requestId, latencyMs }
    const clip = clipFromPassage(b?.passage)
    return V.ask({
      answer: b?.answer,
      grounded: b?.grounded === true,
      refused: b?.grounded !== true,
      citations: typeof b?.cardId === 'string' ? [{ cardId: b.cardId, clip, segmentIds: b.segmentIds }] : [],
      latencyMs: b?.latencyMs,
      model: b?.model,
      recipeId,
    })
  }

  async checkPan(recipeId: string, input: CheckInput, signal?: AbortSignal): Promise<CheckResponse> {
    const form = new FormData()
    form.append('cardId', input.cardId)
    if (input.version != null) form.append('version', String(input.version))
    form.append('intervalMs', String(Math.round(input.intervalMs)))
    form.append('completedIds', JSON.stringify(input.completedIds))
    form.append('frameA', input.frames[0], 'frame-a.jpg')
    form.append('frameB', input.frames[1], 'frame-b.jpg')
    return V.check(await this.json(`/api/recipes/${encodeURIComponent(recipeId)}/check-pan`, { method: 'POST', body: form, signal }))
  }

  async setReferences(recipeId: string, cardId: string, waitSec: number | undefined, nowSec: number | undefined, signal?: AbortSignal) {
    const b = (await this.json(`/api/recipes/${encodeURIComponent(recipeId)}/references`, { method: 'POST', body: JSON.stringify({ cardId, waitSec, nowSec }), signal })) as Partial<References>
    if (typeof b?.version !== 'number' || (waitSec != null && !b.waitFrameId) || (nowSec != null && !b.nowFrameId)) {
      throw new ApiError('The server did not confirm the reference frames.', 200, 'bad_response')
    }
    return { version: b.version, waitFrameId: b.waitFrameId, nowFrameId: b.nowFrameId }
  }

  async addAttempt(recipeId: string, cardId: string, clip: Blob, filename: string, signal?: AbortSignal): Promise<Attempt> {
    const form = new FormData()
    form.append('cardId', cardId)
    form.append('media', clip, filename)
    const b = (await this.json(`/api/recipes/${encodeURIComponent(recipeId)}/attempts`, { method: 'POST', body: form, signal })) as Partial<Attempt>
    if (!b?.id) throw new ApiError('The server did not return an attempt id.', 200, 'bad_response')
    return { id: b.id, cardId, createdAt: b.createdAt ?? new Date().toISOString(), mediaId: b.mediaId }
  }

  async addReply(recipeId: string, input: ReplyInput, signal?: AbortSignal): Promise<Reply> {
    const form = new FormData()
    form.append('when', input.when)
    if (input.version != null) form.append('version', String(input.version))
    form.append('audio', input.audio, input.filename)
    const path = `/api/recipes/${encodeURIComponent(recipeId)}/attempts/${encodeURIComponent(input.attemptId)}/replies`
    const b = (await this.json(path, { method: 'POST', body: form, signal })) as Partial<Reply>
    if (!b?.id) throw new ApiError('The server did not return a reply id.', 200, 'bad_response')
    return { id: b.id, cardId: input.cardId, when: input.when, attemptId: input.attemptId, createdAt: b.createdAt ?? new Date().toISOString(), durationSec: b.durationSec, mediaId: b.mediaId, version: input.version }
  }

  async mediaUrl(recipeId: string, mediaId: string, signal?: AbortSignal): Promise<string> {
    const b = (await this.json(`/api/recipes/${encodeURIComponent(recipeId)}/media/${encodeURIComponent(mediaId)}`, { signal })) as { url?: string }
    if (!b?.url) throw new ApiError('No playable link for this recording.', 200, 'bad_response')
    return b.url
  }

  async getEvidence(recipeId: string, signal?: AbortSignal): Promise<Evidence> {
    const enc = encodeURIComponent(recipeId)
    const [b, recipe] = await Promise.all([
      this.json(`/api/recipes/${enc}/evidence`, { signal }) as Promise<Record<string, unknown>>,
      this.getRecipe(recipeId, signal).catch(() => null),
    ])
    // ARCHITECTURE.md: job name, languages, segment times, request IDs.
    const segs = Array.isArray(b?.segments) ? (b.segments as Record<string, unknown>[]) : []
    const reqIds = (b?.requestIds ?? {}) as Record<string, string>
    return V.evidence({
      service: 'Amazon Transcribe',
      operation: 'StartTranscriptionJob',
      jobName: b?.jobName ?? b?.transcribeJob,
      status: b?.status ?? b?.jobStatus,
      region: b?.region,
      mediaUri: b?.videoKey ?? b?.mediaUri ?? '',
      createdAt: b?.createdAt,
      completedAt: b?.completedAt,
      languages: (Array.isArray(b?.languagesDetected) ? (b.languagesDetected as string[]) : []).map((code) => ({ code })).concat(Array.isArray(b?.languages) ? (b.languages as { code: string; durationSec?: number }[]) : []),
      segments: segs.map((s) => ({ startSec: s.start ?? s.startSec, endSec: s.end ?? s.endSec, text: s.text, lang: s.lang, speaker: s.speaker, words: s.words })),
      mappings: (recipe?.cards ?? []).filter((c) => c.clip).map((c) => ({ cardId: c.id, cardTitle: c.title, clip: c.clip, text: c.quotes?.[0]?.original ?? c.body })),
      trace: Object.entries(reqIds).map(([what, id]) => ({ service: 'AWS Lambda', operation: what, id })),
    })
  }
}
