// Segments -> recipe cards.
// AI suggests (Bedrock drafts the cards and says which segments each came from).
// Our code checks: segment IDs must exist, amounts must have been spoken,
// forbidden amounts are removed, and clip times come from real timestamps.
import { numbersIn } from './numbers.mjs';

export const CARD_TYPES = ['ingredient', 'step', 'term', 'condition', 'secret'];

export const DRAFT_SYSTEM = `You turn the timed transcript of a home cooking video into recipe cards.
The cook (Dadi, a grandmother) speaks Telugu and English. Her granddaughter may also speak.

Rules:
1. Use ONLY the transcript. Never invent ingredients, amounts, reasons, steps or times.
2. Every card lists "segmentIds": the IDs of the segments that say its content (for example ["s4","s5"]).
3. "type" is one of: ingredient, step, term, condition, secret.
   - term: an unfamiliar word that is explained. Keep both names (for example aavapindi = mustard powder).
   - condition: advice of the form "if X, then Y". Fill condition.if and condition.then. Cite the segments where the advice is given, not a question asked before it.
   - secret: the one special ingredient or move stressed with timing words such as "now", "right after", "immediately".
   - ingredient: an ingredient that is shown or named. step: an action such as mixing.
4. "quantity" only when a measured amount with a number is spoken aloud in the cited segments (for example "one kilo", "two spoons").
   Words such as less, more, a little or enough are NOT quantities: put them in the condition or the meaning, and set quantity to null.
   The amount is "asSaid" = the exact spoken words, "display" = a short form (for example "one kilo" -> "1 kg"). Otherwise null.
   Never give an amount for salt, oil, jaggery, storage time or shelf life.
5. "said": the cited words exactly as transcribed. "meaning": a short plain-English meaning (translate Telugu).
6. "title": short English; you may add the native name in brackets.
7. Keep the order in which things happen in the video. Do not repeat the same content in two cards.
8. Every ingredient that is named or shown gets its own card, whoever says it: the granddaughter's lines count too
   (for example "That's one kilo of mango." is an ingredient card for mango with quantity one kilo).
9. Advice that runs over several segments is ONE card. A condition card cites ALL of the cook's answer
   (for example a general remark and then the if/then), never only its last sentence, and never the question.
   Write condition.if without a leading "If".
10. What a "hotter"/ghaatu remark is about comes from the cook's words and from the ingredient handled at
   that moment, not from the previous card.

Telugu kitchen words (use these meanings):
కారం (kaaram) = red chilli powder. ఘాటు (ghaatu) = heat or a sharp smell; in a pickle, "if it is hotter, use less" is about the red chilli powder (కారం).
Write a condition card only when the cook really says an if/then or "use less / use more". A joke about a sharp smell (ఘాటు) is not advice.
ధనియాలు = coriander seeds. శనిగ బేడలు = chana dal. ఉద్ది బేడలు = urad dal. మిరపకాయలు = dried red chillies. చెక్క = cinnamon. మొగ్గ = mogga buds (not cloves). రాతి పువ్వు = stone flower. కొబ్బరి = coconut.
The transcriber may write English words in Telugu script: మస్టర్డ్ పౌడర్ = mustard powder, వన్ కిలో = one kilo, మ్యాంగో = mango, చిల్లీ = chilli. ఆవపిండి (aavapindi) = mustard powder.
తాటి బెల్లం (taati bellam) = palm jaggery. బెల్లం (bellam) = jaggery. తురిమి (turimi) = grated.
వేసిన వెంటనే (vesina ventane) = right after adding. ఏలకులు (elakulu) = cardamom. ఉప్పు (uppu) = salt. నూనె (noone) = oil.
ముక్క (mukka) = piece. పట్టాలి (pattaali) = should be coated / should stick.

Reply by calling the tool. If you cannot, reply with JSON only, no other text:
{"cards":[{"type":"ingredient","title":"...","said":"...","meaning":"...","quantity":{"asSaid":"...","display":"..."},"terms":[{"term":"...","meaning":"..."}],"condition":{"if":"...","then":"..."},"segmentIds":["s1"]}]}
Use null for quantity or condition when they do not apply, and [] for terms.`;

const text = { type: 'string' };
const pair = (a, b) => ({ type: ['object', 'null'], properties: { [a]: text, [b]: text } });

