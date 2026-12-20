import { test } from 'node:test';
import assert from 'node:assert/strict';
import { toSegments, languagesIn } from '../lambdas/process-recording/segments.mjs';
import { transcript } from './fixtures.mjs';

const segs = toSegments(transcript);

test('splits at sentence punctuation and at long pauses', () => {
  assert.deepEqual(segs.map((s) => s.text), [
    "That's one kilo of mango.",
    'ఇది ఆవపిండి Mustard powder.',
    "What if mine's hotter?",
    'ఘాటు ఎక్కువైతే తక్కువ వెయ్యి',
    'ఇప్పుడు తాటి బెల్లం',
  ]);
});

test('keeps real start and end times', () => {
  assert.equal(segs[3].start, 10);
  assert.equal(segs[3].end, 14.5);
  assert.equal(segs[0].start, 0.6);
});

test('gives segments sequential IDs', () => {
  assert.deepEqual(segs.map((s) => s.id), ['s1', 's2', 's3', 's4', 's5']);
});

test('labels each segment with the language most of its words were in', () => {
  assert.equal(segs[0].lang, 'en-IN');
  assert.equal(segs[3].lang, 'te-IN');
});

test('lists the languages Transcribe reported', () => {
  assert.deepEqual(languagesIn(transcript, segs), ['en-IN', 'te-IN']);
});

test('returns nothing for an empty transcript', () => {
  assert.deepEqual(toSegments({ results: { items: [] } }), []);
  assert.deepEqual(toSegments(null), []);
});
