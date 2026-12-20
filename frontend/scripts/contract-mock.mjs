#!/usr/bin/env node
/**
 * CONTRACT MOCK — for testing the frontend's live (HTTP) code path. NOT the backend.
 *
 * Implements every route in docs/API-CONTRACT.md in memory, with no AWS calls, so the
 * frontend can be exercised end to end (CORS, pre-signed-style PUT upload with progress,
 * job polling with real timestamps, range-seekable video, ask, check, evidence).
 * Every response is marked "contract-mock". Never record it for the submission video.
 *
 *   node scripts/contract-mock.mjs            # http://localhost:3001
 *   PORT=4000 node scripts/contract-mock.mjs
 *
 * It's also a readable reference for the JSON shapes the frontend expects.
 */
import { createServer } from 'node:http'
import { randomUUID } from 'node:crypto'

const PORT = Number(process.env.PORT ?? 3001)
const ORIGIN = `http://localhost:${PORT}`

const uploads = new Map() // uploadId -> { filename, contentType, bytes: Buffer|null }
const jobs = new Map() // jobId -> { job, created, uploadId }
const recipes = new Map() // recipeId -> recipe

/* The same teaching excerpt as the frontend sample, timed to the 25 s input (BLUEPRINT-v6 I01–I06). */
const CARDS = [
  { id: 'mango', order: 1, kind: 'ingredient', title: 'Raw mango', nativeTitle: 'మామిడికాయ', body: 'Dry, firm, sour green mango, cut into skin-on pieces.',
    quantity: { value: '1', unit: 'kg', status: 'confirmed', source: 'spoken', note: 'Said aloud during the recording' },
    clip: { startSec: 0, endSec: 4 }, quotes: [{ original: "That's one kilo of mango.", lang: 'en-IN', speaker: 'Granddaughter', speakerId: 'spk_1', clip: { startSec: 1.1, endSec: 3.4 } }] },
  { id: 'aavapindi', order: 2, kind: 'term', title: 'Mustard powder', nativeTitle: 'ఆవపిండి', body: 'Aavapindi is ground mustard.', aliases: ['aavapindi', 'mustard powder'],
    quantity: { value: null, status: 'unknown', source: 'none', note: 'No amount was said' }, clip: { startSec: 4, endSec: 7 },
    quotes: [{ original: 'Idi aavapindi. Mustard powder.', lang: 'te-IN', translation: 'This is aavapindi. Mustard powder.', speaker: 'Dadi', speakerId: 'spk_0', clip: { startSec: 4.3, endSec: 6.6 } }] },
  { id: 'chilli', order: 3, kind: 'condition', title: 'Red chilli powder', nativeTitle: 'కారం', body: 'No fixed number. Every brand has a different heat: if yours is hotter, use less.',
    quantity: { value: null, status: 'unknown', source: 'none', note: 'Depends on the heat of your chilli' }, clip: { startSec: 7, endSec: 15 },
    quotes: [
      { original: 'What if mine’s hotter?', lang: 'en-IN', speaker: 'Granddaughter', speakerId: 'spk_1', clip: { startSec: 7.5, endSec: 9.4 } },
      { original: 'Okko kampenidi okkolaa untundi. Ghaatu ekkuvaite takkuva veyyi.', lang: 'te-IN', translation: 'Every brand is different. If yours is hotter, use less.', speaker: 'Dadi', speakerId: 'spk_0', clip: { startSec: 9.5, endSec: 15 } },
    ] },
  { id: 'chilli-in', order: 4, kind: 'step', title: 'Chilli goes in', body: 'The red chilli goes into the mixing vessel.', clip: { startSec: 15, endSec: 17 } },
  { id: 'taati-bellam', order: 5, kind: 'secret', title: 'Grated taati bellam', nativeTitle: 'తాటి బెల్లం', body: 'The family secret: grated palm jaggery, right after the chilli. No amount is given.',
    quantity: { value: null, status: 'unknown', source: 'none', note: 'Never give a jaggery amount' }, clip: { startSec: 16, endSec: 22 },
    quotes: [{ original: 'Ippudu taati bellam. Kaaram vesina ventane, turimi veyyaali.', lang: 'te-IN', translation: 'Now, taati bellam: palm jaggery. Grated, right after the chilli.', speaker: 'Dadi', speakerId: 'spk_0', clip: { startSec: 17.3, endSec: 21.6 } }] },
  { id: 'mix', order: 6, kind: 'checkpoint', title: 'Mix until coated', body: 'Turn the spoon through the pieces until every piece is red.', clip: { startSec: 22, endSec: 25 },
    reference: { wait: { startSec: 22, endSec: 23 }, now: { startSec: 24, endSec: 25 } },
    quotes: [{ original: 'Mukka mukkakee baagaa pattaali.', lang: 'te-IN', translation: 'Every piece should be coated.', speaker: 'Dadi', speakerId: 'spk_0', clip: { startSec: 22.2, endSec: 24.6 } }] },
]

