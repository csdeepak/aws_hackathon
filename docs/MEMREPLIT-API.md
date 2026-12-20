# MemReplit · what the app needs from the Express server

*For the backend. Sun 20 Dec 2026, afternoon. The app is in [`memreplit/`](../memreplit/README.md).*

MemReplit follows **Athreya's `docs/ARCHITECTURE.md`** (branch `features-and-reports`) as written: same routes, same `recipe.json`, same `{ error, message }` errors and `X-Request-ID` headers. This page lists (1) how the app uses those routes and (2) the **additions** your diagram needs for Capture · Review · Show Amma · Cook. The design behind the additions is [`docs/design/memreplit-research.md`](design/memreplit-research.md) (Codex).

A runnable mock of everything below: `cd memreplit && npm run mock` (port 3001). It's also the quickest reference for the JSON.

## Connecting

- **Dev, no CORS:** `VITE_API_PROXY=http://localhost:3000 npm run dev` in `memreplit/`. The app then calls `/api/*` and `/health` on its own origin and Vite forwards them.
- **Or** the app's Connect dialog (top bar) → `http://localhost:3000` → needs CORS for `http://localhost:5174`, allowing `Content-Type` and `If-Match`, exposing `ETag` and `X-Request-ID`.
- Without a server the app runs clearly-labelled demo data built from `samples/recipe.sample.json`.

## 1. Routes from ARCHITECTURE.md, as the app calls them

| App step | Call | Notes |
|---|---|---|
| Connect | `GET /health` | `{ ok, services: [{ name, status }] }` (a `{ "Amazon S3": "ok" }` map also works) |
| Part 1 upload | `POST /api/recipes` multipart: `title`, `cookName?`, `languages` ("te-IN,en-IN"), **`markers`** (JSON, see below), `video` | Return `{ id }` (201). Upload progress is shown from the browser's own byte counter. |
| Start transcribe | `POST /api/recipes/:id/process` | Return `{ jobName }`. Called right after the upload. |
| Poll | `GET /api/recipes/:id/process?job=…` | `{ status: "IN_PROGRESS" \| "COMPLETED" \| "FAILED", reason? }`; polled at most every 4 s |
| Build cards | `POST /api/recipes/:id/build` | Called **once**, when the job is COMPLETED. Return `{ recipe, gaps, requestId }`. If the page reloads mid-build, the app polls `GET /api/recipes/:id` until `status` is `ready` or `failed`. |
| Recipes | `GET /api/recipes` | Array (or `{ items }`) of recipe.json minus cards is fine; `cardCount` if you have it |
| Open | `GET /api/recipes/:id` **with `ETag`** + `GET /api/recipes/:id/video` → `{ url }` | The 10-minute link; on playback error the app offers "Refresh video link" (re-fetches both) |
| Review save | `PUT /api/recipes/:id` with **`If-Match: <ETag>`** | Body is your recipe.json with the family's edits merged in (unknown fields kept, changed cards get `editedBy: "family"`). 409 → "Someone else saved first". |
| Ask (extra) | `POST /api/recipes/:id/ask` `{ question, inputMode }` | Your shape `{ answer, cardId, segmentIds, passage, grounded, requestId, latencyMs }`. The app plays `passage` seconds ± 0.5 s. |
| Evidence | `GET /api/recipes/:id/evidence` | `{ jobName, status, languagesDetected, videoKey, fileName, segments: [{ id, start, end, lang, text }], requestIds: { build, ask, … } }` |

**Card fields the app reads** (all from your `recipe.json`): `id, order, type, title, said, meaning, quantity {asSaid, display, source, confirmed}, condition {if, then}, terms, segmentIds, clip {start, end}, editedBy`.
The app re-checks spoken amounts: a `source: "spoken"` quantity whose number (or `asSaid` phrase) isn't in `said` is shown as **◇ Not specified**.

## 2. Additions

### Markers (sent with the upload)
`markers` = `[{ "kind": "step" | "wait" | "now", "atSec": 32.1 }]`, timed on the recording's own clock. Store them on the recipe as `markers`; the Review screen offers them as shortcuts for her Wait/Now moments. Validation: numbers ≥ 0, `kind` in the list, else `400 {"error":"invalid_marker"}`.

