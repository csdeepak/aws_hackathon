// Turns Amazon Transcribe's word list into short timed segments:
//   { id: 's4', start: 10.02, end: 14.51, lang: 'te-IN', text: '...' }
// A new segment starts after a pause longer than PAUSE seconds, or after . ? !

const PAUSE = 0.7;
const END_PUNCTUATION = new Set(['.', '?', '!', '।']);

const round = (n) => Math.round(n * 100) / 100;

export function toSegments(transcript, { pause = PAUSE } = {}) {
  const results = transcript?.results ?? {};
  const items = results.items ?? [];
  const fallbackLang = results.language_code ?? transcript?.language_code ?? null;

  const segments = [];
  let current = null;

  const close = () => {
    if (current && current.text.trim()) {
      const langs = current.langs;
      // The segment's language is the one most of its words were in.
      let lang = fallbackLang;
      let best = 0;
      for (const [code, count] of Object.entries(langs)) {
        if (count > best) { best = count; lang = code; }
      }
      segments.push({
        id: `s${segments.length + 1}`,
        start: round(current.start),
        end: round(current.end),
        lang,
        text: current.text.trim(),
      });
    }
    current = null;
  };

  for (const item of items) {
    const word = item.alternatives?.[0]?.content ?? '';
    if (item.type === 'punctuation') {
      if (current) {
        current.text += word;
        if (END_PUNCTUATION.has(word)) close();
      }
      continue;
    }
    const start = Number.parseFloat(item.start_time);
    const end = Number.parseFloat(item.end_time);
    if (!Number.isFinite(start) || !Number.isFinite(end) || !word) continue;

    if (current && start - current.end > pause) close();
    if (!current) current = { start, end, text: '', langs: {} };

    current.text += (current.text ? ' ' : '') + word;
    current.end = end;
    const lang = item.language_code ?? fallbackLang;
    if (lang) current.langs[lang] = (current.langs[lang] ?? 0) + 1;
  }
  close();
  return segments;
}

export function languagesIn(transcript, segments) {
  const listed = (transcript?.results?.language_codes ?? []).map((l) => l.language_code).filter(Boolean);
  if (listed.length) return [...new Set(listed)];
  return [...new Set(segments.map((s) => s.lang).filter(Boolean))];
}