const PLAN = [
  { key: 'upload', service: 'Amazon S3', operation: 'PutObject', ms: 0 },
  { key: 'transcribe', service: 'Amazon Transcribe', operation: 'StartTranscriptionJob', ms: 3000 },
  { key: 'understand', service: 'Amazon Bedrock', operation: 'Converse', ms: 2000 },
  { key: 'cards', service: 'AWS Lambda', operation: 'BuildCards', ms: 1000 },
  { key: 'save', service: 'Amazon DynamoDB', operation: 'PutItem', ms: 500 },
]

function cors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Range')
  res.setHeader('Access-Control-Expose-Headers', 'x-request-id, ETag, Content-Range, Accept-Ranges')
}

function json(res, status, body) {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json')
  res.setHeader('x-request-id', randomUUID())
  res.end(JSON.stringify(body))
}

const readBody = (req) =>
  new Promise((resolve, reject) => {
    const chunks = []
    req.on('data', (c) => chunks.push(c))
    req.on('end', () => resolve(Buffer.concat(chunks)))
    req.on('error', reject)
  })

function jobView(entry) {
  const elapsed = Date.now() - entry.created
  let t = 0
  let done = true
  const stages = PLAN.map((p) => {
    const start = t
    t += p.ms
    const startedAt = new Date(entry.created + start).toISOString()
    if (elapsed >= t) return { key: p.key, status: 'done', service: p.service, operation: p.operation, startedAt, endedAt: new Date(entry.created + t).toISOString(), detail: 'contract-mock' }
    done = false
    if (elapsed >= start) return { key: p.key, status: 'running', service: p.service, operation: p.operation, startedAt, detail: 'contract-mock' }
    return { key: p.key, status: 'pending', service: p.service, operation: p.operation }
  })
  const running = stages.find((s) => s.status === 'running')?.key
  const recipeId = done ? `rec-${entry.job.jobId}` : undefined
  if (recipeId && !recipes.has(recipeId)) {
    const up = uploads.get(entry.uploadId)
    recipes.set(recipeId, {
      id: recipeId, title: entry.job.title ?? 'Untitled recipe', dish: 'Andhra mango pickle', cookName: entry.cookName ?? 'Dadi',
      createdAt: new Date().toISOString(), cardCount: CARDS.length, languages: ['te-IN', 'en-IN'], jobId: entry.job.jobId,
      description: 'contract-mock: sample cards, not produced by a model.',
      video: up?.bytes ? { url: `${ORIGIN}/_media/${entry.uploadId}`, filename: up.filename, disclosure: 'contract-mock · test footage' } : undefined,
      cards: CARDS,
    })
  }
  return { ...entry.job, status: done ? 'ready' : running === 'transcribe' ? 'transcribing' : running ? 'extracting' : 'queued', stages, recipeId, updatedAt: new Date().toISOString() }
}

