import { test } from 'node:test';
import assert from 'node:assert/strict';
import { numbersIn } from '../lambdas/process-recording/numbers.mjs';
import { checkCard, parseDraft, DRAFT_SYSTEM } from '../lambdas/process-recording/cards.mjs';

test('numbers written in Telugu script, or said in Telugu, are recognised', () => {
  assert.deepEqual([...numbersIn('దట్స్ వన్ కిలో ఆఫ్ మ్యాంగో')], [1]);
  assert.deepEqual([...numbersIn('ఒక కిలో మామిడికాయ')], [1]);
  assert.deepEqual([...numbersIn('రెండు చెంచాలు')], [2]);
  assert.deepEqual([...numbersIn('అర కప్పు')], [0.5]);
});

test('"ఒక్కో" (each) is not the number one', () => {
  assert.deepEqual([...numbersIn('ఒక్కో కంపెనీది ఒక్కోలా ఉంటుంది')], []);
});

test('the mango card keeps 1 kg when Transcribe writes G\'s English line in Telugu script', () => {
  const byId = new Map([['s1', { id: 's1', start: 0.6, end: 3.1, text: 'దట్స్ వన్ కిలో ఆఫ్ మ్యాంగో.' }]]);
  const [card] = parseDraft({ cards: [{ type: 'ingredient', title: 'Raw mango', said: '', meaning: 'One kilo of mango.',
    quantity: { asSaid: 'వన్ కిలో', display: '1 kg' }, segmentIds: ['s1'] }] });
  const { card: checked, problems } = checkCard(card, byId);
  assert.deepEqual(problems, []);
  assert.equal(checked.quantity.display, '1 kg');
});

test('"less" is not accepted as an amount', () => {
  const byId = new Map([['s5', { id: 's5', start: 12.3, end: 14.2, text: 'ఘాటు ఎక్కువైతే తక్కువ వెయ్యి' }]]);
  const [card] = parseDraft({ cards: [{ type: 'condition', title: 'Chilli', said: '', meaning: '', quantity: { asSaid: 'takkuva', display: 'less' }, segmentIds: ['s5'] }] });
  assert.equal(checkCard(card, byId).card.quantity, null);
  assert.match(DRAFT_SYSTEM, /less, more, a little or enough are NOT quantities/);
  assert.match(DRAFT_SYSTEM, /granddaughter's lines count too/);
});
