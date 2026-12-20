# Run MemReplit on the real backend

MemReplit (`memreplit/`, Deepak's frontend) talks to the Andaaz Se Express server
(`app/server/`), which talks to AWS. The browser never holds AWS credentials.

```
Chrome  →  MemReplit (Vite, :5174)  →  proxy /api, /health  →  Express (:3000)  →  S3 · Lambda · Transcribe · Bedrock
```

## Start both (Windows PowerShell, two terminals)

**Terminal 1: the server** (repo root, after `aws login`, with `.env` filled in as in `RUN-THE-DEMO.md`):

```powershell
npm start
```

**Terminal 2: MemReplit**, pointed at the server:

```powershell
cd memreplit
npm install
$env:VITE_API_PROXY="http://localhost:3000"; npm run dev
```

Open **http://localhost:5174**. The pill at the top right must read **localhost:5174** in green
(live). If it says **Demo data**, the proxy is not set: stop Vite and run the last line again.

## What works on the real backend

| MemReplit screen | Server route | AWS |
|---|---|---|
| Connect pill | `GET /health` | S3 bucket check |
| Create → Upload a video | `POST /api/recipes` (+ `markers`, `cookName`) | S3 upload, Lambda → Transcribe job |
| Processing | `POST` / `GET /api/recipes/:id/process`, `POST /:id/build` | Transcribe status, Lambda → Bedrock |
| Recipes, recipe, clips | `GET /api/recipes`, `GET /:id` (ETag), `GET /:id/video` | S3, presigned link |
| Ask (typed or mic) | `POST /api/recipes/:id/ask` | Lambda → Bedrock, grounding checks |
| Evidence | `GET /api/recipes/:id/evidence` | Transcribe job, word timings from the transcript |
| Review (optional) | `PUT /api/recipes/:id` with `If-Match` | S3 |

**Not built:** the camera check (`check-pan`), Wait/Now reference frames, Show Amma attempts and
replies. Those routes answer `501 not_built`, and MemReplit shows the error.

## Recording notes

- The Ask **mic** in MemReplit uses Chrome's own speech recognition (Web Speech API), not
  Amazon Transcribe. Amazon Transcribe makes the recipe; the question is heard by the browser.
  Say so if the film or the README describes the voice question.
- For clip 10, untick **Send when I stop speaking**, tap the mic, play `g10.wav` then `g11.wav`,
  then tap the mic again, so the pause between the two files does not send half a question.
- Clips 15–17 can be recorded on `/recipes/dadis-avakaya/evidence`: service, job name, input
  file, status, word timings and which seconds became which card all come from the real run.
- The family Review step is optional and not in the film. Clip times and segment IDs can't be
  changed by a review save; they always come from the transcript.
