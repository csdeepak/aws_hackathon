// Invokes our two Lambda functions and returns their JSON reply.
import { LambdaClient, InvokeCommand } from '@aws-sdk/client-lambda';
import { config } from './config.js';

const lambda = new LambdaClient({ region: config.region });

export async function invoke(functionName, payload) {
  const out = await lambda.send(new InvokeCommand({
    FunctionName: functionName,
    Payload: Buffer.from(JSON.stringify(payload)),
  }));
  const text = Buffer.from(out.Payload ?? []).toString('utf8');
  if (out.FunctionError) {
    const err = new Error(`lambda_error: ${text.slice(0, 200)}`);
    err.status = 502;
    throw err;
  }
  return JSON.parse(text || '{}');
}
