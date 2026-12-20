import { api, put, $, el, params, showError } from './common.js';

const form = $('#form');
const fileInput = $('#video');
const fileName = $('#file-name');
const progress = $('#progress');
const bar = $('#bar');

fileInput.addEventListener('change', () => {
  const f = fileInput.files[0];
  fileName.textContent = f ? f.name : 'No file chosen';
  fileName.classList.toggle('muted', !f);
});

function step(name, state) {
  const li = $(`[data-step="${name}"]`);
  li.classList.remove('active', 'done', 'failed');
  if (state) li.classList.add(state);
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function uploadWithProgress(data) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/recipes');
    xhr.upload.onprogress = (e) => { if (e.lengthComputable) bar.value = Math.round((e.loaded / e.total) * 100); };
    xhr.onload = () => {
      let body = {};
      try { body = JSON.parse(xhr.responseText); } catch {}
      if (xhr.status >= 200 && xhr.status < 300) resolve(body);
      else reject(new Error(body.message || body.error || `Upload failed (${xhr.status})`));
    };
    xhr.onerror = () => reject(new Error("Couldn't reach the Andaaz Se server."));
    xhr.send(data);
  });
}

async function processRecipe(id, title) {
  step('transcribe', 'active');
  for (;;) {
    const s = await api(`/api/recipes/${id}/status`);
    if (s.status === 'COMPLETED') break;
    if (s.status === 'FAILED') throw new Error(`Amazon Transcribe couldn't process this video: ${s.failureReason ?? 'unknown reason'}`);
    await sleep(4000);
  }
  step('transcribe', 'done');
  step('cards', 'active');
  await api(`/api/recipes/${id}/build`, { method: 'POST' });
  step('cards', 'done');
  step('saved', 'done');
  bar.value = 100;
  $('#progress-title').textContent = 'Recipe saved';
  put($('#done'),
    el('div', { class: 'panel' },
      el('p', { class: 'muted' }, 'Saved recipe'),
      el('h2', {}, title),
      el('a', { class: 'btn', href: `recipe.html?id=${id}` }, 'Open recipe ▸')));
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const title = $('#title').value.trim();
  const file = fileInput.files[0];
  if (!title || !file) return;
  $('#submit').disabled = true;
  progress.hidden = false;
  put($('#error'), );
  try {
    step('upload', 'active');
    const data = new FormData();
    data.append('title', title);
    data.append('video', file);
    const out = await uploadWithProgress(data);
    step('upload', 'done');
    $('#ack').textContent = `Uploaded “${out.fileName}”. Processing started.`;
    await processRecipe(out.id, out.title);
  } catch (err) {
    document.querySelectorAll('.steps li.active').forEach((li) => { li.classList.remove('active'); li.classList.add('failed'); });
    showError($('#error'), err);
    $('#submit').disabled = false;
  }
});

// Resume a recipe that is still processing (opened from the library).
const resumeId = params.get('id');
if (resumeId) {
  form.hidden = true;
  progress.hidden = false;
  step('upload', 'done');
  try {
    const recipe = await api(`/api/recipes/${resumeId}`);
    $('#ack').textContent = `“${recipe.source?.fileName ?? recipe.title}” is being processed.`;
    if (recipe.status === 'ready') location.replace(`recipe.html?id=${resumeId}`);
    else await processRecipe(resumeId, recipe.title);
  } catch (err) {
    showError($('#error'), err);
  }
}
