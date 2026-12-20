# Andaaz Se · frontend ⇄ backend contract

*For the backend. Written Sun 20 Dec 2026, early morning, alongside the new frontend in `frontend/`.*

The frontend talks to one base URL (API Gateway stage URL, a Lambda function URL, or `http://localhost:3001` while developing). Every route below is relative to it. The TypeScript source of truth is [`frontend/src/lib/api/types.ts`](../frontend/src/lib/api/types.ts); this page explains it.

**Point the frontend at the backend** in either way:
- build time: `VITE_API_BASE_URL=https://abc123.execute-api.ap-south-1.amazonaws.com/prod npm run build`
- run time: click the **Demo data** pill in the top bar → paste the URL → **Test /health** → **Use this backend**.

Until a backend is connected the app runs a local **demo client** whose screens are all labelled *Demo data*. Never record the demo client for the submission video: BLUEPRINT-v6 requires real app runs.

## Golden path (the video)

| Blueprint beat | Screen | Calls |
|---|---|---|
| 1:09 upload | `/create` | `POST /uploads` → `PUT uploadUrl` (straight to S3) → `POST /jobs` |
| 1:13 after processing | `/create/:jobId` | `GET /jobs/:jobId` every 1.5–5 s until `ready` |
| 1:16–1:37 cards, mango 1 kg, aavapindi, taati bellam | `/recipes/:id` | `GET /recipes/:id` (cards + `video.url`) |
| 1:43–1:58 voice question + answer | `/recipes/:id` → Ask | `POST /recipes/:id/ask` |
| 1:58 back to the chilli card, play Dadi | `/recipes/:id` | plays `cards[].clip` from `video.url` (no call) |
| 2:22–2:40 AWS evidence | `/recipes/:id/evidence` | `GET /recipes/:id/evidence` |
| Cook-along (optional extra) | `/recipes/:id/cook` | `POST /recipes/:id/check` (multipart) |

## CORS (the first thing that breaks)

1. **API**: allow the frontend origin (`http://localhost:5173`, the Amplify domain), methods `GET, POST, OPTIONS`, header `Content-Type`. Expose `x-request-id` so error screens can show it.
2. **S3 bucket** (the browser `PUT`s the video directly): CORS rule allowing `PUT` from the same origins, `AllowedHeaders: ["*"]`, `ExposeHeaders: ["ETag"]`.
3. **Playback**: `video.url` must be playable by a `<video>` tag: a pre-signed `GET` (valid ≥ 1 h) or CloudFront. MP4 (H.264/AAC) is safest.

## Errors

Any non-2xx with a JSON body like either of these is shown to the user verbatim:

```json
{ "error": { "code": "not_found", "message": "That recipe was not found." } }
{ "message": "Transcribe job failed: unsupported media." }
```

## Routes

### `GET /health`
```json
{ "ok": true, "region": "ap-south-1", "version": "2026-12-20",
  "services": [
    { "name": "Amazon S3", "status": "ok" },
    { "name": "Amazon Transcribe", "status": "ok" },
    { "name": "Amazon Bedrock", "status": "ok", "detail": "amazon.nova-lite" },
    { "name": "AWS Lambda", "status": "ok" } ] }
```
`status`: `ok | degraded | down | unknown`. Used by the Connect dialog.

### `POST /uploads`
Request `{ "filename": "dadi-avakaya.mp4", "contentType": "video/mp4", "sizeBytes": 26214400 }`