### Optional card fields the app reads and writes
| Field | Meaning |
|---|---|
| `why` | Her reason, only if she said one |
| `important` | Step not to get wrong (secret cards count as important automatically) |
| `timeline: { start, duration }` | Her time for the step. If absent the app derives it from the clips. Shown only for continuous footage ≥ 60 s. |
| `checkpoint` | The camera checkpoint, below |

```json
"checkpoint": {
  "version": 1, "mode": "decision", "reviewed": true,
  "requires": ["c3", "c4"], "mustSee": ["mango"],
  "facts": { "mango": "Mango pieces visible in the bowl", "bare": "Exposed uncoated mango flesh", "coated": "Every visible piece covered in spice mixture" },
  "wait": { "atSec": 22.5, "frameId": "ref-w1", "expected": { "bare": "present", "coated": "absent" } },
  "now":  { "atSec": 24.7, "frameId": "ref-n1", "expected": { "bare": "absent", "coated": "present" } },
  "waitAdvice": "Turn the pieces over and keep mixing.",
  "nowAdvice": "The visible pieces look evenly coated."
}
```
The Review screen writes a simple form of this: facts `not_ready` / `ready` (+ `must_0…`) from two sentences the family types.

### New routes
| Method · path | Request | Response |
|---|---|---|
| `POST /api/recipes/:id/references` | `{ cardId, waitSec, nowSec }` | ffmpeg cuts her reference JPEGs → `{ waitFrameId, nowFrameId, version }`. Bump `checkpoint.version` (replies pinned to an older version no longer trigger). `400 invalid_marker` if the two moments are under 0.5 s apart. Called after a Review save, only for changed moments. |
| `POST /api/recipes/:id/check-pan` | multipart `cardId`, `version`, `intervalMs` (1500), `completedIds` (JSON array: steps the cook completed in this run), `frameA`, `frameB` (JPEG ≤ 960 px) | `{ verdict, reason, replyId?, requestId, latencyMs, message? }` — invoke **Lambda check-pan**: Bedrock (Converse, temperature 0, her reference frames + the two frames) returns the observation JSON; **`decide()`** picks the verdict. Valid refusals are `200`. |
| `POST /api/recipes/:id/attempts` | multipart `cardId`, `media` (video), `note?` | `201 { id, cardId, mediaId, createdAt }`; append to `recipe.attempts` |
| `POST /api/recipes/:id/attempts/:aid/replies` | multipart `audio`, `when` (`wait` \| `now`), `version` | `201 { id, attemptId, cardId, when, version, mediaId, createdAt }`; append to `recipe.replies` |
| `GET /api/recipes/:id/media/:mediaId` | — | `{ url, expiresIn: 600 }` (presigned) |

`verdict` ∈ `on_track · wait · now · looks_wrong · cant_compare`; `reason` ∈ `wait_match · now_match · expected_state · missing_ingredient · wrong_order · view_blocked · low_light · blurred · poor_view · uncertain · ambiguous · insufficient_evidence · unconfirmed_prerequisite`. Anything else is shown as **Can't compare**. If you match a pinned reply on a Wait, return its `replyId`; the app plays it once per cooking run.

### The rule, ready to copy
[`memreplit/src/lib/decide.ts`](../memreplit/src/lib/decide.ts) is dependency-free TypeScript: `parseObservation(bedrockJson, factKeys)` validates Bedrock's output strictly and `decide(observation, checkpoint, completedIds)` applies the nine rules in order (blocked/dark/blurred refuse, frames must agree, "Now" needs ≥ 0.95 on every decisive fact and finished prerequisites, never uses elapsed time). 7 tests in `decide.test.ts`. The thresholds are starting values: test on real clips (≥ 3/4 clear checks right, 0 early "Now", 2/2 blocked refused) before claiming automatic checks; otherwise the app's **Compare by eye** fallback is the honest path.

Bedrock observation schema (from the research):
```json
{ "frames": [ { "view": "clear|blocked|too_dark|blurred|out_of_frame|glare", "confidence": 0.0,
                "facts": { "<each checkpoint fact key>": { "state": "present|absent|unknown", "confidence": 0.0 } } }, { … } ] }
```
