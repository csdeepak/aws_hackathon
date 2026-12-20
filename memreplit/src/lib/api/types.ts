/**
 * Andaaz Se — frontend ⇄ backend contract.
 *
 * This file is the single source of truth for the shapes the UI expects.
 * The matching HTTP routes are documented in docs/API-CONTRACT.md.
 * Keep both in step when either side changes.
 */

/** BCP-47 tags the backend may report. Transcribe batch multi-language ID covers te-IN and en-IN. */
export type LanguageCode = 'te-IN' | 'en-IN' | 'hi-IN' | 'kn-IN' | 'ta-IN' | 'en-US' | (string & {})

export interface ServiceHealth {
  /** Product name as judges should read it, e.g. "Amazon Transcribe". */
  name: string
  status: 'ok' | 'degraded' | 'down' | 'unknown'
  detail?: string
}

export interface Health {
  ok: boolean
  version?: string
  region?: string
  services: ServiceHealth[]
}

/* ───────────── Upload ───────────── */

export interface CreateUploadRequest {
  filename: string
  contentType: string
  sizeBytes: number
}

export interface CreateUploadResponse {
  uploadId: string
  /** Pre-signed S3 PUT URL. The browser uploads the file straight to S3. */
  uploadUrl: string
  /** Extra headers the PUT must carry (e.g. Content-Type), if the presign requires them. */
  uploadHeaders?: Record<string, string>
  /** S3 object key, shown on the evidence screen. */
  key: string
  bucket?: string
}

/* ───────────── Processing job ───────────── */

export type JobStatus = 'queued' | 'transcribing' | 'extracting' | 'ready' | 'failed'

export type StageKey = 'upload' | 'transcribe' | 'understand' | 'cards' | 'save'
export type StageStatus = 'pending' | 'running' | 'done' | 'failed' | 'skipped'

export interface JobStage {
  key: StageKey
  status: StageStatus
  /** AWS product that did this stage, if any: "Amazon S3", "Amazon Transcribe", "Amazon Bedrock"… */
  service?: string
  /** API operation, e.g. "StartTranscriptionJob". */
  operation?: string
  startedAt?: string
  endedAt?: string
  detail?: string
}

export interface CreateJobRequest {
  uploadId: string
  title?: string
  cookName?: string
  /** Hints for multi-language identification. Default: ['te-IN', 'en-IN']. */
  languageHints?: LanguageCode[]
}

export interface Job {
  jobId: string
  /** Original filename, shown on the processing screen. */
  filename?: string
  /** Title the recipe will be saved under. */
  title?: string
  status: JobStatus
  createdAt: string
  updatedAt?: string
  stages: JobStage[]
  recipeId?: string
  /** Name of the Amazon Transcribe job, for the evidence screen. */
  transcribeJobName?: string
  error?: { code: string; message: string }
}

/* ───────────── Recipe package ───────────── */

export type CardKind =
  | 'ingredient' // mango 1 kg
  | 'term' // aavapindi = mustard powder
  | 'condition' // chilli: if yours is hotter, use less
  | 'secret' // taati bellam right after the chilli
  | 'step' // mix until every piece is coated
  | 'checkpoint' // a visual Wait / Now decision

export type QuantityStatus = 'confirmed' | 'estimate' | 'unknown'
export type QuantitySource = 'spoken' | 'family' | 'none'

/**
 * A quantity is either something a person said / confirmed, or explicitly unknown.
 * There is no "visual" source: amounts are never inferred from the camera or another recipe.
 */
export type Quantity =
  | {
      /** As shown to the cook, e.g. "1". */
      value: string
      unit?: string
      status: 'confirmed' | 'estimate'
      source: 'spoken' | 'family'
      /** Free text explaining the source, e.g. "Said aloud at 0:01". */
      note?: string
    }
  | { value: null; unit?: undefined; status: 'unknown'; source: 'none'; note?: string }

export interface Clip {
  /** Seconds into the recipe's source video. */
  startSec: number
  endSec: number
}

export interface Quote {
  /** Words as spoken, in the original script or romanised. */
  original: string
  /** Language the transcript reported for this passage. */
  lang?: LanguageCode
  /** English subtitle. */
  translation?: string
  /** Display name, only once a person has verified who spoke ("Dadi"). */
  speaker?: string
  /** Raw diarization label from Amazon Transcribe, e.g. "spk_0". */
  speakerId?: string
  /** Exactly when these words were said, if known. */
  clip?: Clip
}

