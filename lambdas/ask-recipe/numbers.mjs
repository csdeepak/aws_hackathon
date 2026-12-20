// Finds the numbers in a piece of text, as digits or English number words.
// Used to check that every amount shown to the user was actually spoken.

const WORDS = {
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  eleven: 11, twelve: 12, fifteen: 15, twenty: 20, thirty: 30, forty: 40, fifty: 50,
  hundred: 100, half: 0.5, quarter: 0.25, a: null,
};

// Amazon Transcribe (te-IN) often writes English words in Telugu script ("వన్ కిలో" = "one kilo"),
// and Dadi may say the number in Telugu ("ఒక కిలో"). Both count as spoken numbers.
const TELUGU = {
  'వన్': 1, 'టూ': 2, 'త్రీ': 3, 'ఫోర్': 4, 'ఫైవ్': 5, 'టెన్': 10, 'హాఫ్': 0.5,
  'ఒక': 1, 'ఒకటి': 1, 'రెండు': 2, 'మూడు': 3, 'నాలుగు': 4, 'ఐదు': 5, 'పది': 10, 'అర': 0.5, 'పావు': 0.25,
};

export function numbersIn(text) {
  const found = new Set();
  const lower = String(text ?? '').toLowerCase();
  for (const m of lower.matchAll(/\d+(?:\.\d+)?/g)) found.add(Number(m[0]));
  for (const m of lower.matchAll(/[a-z]+/g)) {
    const v = WORDS[m[0]];
    if (typeof v === 'number') found.add(v);
  }
  for (const m of lower.matchAll(/[\u0C00-\u0C7F]+/g)) {
    const v = TELUGU[m[0]];
    if (typeof v === 'number') found.add(v);
  }
  return found;
}

const UNIT = '(?:g|gm|gms|grams?|kg|kgs|kilos?|kilograms?|ml|l|litres?|liters?|tsp|tbsp|teaspoons?|tablespoons?|spoons?|spoonfuls?|cups?|pinch(?:es)?|handfuls?|days?|weeks?|months?)';
const AMOUNT = new RegExp(`(\\d+(?:\\.\\d+)?|one|two|three|four|five|six|seven|eight|nine|ten|twelve|fifteen|twenty|thirty|fifty|hundred|half|quarter)\\s*-?\\s*${UNIT}\\b`, 'gi');

// Amounts such as "200 g", "two spoons", "half cup" in a piece of text.
export function amountsIn(text) {
  const out = [];
  for (const m of String(text ?? '').matchAll(AMOUNT)) {
    out.push({ text: m[0], value: [...numbersIn(m[1])][0] });
  }
  return out;
}