// The shape Bedrock must return (structured output via a forced tool call).
export const DRAFT_TOOL = {
  name: 'save_recipe_cards',
  description: 'Save the recipe cards drafted from the transcript.',
  schema: {
    type: 'object',
    properties: {
      cards: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            type: { type: 'string', enum: ['ingredient', 'step', 'term', 'condition', 'secret'] },
            title: text,
            said: text,
            meaning: text,
            quantity: pair('asSaid', 'display'),
            terms: { type: 'array', items: { type: 'object', properties: { term: text, meaning: text } } },
            condition: pair('if', 'then'),
            segmentIds: { type: 'array', items: text },
          },
          required: ['type', 'title', 'said', 'meaning', 'segmentIds'],
        },
      },
    },
    required: ['cards'],
  },
};

export function draftUserMessage(segments) {
  const lines = segments.map((s) => `[${s.id} ${s.start.toFixed(2)}-${s.end.toFixed(2)} ${s.lang ?? '?'}] ${s.text}`);
  return `Transcript segments (id, start-end in seconds, language, text):\n${lines.join('\n')}`;
}

const str = (v) => (typeof v === 'string' ? v.trim() : '');
const round = (n) => Math.round(n * 100) / 100;

// Shape check of the model's draft. Throws on anything unusable.
export function parseDraft(json) {
  if (!json || !Array.isArray(json.cards)) throw new Error('bad_shape');
  return json.cards
    .filter((c) => c && typeof c === 'object')
    .map((c) => ({
      type: CARD_TYPES.includes(c.type) ? c.type : 'step',
      title: str(c.title),
      said: str(c.said),
      meaning: str(c.meaning),
      quantity: c.quantity && str(c.quantity.display)
        ? { asSaid: str(c.quantity.asSaid), display: str(c.quantity.display) }
        : null,
      terms: Array.isArray(c.terms)
        ? c.terms.filter((t) => t && str(t.term)).map((t) => ({ term: str(t.term), meaning: str(t.meaning) }))
        : [],
      condition: c.condition && str(c.condition.if) && str(c.condition.then)
        ? { if: str(c.condition.if).replace(/^if\s+/i, ''), then: str(c.condition.then) }
        : null,
      segmentIds: Array.isArray(c.segmentIds) ? c.segmentIds.map(String) : [],
    }))
    .filter((c) => c.title);
}

const FORBIDDEN = /\b(salt|oil|jaggery|bellam|sugar|store|storage|shelf|days?|weeks?|months?)\b|ఉప్పు|నూనె|బెల్లం/i;

// Checks one drafted card against the real segments.
// Returns { card, problems[] }. card is null if it can't be kept at all.
export function checkCard(card, segmentsById) {
  const problems = [];
  const unknown = card.segmentIds.filter((id) => !segmentsById.has(id));
  const known = card.segmentIds.filter((id) => segmentsById.has(id));
  if (known.length === 0) {
    return { card: null, problems: [{ code: 'no_valid_segments', detail: card.segmentIds.join(',') }] };
  }
  if (unknown.length) problems.push({ code: 'unknown_segment', detail: unknown.join(',') });

  const checked = { ...card, segmentIds: known };
  if (checked.quantity) {
    const cited = known.map((id) => segmentsById.get(id).text).join(' ');
    const about = `${card.title} ${card.said} ${card.meaning} ${checked.quantity.display} ${checked.quantity.asSaid}`;
    const spoken = numbersIn(cited);
    const shown = [...numbersIn(checked.quantity.display)];
    if (FORBIDDEN.test(about)) {
      problems.push({ code: 'forbidden_quantity', detail: checked.quantity.display });
      checked.quantity = null;
    } else if (shown.length === 0 || shown.some((n) => !spoken.has(n))) {
      problems.push({ code: 'unsupported_quantity', detail: checked.quantity.display });
      checked.quantity = null;
    } else {
      checked.quantity = { ...checked.quantity, source: 'spoken', confirmed: false };
    }
  }
  checked.terms = checked.terms.map((t) => ({ ...t, source: 'spoken' }));
  return { card: checked, problems };
}

