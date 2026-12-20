import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readReply, extractJson } from '../lambdas/process-recording/bedrock.mjs';
import { DRAFT_TOOL, parseDraft } from '../lambdas/process-recording/cards.mjs';
import { ASK_TOOL } from '../lambdas/ask-recipe/grounding.mjs';

const reply = (content, stopReason = 'end_turn') => ({ output: { message: { content } }, stopReason });

test('a tool call reply is read as the parsed object', () => {
  const input = { cards: [{ type: 'secret', title: 'Taati bellam', said: 'x', meaning: 'y', segmentIds: ['s5'] }] };
  const out = readReply(reply([{ toolUse: { toolUseId: 't1', name: DRAFT_TOOL.name, input } }], 'tool_use'));
  assert.equal(parseDraft(out)[0].title, 'Taati bellam');
});

test('a text reply with JSON still works when the model does not call the tool', () => {
  const out = readReply(reply([{ text: 'Sure!\n```json\n{"answer":"Use less.","segmentIds":["s4"],"cardId":"c3"}\n```' }]));
  assert.equal(out.cardId, 'c3');
});

test('a reply cut off at the token limit is reported as such, with the raw text kept', () => {
  assert.throws(() => readReply(reply([{ text: '{"cards":[{"title":"Mango"' }], 'max_tokens')),
    (err) => err.message === 'reply_cut_off' && err.raw.includes('Mango'));
});

test('trailing commas are tolerated; broken JSON keeps the raw reply for the logs', () => {
  assert.deepEqual(extractJson('{"cards":[{"title":"a",},],}'), { cards: [{ title: 'a' }] });
  assert.throws(() => extractJson('{"cards": [oops]}'), (err) => err.message === 'invalid_json' && err.raw.includes('oops'));
});

test('both tool schemas are plain JSON objects with required fields', () => {
  for (const tool of [DRAFT_TOOL, ASK_TOOL]) {
    assert.match(tool.name, /^[a-z_]+$/);
    assert.equal(tool.schema.type, 'object');
    assert.ok(tool.schema.required.length > 0);
    JSON.parse(JSON.stringify(tool.schema));
  }
});
