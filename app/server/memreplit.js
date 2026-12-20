// Shapes MemReplit (Deepak's frontend, memreplit/) expects from this server.
// Contract: docs/MEMREPLIT-API.md. Only the routes the demo uses are built here;
// the camera check, reference frames, attempts and replies answer 501 "not built".
import { createHash } from 'node:crypto';

export const MARKER_KINDS = ['step', 'wait', 'now'];

// markers = [{ kind: 'step'|'wait'|'now', atSec: number >= 0 }] as JSON text. Returns [] or throws 'invalid_marker'.
export function parseMarkers(text) {
  if (text === undefined || text === null || text === '') return [];
  let list;
  try {
    list = JSON.parse(String(text));
  } catch {
    throw new Error('invalid_marker');
  }
  if (!Array.isArray(list) || list.length > 200) throw new Error('invalid_marker');
  return list.map((m) => {
    const atSec = Number(m?.atSec);
    if (!MARKER_KINDS.includes(m?.kind) || !Number.isFinite(atSec) || atSec < 0) throw new Error('invalid_marker');
    return { kind: m.kind, atSec: Math.round(atSec * 100) / 100 };
  });
}

// Strong ETag of the stored recipe, used for GET and checked on PUT (If-Match).
export function etagOf(recipe) {
  return `"${createHash('sha1').update(JSON.stringify(recipe)).digest('hex').slice(0, 20)}"`;
}

// What a family Review save may change. The server keeps the processing facts (status, source,
// timings, request IDs, gaps) from its own copy; everything else comes from the edited JSON.
const SERVER_OWNED = ['id', 'status', 'source', 'createdAt', 'builtAt', 'buildRequestId', 'gaps'];

export function mergeReviewSave(stored, edited) {
  if (!edited || typeof edited !== 'object' || Array.isArray(edited)) throw new Error('bad_recipe');
  if (edited.id !== undefined && edited.id !== stored.id) throw new Error('bad_recipe');
  if (!Array.isArray(edited.cards)) throw new Error('bad_recipe');
  const known = new Map((stored.cards ?? []).map((c) => [c.id, c]));
  const cards = edited.cards.map((c) => {
    if (!c || typeof c !== 'object' || typeof c.id !== 'string' || !known.has(c.id)) throw new Error('bad_recipe');
    const before = known.get(c.id);
    // Clip times and segment IDs always come from the transcript, never from an edit.
    return { ...c, clip: before.clip, segmentIds: before.segmentIds };
  });
  const merged = { ...edited, cards, revision: (stored.revision ?? 1) + 1, reviewedAt: new Date().toISOString() };
  for (const k of SERVER_OWNED) {
    if (stored[k] === undefined) delete merged[k];
    else merged[k] = stored[k];
  }
  return merged;
}

const isQuestion = (seg) => String(seg?.text ?? '').trim().endsWith('?');

// MemReplit plays the Ask answer from the passage's first start to last end (± 0.5 s) and only
// trusts it if that stays inside the cited card's clip. G's question (before Dadi's answer) is
// left out of the passage so the replay starts on Dadi's words.
export function passageForCard(passage, card) {
  const segs = Array.isArray(passage) ? passage : [];
  if (!card?.clip) return segs;
  const inside = segs.filter((s) => !isQuestion(s) && s.start >= card.clip.start - 0.01 && s.end <= card.clip.end + 0.01);
  return inside.length ? inside : segs.filter((s) => !isQuestion(s));
}

// Transcribe word items -> words with times, grouped under each segment (for the evidence screen).
export function wordsBySegment(transcript, segments) {
  const words = (transcript?.results?.items ?? [])
    .filter((it) => it.type === 'pronunciation' && it.start_time !== undefined)
    .map((it) => ({
      text: it.alternatives?.[0]?.content ?? '',
      startSec: Number(it.start_time),
      endSec: Number(it.end_time),
      confidence: it.alternatives?.[0]?.confidence !== undefined ? Number(it.alternatives[0].confidence) : undefined,
    }));
  return segments.map((s) => ({
    id: s.id,
    start: s.start,
    end: s.end,
    startSec: s.start,
    endSec: s.end,
    lang: s.lang,
    text: s.text,
    words: words.filter((w) => w.startSec >= s.start - 0.005 && w.endSec <= s.end + 0.005),
  }));
}

const GAP_TEXT = {
  forbidden_quantity: 'Amount left out: Dadi gives no amounts for salt, oil, jaggery or storage',
  unsupported_quantity: 'Amount left out: it was not said aloud in the recording',
  unknown_segment: 'Part of the draft did not match the recording and was dropped',
  no_valid_segments: 'A drafted card did not match the recording and was dropped',
  step_not_described: 'A step was seen in the video but could not be described',
  advice_not_said: 'Advice left out: it was not said aloud in the recording',
};

// Gaps as stored ({ card, code, detail }) -> plus a readable reason and the card's ID.
export function readableGaps(recipe) {
  const byTitle = new Map((recipe.cards ?? []).map((c) => [c.title, c.id]));
  return (recipe.gaps ?? []).map((g) => ({
    ...g,
    cardId: g.cardId ?? byTitle.get(g.card),
    reason: g.reason ?? `${g.card ? `${g.card}: ` : ''}${GAP_TEXT[g.code] ?? 'Needs a family check'}`,
  }));
}
