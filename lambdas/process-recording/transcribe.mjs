// Amazon Transcribe (batch): start a job on the uploaded video, and check on it.
import {
  TranscribeClient,
  StartTranscriptionJobCommand,
  GetTranscriptionJobCommand,
} from '@aws-sdk/client-transcribe';

const client = new TranscribeClient({});

// Telugu and Indian English, the two languages the cook switches between.
export const LANGUAGE_OPTIONS = ['te-IN', 'en-IN'];

export function jobNameFor(recipeId, now = Date.now()) {
  return `andaaz-${recipeId}-${now}`;
}

export async function startJob({ bucket, recipeId, jobName }) {
  await client.send(new StartTranscriptionJobCommand({
    TranscriptionJobName: jobName,
    Media: { MediaFileUri: `s3://${bucket}/recipes/${recipeId}/source.mp4` },
    MediaFormat: 'mp4',
    IdentifyMultipleLanguages: true,
    LanguageOptions: LANGUAGE_OPTIONS,
    OutputBucketName: bucket,
    OutputKey: `recipes/${recipeId}/transcript.json`,
  }));
  return jobName;
}

export async function getJob(jobName) {
  const out = await client.send(new GetTranscriptionJobCommand({ TranscriptionJobName: jobName }));
  const job = out.TranscriptionJob ?? {};
  return {
    status: job.TranscriptionJobStatus ?? 'UNKNOWN', // QUEUED, IN_PROGRESS, COMPLETED, FAILED
    failureReason: job.FailureReason ?? null,
    languages: (job.LanguageCodes ?? []).map((l) => l.LanguageCode).filter(Boolean),
  };
}
