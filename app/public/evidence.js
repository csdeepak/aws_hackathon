import { api, put, $, el, secs, showError, params, TYPE_LABEL } from './common.js';

const id = params.get('id');
try {
  if (!id) throw new Error('No recipe chosen.');
  const ev = await api(`/api/recipes/${id}/evidence`);
  $('#back').href = `recipe.html?id=${id}`;
  const select = $('#card');
  for (const c of ev.cards) select.append(el('option', { value: c.id }, `${c.order}. ${TYPE_LABEL[c.type] ?? c.type}: ${c.title}`));
  const preferred = params.get('card') ?? ev.cards.find((c) => c.type === 'condition')?.id ?? ev.cards[0]?.id;
  if (preferred) select.value = preferred;

  const byId = new Map(ev.segments.map((s) => [s.id, s]));
  const row = (k, ...v) => el('div', { class: 'link' }, el('div', { class: 'k' }, k), el('div', {}, ...v));

  function render() {
    const card = ev.cards.find((c) => c.id === select.value);
    if (!card) return;
    const cited = card.segmentIds.map((s) => byId.get(s)).filter(Boolean);
    put($('#chain'),
      el('div', { class: 'panel' },
        row('1 · Uploaded file', el('strong', {}, ev.fileName)),
        row('Stored in Amazon S3', el('span', { class: 'mono' }, ev.videoKey))),
      el('div', { class: 'arrow', 'aria-hidden': 'true' }, '↓'),
      el('div', { class: 'panel' },
        row('2 · Amazon Transcribe job', el('strong', { class: 'mono' }, ev.jobName)),
        row('Job status', ev.jobStatus ?? 'unknown'),
        row('Languages detected', ev.languagesDetected.join(', ') || '—'),
        row('Transcript file', el('span', { class: 'mono' }, ev.transcriptKey))),
      el('div', { class: 'arrow', 'aria-hidden': 'true' }, '↓'),
      el('div', { class: 'panel' },
        row('3 · Words and real times', cited.map((s) => el('div', { class: 'passage', lang: 'te' },
          el('span', { class: 'mono' }, `${s.id} · ${secs(s.start)} – ${secs(s.end)} · ${s.lang ?? ''}`), el('br'), `“${s.text}”`)))),
      el('div', { class: 'arrow', 'aria-hidden': 'true' }, '↓'),
      el('div', { class: 'panel' },
        row('4 · Saved recipe card', el('strong', {}, `${card.id} · ${card.title}`)),
        row('Clip the app plays', el('span', { class: 'mono' }, `${secs(card.clip.start)} – ${secs(card.clip.end)} of ${ev.fileName}`)),
        row('Saved in', el('span', { class: 'mono' }, ev.recipeKey)),
        row('Built by', el('span', { class: 'mono' }, `process-recording Lambda · request ${ev.buildRequestId ?? '—'}`)),
        row('', el('a', { class: 'btn small', href: `recipe.html?id=${id}&card=${card.id}` }, 'Open this card in the app ▸'))));
    const tbody = $('#segments tbody');
    put(tbody, ...ev.segments.map((s) => el('tr', { class: card.segmentIds.includes(s.id) ? 'cited' : null },
      el('td', { class: 'mono' }, s.id), el('td', { class: 'mono' }, secs(s.start)), el('td', { class: 'mono' }, secs(s.end)),
      el('td', {}, s.lang ?? ''), el('td', { lang: 'te' }, s.text))));
  }
  select.addEventListener('change', render);
  render();
} catch (err) {
  showError($('#error'), err);
}
