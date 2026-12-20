import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseMarkers, etagOf, mergeReviewSave, passageForCard, wordsBySegment } from '../app/server/memreplit.js';
import { transcript } from './fixtures.mjs';
import { toSegments } from '../lambdas/process-recording/segments.mjs';

test('markers: valid ones are kept, anything else is invalid_marker', () => {
  assert.deepEqual(parseMarkers(''), []);
  assert.deepEqual(parseMarkers('[{"kind":"wait","atSec":22.456}]'), [{ kind: 'wait', atSec: 22.46 }]);
  for (const bad of ['nope', '{}', '[{"kind":"boil","atSec":1}]', '[{"kind":"now","atSec":-1}]', '[{"kind":"now","atSec":"x"}]']) {
    assert.throws(() => parseMarkers(bad), /invalid_marker/, bad);
  }
});

test('the ETag changes when the recipe changes and is stable otherwise', () => {
  const r = { id: 'x', cards: [] };
  assert.equal(etagOf(r), etagOf({ id: 'x', cards: [] }));
  assert.notEqual(etagOf(r), etagOf({ id: 'x', cards: [{ id: 'c1' }] }));
  assert.match(etagOf(r), /^"[0-9a-f]{20}"$/);
});

const stored = {
  id: 'dadis-avakaya', title: "Dadi's Avakaya", status: 'ready', revision: 2, buildRequestId: 'AB12CD',
  source: { videoKey: 'recipes/dadis-avakaya/source.mp4', transcribeJob: 'andaaz-1' },
  cards: [{ id: 'c1', title: 'Mango', clip: { start: 0.1, end: 3.6 }, segmentIds: ['s1'] }],
  gaps: [],
};

test('a review save keeps family edits but never the server-owned facts or clip times', () => {
  const edited = { ...stored, status: 'processing', source: { videoKey: 'evil' }, title: 'Avakaya',
    cards: [{ ...stored.cards[0], title: 'Raw mango', why: 'Sour ones', clip: { start: 0, end: 99 }, segmentIds: ['s9'], editedBy: 'family' }] };
  const merged = mergeReviewSave(stored, edited);
  assert.equal(merged.title, 'Avakaya');
  assert.equal(merged.cards[0].title, 'Raw mango');
  assert.equal(merged.cards[0].why, 'Sour ones');
  assert.deepEqual(merged.cards[0].clip, stored.cards[0].clip);
  assert.deepEqual(merged.cards[0].segmentIds, ['s1']);
  assert.equal(merged.status, 'ready');
  assert.equal(merged.source.videoKey, stored.source.videoKey);
  assert.equal(merged.revision, 3);
});

test('a review save cannot add unknown cards or change the recipe ID', () => {
  assert.throws(() => mergeReviewSave(stored, { ...stored, cards: [{ id: 'c99', title: 'x' }] }), /bad_recipe/);
  assert.throws(() => mergeReviewSave(stored, { ...stored, id: 'other' }), /bad_recipe/);
  assert.throws(() => mergeReviewSave(stored, { ...stored, cards: 'no' }), /bad_recipe/);
});

test('the Ask passage drops G\'s question so the replay stays inside the card clip', () => {
  const passage = [
    { id: 's3', start: 7.5, end: 9.5, text: "What if mine's hotter?" },
    { id: 's4', start: 10.0, end: 11.9, text: 'ఒక్కో కంపెనీది ఒక్కోలా ఉంటుంది' },
    { id: 's5', start: 12.31, end: 14.15, text: 'ఘాటు ఎక్కువైతే తక్కువ వెయ్యి' },
  ];
  const card = { id: 'c3', clip: { start: 9.5, end: 14.65 } };
  assert.deepEqual(passageForCard(passage, card).map((s) => s.id), ['s4', 's5']);
  assert.deepEqual(passageForCard(passage, { id: 'cx' }).map((s) => s.id), ['s3', 's4', 's5']);
});

test('evidence words carry their real Transcribe times under each segment', () => {
  const segs = wordsBySegment(transcript, toSegments(transcript));
  const chilli = segs.find((s) => s.text.startsWith('ఘాటు'));
  assert.deepEqual(chilli.words.map((w) => [w.text, w.startSec, w.endSec]).slice(0, 2), [['ఘాటు', 10, 10.6], ['ఎక్కువైతే', 10.6, 11.6]]);
  assert.equal(chilli.startSec, chilli.start);
  assert.deepEqual(wordsBySegment(null, toSegments(transcript))[0].words, []);
});

test('gaps get a readable reason and the card ID', async () => {
  const { readableGaps } = await import('../app/server/memreplit.js');
  const [g] = readableGaps({ cards: [{ id: 'c4', title: 'Taati bellam' }], gaps: [{ card: 'Taati bellam', code: 'forbidden_quantity', detail: '200 g' }] });
  assert.equal(g.cardId, 'c4');
  assert.equal(g.reason, 'Taati bellam: Amount left out: Dadi gives no amounts for salt, oil, jaggery or storage');
  assert.equal(g.detail, '200 g');
});
