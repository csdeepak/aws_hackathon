import { test } from 'node:test';
import assert from 'node:assert/strict';
import { youtubeId } from '../app/server/youtube.js';

test('reads the video ID from every common YouTube link', () => {
  for (const url of [
    'https://youtu.be/y7xpXAcbNKU',
    'https://youtu.be/y7xpXAcbNKU?si=abc',
    'https://www.youtube.com/watch?v=y7xpXAcbNKU&t=30s',
    'https://m.youtube.com/watch?v=y7xpXAcbNKU',
    'https://youtube.com/shorts/y7xpXAcbNKU',
    'https://www.youtube.com/live/y7xpXAcbNKU',
    'https://www.youtube.com/embed/y7xpXAcbNKU',
  ]) assert.equal(youtubeId(url), 'y7xpXAcbNKU', url);
});

test('refuses other hosts, schemes and malformed IDs', () => {
  for (const url of ['https://evil.com/watch?v=y7xpXAcbNKU', 'https://youtube.com.evil.com/watch?v=y7xpXAcbNKU', 'javascript:alert(1)', 'file:///etc/passwd', 'https://www.youtube.com/watch?v=short', 'https://www.youtube.com/watch?v=--rm-rf-xxx;', '', null]) {
    assert.equal(youtubeId(url), null, String(url));
  }
});
