// Amazon Transcribe Streaming: the learner's spoken question -> text.
import { TranscribeStreamingClient, StartStreamTranscriptionCommand } from '@aws-sdk/client-transcribe-streaming';
import { config } from './config.js';
import { toPcm16k } from './video.js';

const client = new TranscribeStreamingClient({ region: config.region });
const CHUNK = 3200; // 100 ms of 16 kHz 16-bit mono audio

export async function transcribeQuestion(audio) {
  const pcm = await toPcm16k(audio);
  if (pcm.length < CHUNK) return { text: '', seconds: 0 };

  async function* audioStream() {
    for (let i = 0; i < pcm.length; i += CHUNK) {
      yield { AudioEvent: { AudioChunk: pcm.subarray(i, i + CHUNK) } };
    }
  }

  const out = await client.send(new StartStreamTranscriptionCommand({
    LanguageCode: 'en-IN',
    MediaEncoding: 'pcm',
    MediaSampleRateHertz: 16000,
    AudioStream: audioStream(),
  }));

  const parts = [];
  for await (const event of out.TranscriptResultStream) {
    for (const result of event.TranscriptEvent?.Transcript?.Results ?? []) {
      if (!result.IsPartial) parts.push(result.Alternatives?.[0]?.Transcript ?? '');
    }
  }
  return { text: parts.join(' ').replace(/\s+/g, ' ').trim(), seconds: Math.round((pcm.length / 32000) * 10) / 10 };
}
