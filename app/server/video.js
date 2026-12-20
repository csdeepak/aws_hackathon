// ffmpeg helpers: convert phone videos to MP4, read durations, decode mic audio.
import { spawn } from 'node:child_process';

export function run(cmd, args, input) {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args);
    const out = [];
    let err = '';
    child.stdout.on('data', (d) => out.push(d));
    child.stderr.on('data', (d) => { err += d; });
    child.on('error', () => reject(new Error(`${cmd}_not_found`)));
    child.on('close', (code) => (code === 0 ? resolve(Buffer.concat(out)) : reject(new Error(`${cmd}_failed: ${err.slice(-300)}`))));
    if (input) child.stdin.end(input);
  });
}

export async function durationOf(path) {
  const out = await run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path]);
  const d = Number.parseFloat(out.toString());
  return Number.isFinite(d) ? Math.round(d * 100) / 100 : null;
}

// Any phone video -> MP4 (H.264 + AAC), with the index at the front so the browser can seek.
export async function toMp4(input, output) {
  await run('ffmpeg', ['-y', '-i', input, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20',
    '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', output]);
}

// MP4 already in H.264? Just move the index to the front (no re-encode, keeps quality).
export async function fastStart(input, output) {
  await run('ffmpeg', ['-y', '-i', input, '-c', 'copy', '-movflags', '+faststart', output]);
}

// Browser mic recording (webm/ogg/mp4) -> 16 kHz mono 16-bit PCM for Transcribe Streaming.
export function toPcm16k(audio) {
  return run('ffmpeg', ['-i', 'pipe:0', '-f', 's16le', '-acodec', 'pcm_s16le', '-ac', '1', '-ar', '16000', 'pipe:1'], audio);
}
