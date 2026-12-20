// process-recording: the uploaded video -> Amazon Transcribe -> timed segments
// -> Amazon Bedrock drafts cards -> our checks -> recipes/{id}/recipe.json
//
// Actions:
//   start  { recipeId, title, fileName, durationSec } -> starts the Transcribe job
//   status { recipeId }                                -> the job's status
//   build  { recipeId }                                -> segments.json + recipe.json
import { randomBytes } from 'node:crypto';
import { S3Client, GetObjectCommand, PutObjectCommand } from '@aws-sdk/client-s3';
import { startJob, getJob, jobNameFor } from './transcribe.mjs';
import { toSegments, languagesIn } from './segments.mjs';
import { converseJson } from './bedrock.mjs';
import { DRAFT_SYSTEM, DRAFT_TOOL, draftUserMessage, parseDraft, assembleCards } from './cards.mjs';

const s3 = new S3Client({});
const BUCKET = process.env.BUCKET;
const RECIPE_ID = /^[a-z0-9-]{3,64}$/;

const key = (id, name) => `recipes/${id}/${name}`;

async function readJson(k) {
  const out = await s3.send(new GetObjectCommand({ Bucket: BUCKET, Key: k }));
  return JSON.parse(await out.Body.transformToString());
}

async function writeJson(k, value) {
  await s3.send(new PutObjectCommand({
    Bucket: BUCKET, Key: k, Body: JSON.stringify(value, null, 2), ContentType: 'application/json',
  }));
}

async function start({ recipeId, title, fileName, durationSec }) {
  const jobName = jobNameFor(recipeId);
  await startJob({ bucket: BUCKET, recipeId, jobName });
  const recipe = {
    id: recipeId,
    title: String(title ?? recipeId).slice(0, 80),
    status: 'processing',
    revision: 1,
    createdAt: new Date().toISOString(),
    source: {
      videoKey: key(recipeId, 'source.mp4'),
      fileName: String(fileName ?? 'source.mp4').slice(0, 200),
      durationSec: Number(durationSec) || null,
      transcribeJob: jobName,
    },
    cards: [],
    gaps: [],
  };
  await writeJson(key(recipeId, 'recipe.json'), recipe);
  return { jobName, status: 'IN_PROGRESS' };
}

async function status({ recipeId }) {
  const recipe = await readJson(key(recipeId, 'recipe.json'));
  const job = await getJob(recipe.source.transcribeJob);
  if (job.status === 'FAILED' && recipe.status !== 'failed') {
    await writeJson(key(recipeId, 'recipe.json'), { ...recipe, status: 'failed', error: 'transcribe_failed' });
  }
  return { jobName: recipe.source.transcribeJob, status: job.status, failureReason: job.failureReason, recipeStatus: recipe.status };
}

async function draftCards(segments) {
  const user = draftUserMessage(segments);
  let lastError;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      return parseDraft(await converseJson({ system: DRAFT_SYSTEM, user, tool: DRAFT_TOOL, maxTokens: 4000 }));
    } catch (err) {
      lastError = err;
      // Keep the model's raw reply in CloudWatch so a bad draft can be diagnosed.
      console.log(JSON.stringify({ fn: 'process-recording', draftAttempt: attempt + 1, error: err.message, stopReason: err.stopReason, raw: err.raw }));
    }
  }
  throw new Error(`draft_${lastError.message}`);
}

async function build({ recipeId }, requestId) {
  const recipeKey = key(recipeId, 'recipe.json');
  const recipe = await readJson(recipeKey);
  try {
    const transcript = await readJson(key(recipeId, 'transcript.json'));
    const segments = toSegments(transcript);
    if (segments.length === 0) throw new Error('no_speech_found');
    const languagesDetected = languagesIn(transcript, segments);
    const durationSec = recipe.source.durationSec ?? segments.at(-1).end;

    await writeJson(key(recipeId, 'segments.json'), {
      recipeId, jobName: recipe.source.transcribeJob, languagesDetected, durationSec, segments,
    });

    const { cards, gaps } = assembleCards(await draftCards(segments), segments, durationSec);
    if (cards.length === 0) throw new Error('no_cards');

    const ready = {
      ...recipe,
      status: 'ready',
      revision: (recipe.revision ?? 1) + 1,
      builtAt: new Date().toISOString(),
      buildRequestId: requestId,
      source: { ...recipe.source, languagesDetected },
      cards,
      gaps,
    };
    delete ready.error;
    await writeJson(recipeKey, ready);
    return { status: 'ready', cardCount: cards.length, gapCount: gaps.length, segmentCount: segments.length };
  } catch (err) {
    await writeJson(recipeKey, { ...recipe, status: 'failed', error: err.message, buildRequestId: requestId });
    throw err;
  }
}

export const handler = async (event = {}) => {
  const requestId = randomBytes(3).toString('hex').toUpperCase();
  const started = Date.now();
  const respond = (body) => {
    const out = { requestId, latencyMs: Date.now() - started, ...body };
    console.log(JSON.stringify({ fn: 'process-recording', action: event.action, recipeId: event.recipeId, ...out }));
    return out;
  };

  if (!RECIPE_ID.test(String(event.recipeId ?? ''))) return respond({ error: 'bad_recipe_id' });
  try {
    switch (event.action) {
      case 'start': return respond(await start(event));
      case 'status': return respond(await status(event));
      case 'build': return respond(await build(event, requestId));
      default: return respond({ error: 'unknown_action' });
    }
  } catch (err) {
    return respond({ error: err.name === 'NoSuchKey' ? 'not_found' : (err.message || 'internal_error').slice(0, 120) });
  }
};
