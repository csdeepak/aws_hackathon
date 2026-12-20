import { api, put, $, el, showError } from './common.js';

const list = $('#list');
try {
  const { recipes } = await api('/api/recipes');
  if (recipes.length === 0) {
    put(list, el('div', { class: 'panel empty' },
      el('h2', {}, 'No recipes yet'),
      el('p', { class: 'muted' }, "Record someone cooking, then upload the video to turn it into recipe cards."),
      el('a', { class: 'btn', href: 'upload.html' }, '＋ New recipe')));
  } else {
    put(list, el('div', { class: 'recipes' }, recipes.map((r) => {
      const href = r.status === 'ready' ? `recipe.html?id=${r.id}` : `upload.html?id=${r.id}`;
      const date = r.createdAt ? new Date(r.createdAt).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : '';
      const state = r.status === 'ready' ? `${r.cardCount} cards` : r.status === 'failed' ? 'Processing failed' : 'Processing…';
      return el('a', { class: 'recipe-tile', href },
        el('div', { class: 'panel' }, el('h2', {}, r.title), el('p', { class: 'muted' }, `${date} · ${state}`)));
    })));
  }
} catch (err) {
  showError(list, err);
}
