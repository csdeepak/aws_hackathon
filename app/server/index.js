// Andaaz Se local server. The browser talks only to this server; this server talks to AWS.
// No AWS credentials ever reach the browser.
import { randomBytes } from 'node:crypto';
import { mkdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { extname, join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import multer from 'multer';
import { config } from './config.js';
import { getJson, putJson, listRecipes, uploadFile, playbackLink, bucketReachable } from './s3.js';
import { parseMarkers, etagOf, mergeReviewSave, passageForCard, wordsBySegment, readableGaps } from './memreplit.js';
import { invoke } from './lambda.js';
import { durationOf, toMp4, fastStart } from './video.js';
import { makeLook } from './look.js';
import { transcribeQuestion } from './speech.js';
import { RECIPE_ID, VIDEO_TYPES, slugify, cleanTitle } from './validate.js';

const here = dirname(fileURLToPath(import.meta.url));
const uploadDir = join(tmpdir(), 'andaaz-uploads');
mkdirSync(uploadDir, { recursive: true });

const app = express();
app.disable('x-powered-by');

// Request ID and timing on every response, plus one log line per API request.
app.use((req, res, next) => {
  const id = randomBytes(3).toString('hex').toUpperCase();
  const started = process.hrtime.bigint();
  res.setHeader('X-Request-ID', id);
  const end = res.end;
  res.end = function (...args) {
    const ms = Number(process.hrtime.bigint() - started) / 1e6;
    if (!res.headersSent) res.setHeader('X-Response-Time', `${ms.toFixed(0)}ms`);
    if (req.path.startsWith('/api/')) console.log(JSON.stringify({ id, method: req.method, path: req.path, status: res.statusCode, ms: Math.round(ms) }));
    return end.apply(this, args);
  };
  next();
});

app.use(express.static(join(here, '..', 'public')));
app.use('/api', express.json({ limit: '1mb' }));

// ---- Health (MemReplit's Connect dialog) ----
app.get('/health', async (req, res) => {
  let s3 = { name: 'Amazon S3', status: 'ok' };
  try {
    await bucketReachable();
  } catch (err) {
    s3 = { name: 'Amazon S3', status: 'down', detail: err.name };
  }
  const configured = (name) => ({ name, status: 'ok', detail: 'configured; checked when used' });
  res.json({
    ok: s3.status === 'ok',
    region: config.region,
    services: [s3, configured('AWS Lambda'), configured('Amazon Transcribe'), configured('Amazon Bedrock')],
  });
});

const fail = (status, error, message) => Object.assign(new Error(message ?? error), { status, code: error });

function recipeId(req) {
  const id = req.params.id;
  if (!RECIPE_ID.test(id)) throw fail(400, 'bad_recipe_id');
  return id;
}

async function loadRecipe(id) {
  const recipe = await getJson(`recipes/${id}/recipe.json`);
  if (!recipe) throw fail(404, 'not_found', 'No recipe with that ID.');
  return recipe;
}

const upload = multer({
  dest: uploadDir,
  limits: { fileSize: config.maxUploadBytes, files: 1 },
  fileFilter: (req, file, cb) => {
    const ok = VIDEO_TYPES.includes(extname(file.originalname).toLowerCase());
    cb(ok ? null : fail(400, 'bad_file_type', `Please choose a video file (${VIDEO_TYPES.join(', ')}).`), ok);
  },
});

// ---- Library (F4) ----
app.get('/api/recipes', async (req, res) => {
  res.json({ recipes: await listRecipes() });
});

// ---- Upload a cooking video, then start processing (F1, F2) ----
app.post('/api/recipes', upload.single('video'), async (req, res) => {
  if (!req.file) throw fail(400, 'no_file', 'Choose a cooking video first.');
  const title = cleanTitle(req.body.title) || 'Untitled recipe';
  let markers;
  try {
    markers = parseMarkers(req.body.markers);
  } catch {
    throw fail(400, 'invalid_marker', 'The step markers sent with the video are not valid.');
  }
  const cookName = cleanTitle(req.body.cookName);
  const id = slugify(title);
  const fileName = req.file.originalname;
  const mp4 = `${req.file.path}.mp4`;
  try {
    if (extname(fileName).toLowerCase() === '.mp4') {
      await fastStart(req.file.path, mp4).catch(() => toMp4(req.file.path, mp4));
    } else {
      await toMp4(req.file.path, mp4);
    }
    const durationSec = await durationOf(mp4);
    await uploadFile(`recipes/${id}/source.mp4`, mp4, 'video/mp4');
    // Without the Look copies the cards are made from the words alone, so a failure here is not fatal.
    await makeLook(id, mp4, durationSec).catch((err) => console.error(`Look copies not made: ${err.message}`));
    const started = await invoke(config.processFn, { action: 'start', recipeId: id, title, fileName, durationSec });
    if (started.error) throw fail(502, started.error, 'Could not start Amazon Transcribe.');
    if (markers.length || cookName) {
      const key = `recipes/${id}/recipe.json`;
      const recipe = await getJson(key);
      await putJson(key, { ...recipe, ...(cookName ? { cookName } : {}), ...(markers.length ? { markers } : {}) });
    }
    res.status(201).json({ id, title, fileName, durationSec, jobName: started.jobName, lambdaRequestId: started.requestId });
  } finally {
    rmSync(req.file.path, { force: true });
    rmSync(mp4, { force: true });
  }
});

app.get('/api/recipes/:id/status', async (req, res) => {
  const out = await invoke(config.processFn, { action: 'status', recipeId: recipeId(req) });
  if (out.error) throw fail(out.error === 'not_found' ? 404 : 502, out.error);
  res.json(out);
});

// MemReplit starts and polls processing on /process. Our upload already started the
// Transcribe job, so POST returns that job; GET reports its status.
app.post('/api/recipes/:id/process', async (req, res) => {
  const recipe = await loadRecipe(recipeId(req));
  if (!recipe.source?.transcribeJob) throw fail(409, 'not_started', 'Processing has not started for this recipe.');
  res.json({ jobName: recipe.source.transcribeJob });
});

app.get('/api/recipes/:id/process', async (req, res) => {
  const out = await invoke(config.processFn, { action: 'status', recipeId: recipeId(req) });
  if (out.error) throw fail(out.error === 'not_found' ? 404 : 502, out.error);
  res.json({ status: out.status, reason: out.failureReason ?? undefined, jobName: out.jobName });
});

app.post('/api/recipes/:id/build', async (req, res) => {
  const id = recipeId(req);
  const out = await invoke(config.processFn, { action: 'build', recipeId: id });
  if (out.error) throw fail(502, out.error, 'Could not build the recipe cards.');
  const recipe = await loadRecipe(id);
  res.json({ ...out, recipe, gaps: recipe.gaps ?? [], requestId: recipe.buildRequestId ?? out.requestId });
});

// ---- Recipe, clips (F4, F5) ----
app.get('/api/recipes/:id', async (req, res) => {
  const recipe = await loadRecipe(recipeId(req));
  res.setHeader('ETag', etagOf(recipe));
  res.json({ ...recipe, gaps: readableGaps(recipe) });
});

// Family review save (MemReplit Review screen). Optimistic locking with If-Match.
app.put('/api/recipes/:id', async (req, res) => {
  const id = recipeId(req);
  const stored = await loadRecipe(id);
  if (stored.status !== 'ready') throw fail(409, 'recipe_not_ready', 'The recipe is still being made.');
  const ifMatch = req.get('If-Match');
  if (ifMatch && ifMatch !== etagOf(stored)) throw fail(409, 'conflict', 'Someone else saved first. Reload and try again.');
  let merged;
  try {
    merged = mergeReviewSave(stored, req.body);
  } catch {
    throw fail(400, 'bad_recipe', 'That recipe could not be saved: cards must keep their IDs.');
  }
  await putJson(`recipes/${id}/recipe.json`, merged);
  res.setHeader('ETag', etagOf(merged));
  res.json(merged);
});

app.get('/api/recipes/:id/video', async (req, res) => {
  const recipe = await loadRecipe(recipeId(req));
  res.json({ url: await playbackLink(recipe.source.videoKey), expiresIn: config.linkSeconds });
});

// ---- Evidence (F7): the real chain behind each card ----
app.get('/api/recipes/:id/evidence', async (req, res) => {
  const id = recipeId(req);
  const recipe = await loadRecipe(id);
  const segs = await getJson(`recipes/${id}/segments.json`);
  const transcript = await getJson(`recipes/${id}/transcript.json`).catch(() => null);
  const job = await invoke(config.processFn, { action: 'status', recipeId: id });
  res.json({
    id,
    title: recipe.title,
    status: job.status ?? recipe.status,
    recipeStatus: recipe.status,
    fileName: recipe.source.fileName,
    videoKey: recipe.source.videoKey,
    transcriptKey: `recipes/${id}/transcript.json`,
    recipeKey: `recipes/${id}/recipe.json`,
    jobName: recipe.source.transcribeJob,
    jobStatus: job.status ?? null,
    languagesDetected: recipe.source.languagesDetected ?? segs?.languagesDetected ?? [],
    durationSec: recipe.source.durationSec,
    builtAt: recipe.builtAt ?? null,
    buildRequestId: recipe.buildRequestId ?? null,
    cards: recipe.cards.map((c) => ({ id: c.id, order: c.order, type: c.type, title: c.title, segmentIds: c.segmentIds, clip: c.clip })),
    segments: wordsBySegment(transcript, segs?.segments ?? []),
    gaps: recipe.gaps ?? [],
    // For MemReplit's evidence screen.
    service: 'Amazon Transcribe',
    operation: 'StartTranscriptionJob',
    region: config.region,
    mediaUri: `s3://${config.bucket}/${recipe.source.videoKey}`,
    createdAt: recipe.createdAt,
    completedAt: recipe.builtAt ?? undefined,
    requestIds: recipe.buildRequestId ? { 'process-recording · build': recipe.buildRequestId } : {},
  });
});

// ---- Ask Dadi (F6) ----
app.post('/api/transcribe-question', express.raw({ type: () => true, limit: '5mb' }), async (req, res) => {
  if (!req.body?.length) throw fail(400, 'no_audio', 'No audio received.');
  const started = Date.now();
  const out = await transcribeQuestion(req.body);
  res.json({ ...out, ms: Date.now() - started });
});

app.post('/api/recipes/:id/ask', async (req, res) => {
  const question = String(req.body?.question ?? '');
  if (question.trim().length < 3) throw fail(400, 'empty_question', 'Ask a question first.');
  const id = recipeId(req);
  const out = await invoke(config.askFn, { recipeId: id, question });
  if (out.error) throw fail(out.error === 'recipe_not_ready' ? 409 : 502, out.error);
  if (out.grounded && out.cardId) {
    const recipe = await loadRecipe(id);
    out.passage = passageForCard(out.passage, recipe.cards.find((c) => c.id === out.cardId));
  }
  res.json({ ...out, recipeId: id, inputMode: req.body?.inputMode === 'voice' ? 'voice' : 'text' });
});

// MemReplit features outside this build (camera check, Wait/Now frames, attempts, replies).
app.all(/^\/api\/recipes\/[^/]+\/(check-pan|references|attempts|media)(\/.*)?$/, (req, res) => {
  res.status(501).json({ error: 'not_built', message: 'This part of MemReplit is not built on the server yet.' });
});

app.use('/api', (req, res) => res.status(404).json({ error: 'not_found' }));

// Errors: a short code and message, never a stack trace.
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    const tooBig = err.code === 'LIMIT_FILE_SIZE';
    return res.status(400).json({ error: tooBig ? 'file_too_large' : 'bad_upload', message: tooBig ? 'That video is over 500 MB.' : err.message });
  }
  const status = err.status ?? 500;
  if (status >= 500) console.error(err);
  const aws = ['CredentialsProviderError', 'ExpiredTokenException', 'UnrecognizedClientException'].includes(err.name);
  res.status(aws ? 503 : status).json({
    error: aws ? 'aws_sign_in_needed' : (err.code ?? 'internal_error'),
    message: aws ? 'AWS sign-in expired. Run `aws login` and try again.' : (status < 500 ? err.message : "Couldn't reach AWS. Try again."),
  });
});

app.listen(config.port, () => {
  console.log(`Andaaz Se running at http://localhost:${config.port}`);
});
