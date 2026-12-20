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
import { NAMES_SYSTEM, NAMES_TOOL, parseNames, LOOK_SYSTEM, lookTool, lookUserMessage, parseActions, agreedLook, stepsOf, FEW_CARDS, fullerResult } from './look.mjs';
import { JOIN_SYSTEM, JOIN_TOOL, joinUserMessage, isStep, assembleAndaazCards } from './andaaz-cards.mjs';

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

// Two tries at one model call, keeping a bad reply in CloudWatch so it can be diagnosed.
async function twice(step, run) {
  let lastError;
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      return await run();
    } catch (err) {
      lastError = err;
      console.log(JSON.stringify({ fn: 'process-recording', step, attempt, error: err.message, stopReason: err.stopReason, raw: err.raw }));
    }
  }
  throw new Error(`${step}_${lastError.message}`);
}

// The small copies of the video made for looking, or null if this recipe has none.
const lookPlan = (recipeId) => readJson(key(recipeId, 'look.json')).catch(() => null);

// One look at one piece of video.
async function lookAt(file, recipeId, names, piece, segments) {
  return parseActions(await converseJson({
    system: LOOK_SYSTEM, user: lookUserMessage(names, piece, segments), tool: lookTool(names), maxTokens: 4000,
    videoUri: `s3://${BUCKET}/${key(recipeId, file)}`,
  }), piece.to, names);
}

// 1. the ingredient names she says, 2. watch the video using only those names,
// 3. join what was seen with what was said.
async function lookAndJoin(recipeId, plan, segments, durationSec) {
  const names = await twice('names', async () => {
    const list = parseNames(await converseJson({ system: NAMES_SYSTEM, user: draftUserMessage(segments), tool: NAMES_TOOL }), segments);
    if (!list.length) throw new Error('no_ingredients');
    return list;
  });
  const looks = (await Promise.all(plan.pieces.map(async (p) => {
    const tries = await Promise.allSettled([1, 2, 3].map(() => lookAt(p.file, recipeId, names, p, segments)));
    const seen = tries.filter((t) => t.status === 'fulfilled').map((t) => t.value);
    if (!seen.length) throw new Error(`look_failed: ${tries[0].reason?.message}`);
    return agreedLook(seen);
  }))).flat();
  const actions = stepsOf(looks, segments, names);
  if (!actions.length) throw new Error('nothing_seen');
  await writeJson(key(recipeId, 'actions.json'), { recipeId, model: process.env.MODEL_ID, names, looks, actions });
  // One call per step, so no step can be skipped or run together.
  const drafts = new Map(await Promise.all(actions.filter(isStep).map(async (a) => [a.id, await twice('join', () => converseJson({
    system: JOIN_SYSTEM, user: joinUserMessage(a, names, actions, segments, looks), tool: JOIN_TOOL, maxTokens: 1500,
  })).catch(() => ({}))])));
  const out = assembleAndaazCards(drafts, names, actions, segments, durationSec, looks);
  if (out.cards.length < 2) throw new Error('no_cards');
  return out;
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

    // With the look copies the cards come from what is seen and said. Without it (or if the Look step
    // fails) they come from the words alone, as before.
    let result = null;
    let fromWords = null;
    const plan = await lookPlan(recipeId);
    if (plan) {
      result = await lookAndJoin(recipeId, plan, segments, durationSec).catch((err) => {
        console.log(JSON.stringify({ fn: 'process-recording', recipeId, lookFailed: err.message }));
        return null;
      });
    }
    if (result && result.cards.length < FEW_CARDS) {
      const words = await draftCards(segments).then((d) => assembleCards(d, segments, durationSec)).catch(() => null);
      const best = fullerResult(result, words);
      if (best !== result) {
        console.log(JSON.stringify({ fn: 'process-recording', recipeId, usedWords: true, seenCards: result.cards.length, wordCards: best.cards.length }));
        result = null;
        fromWords = best;
      }
    }
    const looked = !!result;
    const { cards, gaps } = result ?? fromWords ?? assembleCards(await draftCards(segments), segments, durationSec);
    if (cards.length === 0) throw new Error('no_cards');

    const ready = {
      ...recipe,
      status: 'ready',
      revision: (recipe.revision ?? 1) + 1,
      builtAt: new Date().toISOString(),
      buildRequestId: requestId,
      source: { ...recipe.source, languagesDetected },
      looked,
      cards,
      gaps,
    };
    delete ready.error;
    await writeJson(recipeKey, ready);
    return { status: 'ready', looked, cardCount: cards.length, gapCount: gaps.length, segmentCount: segments.length };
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
