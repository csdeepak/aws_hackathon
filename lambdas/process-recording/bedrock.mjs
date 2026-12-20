// Amazon Bedrock (Converse API). The model ID comes from the SAM parameter ModelId.
// Replies are requested as structured output: the model must "call" one tool whose
// input schema is the JSON we want, so Bedrock hands back a parsed object.
import { BedrockRuntimeClient, ConverseCommand } from '@aws-sdk/client-bedrock-runtime';

const client = new BedrockRuntimeClient({ maxAttempts: 3 });

const fail = (code, raw, stopReason) => Object.assign(new Error(code), { raw: String(raw ?? '').slice(0, 1500), stopReason });

// Takes the JSON object out of a text reply (prose, ``` fences or trailing commas around it).
export function extractJson(text) {
  const s = String(text ?? '').replace(/```(?:json)?/gi, '');
  const first = s.indexOf('{');
  const last = s.lastIndexOf('}');
  if (first === -1 || last <= first) throw fail('no_json_found', text);
  const body = s.slice(first, last + 1);
  for (const candidate of [body, body.replace(/,\s*([}\]])/g, '$1')]) {
    try {
      return JSON.parse(candidate);
    } catch { /* try the next form */ }
  }
  throw fail('invalid_json', text);
}

// Reads a Converse reply: the tool input if the model called the tool, else JSON in its text.
export function readReply(out) {
  const blocks = out?.output?.message?.content ?? [];
  const input = blocks.find((b) => b.toolUse)?.toolUse?.input;
  if (input && typeof input === 'object') return input;
  const text = blocks.map((b) => b.text ?? '').join('').trim();
  if (out?.stopReason === 'max_tokens') throw fail('reply_cut_off', text, out.stopReason);
  return extractJson(text);
}

// Asks the model for one JSON object that matches `tool.schema`.
// videoUri (optional): an s3:// MP4 the model watches before reading `user`.
export async function converseJson({ system, user, tool, maxTokens = 2000, videoUri }) {
  const base = {
    modelId: process.env.MODEL_ID,
    system: [{ text: system }],
    messages: [{
      role: 'user',
      content: [
        ...(videoUri ? [{ video: { format: 'mp4', source: { s3Location: { uri: videoUri } } } }] : []),
        { text: user },
      ],
    }],
    inferenceConfig: { temperature: 0, maxTokens },
  };
  let out;
  try {
    out = await client.send(new ConverseCommand({
      ...base,
      toolConfig: {
        tools: [{ toolSpec: { name: tool.name, description: tool.description, inputSchema: { json: tool.schema } } }],
        toolChoice: { tool: { name: tool.name } },
      },
    }));
  } catch (err) {
    // A model without forced tool choice: fall back to asking for JSON as text.
    if (err.name !== 'ValidationException' || !/tool/i.test(err.message ?? '')) throw err;
    out = await client.send(new ConverseCommand(base));
  }
  return readReply(out);
}
