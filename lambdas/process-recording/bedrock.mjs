// Amazon Bedrock (Converse API). The model ID comes from the SAM parameter ModelId.
import { BedrockRuntimeClient, ConverseCommand } from '@aws-sdk/client-bedrock-runtime';

const client = new BedrockRuntimeClient({ maxAttempts: 3 });

export async function converse({ system, user, maxTokens = 2000 }) {
  const out = await client.send(new ConverseCommand({
    modelId: process.env.MODEL_ID,
    system: [{ text: system }],
    messages: [{ role: 'user', content: [{ text: user }] }],
    inferenceConfig: { temperature: 0, maxTokens },
  }));
  return (out.output?.message?.content ?? []).map((c) => c.text ?? '').join('').trim();
}

// Takes the JSON object out of a model reply (it sometimes adds prose or ``` fences).
export function extractJson(text) {
  const s = String(text ?? '');
  const first = s.indexOf('{');
  const last = s.lastIndexOf('}');
  if (first === -1 || last <= first) throw new Error('no_json_found');
  try {
    return JSON.parse(s.slice(first, last + 1));
  } catch {
    throw new Error('invalid_json');
  }
}
