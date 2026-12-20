// What she says (segments) + what Nova sees (actions) -> one card per cooking step, each with its
// andaaz: the cue that tells her to stop, or that the food is ready.
// AI suggests; our code checks:
//   - a step's clip is the time its action was SEEN, never a stretch between two distant mentions
//   - her words belong to a step because of WHEN they were said, not because the model says so
//   - a cue marked "said" must cite real cue words spoken at that moment, else it is what was SEEN
//   - amounts follow the same spoken-only rule as cards.mjs
import { checkCard } from './cards.mjs';
import { amountsIn } from './numbers.mjs';
import { KITCHEN_WORDS } from './look.mjs';

const NEAR = 4;        // a sentence in a gap belongs to the nearest action, if it is this close (seconds)
const MAX_CLIP = 15;   // a step's clip shows the start of the action; its andaaz clip shows the cue
const round = (n) => Math.round(n * 100) / 100;
const str = (v) => (typeof v === 'string' ? v.trim() : '');

export const JOIN_SYSTEM = `You write ONE step of a family recipe from what was seen and heard in a cooking video.
You get all the ACTIONS seen, in order, and then THIS ACTION in detail: a closer look at the same seconds (a second opinion),
what newly goes in, and the SPEECH (s1, s2...) heard during it, in Telugu and English.

Andaaz means cooking by feel. The most important thing on each step is its CUE: how she knows it is enough, or ready.

Write the step for THIS ACTION only.
1. "meaning": one or two short plain English sentences telling the learner what to do, with any useful advice she gives in the speech.
   Say nothing about what is already in the pan, and do not describe sizes or shapes. Only what was seen or said. No reasons, no praise, no smell or sound that nobody mentioned.
2. "cue": the sign to stop or go on, one short sentence starting with "Stop when", "Ready when" or "Add when". Read all the speech first, above all the sentences marked (cue?).
   - If she gives a sign (the colour changes, a smell comes, it crackles, roast lightly until golden, "just enough for this powder", enough, done), use it:
     cueFrom is "said" and cueSegmentIds cites every sentence that gives it.
   - If she says only "enough" or "done", join that to how the food looks ("Stop when there is a small pool of oil in the pan") and cite her words.
   - If she gives no sign, cueFrom is "seen": describe how the food looks at the end, and cite nothing.
   - Never use a weight, number of spoons, percentage or minutes in a cue.
3. "cueWords": faithful, full English translation of the cited sentences. Empty if cueFrom is "seen".
4. Jokes, teasing and small talk are not instructions. Never turn them into advice.
5. "quantity": only when a measured amount with a number is spoken. Otherwise null.

${KITCHEN_WORDS}

Reply by calling the tool.`;

const text = { type: 'string' };
const ids = { type: 'array', items: text };
export const JOIN_TOOL = {
  name: 'save_recipe_step',
  description: 'Save this one recipe step.',
  schema: {
    type: 'object',
    properties: {
      meaning: text,
      cue: text,
      cueFrom: { type: 'string', enum: ['said', 'seen'] },
      cueSegmentIds: ids,
      cueWords: text,
      quantity: { type: ['object', 'null'], properties: { asSaid: text, display: text } },
    },
    required: ['meaning', 'cue', 'cueFrom', 'cueSegmentIds', 'cueWords'],
  },
};

// Each sentence belongs to the action it overlaps most (or the nearest one, if it falls in a gap).
export function speechByAction(actions, segments) {
  const by = new Map(actions.map((a) => [a.id, []]));
  for (const s of segments) {
    const score = (a) => Math.min(a.end, s.end) - Math.max(a.start, s.start); // negative = the gap between them
    const best = actions.reduce((m, a) => (score(a) > score(m) ? a : m), actions[0]);
    if (best && score(best) > -NEAR) by.get(best.id).push(s.id);
  }
  return by;
}

// What was seen may not claim a sound or a smell: the Look step has no sound.
const SMELL = /aroma|smell|scent|fragran/i;
const SOUND = /sizzl|crackl|sound|splutter|\bpop/i;
const NOT_VISIBLE = { test: (t) => SMELL.test(t) || SOUND.test(t) };

// Words that really are a cue: enough, done, roasted, colour, smell, crackle, just enough.
const CUE_WORDS = /చాలు|సరిపో|సరిపడ|అయిన|అయింది|అయ్యా|వేగ|దోర|కలర్|రంగు|స్మెల్|వాసన|చిటపట|పట్టాలి|\b(enough|done|ready|colou?r|smell|aroma|crackl\w*|golden|brown|coated|until)\b/i;

