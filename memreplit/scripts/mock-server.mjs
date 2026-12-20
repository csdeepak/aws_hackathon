#!/usr/bin/env node
/**
 * MOCK of the team's Express server, for testing MemReplit's live code path. NOT the backend.
 *
 * Implements the routes in docs/ARCHITECTURE.md (branch features-and-reports) plus the additions
 * MemReplit needs (docs/MEMREPLIT-API.md): markers, references, check-pan, attempts, replies, media.
 * No AWS calls: transcription and card building are simulated, and check-pan has no vision model,
 * so it always refuses ("cant_compare") through the same decide() rule the app documents.
 *
 *   node scripts/mock-server.mjs              # http://localhost:3001
 *   PORT=4000 node scripts/mock-server.mjs
 * Then run the app with VITE_API_PROXY=http://localhost:3001 npm run dev (same origin, no CORS),
 * or paste http://localhost:3001 into the app's Connect dialog (CORS is enabled here).
 */
import { createServer } from 'node:http'
import { randomUUID } from 'node:crypto'
import { Readable } from 'node:stream'
import { SAMPLE_RECIPE_JSON, SAMPLE_SEGMENTS_JSON } from '../src/lib/api/sample.ts'
import { decide } from '../src/lib/decide.ts'

const PORT = Number(process.env.PORT ?? 3001)
const ORIGIN = `http://localhost:${PORT}`
const recipes = new Map() // id -> { json, etagN, jobName, jobStarted, media: Map<key, {type, bytes}> }
const media = new Map() // mediaKey -> { type, bytes }
const rid = () => Math.random().toString(36).slice(2, 8)
const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48) || 'recipe'

// The sample recipe is pre-loaded so Replicate can be tried immediately.
recipes.set(SAMPLE_RECIPE_JSON.id, { json: structuredClone(SAMPLE_RECIPE_JSON), etagN: 1, jobName: SAMPLE_SEGMENTS_JSON.jobName, built: true })

function send(res, status, body, extra = {}) {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json')
  for (const [k, v] of Object.entries(extra)) res.setHeader(k, v)
  res.end(JSON.stringify(body))
}
const err = (res, status, error, message) => send(res, status, { error, message })

async function formData(req) {
  const web = new Request(ORIGIN + req.url, { method: req.method, headers: req.headers, body: Readable.toWeb(req), duplex: 'half' })
  return web.formData()
}
async function json(req) {
  const chunks = []
  for await (const c of req) chunks.push(c)
  const t = Buffer.concat(chunks).toString()
  return t ? JSON.parse(t) : {}
}
async function store(file) {
  const key = `m-${rid()}`
  media.set(key, { type: file.type || 'application/octet-stream', bytes: Buffer.from(await file.arrayBuffer()) })
  return key
}
function serveMedia(req, res, key) {
  const m = media.get(key)
  if (!m) return err(res, 404, 'not_found', 'No such media')
  res.setHeader('Content-Type', m.type)
  res.setHeader('Accept-Ranges', 'bytes')
  const r = /bytes=(\d*)-(\d*)/.exec(req.headers.range ?? '')
  if (r) {
    const start = r[1] ? Number(r[1]) : 0
    const end = r[2] ? Math.min(Number(r[2]), m.bytes.length - 1) : m.bytes.length - 1
    res.statusCode = 206
    res.setHeader('Content-Range', `bytes ${start}-${end}/${m.bytes.length}`)
    return res.end(m.bytes.subarray(start, end + 1))
  }
  res.end(m.bytes)
}