export interface Card {
  id: string
  order: number
  kind: CardKind
  title: string
  /** Title in the cook's own script, e.g. "తాటి బెల్లం". */
  nativeTitle?: string
  body: string
  /** Her reason, in one line: what keeps this better than a written recipe. */
  why?: string
  quantity?: Quantity
  clip?: Clip
  quotes?: Quote[]
  /** Other names for the same thing, e.g. ["aavapindi", "mustard powder"]. */
  aliases?: string[]
  /** For checkpoint cards: the reference clips the camera check compares against. */
  reference?: { wait?: Clip; now?: Clip }
  /** Family review state: true once a person edited or confirmed this card. */
  reviewed?: boolean
  /** Transcript segments the card was built from (the server computes the clip from these). */
  segmentIds?: string[]
  /** Flagged by Bedrock or the family as a step not to get wrong. */
  important?: boolean
  /** Her own timing for this step, from the recording. A reference, never a timer. */
  herTime?: { startSec: number; durationSec?: number }
  /** What the camera should see, for checks during replication. */
  expect?: { readyCue?: string; notReadyCue?: string; mustSee?: string[] }
  /** Visual checkpoint (docs/design/memreplit-research.md §1). */
  checkpoint?: Checkpoint
  /** What goes in at this step (or, on the first card, everything in the recipe). */
  ingredients?: { name: string; native?: string }[]
  /** How she knows it is enough or ready. */
  andaaz?: Andaaz
}

/** Cooking by feel: a sign instead of a measurement. */
export interface Andaaz {
  /** "Stop when there is a small pool of oil in the pan." */
  cue: string
  /** said: from her words · seen: from how the food looks in the video. */
  from: 'said' | 'seen'
  /** The words that gave the sign, only when she said it. */
  words?: string
  wordsMeaning?: string
  hand?: string
  /** The seconds that show the sign. */
  clip?: Clip
}

export interface CheckpointRef {
  atSec: number
  frameId?: string
  /** Fact key → expected state in her reference frame. */
  expected?: Record<string, 'present' | 'absent'>
}

export interface Checkpoint {
  version: number
  /** decision: Wait vs Now · state: one expected look (supports on_track). */
  mode: 'decision' | 'state'
  reviewed: boolean
  /** Card ids that must be done first (from the learner's own step history). */
  requires?: string[]
  mustSee?: string[]
  /** Facts that must NOT be visible yet (a later ingredient), for "wrong order". */
  mustNotSeeYet?: string[]
  /** Observable facts Bedrock reports on, e.g. { coated: "Every visible piece covered in spice mixture" }. */
  facts?: Record<string, string>
  wait?: CheckpointRef
  now?: CheckpointRef
  waitAdvice?: string
  nowAdvice?: string
}

/** A tap made while recording: "a new step starts here", "this is Wait", "this is Now". */
export interface Marker {
  kind: 'step' | 'wait' | 'now'
  /** Seconds from the start of the recording (same clock as the uploaded video). */
  atSec: number
}

/** A card the server couldn't verify (e.g. an amount not found in her words). Shown to the family to fill in. */
export interface Gap {
  cardId?: string
  reason: string
  detail?: string
}

/** The learner's attempt at a step, attached for Amma to watch ("Show Amma"). */
export interface Attempt {
  id: string
  cardId: string
  createdAt: string
  note?: string
  mediaId?: string
}

/** Amma's recorded reply, pinned to a step and to what the pan looks like when it should play. */
export interface Reply {
  id: string
  cardId: string
  /** Play this when the learner's pan looks like Amma's "wait" (not ready) or "now" (ready). */
  when: 'wait' | 'now'
  attemptId?: string
  createdAt: string
  durationSec?: number
  mediaId?: string
  /** Checkpoint version it was pinned against; a changed reference invalidates it. */
  version?: number
}

export interface RecipeVideo {
  /** Playable URL (pre-signed S3 GET or CloudFront). */
  url: string
  durationSec?: number
  posterUrl?: string
  filename?: string
  /** When the pre-signed URL stops working (ISO). The UI offers a refresh after it. */
  expiresAt?: string
  /** Shown under the player, e.g. "AI-generated cooking footage for demonstration · AI voices". */
  disclosure?: string
}

export interface RecipeSummary {
  id: string
  title: string
  dish?: string
  cookName?: string
  createdAt: string
  cardCount: number
  languages?: LanguageCode[]
  coverColor?: string
}

