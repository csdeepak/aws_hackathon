import { api, put, $, el, secs, showError, params, TYPE_LABEL } from './common.js';

const id = params.get('id');
const player = $('#player');
const nowPlaying = $('#now-playing');
const cardsBox = $('#cards');
let recipe;
let stopAt = null;
let playingCard = null;

// ---- Play exactly one card's clip: from clip.start, pausing at clip.end ----
function watchEnd() {
  if (stopAt == null) return;
  if (player.currentTime >= stopAt) {
    player.pause();
    stopAt = null;
    nowPlaying.textContent = playingCard ? `Played: ${playingCard.title}` : '';
    document.querySelectorAll('.card.playing').forEach((c) => c.classList.remove('playing'));
    return;
  }
  requestAnimationFrame(watchEnd);
}

async function playClip(card) {
  playingCard = card;
  document.querySelectorAll('.card.playing').forEach((c) => c.classList.remove('playing'));
  document.getElementById(card.id)?.classList.add('playing');
  nowPlaying.textContent = `▶ Dadi's clip: ${card.title} (${secs(card.clip.start)} – ${secs(card.clip.end)})`;
  stopAt = null;
  player.pause();
  await new Promise((resolve) => {
    player.addEventListener('seeked', resolve, { once: true });
    setTimeout(resolve, 3000); // don't wait forever if the browser never reports the seek
    player.currentTime = card.clip.start;
  });
  stopAt = card.clip.end;
  await player.play().catch(() => {});
  requestAnimationFrame(watchEnd);
}
// Backup for requestAnimationFrame (which browsers slow down in background tabs).
player.addEventListener('timeupdate', () => { if (stopAt != null && player.currentTime >= stopAt) watchEnd(); });
player.addEventListener('pause', () => { if (stopAt != null && player.currentTime < stopAt - 0.1) stopAt = null; });

// ---- Cards ----
function renderCard(card) {
  return el('article', { class: 'card', id: card.id, 'aria-labelledby': `${card.id}-t` },
    el('div', { class: 'card-top' },
      el('span', { class: 'num', 'aria-hidden': 'true' }, card.order),
      el('span', { class: `type ${card.type}` }, TYPE_LABEL[card.type] ?? card.type),
      el('h3', { id: `${card.id}-t` }, card.title)),
    card.quantity && el('div', { class: 'qty' }, card.quantity.display,
      el('small', {}, `spoken: “${card.quantity.asSaid}”`)),
    card.said && el('div', { class: 'said', lang: 'te' }, card.said),
    card.meaning && el('div', { class: 'meaning' }, card.meaning),
    card.condition && el('div', { class: 'condition' }, `If ${card.condition.if.replace(/^if\s+/i, '')} → ${card.condition.then}`),
    card.terms?.length > 0 && el('div', { class: 'terms' }, card.terms.map((t) => el('div', {}, el('strong', {}, t.term), ` = ${t.meaning}`))),
    el('div', {}, el('button', { class: 'btn small', type: 'button', onclick: () => playClip(card), 'aria-label': `Play Dadi's clip for ${card.title}` },
      `▶ Play Dadi's clip`, el('span', { class: 'muted', style: 'color:inherit;opacity:.8;font-weight:500' }, ` ${secs(card.clip.end - card.clip.start)}`))));
}

function goToCard(cardId) {
  const node = document.getElementById(cardId);
  if (!node) return;
  document.querySelectorAll('.card.highlight').forEach((c) => c.classList.remove('highlight'));
  node.classList.add('highlight');
  node.scrollIntoView({ behavior: 'smooth', block: 'center' });
  node.querySelector('button')?.focus({ preventScroll: true });
}

// ---- Ask Dadi ----
const askOut = $('#ask-out');

