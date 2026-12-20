# Andaaz Se: architecture

## The simple picture

```
 Phone / laptop browser            Laptop: Node.js server              AWS (one SAM stack)
 ──────────────────────            ──────────────────────              ───────────────────
 Upload screen      ── video ──▶   convert (ffmpeg) ── upload ──▶      Amazon S3 (private bucket)
 Library screen     ◀─ list ────   read recipes      ◀─────────        │
 Recipe (Q cards)   ◀─ clip link ─ presign (10 min)                     │
                                    start / poll / build ── invoke ──▶ Lambda: process-recording
                                                                        ├─▶ Amazon Transcribe (batch, te-IN + en-IN)
                                                                        └─▶ Amazon Bedrock (draft the cards)
 Ask screen (mic)   ── audio ──▶   Amazon Transcribe Streaming (en-IN)
                    ── question ─▶ ask ─────────────── invoke ──▶      Lambda: ask-recipe ──▶ Amazon Bedrock
 Evidence screen    ◀─ job, times, request IDs ─────────────────       Amazon CloudWatch Logs
```

**In words:** the browser never talks to AWS directly and never holds AWS credentials. A small server on the laptop does the safe work: it converts video, uploads to S3, creates short-lived playback links and calls two Lambda functions. The Lambdas do the AI work under IAM roles that only allow what each one needs.

```mermaid
flowchart LR
  B[Browser: Upload, Library, Recipe, Ask, Evidence] -->|HTTP| S[Local Node server]
  S -->|multipart upload, presigned GET| S3[(Amazon S3)]
  S -->|Invoke| PR[Lambda process-recording]
  S -->|Invoke| AR[Lambda ask-recipe]
  S -->|StartStreamTranscription| TS[Amazon Transcribe Streaming]
  PR -->|StartTranscriptionJob| T[Amazon Transcribe]
  T -->|transcript.json| S3
  PR -->|Converse| BR[Amazon Bedrock]
  AR -->|Converse| BR
  PR --> S3
  AR --> S3
  PR --> CW[CloudWatch Logs]
  AR --> CW
```

## Why each AWS service

| Service | Job in Andaaz Se | Why this one |
|---|---|---|
| **Amazon S3** | Stores the video, transcript, segments and `recipe.json` | Private, encrypted and versioned. Presigned links let the browser play clips without credentials |
| **Amazon Transcribe** (batch) | Turns Dadi's Telugu + English into words with start and end times | Multi-language identification for `te-IN` and `en-IN`, plus word timestamps, which give us the clip times |
| **Amazon Transcribe Streaming** | Turns G's spoken question into text in about a second | Fast enough for a voice question; no file upload needed |
| **Amazon Bedrock** (Converse API, Amazon Nova Lite) | Groups segments into Q cards; answers questions from the segments | Managed model under an IAM role, no API keys. The model ID is a deploy parameter |
| **AWS Lambda** (Node.js 24, arm64) | `process-recording` and `ask-recipe` | Pay per use; each has its own least-privilege role |
| **Amazon CloudWatch Logs** | One JSON log line per request, with a request ID | Lets the Evidence view link to real logs; 14-day retention |
| **AWS SAM** | Defines all of the above in `infra/template.yaml` | One command recreates the stack; judges can read the whole design |

Optional extras: **Amazon Polly** (spoken reply, F10), and **AWS Amplify Hosting + Amazon API Gateway + Amazon Cognito** (second device, F8).

## The main idea that keeps it honest

**AI suggests, our code checks.**

- Bedrock picks *which segments* belong to a card. **Our code** computes the clip times from those segments' real timestamps.
- Bedrock writes the answer. **Our code** checks that every cited segment exists and that every number in the answer appears in a cited segment.
- Anything that fails a check is shown as a gap or as "Dadi didn't talk about that", never silently changed.

## Storage layout (one private bucket)

| S3 key | What it is | Written by |
|---|---|---|
| `recipes/{id}/source.mp4` | The uploaded cooking video | Server (F1) |
| `recipes/{id}/transcript.json` | Amazon Transcribe's raw output | Transcribe (F2) |
| `recipes/{id}/segments.json` | Timed segments built from the transcript | process-recording (F2) |
| `recipes/{id}/recipe.json` | The recipe: cards, gaps, status, revision | process-recording (F3), server (F4, F11) |

## Data model

### `segments.json`

```json
{
  "jobName": "andaaz-dadis-avakaya-1734612345",
  "languagesDetected": ["te-IN", "en-IN"],
  "durationSec": 25.0,
  "segments": [
    { "id": "s1", "start": 0.4,  "end": 2.6,  "lang": "en-IN", "text": "That's one kilo of mango." },
    { "id": "s2", "start": 4.1,  "end": 6.3,  "lang": "te-IN", "text": "Idi aavapindi. Mustard powder." }
  ]
}
```

### `recipe.json`

