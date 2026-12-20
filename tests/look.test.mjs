import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseNames, parseActions, agreedLook, stepsOf, isNamed, fullerResult } from '../lambdas/process-recording/look.mjs';
import { assembleAndaazCards, speechByAction, joinUserMessage, signIn } from '../lambdas/process-recording/andaaz-cards.mjs';

const segments = [
  { id: 's1', start: 0, end: 8, text: 'శనిగ బేడలు, కొబ్బరి, మెంతులు, నూనె, ఉప్పు.' },
  { id: 's2', start: 20, end: 23, text: 'చాలు చాలు.' },
  { id: 's3', start: 32, end: 36, text: 'ఇలా కలర్ చేంజ్ అయిన తర్వాత శనిగ బేడలు.' },
  { id: 's4', start: 64, end: 68, text: 'ఉప్పు ఈ పొడికి సరిపడ మాత్రమే.' },
];
const names = [
  { name: 'oil', native: 'నూనె', looks: '' },
  { name: 'chana dal', native: 'శనిగ బేడలు', looks: '' },
  { name: 'fenugreek seeds', native: 'మెంతులు', looks: '' },
  { name: 'coconut', native: 'కొబ్బరి', looks: '' },
  { name: 'salt', native: 'ఉప్పు', looks: '' },
];
const act = (id, start, end, kind, ingredients, look = 'golden pieces') => ({ id, start, end, kind, ingredients, hand: 'stirs', look });

test('an ingredient she never names is dropped, and variants count once', () => {
  const out = parseNames({ ingredients: [
    { name: 'Chana dal', native: 'శనిగ బేడలు' }, { name: 'Mustard seeds', native: 'ఆవాలు' },
    { name: 'coconut', native: 'కొబ్బరి' }, { name: 'dry coconut', native: 'కొబ్బరి' },
  ] }, segments);
  assert.deepEqual(out.map((x) => x.name).slice(0, 2), ['chana dal', 'coconut']);
  assert.ok(!out.some((x) => x.name === 'mustard seeds'));
  assert.equal(out.filter((x) => x.name.endsWith('coconut')).length, 1);
});

test('a known spice she names is listed even if the model misses it', () => {
  assert.deepEqual(parseNames({ ingredients: [] }, [{ id: 's1', start: 0, end: 2, text: 'చెక్క మొగ్గ వేయి' }]).map((x) => x.name), ['cinnamon', 'mogga buds']);
});

test('Telugu endings still match the ingredient name', () => {
  assert.equal(isNamed('కరివేపాకు', 'కరివేపాకుని వేయండి'), true);
  assert.equal(isNamed('ఆవాలు', 'కరివేపాకు'), false);
});

test('an action may only use ingredients she names', () => {
  const out = parseActions({ actions: [{ startSec: 1, endSec: 9, kind: 'add', ingredients: ['oil', 'corn'], hand: '', look: 'x' }] }, 60, names);
  assert.deepEqual(out[0].ingredients, ['oil']);
});

const adds = (steps) => steps.map((a) => [a.start, a.added]);

test('a step starts when something new goes in; stirring continues it', () => {
  const out = stepsOf([act('', 0, 19, 'show', []), act('', 20, 23, 'add', ['oil']), act('', 30, 35, 'add', ['chana dal']), act('', 35, 50, 'roast', ['chana dal'])], segments, names);
  assert.deepEqual(adds(out), [[0, []], [20, ['oil']], [30, ['chana dal']]]);
  assert.equal(out[2].end, 50);
});

test('salt nobody saw gets its own step where she names it', () => {
  const out = stepsOf([act('', 30, 50, 'roast', ['chana dal']), act('', 55, 80, 'mix', ['chana dal', 'coconut'])], segments, names);
  assert.deepEqual(adds(out), [[30, ['chana dal']], [55, ['coconut']], [64, ['salt']]]);
  assert.equal(out[1].end, 64);
});

test('a list of the whole pan adds only what no look sees going in by itself', () => {
  const all = ['oil', 'chana dal', 'fenugreek seeds', 'coconut'];
  const out = stepsOf([act('', 20, 23, 'add', ['oil']), act('', 25, 45, 'mix', all), act('', 46, 50, 'add', ['chana dal']), act('', 51, 55, 'add', ['coconut'])], segments, names);
  assert.deepEqual(adds(out), [[20, ['oil']], [25, ['fenugreek seeds']], [46, ['chana dal']], [51, ['coconut']]]);
});

test('spices named together in one sentence go in together; one named in another sentence does not', () => {
  const spices = [{ name: 'cinnamon', native: 'చెక్క' }, { name: 'mogga buds', native: 'మొగ్గ' }, { name: 'coriander seeds', native: 'ధనియాలు' }];
  const said = [{ id: 's1', start: 8, end: 9, text: 'ధనియాలు' }, { id: 's2', start: 10, end: 12, text: 'చెక్క మొగ్గ వేయి' }];
  assert.deepEqual(stepsOf([act('', 5, 7, 'add', ['x']), act('', 11, 20, 'add', ['cinnamon'])], said, spices)[1].added, ['cinnamon', 'mogga buds']);
});

test('grinding and the finished powder are one last step', () => {
  const out = stepsOf([act('', 20, 23, 'add', ['oil']), act('', 55, 63, 'grind', []), act('', 63, 70, 'show', [], 'powder on a plate')], segments, names);
  assert.deepEqual([out.length, out[1].start, out[1].end, out[1].look], [2, 55, 70, 'powder on a plate']);
});