function ask(recipe, question) {
  const q = question.toLowerCase()
  const amount = /how much|how many|grams?|kg|spoon|tsp|tbsp|cup|amount|quantity/.test(q)
  const pick = (id) => recipe.cards.find((c) => c.id === id)
  let card = null
  if (/chilli|chili|kaaram|spicy|hotter|stronger|heat/.test(q)) card = pick('chilli')
  if (/jaggery|bellam|secret|after the chilli/.test(q)) card = pick('taati-bellam')
  if (/mustard|aavapindi|ava/.test(q)) card = pick('aavapindi')
  if (/mango/.test(q)) card = pick('mango')
  if (/mix|coat|stir/.test(q)) card = pick('mix')
  if (!card) return { answer: 'Dadi doesn’t talk about that in this recording, so I can’t answer it.', grounded: false, refused: true, citations: [], model: 'contract-mock', recipeId: recipe.id }
  const dadi = card.quotes?.find((x) => x.speaker === 'Dadi')
  const answers = {
    chilli: 'Every brand is different, Dadi said: if yours is hotter, use less.',
    'taati-bellam': 'Grated taati bellam goes in right after the chilli. Dadi didn’t say how much.',
    aavapindi: 'Aavapindi is mustard powder: the pale bowl Dadi named.',
    mango: 'One kilo of mango, said aloud in the recording.',
    mix: 'Mix until every piece is coated, Dadi said.',
  }
  return {
    answer: answers[card.id],
    grounded: true,
    noAmount: amount && card.quantity?.value == null,
    citations: [{ cardId: card.id, clip: dadi?.clip ?? card.clip, quote: dadi?.translation ?? dadi?.original }],
    model: 'contract-mock',
    recipeId: recipe.id,
  }
}

function evidence(recipe) {
  const segs = CARDS.flatMap((c) => (c.quotes ?? []).map((q) => ({ startSec: q.clip.startSec, endSec: q.clip.endSec, text: q.original, lang: q.lang, speaker: q.speakerId })))
  segs.sort((a, b) => a.startSec - b.startSec)
  for (const s of segs) {
    const words = s.text.split(/\s+/)
    const step = (s.endSec - s.startSec) / words.length
    s.words = words.map((w, i) => ({ text: w, startSec: +(s.startSec + i * step).toFixed(2), endSec: +(s.startSec + (i + 1) * step).toFixed(2), confidence: 0.9 }))
  }
  const up = jobs.get(recipe.jobId)?.uploadId
  return {
    service: 'Amazon Transcribe', operation: 'StartTranscriptionJob', jobName: `andaaz-${recipe.jobId ?? 'sample'}`, region: 'ap-south-1',
    status: 'MOCK · not an AWS record', mediaUri: `s3://contract-mock/uploads/${up ?? 'sample'}/${uploads.get(up)?.filename ?? 'input.mp4'}`,
    createdAt: recipe.createdAt, completedAt: recipe.createdAt,
    languages: [{ code: 'te-IN', durationSec: 15.5 }, { code: 'en-IN', durationSec: 6.0 }],
    segments: segs,
    mappings: recipe.cards.filter((c) => c.clip).map((c) => ({ cardId: c.id, cardTitle: c.title, clip: c.clip, text: c.quotes?.map((q) => q.original).join(' ') ?? c.body })),
    trace: PLAN.map((p) => ({ service: p.service, operation: p.operation, id: 'contract-mock', ms: p.ms })),
  }
}

function serveMedia(req, res, up) {
  const buf = up.bytes
  res.setHeader('Content-Type', up.contentType || 'video/mp4')
  res.setHeader('Accept-Ranges', 'bytes')
  const range = /bytes=(\d*)-(\d*)/.exec(req.headers.range ?? '')
  if (range) {
    const start = range[1] ? Number(range[1]) : 0
    const end = range[2] ? Math.min(Number(range[2]), buf.length - 1) : buf.length - 1
    res.statusCode = 206
    res.setHeader('Content-Range', `bytes ${start}-${end}/${buf.length}`)
    res.setHeader('Content-Length', end - start + 1)
    return res.end(buf.subarray(start, end + 1))
  }
  res.setHeader('Content-Length', buf.length)
  res.end(buf)
}

