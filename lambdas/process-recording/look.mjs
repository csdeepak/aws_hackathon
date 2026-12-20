// The "Look" step: Amazon Nova watches the cooking video and lists what it sees, with times.
// It gets a small, silent, square copy of the recording with a clock in the corner (made by
// app/server/look.js), so the pan fills the picture and times can be read off it. It watches 30 seconds at a time, three times each:
// looking at the whole video at once, it skipped short steps and changed its mind between runs.
// What it sees is kept apart from what she says: cards.mjs joins the two and checks both.

const KINDS = ['show', 'add', 'roast', 'mix', 'grind', 'result'];
const text = { type: 'string' };
const round = (n) => Math.round(n * 100) / 100;
const str = (v) => (typeof v === 'string' ? v.trim().slice(0, 200) : '');

// Telugu kitchen words, so names and cues are translated the same way in every step.
export const KITCHEN_WORDS = `Telugu kitchen words:
ధనియాలు = coriander seeds. శనిగ బేడలు / శనగపప్పు = chana dal. ఉద్ది బేడలు / ఉద్ది బేలు / మినపప్పు = urad dal.
మిరపకాయలు = dried red chillies. చెక్క = cinnamon (not wood). మొగ్గ = mogga buds (a long dark spice bud; do not call it cloves). లవంగం = cloves. రాతి పువ్వు = stone flower.
కొబ్బరి = coconut, ఒట్టి / ఎండు కొబ్బరి = dry coconut, పచ్చి కొబ్బరి = fresh coconut. మెంతులు = fenugreek seeds. జీలకర్ర = cumin seeds. ఆవాలు = mustard seeds. మిరియాలు = black pepper.
కరివేపాకు / కరేపాకు = curry leaves. ఉప్పు = salt. నూనె = oil. పసుపు = turmeric. కారం = red chilli powder. ఆవపిండి = mustard powder. బెల్లం = jaggery.
చాలు = enough. సరిపోతుంది = that is enough. సరిపడ = just enough for. అయిందా / అయినాయి = is it done / they are done.
వేగిన = roasted. దోరగా = lightly, until golden. వాసన / స్మెల్ = smell. చిటపట = crackling. కలర్ చేంజ్ = the colour changes. ఘాటు = pungency, sharp smell. పొడి = powder.`;

// Step 1: the ingredient names she says. The Look step may only use these names.
export const NAMES_SYSTEM = `You list the ingredients named in the transcript of a home cooking video (Telugu and English).
Only ingredients that are really named. Each one once, even if it is named many times. Skip the finished dish, tools and people.
"looks" = what that ingredient normally looks like raw, so someone can recognise it in a pan without knowing its name (size, shape, colour).

${KITCHEN_WORDS}`;

export const NAMES_TOOL = {
  name: 'save_ingredients',
  description: 'Save the ingredients named in the recording.',
  schema: {
    type: 'object',
    properties: {
      ingredients: {
        type: 'array',
        items: {
          type: 'object',
          properties: { name: text, native: text, looks: text },
          required: ['name', 'native', 'looks'],
        },
      },
    },
    required: ['ingredients'],
  },
};

// How common ingredients look in a pan. Look-alikes are told apart here, not guessed by the model.
const LOOKS = [
  [/chana dal|split chickpea/, 'many flat round split pieces, bright YELLOW, about the size of a lentil'],
  [/urad dal/, 'many small round CREAM-WHITE pieces, smaller than chana dal'],
  [/coriander seed/, 'a big heap of small round TAN-BROWN balls with ridges'],
  [/fenugreek seed/, 'only a FEW tiny hard mustard-yellow grains, a small sprinkle'],
  [/cumin/, 'thin long brown grains'],
  [/mustard seed/, 'tiny round black or dark brown balls'],
  [/curry lea/, 'green leaves'],
  [/cinnamon/, 'reddish-brown pieces of bark'],
  [/mogga/, 'long thin dark black-brown buds'],
  [/clove/, 'small dark brown sticks with a head'],
  [/stone flower/, 'grey-black crinkled flakes'],
  [/coconut/, 'white shreds or flakes'],
  [/salt/, 'fine white grains'],
  [/chill?i(es|s)?$/, 'long shiny red pods'],
  [/^oil$/, 'clear liquid poured into the pan, a shiny pool'],
];

// Telugu spellings vary (కరివేపాకు / కరేపాకు) and take endings, so compare the first letters.
const stem = (w) => w.replace(/[\u200c\u200d]/g, '').slice(0, 4);

const wordsIn = (t) => t.toLowerCase().split(/[^\p{L}\p{M}\p{N}]+/u).filter(Boolean);

// Is this ingredient named in the text?
export function isNamed(native, sentence) {
  const heard = wordsIn(sentence);
  const parts = wordsIn(native).filter((w) => w.length > 1);
  return parts.length > 0 && parts.every((w) => heard.some((h) => h === w || (w.length > 3 && stem(h) === stem(w))));
}

// "dry coconut" and "fresh coconut" are the same ingredient as "coconut".
const plain = (name) => name.replace(/^(dry|dried|fresh|raw|grated|whole) /, '');