const steps = stepsOf([
  act('a1', 0, 19, 'show', []), act('a2', 20, 23, 'add', ['oil'], 'a small pool'),
  act('a3', 30, 50, 'roast', ['chana dal']), act('a4', 55, 63, 'grind', [], 'brown powder'),
], segments, names);
const draft = (o) => ({ meaning: 'Do it.', cue: '', cueFrom: 'seen', cueSegmentIds: [], cueWords: '', ...o });
const build = (d) => assembleAndaazCards(new Map(Object.entries(d)), names, steps, segments, 80);

test('speech belongs to the step it was said in', () => {
  assert.deepEqual(speechByAction(steps, segments).get('a2'), ['s2']);
  assert.match(joinUserMessage(steps[1], names, steps, segments), /\[s2\] \(cue\?\)/);
});

test('the first card lists every ingredient and the steps keep the order of the video', () => {
  const { cards } = build({});
  assert.deepEqual(cards.map((c) => c.title), ['Ingredients', 'Add the oil', 'Roast the chana dal', 'Grind to a powder']);
  assert.equal(cards[0].ingredients.length, 5);
});

test('a sign she said is kept with her words and their moment', () => {
  const { cards } = build({ a2: draft({ cue: 'Stop when there is a small pool of oil.', cueFrom: 'said', cueSegmentIds: ['s2'], cueWords: 'enough, enough' }) });
  assert.equal(cards[1].andaaz.from, 'said');
  assert.deepEqual(cards[1].andaaz.segmentIds, ['s2']);
  assert.deepEqual(cards[1].andaaz.clip, { start: 19, end: 24.5 });
});

test('a sign cited from another step is not hers: show what was seen', () => {
  const { cards } = build({ a2: draft({ cue: 'Stop when the colour changes.', cueFrom: 'said', cueSegmentIds: ['s3'] }) });
  assert.equal(cards[1].andaaz.from, 'seen');
  assert.equal(cards[1].andaaz.cue, 'a small pool');
});

test('a measured amount in a sign is refused', () => {
  const { cards, gaps } = build({ a2: draft({ cue: 'Stop after 2 spoons.', cueFrom: 'said', cueSegmentIds: ['s2'] }) });
  assert.equal(cards[1].andaaz.from, 'seen');
  assert.ok(gaps.some((g) => g.code === 'unsupported_quantity'));
});

test('a smell, sound or reason nobody mentioned is taken out', () => {
  const { cards } = build({ a3: draft({ meaning: 'Roast the chana dal. Wait for the aroma. This adds flavour.', cue: 'Stop when it smells nice.', cueFrom: 'seen' }) });
  assert.equal(cards[2].meaning, 'Roast the chana dal.');
  assert.equal(cards[2].andaaz.cue, 'Add it after the colour changes.');
  assert.deepEqual(cards[2].andaaz.segmentIds, ['s3']);
});

test('her clear signs are read from her words', () => {
  const at = (text) => signIn([{ id: 's1', start: 0, end: 1, text }])?.cue;
  assert.equal(at('చిటపట ఏమి చెక్క వాసన వస్తుంది కదా'), 'Ready when it crackles and the smell comes.');
  assert.equal(at('పక్కన వాళ్ళు అంత ఘాటుకి ఏం చేస్తున్నారు'), undefined);
});

test('of three looks, the one the others agree with is kept', () => {
  const missed = [act('', 60, 90, 'mix', [])];
  const good = [act('', 60, 80, 'add', ['oil']), act('', 80, 90, 'add', ['fenugreek seeds'])];
  const odd = [act('', 60, 80, 'add', ['oil']), act('', 80, 90, 'add', ['salt'])];
  assert.equal(agreedLook([missed, good, good]), good);
  assert.equal(agreedLook([odd, good, good]), good);
});

test('the grinding step is named after what is made: powder, paste or batter', () => {
  const title = (look, said) => assembleAndaazCards(new Map(), names, [{ ...act('a1', 0, 10, 'grind', [], look), added: [] }],
    [{ id: 's1', start: 1, end: 5, text: said }], 20).cards[0].title;
  assert.equal(title('a green paste', ''), 'Grind to a paste');
  assert.equal(title('food in the jar', 'కొబ్బరి చట్నీ'), 'Grind to a paste');
  assert.equal(title('food in the jar', 'ఈ పొడి'), 'Grind to a powder');
  assert.equal(title('food in the jar', ''), 'Grind it');
});

test('an ingredient she names in English counts too', () => {
  const said = [{ id: 's1', start: 0, end: 2, text: "That's 1 kg of mango." }];
  assert.deepEqual(parseNames({ ingredients: [{ name: 'mango', native: 'మామిడికాయ' }, { name: 'garlic', native: 'వెల్లుల్లి' }] }, said).map((x) => x.name), ['mango']);
});

test('when she explains more than she shows, the cards from her words are used', () => {
  const seen = { cards: [1, 2] };
  const words = { cards: [1, 2, 3, 4, 5] };
  assert.equal(fullerResult(seen, words), words);
  assert.equal(fullerResult(words, seen), words);
  assert.equal(fullerResult(seen, null), seen);
});