export interface Recipe extends RecipeSummary {
  description?: string
  video?: RecipeVideo
  cards: Card[]
  jobId?: string
  status?: 'processing' | 'ready' | 'failed'
  /** Increases on every save. */
  revision?: number
  /** Concurrency token for saves (If-Match). */
  etag?: string
  gaps?: Gap[]
  attempts?: Attempt[]
  replies?: Reply[]
  /** Taps made while recording (Mark step / Wait / Now). */
  markers?: Marker[]
  /** The server's own JSON, kept so saving changes only what a person edited. */
  raw?: unknown
}

export interface YoutubeInput {
  url: string
  title?: string
  cookName?: string
  /** The person confirms the video is theirs or that they may use it. */
  rights: boolean
}

export interface YoutubePreview {
  videoId: string
  title: string
  channel: string
  durationSec: number | null
  thumbnail: string
  maxSec: number
}

export interface UploadInput {
  file: Blob
  filename: string
  title: string
  cookName?: string
  languageHints?: LanguageCode[]
  markers?: Marker[]
}

/* ───────────── Assistant ───────────── */

export interface AskRequest {
  question: string
  /** Card the cook is looking at, for context. */
  cardId?: string
  /** 'voice' if the question came through the microphone. */
  inputMode?: 'voice' | 'text'
}

export interface Citation {
  cardId: string
  /** The seconds that answer the question (her words plus ~0.5 s of quiet), not the whole card. */
  clip?: Clip
  quote?: string
  /** Transcript segment indices / IDs the answer used. */
  segmentIds?: (string | number)[]
}

export interface AskResponse {
  answer: string
  /** True only when the answer is supported by the cook's own words. */
  grounded: boolean
  /** True when the assistant declined (nothing in the recording answers this). */
  refused?: boolean
  /** True when the recording covers the topic but no amount was said (e.g. jaggery). */
  noAmount?: boolean
  recipeId?: string
  citations: Citation[]
  /** Optional synthesized speech (e.g. Amazon Polly). */
  audioUrl?: string
  latencyMs?: number
  model?: string
}

/* ───────────── Camera check ───────────── */

/**
 * on_track: matches what this step should look like · wait: like her "not yet" · now: like her "ready"
 * looks_wrong: something doesn't match (reasonCode says what) · cant_compare: refused (blocked, dark, unsure)
 */
export type CheckVerdict = 'on_track' | 'wait' | 'now' | 'looks_wrong' | 'cant_compare'
export type CheckReason = 'missing_ingredient' | 'wrong_order' | 'not_ready' | 'overdone' | 'view_blocked' | 'too_dark' | 'low_confidence' | 'no_reference' | (string & {})

export interface CheckResponse {
  verdict: CheckVerdict
  reason: string
  /** What Amazon Bedrock said it saw in the pan, before our rule decided. */
  observation?: string
  reasonCode?: CheckReason
  /** Amma's reply the server matched to this Wait, if any. */
  replyId?: string
  requestId?: string
  confidence?: number
  /** Which reference clip to replay next to the verdict. */
  replay?: Clip
  latencyMs?: number
  model?: string
}

/* ───────────── Evidence ───────────── */

export interface TranscriptWord {
  text: string
  startSec: number
  endSec: number
  confidence?: number
}

export interface TranscriptSegment {
  startSec: number
  endSec: number
  text: string
  lang?: LanguageCode
  speaker?: string
  words?: TranscriptWord[]
}

export interface ClipMapping {
  cardId: string
  cardTitle: string
  clip: Clip
  /** The transcript passage the clip was cut from. */
  text: string
}

export interface Evidence {
  service: string // "Amazon Transcribe"
  operation: string // "StartTranscriptionJob"
  jobName: string
  region?: string
  mediaUri: string // s3://bucket/key
  status: string
  languages: { code: LanguageCode; durationSec?: number }[]
  createdAt?: string
  completedAt?: string
  segments: TranscriptSegment[]
  mappings: ClipMapping[]
  /** Other AWS calls in the pipeline, shown as a trace. */
  trace?: { service: string; operation: string; at?: string; ms?: number; id?: string }[]
}

/* ───────────── Errors ───────────── */

export class ApiError extends Error {
  readonly status: number
  readonly code: string
  readonly requestId?: string
  constructor(message: string, status: number, code = 'error', requestId?: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.requestId = requestId
  }
}
