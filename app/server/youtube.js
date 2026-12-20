// YouTube link -> local MP4, so a link goes through the same pipeline as an upload.
// Uses yt-dlp (https://github.com/yt-dlp/yt-dlp). Only import videos you own or have permission to use.
import { spawn } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { join } from 'node:path';

const HOSTS = new Set(['youtube.com', 'www.youtube.com', 'm.youtube.com', 'music.youtube.com', 'youtu.be', 'www.youtu.be']);
const VIDEO_ID = /^[A-Za-z0-9_-]{11}$/;

/** Accepts watch, youtu.be, shorts, live and embed links. Returns the 11-character video ID or null. */
export function youtubeId(input) {
  let url;
  try {
    url = new URL(String(input ?? '').trim());
  } catch {
    return null;
  }
  if (!['https:', 'http:'].includes(url.protocol) || !HOSTS.has(url.hostname.toLowerCase())) return null;
  let id = null;
  if (url.hostname.toLowerCase().endsWith('youtu.be')) id = url.pathname.split('/')[1];
  else if (url.pathname === '/watch') id = url.searchParams.get('v');
  else {
    const m = url.pathname.match(/^\/(shorts|live|embed|v)\/([^/]+)/);
    if (m) id = m[2];
  }
  return id && VIDEO_ID.test(id) ? id : null;
}

/** yt-dlp is found on PATH, or set YTDLP to its full path. */
const ytdlp = () => process.env.YTDLP || 'yt-dlp';

async function run(args, timeoutMs) {
  try {
    return await runOnce(args, timeoutMs);
  } catch (err) {
    if (err.code !== 'youtube_busy') throw err;
    await new Promise((r) => setTimeout(r, 3000));
    return runOnce(args, timeoutMs);
  }
}

function runOnce(args, timeoutMs) {
  return new Promise((resolve, reject) => {
    const child = spawn(ytdlp(), args, { windowsHide: true });
    let out = '';
    let err = '';
    const timer = setTimeout(() => {
      child.kill();
      reject(Object.assign(new Error('youtube_timeout'), { code: 'youtube_timeout' }));
    }, timeoutMs);
    child.stdout.on('data', (d) => { out += d; });
    child.stderr.on('data', (d) => { err += d; });
    child.on('error', () => {
      clearTimeout(timer);
      reject(Object.assign(new Error('yt-dlp is not installed on the server.'), { code: 'ytdlp_not_found' }));
    });
    child.on('close', (exit) => {
      clearTimeout(timer);
      if (exit === 0) return resolve(out);
      const code = /does not pass filter/i.test(err + out) ? 'too_long'
        : /not a bot|too many requests|429/i.test(err) ? 'youtube_busy'
        : /private video|members-only|confirm your age|age-restricted|video unavailable/i.test(err) ? 'not_public'
        : 'youtube_failed';
      console.error(`yt-dlp: ${code}: ${err.trim().split('\n').pop()?.slice(0, 300)}`);
      reject(Object.assign(new Error(code), { code }));
    });
  });
}

/** Title, channel and length, without downloading. */
export async function youtubeInfo(id) {
  const out = await run(['--no-playlist', '--skip-download', '--no-warnings', '--print', '%(title)j\t%(channel)j\t%(duration)s', '--', `https://www.youtube.com/watch?v=${id}`], 30_000);
  const [title, channel, duration] = out.trim().split('\t');
  return { title: JSON.parse(title || '""'), channel: JSON.parse(channel || '""'), durationSec: Number(duration) || null };
}

/**
 * Download one video (no playlist) as MP4, at most 720p, within the length and size limits.
 * Returns the path of the file in dir.
 */
export async function downloadYoutube(id, dir, { maxSec, maxBytes }) {
  await run([
    '--no-playlist', '--no-warnings', '--no-progress', '--restrict-filenames',
    '-f', 'bv*[height<=720][ext=mp4]+ba[ext=m4a]/b[height<=720][ext=mp4]/b[height<=720]/b',
    '--merge-output-format', 'mp4',
    '--match-filter', `duration<=${maxSec}`,
    '--max-filesize', String(maxBytes),
    '-o', join(dir, `${id}.%(ext)s`),
    '--', `https://www.youtube.com/watch?v=${id}`,
  ], 10 * 60_000);
  const file = readdirSync(dir).find((f) => f.startsWith(id) && !f.endsWith('.part'));
  if (!file) throw Object.assign(new Error('too_large_or_missing'), { code: 'too_large' });
  return join(dir, file);
}