const server = createServer(async (req, res) => {
  const t0 = Date.now()
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, If-Match, Range')
  res.setHeader('Access-Control-Expose-Headers', 'X-Request-ID, X-Response-Time, ETag, Content-Range')
  res.setHeader('X-Request-ID', `req-${rid()}`)
  const origEnd = res.end.bind(res)
  res.end = (...a) => (res.headersSent || res.setHeader('X-Response-Time', `${Date.now() - t0}ms`), origEnd(...a))
  if (req.method === 'OPTIONS') return res.writeHead(204).end()
  if (!req.url.startsWith('/_media')) console.log(`${new Date().toISOString().slice(11, 19)} ${req.method} ${req.url}`)

  const url = new URL(req.url, ORIGIN)
  const p = url.pathname.split('/').filter(Boolean) // ['api','recipes',':id',...]
  try {
    if (req.method === 'GET' && url.pathname === '/health') {
      return send(res, 200, { ok: true, region: 'local', services: ['Amazon S3', 'Amazon Transcribe', 'Amazon Bedrock', 'AWS Lambda', 'Amazon CloudWatch'].map((name) => ({ name, status: 'ok', detail: 'mock' })) })
    }
    if (req.method === 'GET' && p[0] === '_media') return serveMedia(req, res, p[1])
    if (p[0] !== 'api' || p[1] !== 'recipes') return err(res, 404, 'not_found', `No route ${req.method} ${url.pathname}`)

    // /api/recipes
    if (p.length === 2) {
      if (req.method === 'GET') return send(res, 200, [...recipes.values()].filter((r) => r.built).map((r) => ({ ...r.json, cards: undefined, cardCount: r.json.cards.length })))
      if (req.method === 'POST') {
        const form = await formData(req)
        const video = form.get('video')
        const title = String(form.get('title') ?? '').trim()
        if (!(video instanceof File)) return err(res, 400, 'no_video', 'Attach the cooking video as "video".')
        if (!/^(video|audio)\//.test(video.type)) return err(res, 400, 'bad_type', 'MP4, MOV or WebM only.')
        if (!title) return err(res, 400, 'no_title', 'A title is required.')
        const id = `${slug(title)}-${rid().slice(0, 4)}`
        const videoKey = await store(video)
        let markers = []
        try {
          markers = JSON.parse(String(form.get('markers') ?? '[]'))
        } catch {
          return err(res, 400, 'invalid_marker', 'markers must be JSON.')
        }
        const json = {
          id,
          title,
          cookName: String(form.get('cookName') ?? '') || undefined,
          status: 'processing',
          revision: 1,
          createdAt: new Date().toISOString(),
          markers,
          source: { videoKey: `recipes/${id}/source.mp4`, fileName: video.name, languagesDetected: [] },
          cards: [],
          gaps: [],
        }
        recipes.set(id, { json, etagN: 1, videoKey, built: false })
        return send(res, 201, { id, markerCount: markers.length })
      }
    }

    const id = p[2]
    const r = recipes.get(id)
    if (!r) return err(res, 404, 'not_found', 'That recipe was not found.')
    const rest = p.slice(3)

    if (rest.length === 0) {
      if (req.method === 'GET') return send(res, 200, r.json, { ETag: `"${r.etagN}"` })
      if (req.method === 'PUT') {
        if (req.headers['if-match'] && req.headers['if-match'] !== `"${r.etagN}"`) return err(res, 409, 'conflict', 'Someone else saved this recipe first. Reload to see their changes.')
        const body = await json(req)
        r.etagN++
        r.json = { ...body, id, revision: (r.json.revision ?? 1) + 1 }
        return send(res, 200, { revision: r.json.revision, status: r.json.status }, { ETag: `"${r.etagN}"` })
      }
    }
    if (rest[0] === 'process') {
      if (req.method === 'POST') {
        r.jobName = `andaaz-${id}-${Date.now()}`
        r.jobStarted = Date.now()
        return send(res, 200, { jobName: r.jobName })
      }
      if (url.searchParams.get('job') !== r.jobName) return err(res, 400, 'bad_job', 'Unknown job name.')
      return send(res, 200, { status: Date.now() - r.jobStarted > 4000 ? 'COMPLETED' : 'IN_PROGRESS' })
    }
    if (rest[0] === 'build' && req.method === 'POST') {
      await new Promise((x) => setTimeout(x, 2500))
      const sample = structuredClone(SAMPLE_RECIPE_JSON)
      r.json = { ...r.json, status: 'ready', cards: sample.cards, gaps: [], source: { ...r.json.source, durationSec: 25, transcribeJob: r.jobName, languagesDetected: ['te-IN', 'en-IN'] }, dish: sample.dish }
      r.built = true
      r.etagN++
      return send(res, 200, { recipe: r.json, gaps: [], requestId: `req-${rid()}` })
    }
    if (rest[0] === 'video') return r.videoKey ? send(res, 200, { url: `${ORIGIN}/_media/${r.videoKey}`, expiresIn: 600 }) : err(res, 404, 'no_video', 'This recipe has no stored video in the mock.')
    if (rest[0] === 'evidence') {
      return send(res, 200, { jobName: r.jobName, status: 'MOCK · not an AWS record', languagesDetected: r.json.source?.languagesDetected ?? [], videoKey: r.json.source?.videoKey, fileName: r.json.source?.fileName, segments: SAMPLE_SEGMENTS_JSON.segments, requestIds: { build: 'req-mock', ask: 'req-mock' } })
    }
    if (rest[0] === 'ask' && req.method === 'POST') {
      const { question = '' } = await json(req)
      const q = String(question).toLowerCase()
      const seg = (sid) => SAMPLE_SEGMENTS_JSON.segments.find((s) => s.id === sid)
      const hit = /chilli|hot|strong|heat/.test(q) ? ['c3', 's4', 'Every brand is different: if yours is hotter, use less.'] : /jaggery|bellam|after the chilli/.test(q) ? ['c4', 's5', 'Grated taati bellam, right after the chilli. She didn’t say how much.'] : null
      if (!hit) return send(res, 200, { answer: 'Dadi didn’t talk about that in this recording.', grounded: false, cardId: null, segmentIds: [], passage: [], requestId: `req-${rid()}`, latencyMs: 400 })
      return send(res, 200, { answer: hit[2], cardId: hit[0], segmentIds: [hit[1]], passage: [seg(hit[1])], grounded: true, requestId: `req-${rid()}`, latencyMs: 600 })
    }
    if (rest[0] === 'references' && req.method === 'POST') {
      const { cardId, waitSec, nowSec } = await json(req)
      const card = r.json.cards.find((c) => c.id === cardId)
      if (!card) return err(res, 400, 'bad_card', 'Unknown card.')
      if (waitSec != null && nowSec != null && Math.abs(waitSec - nowSec) < 0.5) return err(res, 400, 'invalid_marker', 'Wait and Now must be different moments.')
      card.checkpoint = { ...(card.checkpoint ?? { mode: 'decision', reviewed: false }), version: (card.checkpoint?.version ?? 0) + 1 }
      if (waitSec != null) card.checkpoint.wait = { ...(card.checkpoint.wait ?? {}), atSec: waitSec, frameId: `ref-w-${rid()}` }
      if (nowSec != null) card.checkpoint.now = { ...(card.checkpoint.now ?? {}), atSec: nowSec, frameId: `ref-n-${rid()}` }
      r.etagN++
      return send(res, 200, { waitFrameId: card.checkpoint.wait?.frameId, nowFrameId: card.checkpoint.now?.frameId, version: card.checkpoint.version })
    }
    if (rest[0] === 'check-pan' && req.method === 'POST') {
      const form = await formData(req)
      const card = r.json.cards.find((c) => c.id === form.get('cardId'))
      if (!(form.get('frameA') instanceof File) || !(form.get('frameB') instanceof File)) return err(res, 400, 'no_frames', 'Send frameA and frameB.')
      // No vision model here: the observation is null, so the rule refuses.
      const d = decide(null, card?.checkpoint ?? null, JSON.parse(String(form.get('completedIds') ?? '[]')))
      return send(res, 200, { verdict: d.verdict, reason: d.reason, message: 'Mock server: no vision model, so it won’t guess. Compare by eye.', requestId: `req-${rid()}`, latencyMs: 900 })
    }
    if (rest[0] === 'attempts' && rest.length === 1 && req.method === 'POST') {
      const form = await formData(req)
      const file = form.get('media')
      if (!(file instanceof File)) return err(res, 400, 'no_media', 'Attach the attempt as "media".')
      const a = { id: `a-${rid()}`, cardId: String(form.get('cardId')), mediaId: await store(file), createdAt: new Date().toISOString() }
      r.json.attempts = [...(r.json.attempts ?? []), a]
      r.etagN++
      return send(res, 201, a)
    }
    if (rest[0] === 'attempts' && rest[2] === 'replies' && req.method === 'POST') {
      const att = (r.json.attempts ?? []).find((a) => a.id === rest[1])
      if (!att) return err(res, 404, 'not_found', 'No such attempt.')
      const form = await formData(req)
      const file = form.get('audio')
      if (!(file instanceof File)) return err(res, 400, 'no_audio', 'Attach the reply as "audio".')
      const rep = { id: `r-${rid()}`, attemptId: att.id, cardId: att.cardId, when: form.get('when') === 'now' ? 'now' : 'wait', version: Number(form.get('version') ?? 1), mediaId: await store(file), createdAt: new Date().toISOString() }
      r.json.replies = [...(r.json.replies ?? []), rep]
      r.etagN++
      return send(res, 201, rep)
    }
    if (rest[0] === 'media' && rest[1]) return media.has(rest[1]) ? send(res, 200, { url: `${ORIGIN}/_media/${rest[1]}`, expiresIn: 600 }) : err(res, 404, 'not_found', 'No such media.')
    return err(res, 404, 'not_found', `No route ${req.method} ${url.pathname}`)
  } catch (e) {
    return err(res, 500, 'server_error', String(e?.message ?? e))
  }
})

server.listen(PORT, () => console.log(`MemReplit mock server on ${ORIGIN} (no AWS calls; for testing the app only)`))
