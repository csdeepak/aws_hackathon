// Small copies of a recording for the "Look" step (lambdas/process-recording/look.mjs):
// silent, square, 2 pictures a second, with a clock in the corner that the model reads times from.
// One copy for every 30 seconds. look.json lists them.
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { run } from './video.js';
import { uploadFile, putJson } from './s3.js';

const PIECE = 30; // seconds

// drawtext needs a font file on Windows. Elsewhere ffmpeg can usually find one by itself.
const FONTS = ['C:/Windows/Fonts/arial.ttf', '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/System/Library/Fonts/Supplemental/Arial.ttf'];

export function lookFilter(font = FONTS.find(existsSync)) {
  const file = font ? `fontfile='${font.replace(':', '\\:')}':` : '';
  // The middle square of the picture: film the pan in the middle.
  return "fps=2,crop='min(iw,ih)':'min(iw,ih)',scale=672:672,"
    + `drawtext=${file}text='%{eif\\:t\\:d} s':fontsize=44:fontcolor=white:box=1:boxcolor=black:boxborderw=8:x=8:y=8`;
}

export function piecesOf(durationSec) {
  const n = Math.max(1, Math.round(durationSec / PIECE));
  return Array.from({ length: n }, (_, i) => ({ file: `look/${i}.mp4`, from: i * PIECE, to: i === n - 1 ? durationSec : (i + 1) * PIECE }));
}

const X264 = ['-an', '-c:v', 'libx264', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-movflags', '+faststart'];

// source: a local file path or a private playback link.
export async function makeLook(recipeId, source, durationSec) {
  const dir = mkdtempSync(join(tmpdir(), 'andaaz-look-'));
  try {
    const full = join(dir, 'full.mp4');
    await run('ffmpeg', ['-y', '-v', 'error', '-i', source, '-vf', lookFilter(), '-crf', '25', ...X264, full]);
    const pieces = piecesOf(durationSec);
    for (const [i, p] of pieces.entries()) {
      const out = join(dir, `${i}.mp4`);
      await run('ffmpeg', ['-y', '-v', 'error', '-ss', String(p.from), '-t', String(p.to - p.from), '-i', full, '-crf', '23', ...X264, out]);
      await uploadFile(`recipes/${recipeId}/${p.file}`, out, 'video/mp4');
    }
    // Written last: look.json means every copy is there.
    await putJson(`recipes/${recipeId}/look.json`, { pieces });
    return pieces.length;
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
