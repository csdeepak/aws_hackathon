import { test } from 'node:test';
import assert from 'node:assert/strict';
import { assembleCards, withWholeAnswer, parseDraft, DRAFT_SYSTEM } from '../lambdas/process-recording/cards.mjs';

// Segments shaped like the real run (s5-s7 times are from the deployed stack's segments.json).
const segments = [
  { id: 's1', start: 0.6, end: 3.1, lang: 'en-IN', text: "That's one kilo of mango." },
  { id: 's2', start: 4.2, end: 6.7, lang: 'te-IN', text: 'ఇది ఆవపిండి. Mustard powder.' },
  { id: 's3', start: 7.5, end: 9.5, lang: 'en-IN', text: "What if mine's hotter?" },
  { id: 's4', start: 10.0, end: 11.9, lang: 'te-IN', text: 'ఒక్కో కంపెనీది ఒక్కోలా ఉంటుంది' },
  { id: 's5', start: 12.31, end: 14.15, lang: 'te-IN', text: 'ఘాటు ఎక్కువైతే తక్కువ వెయ్యి' },
  { id: 's6', start: 17.17, end: 20.91, lang: 'te-IN', text: 'ఇప్పుడు తాటి బెల్లం కారం వేసిన వెంటనే తురిమి వేయాలి' },
  { id: 's7', start: 22.21, end: 23.87, lang: 'te-IN', text: 'ముక్క ముక్కకి బాగా పట్టాలి' },
];
const draft = (over) => parseDraft({ cards: [{ type: 'step', title: 't', said: '', meaning: '', segmentIds: ['s1'], ...over }] })[0];

test('a condition card that cites only the last sentence gets the whole answer back to the question', () => {
  assert.deepEqual(withWholeAnswer(['s3', 's5'], segments), ['s3', 's4', 's5']);
  assert.deepEqual(withWholeAnswer(['s5'], segments), ['s4', 's5']);
});

test('the chilli advice clip covers all of Dadi\'s answer, not the question (about 9.5-14.65 s)', () => {
  const { cards } = assembleCards([draft({ type: 'condition', title: 'Chilli powder: adjust to its heat',
    condition: { if: 'If your chilli powder is hotter', then: 'use less' }, segmentIds: ['s3', 's5'] })], segments, 25);
  assert.deepEqual(cards[0].clip, { start: 9.5, end: 14.65 });
  assert.equal(cards[0].said, 'ఒక్కో కంపెనీది ఒక్కోలా ఉంటుంది ఘాటు ఎక్కువైతే తక్కువ వెయ్యి');
  assert.equal(cards[0].condition.if, 'your chilli powder is hotter');
});

test('without a question before it, nothing is added', () => {
  assert.deepEqual(withWholeAnswer(['s7'], segments), ['s7']);
  assert.deepEqual(withWholeAnswer(['s2'], segments), ['s2']);
});

test('a long silence stops the extension', () => {
  const gap = segments.map((seg) => (seg.id === 's5' ? { ...seg, start: 14.0, end: 15.5 } : seg));
  assert.deepEqual(withWholeAnswer(['s5'], gap), ['s5']);
});

test('what a card shows as heard is the transcript, not the model\'s wording', () => {
  const { cards } = assembleCards([draft({ type: 'secret', title: 'Taati bellam', said: 'made-up words', segmentIds: ['s6'] })], segments, 25);
  assert.equal(cards[0].said, segments[5].text);
});

test('the prompt tells the model that kaaram is chilli, not cardamom', () => {
  assert.match(DRAFT_SYSTEM, /కారం \(kaaram\) = red chilli powder/);
  assert.match(DRAFT_SYSTEM, /ఏలకులు \(elakulu\) = cardamom/);
});