const server = createServer(async (req, res) => {
  cors(res)
  if (req.method === 'OPTIONS') return res.writeHead(204).end()
  const url = new URL(req.url, ORIGIN)
  const parts = url.pathname.split('/').filter(Boolean)
  try {
    if (req.method === 'GET' && url.pathname === '/health') {
      return json(res, 200, { ok: true, region: 'local', version: 'contract-mock', services: PLAN.map((p) => ({ name: p.service, status: 'ok', detail: 'contract-mock' })) })
    }
    if (req.method === 'POST' && url.pathname === '/uploads') {
      const body = JSON.parse((await readBody(req)).toString() || '{}')
      if (!/^(video|audio)\//.test(body.contentType ?? '')) return json(res, 400, { error: { code: 'bad_type', message: 'Choose a video or audio file.' } })
      const uploadId = `up-${randomUUID().slice(0, 8)}`
      uploads.set(uploadId, { filename: body.filename, contentType: body.contentType, bytes: null })
      return json(res, 200, { uploadId, uploadUrl: `${ORIGIN}/_upload/${uploadId}`, uploadHeaders: { 'Content-Type': body.contentType }, key: `uploads/${uploadId}/${body.filename}`, bucket: 'contract-mock' })
    }
    if (req.method === 'PUT' && parts[0] === '_upload') {
      const up = uploads.get(parts[1])
      if (!up) return json(res, 404, { message: 'Unknown upload' })
      up.bytes = await readBody(req)
      res.setHeader('ETag', `"${randomUUID()}"`)
      return res.writeHead(200).end()
    }
    if (req.method === 'GET' && parts[0] === '_media') {
      const up = uploads.get(parts[1])
      if (!up?.bytes) return json(res, 404, { message: 'No media' })
      return serveMedia(req, res, up)
    }
    if (req.method === 'POST' && url.pathname === '/jobs') {
      const body = JSON.parse((await readBody(req)).toString() || '{}')
      const up = uploads.get(body.uploadId)
      if (!up?.bytes) return json(res, 400, { error: { code: 'no_upload', message: 'The upload was not found or is empty.' } })
      const jobId = `job-${randomUUID().slice(0, 8)}`
      const entry = { created: Date.now(), uploadId: body.uploadId, cookName: body.cookName, job: { jobId, createdAt: new Date().toISOString(), filename: up.filename, title: body.title, transcribeJobName: `andaaz-${jobId}` } }
      jobs.set(jobId, entry)
      return json(res, 200, jobView(entry))
    }
    if (req.method === 'GET' && parts[0] === 'jobs' && parts[1]) {
      const entry = jobs.get(parts[1])
      return entry ? json(res, 200, jobView(entry)) : json(res, 404, { error: { code: 'not_found', message: 'That processing job was not found.' } })
    }
    if (req.method === 'GET' && url.pathname === '/recipes') {
      for (const e of jobs.values()) jobView(e)
      return json(res, 200, [...recipes.values()].map(({ cards, video, ...r }) => ({ ...r, cardCount: cards.length })))
    }
    if (parts[0] === 'recipes' && parts[1]) {
      const recipe = recipes.get(parts[1])
      if (!recipe) return json(res, 404, { error: { code: 'not_found', message: 'That recipe was not found.' } })
      if (req.method === 'GET' && parts.length === 2) return json(res, 200, recipe)
      if (req.method === 'POST' && parts[2] === 'ask') {
        const started = Date.now()
        const body = JSON.parse((await readBody(req)).toString() || '{}')
        await new Promise((r) => setTimeout(r, 600))
        return json(res, 200, { ...ask(recipe, String(body.question ?? '')), latencyMs: Date.now() - started })
      }
      if (req.method === 'POST' && parts[2] === 'check') {
        const body = await readBody(req)
        return json(res, 200, { verdict: 'cant_compare', reason: `contract-mock has no vision model (received ${body.length} bytes).`, model: 'contract-mock' })
      }
      if (req.method === 'GET' && parts[2] === 'evidence') return json(res, 200, evidence(recipe))
    }
    json(res, 404, { error: { code: 'not_found', message: `No route for ${req.method} ${url.pathname}` } })
  } catch (e) {
    json(res, 500, { error: { code: 'server_error', message: String(e?.message ?? e) } })
  }
})

server.listen(PORT, () => console.log(`contract-mock listening on ${ORIGIN} (no AWS calls; for frontend testing only)`))