// Words we can translate ourselves: if she says one, it is on the list even if the model missed it.
const KNOWN = [
  ['coriander seeds', 'ధనియాలు'], ['chana dal', 'శనగపప్పు'], ['urad dal', 'మినపప్పు'], ['cinnamon', 'చెక్క'], ['mogga buds', 'మొగ్గ'],
  ['cloves', 'లవంగాలు'], ['stone flower', 'రాతి పువ్వు'], ['coconut', 'కొబ్బరి'], ['fenugreek seeds', 'మెంతులు'], ['cumin seeds', 'జీలకర్ర'],
  ['mustard seeds', 'ఆవాలు'], ['black pepper', 'మిరియాలు'], ['curry leaves', 'కరివేపాకు'], ['salt', 'ఉప్పు'], ['oil', 'నూనె'], ['turmeric', 'పసుపు'],
].map(([name, native]) => ({ name, native, looks: '' }));

// Our check: an ingredient stays only if its name is really in the transcript.
export function parseNames(json, segments) {
  const all = segments.map((s) => s.text).join(' ');
  const seen = new Set();
  return [...(Array.isArray(json?.ingredients) ? json.ingredients : []), ...KNOWN]
    .map((x) => ({ name: str(x?.name).toLowerCase(), native: str(x?.native), looks: str(x?.looks) }))
    .map((x) => ({ ...x, looks: LOOKS.find(([re]) => re.test(x.name))?.[1] ?? x.looks }))
    .filter((x) => x.name && (isNamed(x.native, all) || isNamed(x.name, all)) && !seen.has(plain(x.name)) && seen.add(plain(x.name)));
}

// Some cooks explain more than they show. If only a few steps were seen and her words give more
// cards (with advice such as "if it is hotter, use less"), the cards from her words are the better recipe.
export const FEW_CARDS = 5;
export const fullerResult = (seen, words) => (words && words.cards.length > seen.cards.length ? words : seen);

// Step 2: watch the video.
export const LOOK_SYSTEM = `You watch a home cooking video filmed looking at the pan. Report only what you can see.
A clock in the top-left corner shows the time in whole seconds. Read it to give every time.
Never give an amount, weight or number of spoons. Never guess what is said: the video has no sound.`;

export function lookTool(names) {
  return {
    name: 'save_actions',
    description: 'Save the cooking actions seen in the video.',
    schema: {
      type: 'object',
      properties: {
        actions: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              startSec: { type: 'number' },
              endSec: { type: 'number' },
              kind: { type: 'string', enum: KINDS },
              ingredients: { type: 'array', items: names.length ? { type: 'string', enum: names.map((n) => n.name) } : text },
              hand: text,
              look: text,
            },
            required: ['startSec', 'endSec', 'kind', 'ingredients', 'hand', 'look'],
          },
        },
      },
      required: ['actions'],
    },
  };
}

export function lookUserMessage(names, { from, to }, segments = []) {
  const list = names.map((n) => `- ${n.name}: ${n.looks}`).join('\n');
  const words = segments.filter((s) => s.end > from && s.start < to).map((s) => `[${Math.floor(s.start)}-${Math.ceil(s.end)} s] ${s.text}`).join('\n');
  return `This piece of the video runs from ${Math.floor(from)} to ${Math.ceil(to)} seconds on the clock. List every cooking action in it, in order.
Start a new action each time: oil is poured into the empty pan; a NEW ingredient is added to the pan or plate; or the work changes (laying out raw ingredients, adding, roasting, mixing, filling the grinder, grinding, showing the finished food).
Two ingredients added at different times are two actions. Pouring oil is always its own action, even if it lasts only 3 seconds. Stirring the same food is one action: do not split it.
For each action give:
- startSec and endSec, read from the clock
- kind: show (raw ingredients laid out on plates), add, roast (stirring in the hot pan), mix (everything together, off the pan), grind, or result (the finished food)
- ingredients: the food being added or worked on, named from the list below. Choose by COLOUR, SHAPE and HOW MUCH there is. Leave it empty for grinding and for the result.
- hand: what the hand does, for example "pours from a small spoon"
- look: how the food looks at the END of the action: its colour, size and texture. Never a sound or a smell.
Keep hand and look under 12 words each.

The ingredients in this recipe and how each looks raw:
${list}

Words heard during this piece (Telugu). People also chat, so trust your eyes first:
${words || '(none)'}`;
}

// Keeps only usable actions: real times inside the video, in order, not overlapping.
export function parseActions(json, durationSec, names = []) {
  const allowed = new Set(names.map((n) => n.name));
  const list = Array.isArray(json?.actions) ? json.actions : [];
  const usable = list
    .map((a) => ({
      start: Number(a?.startSec),
      end: Number(a?.endSec),
      kind: KINDS.includes(a?.kind) ? a.kind : 'add',
      ingredients: [...new Set((Array.isArray(a?.ingredients) ? a.ingredients : []).map((n) => str(n).toLowerCase()))].filter((n) => allowed.has(n)),
      hand: str(a?.hand),
      look: str(a?.look),
    }))
    .filter((a) => Number.isFinite(a.start) && Number.isFinite(a.end) && a.start >= 0 && a.end >= a.start && a.start < durationSec)
    .sort((a, b) => a.start - b.start);
  return usable.map((a, i) => {
    const next = usable[i + 1]?.start ?? durationSec;
    // The clock shows whole seconds, so an action ending "22" runs until 23.
    return { id: `a${i + 1}`, ...a, start: round(a.start), end: round(Math.min(Math.max(a.end + 1, a.start + 1), Math.max(next, a.start + 1), durationSec)) };
  });
}