Response
```json
{ "uploadId": "up_01J…", "uploadUrl": "https://bucket.s3.ap-south-1.amazonaws.com/uploads/up_01J…/dadi-avakaya.mp4?X-Amz-…",
  "uploadHeaders": { "Content-Type": "video/mp4" }, "key": "uploads/up_01J…/dadi-avakaya.mp4", "bucket": "andaaz-media" }
```
The browser then sends `PUT uploadUrl` with exactly `uploadHeaders` (default: `Content-Type` = the file's type). If the presign signs `Content-Type`, return it in `uploadHeaders` so they match.

### `POST /jobs`
Request `{ "uploadId": "up_01J…", "title": "Dadi’s Avakaya", "cookName": "Dadi", "languageHints": ["te-IN", "en-IN"] }`

Response: a `Job` (below), usually `status: "queued"` or `"transcribing"`.

Suggested Transcribe call: `StartTranscriptionJob` with `IdentifyMultipleLanguages: true`, `LanguageOptions: languageHints` (te-IN + en-IN is a supported pair), `Settings.ShowSpeakerLabels: true, MaxSpeakerLabels: 2`.
- **One language selected** (`languageHints` has a single entry, always the case for Kannada, which isn't in multi-language identification): use `LanguageCode: <that code>` instead of `IdentifyMultipleLanguages`.
- AWS recommends **≥ 30 s of speech** for language identification; the blueprint's master is ~25 s. Test the real file early.
- Transcribe doesn't write numbers as digits in Telugu: "one kilo" said in English is the reliable path for the 1 kg card.
- Input: **MP4 (H.264 + AAC)**. MOV isn't in Transcribe's batch formats; the UI warns, but normalise server-side if you accept it.

### `GET /jobs/:jobId`
```json
{ "jobId": "job_01J…", "status": "transcribing", "createdAt": "2026-12-20T09:14:02Z",
  "transcribeJobName": "andaaz-job_01J…",
  "stages": [
    { "key": "upload", "status": "done", "service": "Amazon S3", "operation": "PutObject", "startedAt": "…", "endedAt": "…" },
    { "key": "transcribe", "status": "running", "service": "Amazon Transcribe", "operation": "StartTranscriptionJob", "startedAt": "…" },
    { "key": "understand", "status": "pending", "service": "Amazon Bedrock", "operation": "Converse" },
    { "key": "cards", "status": "pending", "service": "AWS Lambda" },
    { "key": "save", "status": "pending", "service": "Amazon DynamoDB", "operation": "PutItem" } ],
  "recipeId": null }
```
- `status`: `queued | transcribing | extracting | ready | failed`. On `ready`, set `recipeId`. On `failed`, set `error: { code, message }`.
- `stages[].key`: `upload | transcribe | understand | cards | save`; `status`: `pending | running | done | failed | skipped`. Only report stages you really run; the screen shows exactly what you send, with real elapsed times from `startedAt`/`endedAt`. Omit a stage rather than fake it.

### `GET /recipes`
`RecipeSummary[]` (or `{ "items": [...] }`): `id, title, dish?, cookName?, createdAt, cardCount, languages?, coverColor?`.

### `GET /recipes/:id`
```json
{ "id": "rec_01J…", "title": "Dadi’s Avakaya", "dish": "Andhra mango pickle", "cookName": "Dadi",
  "createdAt": "…", "cardCount": 6, "languages": ["te-IN", "en-IN"], "jobId": "job_01J…",
  "video": { "url": "https://…signed…", "durationSec": 25.0, "filename": "dadi-avakaya.mp4" },
  "cards": [ CARD, … ] }
```

**Card** (ordered by `order`, 1-based, in the order she did things):

| Field | Rule |
|---|---|
| `id` | stable string, used in URLs (`?card=chilli`) |
| `kind` | `ingredient` (mango), `term` (aavapindi = mustard powder), `condition` (chilli: depends on heat), `secret` (taati bellam right after chilli), `step`, `checkpoint` (a visual Wait/Now decision) |
| `title`, `nativeTitle?` | English title; her script if known, e.g. `"తాటి బెల్లం"` |
| `body` | one or two plain sentences |
| `why?` | her reason, only if she said one |
| `quantity?` | Omit it on cards that aren't about an amount. Otherwise exactly one of:<br>`{ value: "1", unit: "kg", status: "confirmed" \| "estimate", source: "spoken" \| "family", note? }`<br>`{ value: null, status: "unknown", source: "none", note? }`<br>There is no `visual` source: never derive grams from video, Bedrock's prose, or another recipe. Jaggery: always `unknown`. **The frontend enforces this**: anything else is shown as *◇ Not specified*, and a `source: "spoken"` amount must appear in the card's own `quotes` (as digits or a number word: one/okati/ek…), or it is downgraded to not specified. Keep `body` prose free of amounts nobody said. |
| `clip` | `{ startSec, endSec }` in the source video. Taken from Transcribe word timings; pad ~0.3–0.5 s before and after so her words aren't clipped. For the secret card start before the chilli stops (blueprint 1:29). |
| `quotes?` | `[{ original, lang, translation?, speaker?, speakerId?, clip? }]` exact transcript words. `speakerId` is Transcribe's raw label (`spk_0`); set `speaker` ("Dadi", "Granddaughter") **only when a person verified it**, never by assuming the first speaker is the cook. `clip` = the seconds of that quote; the UI subtitles only the quote being spoken. |
| `aliases?` | `["aavapindi", "mustard powder"]` |
| `reference?` | checkpoint only: `{ wait: Clip, now: Clip }` |

### `POST /recipes/:id/ask`
Request `{ "question": "My chilli powder is stronger. What did Dadi say about adjusting it?", "inputMode": "voice", "cardId": "chilli" }`

Response
```json
{ "answer": "Every brand is different, Dadi said: if yours is hotter, use less.",
  "grounded": true, "refused": false, "noAmount": false, "recipeId": "rec_01J…",
  "citations": [ { "cardId": "chilli", "clip": { "startSec": 9.5, "endSec": 15.0 }, "quote": "Ghaatu ekkuvaite takkuva veyyi.", "segmentIds": [3] } ],
  "latencyMs": 820, "model": "amazon.nova-lite-v1:0", "audioUrl": null }
```
- Answer **only** from the recipe's transcript/cards (put them in the prompt; no web, no general cooking knowledge).
- If the recording doesn't answer it: `grounded: false, refused: true`, say so plainly, `citations: []`.
- Asked for an amount nobody said (e.g. jaggery): answer that she didn't say, and cite the card.
- Keep it ≤ 2 sentences (≈ 16 words fits the video's 8 s reply budget).
- `citations[].clip` makes a **Hear Dadi explain** button. It must be the seconds that answer the question (her words + ~0.5 s quiet each side), not the whole card: for the chilli question that is the last ~5.5 s of I03 (Dadi's advice, not the granddaughter's question).
- Citations must name existing `cardId`s of **this** recipe, and `clip` must sit inside that card's clip (±1 s). **The frontend drops anything else, and an answer without a valid, playable citation is shown as "No source found", not "From her words".** A `recipeId` that doesn't match the open recipe un-grounds the answer.
- `noAmount: true` when the recording covers the topic but no amount was said (the jaggery case). `refused: true` only when the recording doesn't cover it at all.
- Include `recipeId` and, if you can, `citations[].segmentIds` (the transcript segments used).
- `audioUrl` (optional, e.g. Amazon Polly) is played instead of the browser voice.

### `POST /recipes/:id/check` (cook-along, optional)
`multipart/form-data`: `cardId`, `frame` (JPEG ≤ 960 px wide). Response `{ "verdict": "wait" | "now" | "cant_compare", "reason": "…", "confidence": 0.7, "replay": { "startSec": 24, "endSec": 25 } }`. Prefer `cant_compare` to a guess. "Now" means visually similar, never "safe".

### `GET /recipes/:id/evidence`
The AWS beat (2:22–2:40). Fill it from the real Transcribe job, never by hand.
```json
{ "service": "Amazon Transcribe", "operation": "StartTranscriptionJob",
  "jobName": "andaaz-job_01J…", "region": "ap-south-1", "status": "COMPLETED",
  "mediaUri": "s3://andaaz-media/uploads/up_01J…/dadi-avakaya.mp4",
  "createdAt": "…", "completedAt": "…",
  "languages": [ { "code": "te-IN", "durationSec": 15.5 }, { "code": "en-IN", "durationSec": 6.0 } ],
  "segments": [ { "startSec": 10.0, "endSec": 14.4, "lang": "te-IN", "speaker": "spk_0",
                  "text": "Okko kampenidi okkolaa untundi. Ghaatu ekkuvaite takkuva veyyi.",
                  "words": [ { "text": "Ghaatu", "startSec": 12.5, "endSec": 12.9, "confidence": 0.91 } ] } ],
  "mappings": [ { "cardId": "chilli", "cardTitle": "Red chilli powder", "clip": { "startSec": 7.0, "endSec": 15.0 }, "text": "…" } ],
  "trace": [ { "service": "Amazon S3", "operation": "PutObject", "id": "…" },
             { "service": "Amazon Transcribe", "operation": "StartTranscriptionJob", "id": "andaaz-job_01J…", "ms": 41000 },
             { "service": "Amazon Bedrock", "operation": "Converse", "id": "req-…", "ms": 2300 } ] }
```
Mapping from Transcribe JSON (multi-language job):
- `results.language_codes[]` (`language_code`, `duration_in_seconds`) → `languages` (`code`, `durationSec`). If you don't have durations, omit them: the UI then hides the split bar instead of guessing.
- `results.audio_segments[]` (`start_time`, `end_time`, `transcript`, `language_code`, `speaker_label`, `items` = item IDs) → `segments`. **Times arrive as strings: convert to numbers.**
- `results.items[]` of `type: "pronunciation"`, resolved through each segment's item IDs → `segments[].words`: `text` = `alternatives[0].content`, `startSec`/`endSec` = `start_time`/`end_time` (strings → numbers), `confidence` = `alternatives[0].confidence`. Segments or words without both times are dropped by the UI, never shown as 0.
- `mappings` = each card's clip and the passage it came from; the UI shows both times to 0.1 s.

## Completion guarantees

- `status: "ready"` **must** come with `recipeId` (the UI treats ready-without-recipe as still working).
- A ready recipe has a playable `video.url`; give `video.expiresAt` for pre-signed URLs. When playback fails the UI offers **Refresh video link**, which re-fetches `GET /recipes/:id`, so return a fresh URL each time.
- Every card with a replay button needs a valid `clip` (`0 ≤ startSec < endSec ≤ duration`). Silent visual steps (I04 chilli falling) have no words: give them the interval from the edit log / visual model, or leave `clip` out and the card simply has no replay.
- Optional `video.disclosure` (e.g. *AI-generated cooking footage for demonstration · AI voices*) is printed under the player; the frontend also reads `VITE_MEDIA_DISCLOSURE`.

## Quick local test

```powershell
cd frontend; $env:VITE_API_BASE_URL="http://localhost:3001"; npm run dev
```