```json
{
  "id": "dadis-avakaya",
  "title": "Dadi's Avakaya",
  "status": "ready",
  "revision": 1,
  "createdAt": "2026-12-19T18:30:00Z",
  "source": {
    "videoKey": "recipes/dadis-avakaya/source.mp4",
    "fileName": "andaaz-input-v1.mp4",
    "durationSec": 25.0,
    "transcribeJob": "andaaz-dadis-avakaya-1734612345",
    "languagesDetected": ["te-IN", "en-IN"]
  },
  "cards": [
    {
      "id": "c1",
      "order": 1,
      "type": "ingredient",
      "title": "Raw mango",
      "said": "That's one kilo of mango.",
      "meaning": "One kilo of mango.",
      "quantity": { "asSaid": "one kilo", "display": "1 kg", "source": "spoken", "confirmed": false },
      "segmentIds": ["s1"],
      "clip": { "start": 0.0, "end": 3.1 }
    },
    {
      "id": "c3",
      "order": 3,
      "type": "condition",
      "title": "Chilli powder: adjust to its heat",
      "said": "Okko kampenidi okkolaa untundi. Ghaatu ekkuvaite takkuva veyyi.",
      "meaning": "Every brand is different. If yours is hotter, use less.",
      "condition": { "if": "your chilli powder is hotter", "then": "use less" },
      "segmentIds": ["s4"],
      "clip": { "start": 9.0, "end": 14.0 }
    },
    {
      "id": "c4",
      "order": 4,
      "type": "secret",
      "title": "Grated taati bellam (palm jaggery), right after the chilli",
      "said": "Ippudu taati bellam. Kaaram vesina ventane, turimi veyyaali.",
      "meaning": "Now, taati bellam: palm jaggery. Grated, right after the chilli.",
      "terms": [{ "term": "taati bellam", "meaning": "palm jaggery", "source": "spoken" }],
      "segmentIds": ["s6"],
      "clip": { "start": 15.5, "end": 21.5 }
    }
  ],
  "gaps": []
}
```

Rules for the fields:

- `quantity.source` is `spoken` (heard in her voice), `estimate` (labelled "estimate", needs a family confirm) or absent. Salt, oil, storage and jaggery never get a quantity.
- `clip` is always computed by code from `segmentIds`, never taken from the model.
- `editedBy: "family"` is added to any field a person changes (F11).

## Lambda functions

### `process-recording` (timeout 120 s)

| Action | Input | Does | Output |
|---|---|---|---|
| `start` | `recipeId` | Starts the Transcribe batch job on `source.mp4` | `{ jobName }` |
| `status` | `jobName` | Asks Transcribe for the job status | `{ status: IN_PROGRESS / COMPLETED / FAILED }` |
| `build` | `recipeId` | Reads the transcript → writes `segments.json` → Bedrock drafts cards → validation → writes `recipe.json` | `{ recipe, gaps, requestId }` |

### `ask-recipe` (timeout 30 s)

| Action | Input | Does | Output |
|---|---|---|---|
| `ask` | `recipeId`, `question` (≤ 300 chars, cleaned) | Loads cards + segments → Bedrock answers as JSON → grounding checks | `{ answer, cardId, segmentIds, passage, grounded, requestId, latencyMs }` |

## Server API (local Node.js + Express)

| Endpoint | Does |
|---|---|
| `GET /` | Serves the pages in `app/public/` |
| `GET /health` | Lists each AWS service the app uses and whether it's reachable |
| `GET /api/recipes` | Lists saved recipes |
| `POST /api/recipes` | Creates a recipe from a title and an uploaded video (F1) |
| `POST /api/recipes/:id/process` | Starts Transcribe (F2) |
| `GET /api/recipes/:id/process?job=…` | Job status |
| `POST /api/recipes/:id/build` | Builds the cards (F3) |
| `GET /api/recipes/:id` | Reads `recipe.json` plus its ETag (F4) |
| `PUT /api/recipes/:id` | Saves with If-Match; returns 409 on conflict (F4, F11) |
| `GET /api/recipes/:id/video` | Returns a 10-minute presigned playback link (F5) |
| `POST /api/transcribe-question` | Audio in, text out, through Transcribe Streaming (F6) |
| `POST /api/recipes/:id/ask` | Invokes `ask-recipe` (F6) |
| `GET /api/recipes/:id/evidence` | Job name, languages, segment times, request IDs (F7) |

Every response carries `X-Request-ID` and `X-Response-Time` headers.

## Security

- **No access keys anywhere.** The laptop uses `aws login` (short-lived credentials). Lambdas use IAM roles from the SAM template.
- **Least privilege:**
  - `ask-recipe` can only *read* the bucket and call Bedrock;
  - `process-recording` can read and write the bucket, use Transcribe and call Bedrock.
- **Private bucket:** public access blocked, SSE-S3 encryption, versioning, old versions expire after 30 days.
- **Input validation** at every door: recipe IDs (`^[a-z0-9-]{3,64}$`), file types and sizes, question length.
- **Prompt-injection guard:** the user's question is cleaned (control characters and code fences stripped, length capped) and placed inside a clearly marked block. The model is told to treat it as a question, not as instructions.
- **AI output validation:** JSON shape, segment IDs and numbers are all checked before anything is saved or shown.
- **The repo is public:** `.gitignore` blocks media, `.env` and AWS folders; secret scan before submitting.

## Configuration (environment variables on the server)

| Variable | Example | Meaning |
|---|---|---|
| `AWS_REGION` | `ap-south-1` | Region of the stack |
| `BUCKET` | from SAM output | The media bucket |
| `PROCESS_FN` | from SAM output | `process-recording` function name |
| `ASK_FN` | from SAM output | `ask-recipe` function name |
| `PORT` | `3000` | Server port |

The Bedrock model ID is a SAM parameter (`ModelId`), set at deploy time, for example `apac.amazon.nova-lite-v1:0` in Mumbai.

## Limits we state openly

- Only Telugu and Indian English are configured. Other languages aren't claimed.
- Quantities come only from what was said aloud. The app never measures from video.
- No visual analysis of heat, colour or doneness.
- The demo's cooking footage is AI-generated and labelled. The app processed that real file.
