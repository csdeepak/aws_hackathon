import { test } from 'node:test';
import assert from 'node:assert/strict';
import { toSegments } from '../lambdas/process-recording/segments.mjs';
import { parseDraft, checkCard, computeClip, assembleCards, oneMoment } from '../lambdas/process-recording/cards.mjs';
import { extractJson } from '../lambdas/process-recording/bedrock.mjs';
import { transcript } from './fixtures.mjs';

const segs = toSegments(transcript);
const byId = new Map(segs.map((s) => [s.id, s]));
const card = (over) => ({ type: 'step', title: 't', said: '', meaning: '', quantity: null, terms: [], condition: null, segmentIds: ['s1'], ...over });

test('a spoken amount passes: "one kilo" -> 1 kg', () => {
  const { card: c, problems } = checkCard(card({ type: 'ingredient', title: 'Raw mango', quantity: { asSaid: 'one kilo', display: '1 kg' } }), byId);
  assert.equal(c.quantity.display, '1 kg');
  assert.equal(c.quantity.source, 'spoken');
  assert.equal(problems.length, 0);
});

test('an amount nobody said is removed and reported', () => {
  const { card: c, problems } = checkCard(card({ title: 'Chilli', segmentIds: ['s4'], quantity: { asSaid: '', display: '200 g' } }), byId);
  assert.equal(c.quantity, null);
  assert.equal(problems[0].code, 'unsupported_quantity');
});

test('a jaggery amount is never kept', () => {
  const { card: c, problems } = checkCard(card({ title: 'Palm jaggery', segmentIds: ['s1'], quantity: { asSaid: 'one kilo', display: '1 kg' } }), byId);
  assert.equal(c.quantity, null);
  assert.equal(problems[0].code, 'forbidden_quantity');
});

test('a card citing only unknown segments goes to gaps', () => {
  const { cards, gaps } = assembleCards([card({ title: 'Ghost', segmentIds: ['s99'] })], segs, 25);
  assert.equal(cards.length, 0);
  assert.equal(gaps[0].code, 'no_valid_segments');
});

test('clip times come from real timestamps with 0.5 s of quiet each side', () => {
  assert.deepEqual(computeClip(card({ type: 'condition', segmentIds: ['s4'] }), byId, 25), { start: 9.5, end: 15 });
});

test("the learner's question is left out of the advice clip", () => {
  assert.deepEqual(computeClip(card({ type: 'condition', segmentIds: ['s3', 's4'] }), byId, 25), { start: 9.5, end: 15 });
});

test('a secret card starts 1.5 s early to show the moment before it', () => {
  assert.deepEqual(computeClip(card({ type: 'secret', segmentIds: ['s5'] }), byId, 25), { start: 15.7, end: 22.2 });
});

test('clips never run past the end of the video', () => {
  assert.equal(computeClip(card({ segmentIds: ['s5'] }), byId, 22).end, 22);
});

test('cards are ordered by when they were said, whatever order the model used', () => {
  const { cards } = assembleCards([
    card({ type: 'secret', title: 'Taati bellam', segmentIds: ['s5'] }),
    card({ type: 'ingredient', title: 'Mango', segmentIds: ['s1'] }),
    card({ type: 'condition', title: 'Chilli', segmentIds: ['s3', 's4'] }),
  ], segs, 25);
  assert.deepEqual(cards.map((c) => [c.id, c.title]), [['c1', 'Mango'], ['c2', 'Chilli'], ['c3', 'Taati bellam']]);
});

test('model output wrapped in prose or code fences is still read; garbage is rejected', () => {
  const json = extractJson('Here you go:\n```json\n{"cards":[{"type":"term","title":"Aavapindi","segmentIds":["s2"]}]}\n```');
  assert.equal(parseDraft(json)[0].title, 'Aavapindi');
  assert.throws(() => extractJson('no json here'), /no_json_found/);
  assert.throws(() => parseDraft({ nope: true }), /bad_shape/);
});

test('unknown card types become steps', () => {
  assert.equal(parseDraft({ cards: [{ type: 'magic', title: 'x', segmentIds: ['s1'] }] })[0].type, 'step');
});

test('a clip is one moment, never the stretch between two distant mentions', () => {
  const far = [{ id: 'a', start: 3, end: 6 }, { id: 'b', start: 92, end: 95 }, { id: 'c', start: 96, end: 101 }];
  const clip = oneMoment(far);
  assert.ok(clip.at(-1).end - clip[0].start < 15);
});

test('a condition card needs real advice in her words, not a joke', () => {
  const joke = [{ id: 's1', start: 0, end: 4, text: 'పక్కన వాళ్ళు ఏం చేస్తున్నారు.' }];
  const out = assembleCards([card({ type: 'condition', title: 'Chilli', condition: { if: 'the chillies are hot', then: 'use less' } })], joke, 10);
  assert.equal(out.cards.length, 0);
  assert.ok(out.gaps.some((g) => g.code === 'advice_not_said'));
});
