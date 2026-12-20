// ask-recipe: answers a learner's question only from what was said in the recording.
//   { recipeId, question } -> { answer, grounded, cardId, segmentIds, passage, clip }
import { randomBytes } from 'node:crypto';
import { S3Client, GetObjectCommand } from '@aws-sdk/client-s3';
import { converseJson } from './bedrock.mjs';
import { ASK_SYSTEM, ASK_TOOL, askUserMessage, cleanQuestion, checkAnswer, NOT_COVERED } from './grounding.mjs';

const s3 = new S3Client({});
const BUCKET = process.env.BUCKET;
const RECIPE_ID = /^[a-z0-9-]{3,64}$/;

async function readJson(k) {
  const out = await s3.send(new GetObjectCommand({ Bucket: BUCKET, Key: k }));
  return JSON.parse(await out.Body.transformToString());
}

export const handler = async (event = {}) => {
  const requestId = randomBytes(3).toString('hex').toUpperCase();
  const started = Date.now();
  const respond = (body) => {
    const out = { requestId, latencyMs: Date.now() - started, ...body };
    console.log(JSON.stringify({ fn: 'ask-recipe', recipeId: event.recipeId, ...out }));
    return out;
  };

  const recipeId = String(event.recipeId ?? '');
  if (!RECIPE_ID.test(recipeId)) return respond({ error: 'bad_recipe_id' });
  const question = cleanQuestion(event.question);
  if (question.length < 3) return respond({ error: 'empty_question' });

  try {
    const recipe = await readJson(`recipes/${recipeId}/recipe.json`);
    if (recipe.status !== 'ready') return respond({ error: 'recipe_not_ready' });
    const { segments } = await readJson(`recipes/${recipeId}/segments.json`);

    let reply;
    try {
      reply = await converseJson({
        system: ASK_SYSTEM,
        user: askUserMessage(question, recipe, segments),
        tool: ASK_TOOL,
        maxTokens: 600,
      });
    } catch (err) {
      return respond({ question, answer: NOT_COVERED, grounded: false, reason: `model_${err.message}`, segmentIds: [], cardId: null, passage: [] });
    }

    const checked = checkAnswer(reply, recipe, segments);
    const byId = new Map(segments.map((s) => [s.id, s]));
    const passage = checked.segmentIds.map((id) => byId.get(id));
    const card = recipe.cards.find((c) => c.id === checked.cardId);
    return respond({ question, ...checked, passage, clip: card?.clip ?? null });
  } catch (err) {
    return respond({ error: err.name === 'NoSuchKey' ? 'not_found' : 'internal_error' });
  }
};
