import * as V from './validate'
import {
  ApiError,
  type AskRequest,
  type AskResponse,
  type CheckResponse,
  type CreateJobRequest,
  type CreateUploadRequest,
  type CreateUploadResponse,
  type Evidence,
  type Health,
  type Job,
  type Recipe,
  type RecipeSummary,
} from './types'

export interface UploadProgress {
  loaded: number
  total: number
}

/** Everything the UI needs from a backend. Two implementations: HTTP (real) and Demo (local sample). */
export interface ApiClient {
  readonly mode: 'live' | 'demo'
  readonly baseUrl: string
  health(signal?: AbortSignal): Promise<Health>
  createUpload(req: CreateUploadRequest, signal?: AbortSignal): Promise<CreateUploadResponse>
  /** PUT the file to the pre-signed URL. Reports real byte progress. */
  putFile(
    upload: CreateUploadResponse,
    file: File,
    onProgress?: (p: UploadProgress) => void,
    signal?: AbortSignal,
  ): Promise<void>
  createJob(req: CreateJobRequest, signal?: AbortSignal): Promise<Job>
  getJob(jobId: string, signal?: AbortSignal): Promise<Job>
  listRecipes(signal?: AbortSignal): Promise<RecipeSummary[]>
  getRecipe(id: string, signal?: AbortSignal): Promise<Recipe>
  ask(recipeId: string, req: AskRequest, signal?: AbortSignal): Promise<AskResponse>
  check(recipeId: string, cardId: string, frame: Blob, signal?: AbortSignal): Promise<CheckResponse>
  getEvidence(recipeId: string, signal?: AbortSignal): Promise<Evidence>
}

/* ───────────── HTTP implementation ───────────── */

/** Absolute https URL, or http only for a local development server. */
export function isStorageUrl(u: string) {
  try {
    const url = new URL(u)
    if (url.protocol === 'https:') return true
    return url.protocol === 'http:' && /^(localhost|127\.0\.0\.1|\[::1\])$/.test(url.hostname)
  } catch {
    return false
  }
}

const JSON_HEADERS = { 'Content-Type': 'application/json', Accept: 'application/json' }

export class HttpApiClient implements ApiClient {
  readonly mode = 'live' as const
  readonly baseUrl: string

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl.replace(/\/+$/, '')
  }

  private async request(path: string, init: RequestInit = {}): Promise<unknown> {
    let res: Response
    try {
      res = await fetch(`${this.baseUrl}${path}`, {
        ...init,
        headers: init.body instanceof FormData ? init.headers : { ...JSON_HEADERS, ...init.headers },
      })
    } catch (err) {
      if ((err as Error).name === 'AbortError') throw err
      throw new ApiError(`Can't reach the Andaaz Se server at ${this.baseUrl}.`, 0, 'network')
    }
    const requestId = res.headers.get('x-request-id') ?? undefined
    const text = await res.text()
    let body: unknown = undefined
    let parsed = false
    if (text) {
      try {
        body = JSON.parse(text)
        parsed = true
      } catch {
        body = text
      }
    }
    if (!res.ok) {
      const b = (body ?? {}) as { message?: string; error?: string | { message?: string; code?: string }; code?: string }
      const errObj = typeof b.error === 'object' ? b.error : undefined
      const message = errObj?.message ?? b.message ?? (typeof b.error === 'string' ? b.error : undefined) ?? `${res.status} ${res.statusText}`
      throw new ApiError(message, res.status, errObj?.code ?? b.code ?? 'http_error', requestId)
    }
    if (!parsed) {
      // e.g. an SPA or proxy answering 200 with HTML: never hand that to a screen as data.
      throw new ApiError(`${this.baseUrl}${path} did not return JSON. Is this the API base URL?`, res.status, 'not_json', requestId)
    }
    return body
  }

  async health(signal?: AbortSignal): Promise<Health> {
    return V.health(await this.request('/health', { signal }))
  }

  async createUpload(req: CreateUploadRequest, signal?: AbortSignal): Promise<CreateUploadResponse> {
    const r = (await this.request('/uploads', { method: 'POST', body: JSON.stringify(req), signal })) as Partial<CreateUploadResponse> | null
    if (!r || typeof r.uploadId !== 'string' || typeof r.uploadUrl !== 'string' || !isStorageUrl(r.uploadUrl)) {
      // Never PUT private footage to a relative or empty URL (that would hit this app's own origin).
      throw new ApiError('The server did not return a valid upload URL.', 200, 'bad_response')
    }
    return { uploadId: r.uploadId, uploadUrl: r.uploadUrl, uploadHeaders: r.uploadHeaders, key: r.key ?? '', bucket: r.bucket }
  }

  putFile(upload: CreateUploadResponse, file: File, onProgress?: (p: UploadProgress) => void, signal?: AbortSignal) {
    // XHR, not fetch, because fetch has no upload progress events.
    return new Promise<void>((resolve, reject) => {
      // Cancelled before we got here: never start sending the file.
      if (signal?.aborted) return reject(new DOMException('Upload cancelled', 'AbortError'))
      const xhr = new XMLHttpRequest()
      xhr.open('PUT', upload.uploadUrl)
      const headers = upload.uploadHeaders ?? { 'Content-Type': file.type || 'application/octet-stream' }
      for (const [k, v] of Object.entries(headers)) xhr.setRequestHeader(k, v)
      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable) onProgress?.({ loaded: e.loaded, total: e.total })
      }
      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) resolve()
        else reject(new ApiError(`Upload to storage failed (${xhr.status}).`, xhr.status, 'upload_failed'))
      }
      xhr.onerror = () => reject(new ApiError('Upload to storage failed: network error or CORS.', 0, 'upload_network'))
      xhr.onabort = () => reject(new DOMException('Upload cancelled', 'AbortError'))
      signal?.addEventListener('abort', () => xhr.abort(), { once: true })
      xhr.send(file)
    })
  }

  async createJob(req: CreateJobRequest, signal?: AbortSignal): Promise<Job> {
    return V.job(await this.request('/jobs', { method: 'POST', body: JSON.stringify(req), signal }))
  }

  async getJob(jobId: string, signal?: AbortSignal): Promise<Job> {
    return V.job(await this.request(`/jobs/${encodeURIComponent(jobId)}`, { signal }))
  }

  async listRecipes(signal?: AbortSignal): Promise<RecipeSummary[]> {
    return V.recipeList(await this.request('/recipes', { signal }))
  }

  async getRecipe(id: string, signal?: AbortSignal): Promise<Recipe> {
    return V.recipe(await this.request(`/recipes/${encodeURIComponent(id)}`, { signal }))
  }

  async ask(recipeId: string, req: AskRequest, signal?: AbortSignal): Promise<AskResponse> {
    return V.ask(
      await this.request(`/recipes/${encodeURIComponent(recipeId)}/ask`, {
        method: 'POST',
        body: JSON.stringify(req),
        signal,
      }),
    )
  }

  async check(recipeId: string, cardId: string, frame: Blob, signal?: AbortSignal): Promise<CheckResponse> {
    const form = new FormData()
    form.append('cardId', cardId)
    form.append('frame', frame, 'frame.jpg')
    return V.check(
      await this.request(`/recipes/${encodeURIComponent(recipeId)}/check`, {
        method: 'POST',
        body: form,
        signal,
      }),
    )
  }

  async getEvidence(recipeId: string, signal?: AbortSignal): Promise<Evidence> {
    return V.evidence(await this.request(`/recipes/${encodeURIComponent(recipeId)}/evidence`, { signal }))
  }
}