// The model now and then misses a short step, so each piece is watched three times. Keep the look
// the others agree with most: +1 for an ingredient another look also saw go in, -0.5 for one only
// this look saw.
export function agreedLook(looks) {
  const goesIn = (look) => new Set(look.filter((a) => ['add', 'roast', 'mix'].includes(a.kind) && a.ingredients.length <= 3).flatMap((a) => a.ingredients));
  const sets = looks.map(goesIn);
  const score = (i) => [...sets[i]].reduce((sum, n) => sum + (sets.some((s, j) => j !== i && s.has(n)) ? 1 : -0.5), 0);
  return looks[looks.map((_, i) => i).sort((a, b) => score(b) - score(a) || a - b)[0]] ?? [];
}

const MIN_PART = 4; // seconds: a shorter piece is not split into two steps

// The close looks, in time order -> the steps of the recipe. Decided here, not by the model:
//   - a step starts when something NEW goes into the pan; stirring what is already there continues it
//   - what she names in the same sentence goes in too (small spices look alike)
//   - something she names while cooking but no look ever saw (a pinch of salt) gets a step of its own
//   - grinding and the finished food are one last step
export function stepsOf(looks, segments, names) {
  const cooking = (a) => ['add', 'roast', 'mix'].includes(a.kind);
  const few = (a) => a.ingredients.length <= 3; // a longer list describes the whole pan, not what goes in
  const first = looks.findIndex((a) => cooking(a) && a.ingredients.length);
  if (first === -1) return [];
  const cookFrom = looks[first].start;
  const nativeOf = new Map(names.map((n) => [n.name, n.native]));
  const says = (s, name) => isNamed(nativeOf.get(name) ?? name, s.text);
  const heard = (from, to) => segments.filter((s) => s.start >= Math.max(cookFrom, from) && s.start <= to);
  const seenAlone = new Set(looks.filter((a) => cooking(a) && few(a)).flatMap((a) => a.ingredients));

  const steps = [];
  const inPan = new Set();
  const shown = looks.slice(0, first).filter((a) => a.kind === 'show');
  if (shown[0]?.start < 5) steps.push({ ...shown[0], end: shown.at(-1).end, ingredients: [], added: [] });

  let open = null; // the step that stirring continues
  for (const a of looks.slice(first)) {
    if (a.kind === 'grind' || (open?.kind === 'grind' && !cooking(a))) {
      if (open?.kind === 'grind') Object.assign(open, { end: a.end, look: a.look || open.look });
      else steps.push(open = { ...a, ingredients: [], added: [] });
      continue;
    }
    if (a.kind === 'show') { open = null; continue; }
    if (!cooking(a)) { if (open) open.end = a.end; continue; }
    // From a long list, take only what no look sees going in by itself and she has not just named
    // (that is placed at her words, below).
    const added = a.ingredients.filter((n) => !inPan.has(n)
      && (few(a) || (!seenAlone.has(n) && !heard(a.start - 10, a.start).some((s) => says(s, n)))));
    if (added.length) {
      // "Put cinnamon, cloves and stone flower": the same sentence names what we saw go in and more.
      const together = heard(a.start - 7, a.start + 3).filter((s) => added.some((n) => says(s, n)));
      const said = names.map((n) => n.name).filter((n) => !inPan.has(n) && !seenAlone.has(n) && together.some((s) => says(s, n)));
      const all = [...new Set([...added, ...said])];
      all.forEach((n) => inPan.add(n));
      steps.push(open = { ...a, added: all });
    } else if (open) {
      open.end = a.end;
      if (open.kind === 'add' && a.kind === 'roast') open.kind = 'roast';
      if (a.look && few(a) && a.ingredients.some((n) => open.added.includes(n))) open.look = a.look;
    }
  }

  for (const n of names.filter((x) => !inPan.has(x.name))) {
    const s = segments.find((x) => x.start > cookFrom && isNamed(n.native, x.text));
    const i = s ? steps.findIndex((a) => cooking(a) && s.start >= a.start - 1 && s.start < a.end) : -1;
    if (i === -1) continue;
    const step = steps[i];
    const at = round(s.start);
    if (at - step.start >= MIN_PART && step.end - at >= MIN_PART) {
      steps.splice(i + 1, 0, { ...step, kind: 'add', start: at, ingredients: [n.name], added: [n.name] });
      step.end = at;
    } else step.added.push(n.name);
  }
  return steps.map((a, i) => ({ ...a, id: `a${i + 1}` }));
}
