// Makes the Look copies for a recipe uploaded before that step existed. Changes no cards.
//   node --env-file=.env scripts/make-look.mjs <recipe-id>
import { getJson, playbackLink } from '../app/server/s3.js';
import { makeLook } from '../app/server/look.js';
import { RECIPE_ID } from '../app/server/validate.js';

const id = process.argv[2] ?? '';
if (!RECIPE_ID.test(id)) throw new Error('Give one recipe ID.');
const recipe = await getJson(`recipes/${id}/recipe.json`);
if (!recipe) throw new Error(`No recipe ${id}.`);
const n = await makeLook(id, await playbackLink(recipe.source.videoKey), recipe.source.durationSec);
console.log(`Look copies ready for ${id}: ${n} pieces.`);