const list = (xs) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`);

// Her clear signs, found in her words by us, so the model can neither miss one nor add one.
const SIGNS = [
  [/చిటపట|చిటచిట|\bcrackl/i, 'it crackles'],
  [/కలర్ చేంజ్|రంగు మార|\bcolou?r chang/i, 'the colour changes'],
  [/దోర|\bgolden\b/i, 'it is lightly roasted'],
  [/వాసన|స్మెల్|\b(smell|aroma)\b/i, 'the smell comes'],
];
export function signIn(segs) {
  const found = segs.map((s) => ({ s, signs: SIGNS.filter(([re]) => re.test(s.text)).map(([, t]) => t) })).filter((x) => x.signs.length);
  if (!found.length) return null;
  const { s, signs } = found[0]; // one moment, so the clip shows exactly this
  const before = /తర్వాత|\bafter\b/i.test(s.text); // "after the colour changes, add this"
  return { id: s.id, cue: `${before ? 'Add it after' : 'Ready when'} ${list(signs)}.` };
}

// Is this action a step of its own? (The first look at the plates is the ingredients card.)
export const isIngredients = (a) => a.kind === 'show' && a.start < 5;
export const isStep = (a) => a.kind !== 'show';

export function joinUserMessage(action, names, actions, segments, close = []) {
  const segById = new Map(segments.map((s) => [s.id, s]));
  const heard = speechByAction(actions, segments).get(action.id);
  const line = (x) => `[${x.start}-${x.end} s] ${x.kind}: ${x.ingredients.join(', ') || '-'}`;
  const sign = signIn(heard.map((id) => segById.get(id)));
  const near = sign ? [] : close.filter((c) => !['show', 'result'].includes(c.kind) && c.start >= action.start - 2 && c.start < action.end - 2);
  return [
    `INGREDIENTS (named by her)\n${names.map((x) => `${x.name} (${x.native})`).join(', ')}`,
    `ACTIONS, in order\n${actions.filter(isStep).map(line).join('\n')}`,
    `THIS ACTION\n[${action.start}-${action.end} s] ${action.kind}. NEWLY GOES IN: ${action.added.join(', ') || 'nothing'}. Write about this food only.\nHand: ${action.hand}${sign ? '' : `\nLooks: ${action.look}`}`,
    ...near.map((c) => `Closer look ${line(c)}; ${c.look}`),
    `SPEECH during this action\n${heard.map((id) => `[${id}]${CUE_WORDS.test(segById.get(id).text) ? ' (cue?)' : ''} ${segById.get(id).text}`).join('\n') || '(none)'}`,
    ...(sign ? [`HER SIGN is in [${sign.id}]: ${sign.cue} Use exactly this cue, cite only [${sign.id}], and in cueWords translate only [${sign.id}] into natural English.`] : []),
  ].join('\n\n');
}

// A smell or a sound is kept only if she mentions a smell or a sound in these words.
const unsaidSense = (t, words) => (SMELL.test(t) && !/వాసన|స్మెల్|smell|aroma/i.test(words))
  || (SOUND.test(t) && !/చిటపట|చిటచిట|సౌండ్|శబ్దం|crackl|sizzl|sound/i.test(words));
// Filler the model likes to add. She never says it, and it is not a sign anyone can look for.
const FILLER = /flavou?r|texture|without burning|evenly|distribut|season|well[- ](mixed|combined)/i;

// So does a sentence that only lists what is already in the pan.
function onlySupported(meaning, words, others) {
  const listsPan = (x) => others.filter((n) => x.toLowerCase().includes(n)).length >= 2;
  return (meaning.match(/[^.!?]+[.!?]*/g) ?? []).filter((x) => !unsaidSense(x, words) && !FILLER.test(x) && !listsPan(x)).join('').trim();
}

// "Grind to a powder" only if it is a powder: a chutney is a paste, and some recipes have batter.
function grindTitle(a, words) {
  const seen = (a.look ?? '').toLowerCase();
  if (/paste|chutney/.test(seen)) return 'Grind to a paste';
  if (/batter/.test(seen)) return 'Grind to a batter';
  if (/powder/.test(seen)) return 'Grind to a powder';
  if (/పేస్ట్|చట్నీ|పచ్చడి|\b(paste|chutney)\b/i.test(words)) return 'Grind to a paste';
  if (/పిండి రుబ్బ|\bbatter\b/i.test(words)) return 'Grind to a batter';
  if (/పొడి|పౌడర్|\bpowder\b/i.test(words)) return 'Grind to a powder';
  return 'Grind it';
}

function titleOf(a, words = '') {
  if (isIngredients(a)) return 'Ingredients';
  if (a.kind === 'grind') return grindTitle(a, words);
  if (a.kind === 'result') return 'The finished dish';
  if (a.added.length) return `${{ add: 'Add', roast: 'Roast', mix: 'Mix in' }[a.kind]} the ${list(a.added)}`;
  return a.kind === 'roast' ? 'Keep roasting' : 'Mix everything together';
}

// The andaaz of one step. "said" needs real cue words from this moment. Otherwise the cue is what
// was seen, in the Look step's own words, so no smell, sound or reason can be made up.
function andaazOf(raw, heard, cueIds, action, close, { start, end, durationSec, segById, gaps, title }) {
  const last = { ...action };
  if (!last.look || NOT_VISIBLE.test(last.look)) {
    last.look = close.filter((c) => c.kind !== 'show' && c.start >= start - 2 && c.start < end - 2 && c.look && !NOT_VISIBLE.test(c.look)).at(-1)?.look ?? '';
  }
  const sign = signIn(heard.map((id) => segById.get(id)));
  const ids = sign ? [sign.id] : cueIds.filter((id) => CUE_WORDS.test(segById.get(id).text));
  const cited = ids.map((id) => segById.get(id).text).join(' ');
  // Filler instead of a sign? Then her own words are the better cue.
  const cue = sign ? sign.cue : FILLER.test(str(raw.cue))
    ? (str(raw.cueWords) && !str(raw.cueWords).includes('?') ? `She says: ${str(raw.cueWords)}` : '')
    : str(raw.cue);
  const invented = amountsIn(cue).length > 0;
  const sensed = unsaidSense(cue, cited);
  if (invented) gaps.push({ card: title, code: 'unsupported_quantity', detail: cue });
  if ((sign || raw.cueFrom === 'said') && ids.length && cue && !invented && !sensed) {
    const said = ids.map((id) => segById.get(id));
    const next = said.filter((s) => s.start - said[0].end <= 8).at(-1);
    return {
      cue, from: 'said', words: said.map((s) => s.text).join(' '), wordsMeaning: str(raw.cueWords), segmentIds: ids, hand: last.hand, look: last.look,
      clip: { start: round(Math.max(0, said[0].start - 1)), end: round(Math.min(durationSec, next.end + 1.5)) },
    };
  }
  if (!last.look) return null;
  return {
    cue: last.look, from: 'seen', words: '', wordsMeaning: '', segmentIds: [], hand: last.hand, look: last.look,
    clip: { start: round(Math.max(start, end - 5)), end: round(Math.min(durationSec, end)) },
  };
}

// drafts: Map of action id -> what the model wrote for that step.
export function assembleAndaazCards(drafts, names, actions, segments, durationSec, close = []) {
  const segById = new Map(segments.map((s) => [s.id, s]));
  const nameOf = new Map(names.map((n) => [n.name, n]));
  const gaps = [];
  const speech = speechByAction(actions, segments);
  const kept = [];

  // The steps and their order come from what was seen. The model only words them.
  for (const a of actions) {
    const isList = isIngredients(a);
    if (!isList && !isStep(a)) continue; // a later look at the plates is not a step
    const raw = drafts.get(a.id) ?? {};
    const title = titleOf(a, speech.get(a.id).map((id) => segById.get(id).text).join(' '));
    if (!isList && !raw.meaning) gaps.push({ card: title, code: 'step_not_described', detail: `${a.kind} at ${Math.round(a.start)} s` });
    const { start, end } = a;
    // Speech belongs to a step by time, not by the model's choice.
    const segmentIds = speech.get(a.id);
    const cueIds = segmentIds.filter((id) => (raw.cueSegmentIds ?? []).map(String).includes(id));

    let quantity = null;
    if (raw.quantity && str(raw.quantity.display) && segmentIds.length) {
      const draft = { title, said: '', meaning: str(raw.meaning), quantity: { asSaid: str(raw.quantity.asSaid), display: str(raw.quantity.display) }, terms: [], segmentIds };
      const { card, problems } = checkCard(draft, segById);
      quantity = card?.quantity ?? null;
      problems.forEach((p) => gaps.push({ card: title, ...p }));
    }

    const card = {
      type: isList ? 'ingredient' : 'step',
      title,
      said: segmentIds.map((id) => segById.get(id).text).join(' '),
      meaning: isList ? 'What she lays out before she starts.'
        : onlySupported(str(raw.meaning), segmentIds.map((id) => segById.get(id).text).join(' '), names.map((n) => n.name).filter((n) => !a.added.includes(n))) || `${title}.`,
      quantity,
      terms: [],
      condition: null,
      segmentIds,
      actionIds: [a.id],
      timeline: { start, duration: round(end - start) },
      clip: { start: round(Math.max(0, start - 0.5)), end: round(Math.min(durationSec, isList ? end : Math.min(end, start + MAX_CLIP))) },
    };
    if (isList) {
      // Everything she names in the recipe, so nothing she lists is lost.
      card.ingredients = names.map(({ name, native }) => ({ name, native }));
    } else {
      card.ingredients = a.added.map((n) => ({ name: n, native: nameOf.get(n)?.native ?? '' }));
      card.andaaz = andaazOf(raw, segmentIds, cueIds, a, close, { start, end, durationSec, segById, gaps, title });
    }
    kept.push({ start, card });
  }

  kept.sort((a, b) => a.start - b.start);
  return { cards: kept.map(({ card }, i) => ({ id: `c${i + 1}`, order: i + 1, ...card })), gaps };
}