// Clip times come from the segments' real timestamps, never from the model.
// - A question asked before the answer is left out of the clip (the answer is what to replay).
// - A secret card starts 1.5 s early so the moment just before it (the chilli stopping) is seen.
// - If the model cites the same word said at two distant moments, the clip is one of them
//   (the one with most cited speech, the first if equal), never the whole stretch between.
export function oneMoment(segs, maxGap = 8) {
  const groups = [];
  for (const s of segs) {
    const g = groups.at(-1);
    if (g && s.start - g.at(-1).end <= maxGap) g.push(s);
    else groups.push([s]);
  }
  return groups.reduce((best, g) => (g.length > best.length ? g : best));
}

export function computeClip(card, segmentsById, durationSec) {
  let segs = card.segmentIds.map((id) => segmentsById.get(id)).sort((a, b) => a.start - b.start);
  const answers = segs.filter((s) => !s.text.trim().endsWith('?'));
  if (answers.length) segs = answers;
  segs = oneMoment(segs);
  const lead = card.type === 'secret' ? 1.5 : 0.5;
  const tail = 0.5;
  const max = Number.isFinite(durationSec) && durationSec > 0 ? durationSec : segs.at(-1).end + tail;
  return {
    start: round(Math.max(0, segs[0].start - lead)),
    end: round(Math.min(max, segs.at(-1).end + tail)),
  };
}

// Advice needs advice words in what was really said: an if, a more/less, or a "don't".
const ADVICE = /తక్కువ|ఎక్కువ|ఉంటే|అయితే|లేకపో|కావాలంటే|వద్దు|\b(if|less|more|when|unless|otherwise|don't|adjust)\b/i;

const isQuestion = (seg) => seg.text.trim().endsWith('?');

// A condition card must replay the cook's whole answer. If the model cited only part of it,
// add the earlier segments of the same answer: everything back to the question it answers,
// as long as the speech is continuous (gaps under 1.5 s). Without a question before it, nothing is added.
export function withWholeAnswer(segmentIds, segments) {
  const index = new Map(segments.map((seg, i) => [seg.id, i]));
  const cited = segmentIds.filter((id) => index.has(id) && !isQuestion(segments[index.get(id)]));
  if (cited.length === 0) return segmentIds;
  const first = Math.min(...cited.map((id) => index.get(id)));
  const added = [];
  for (let i = first - 1; i >= 0; i--) {
    const seg = segments[i];
    if (isQuestion(seg)) break;
    if (segments[i + 1].start - seg.end > 1.5) return segmentIds;
    added.unshift(seg.id);
    if (i === 0) return segmentIds;
  }
  return [...new Set([...segmentIds, ...added])].sort((a, b) => index.get(a) - index.get(b));
}

// What a card shows as said is the transcript itself, not the model's copy of it.
// The question a condition card answers is left out (it is G's line, not the advice).
function saidFrom(card, byId) {
  const segs = card.segmentIds.map((id) => byId.get(id)).sort((a, b) => a.start - b.start);
  const answer = segs.filter((seg) => !isQuestion(seg));
  return (answer.length ? answer : segs).map((seg) => seg.text).join(' ');
}

// Draft cards -> final ordered cards + gaps.
export function assembleCards(draftCards, segments, durationSec) {
  const byId = new Map(segments.map((s) => [s.id, s]));
  const kept = [];
  const gaps = [];
  for (const draft of draftCards) {
    const { card, problems } = checkCard(draft, byId);
    for (const p of problems) gaps.push({ card: draft.title, ...p });
    if (card) kept.push(card);
  }
  for (const c of kept) {
    if (c.type === 'condition') c.segmentIds = withWholeAnswer(c.segmentIds, segments);
    c.said = saidFrom(c, byId);
  }
  for (const c of kept.filter((x) => x.type === 'condition' && !ADVICE.test(x.said))) {
    gaps.push({ card: c.title, code: 'advice_not_said', detail: c.said.slice(0, 120) });
    kept.splice(kept.indexOf(c), 1);
  }
  const firstStart = (c) => Math.min(...c.segmentIds.map((id) => byId.get(id).start));
  kept.sort((a, b) => firstStart(a) - firstStart(b));
  const cards = kept.map((c, i) => ({
    id: `c${i + 1}`,
    order: i + 1,
    ...c,
    clip: computeClip(c, byId, durationSec),
  }));
  return { cards, gaps };
}
