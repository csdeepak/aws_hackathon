// Server settings, read from environment variables (or a local .env file, which is gitignored).
// No AWS keys here: the AWS SDK uses your `aws login` session.
const names = ['AWS_REGION', 'BUCKET', 'PROCESS_FN', 'ASK_FN'];
const missing = names.filter((n) => !process.env[n]);
if (missing.length) {
  console.error(`Missing settings: ${missing.join(', ')}.`);
  console.error('Copy .env.example to .env and fill in the values from the SAM deploy outputs.');
  process.exit(1);
}

export const config = {
  region: process.env.AWS_REGION,
  bucket: process.env.BUCKET,
  // v1_podi has its own functions (infra/podi.yaml). Other branches do not read these two names.
  processFn: process.env.PROCESS_FN_V1 || process.env.PROCESS_FN,
  askFn: process.env.ASK_FN_V1 || process.env.ASK_FN,
  port: Number(process.env.PORT) || 3000,
  maxUploadBytes: 500 * 1024 * 1024,
  maxYoutubeSec: Number(process.env.MAX_YOUTUBE_SEC) || 20 * 60, // YouTube imports: up to 20 minutes
  linkSeconds: 60 * 60, // private playback links last one hour
};