async function ask(question, heardMs) {
  const t0 = performance.now();
  put(askOut,
    heardMs != null ? el('p', { class: 'heard' }, 'You asked: ', el('strong', {}, `“${question}”`)) : '',
    el('p', { class: 'muted' }, 'Finding what Dadi said…'));
  try {
    const out = await api(`/api/recipes/${id}/ask`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ question }),
    });
    const answerMs = performance.now() - t0;
    const card = recipe.cards.find((c) => c.id === out.cardId);
    put(askOut,
      el('p', { class: 'heard' }, 'You asked: ', el('strong', {}, `“${question}”`)),
      el('p', { class: 'answer' }, out.answer),
      out.grounded && out.passage?.length > 0 && el('div', {},
        el('div', { class: 'muted' }, "From Dadi's words:"),
        out.passage.map((s) => el('div', { class: 'passage', lang: 'te' }, `“${s.text}” `, el('span', { class: 'mono' }, `${secs(s.start)} – ${secs(s.end)}`)))),
      card && el('button', { class: 'btn', type: 'button', onclick: () => goToCard(card.id) }, `Go to Dadi's card: ${card.title} ▸`),
      el('p', { class: 'timings' },
        heardMs != null ? `Heard in ${(heardMs / 1000).toFixed(1)} s · ` : '',
        `Answered in ${(answerMs / 1000).toFixed(1)} s · request ${out.requestId}`));
  } catch (err) {
    showError(askOut, err);
  }
}

$('#ask-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const q = $('#question').value.trim();
  if (q.length >= 3) ask(q, null);
});

// Voice: tap to start, tap again to stop (stops by itself after 10 s).
const mic = $('#mic');
let recorder = null;
let timer = null;

async function startRecording() {
  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  } catch {
    showError(askOut, new Error('Microphone not available. Allow mic access, or type your question.'));
    return;
  }
  const type = ['audio/webm;codecs=opus', 'audio/webm', 'audio/ogg', 'audio/mp4'].find((t) => MediaRecorder.isTypeSupported(t));
  recorder = new MediaRecorder(stream, type ? { mimeType: type } : {});
  const chunks = [];
  recorder.ondataavailable = (e) => e.data.size && chunks.push(e.data);
  recorder.onstop = async () => {
    stream.getTracks().forEach((t) => t.stop());
    clearInterval(timer);
    mic.classList.remove('recording');
    mic.setAttribute('aria-pressed', 'false');
    mic.textContent = '🎤 Ask by voice';
    const blob = new Blob(chunks, { type: recorder.mimeType || 'audio/webm' });
    recorder = null;
    put(askOut, el('p', { class: 'muted' }, 'Turning your question into text… (Amazon Transcribe)'));
    const t0 = performance.now();
    try {
      const heard = await api('/api/transcribe-question', { method: 'POST', headers: { 'Content-Type': blob.type }, body: blob });
      if (!heard.text) throw new Error("Didn't catch that. Try again, or type your question.");
      $('#question').value = heard.text;
      await ask(heard.text, performance.now() - t0);
    } catch (err) {
      showError(askOut, err);
    }
  };
  recorder.start();
  let left = 10;
  mic.classList.add('recording');
  mic.setAttribute('aria-pressed', 'true');
  mic.textContent = `■ Listening… ${left}s`;
  put(askOut, el('p', { class: 'muted' }, 'Listening… tap again when you finish.'));
  timer = setInterval(() => {
    left -= 1;
    mic.textContent = `■ Listening… ${left}s`;
    if (left <= 0 && recorder?.state === 'recording') recorder.stop();
  }, 1000);
}

mic.addEventListener('click', () => {
  if (recorder?.state === 'recording') recorder.stop();
  else startRecording();
});

// ---- Load ----
try {
  if (!id) throw new Error('No recipe chosen. Go back to Saved recipes.');
  recipe = await api(`/api/recipes/${id}`);
  document.title = `Andaaz Se · ${recipe.title}`;
  $('#title').textContent = recipe.title;
  $('#evidence-link').href = `evidence.html?id=${id}`;
  if (recipe.status !== 'ready') {
    throw new Error(recipe.status === 'failed' ? `This recipe couldn't be processed (${recipe.error ?? 'unknown error'}).` : 'This recipe is still being processed.');
  }
  const { url } = await api(`/api/recipes/${id}/video`);
  player.src = url;
  put(cardsBox,
    recipe.gaps?.length > 0 && el('div', { class: 'panel gaps' },
      el('strong', {}, `${recipe.gaps.length} thing(s) need a family check`),
      el('ul', {}, recipe.gaps.map((g) => el('li', {}, `${g.card}: ${g.code.replaceAll('_', ' ')}${g.detail ? ` (${g.detail})` : ''}`)))),
    recipe.cards.map(renderCard));
  if (params.get('card')) goToCard(params.get('card'));
} catch (err) {
  showError($('#error'), err);
}
