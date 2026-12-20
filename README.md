# Andaaz Se · by feel

**A cooking video becomes recipe cards with matching clips.**

You can buy Avakaya in Mumbai, but not *her* taste. Written recipes lose the decisions a cook makes *andaaz se*, by feel: "how much chilli?" depends on the chilli. Andaaz Se keeps those decisions in the cook's own voice.

1. **Record** the cook while she cooks and talks (Telugu and English).
2. **Upload** the video. Amazon Transcribe writes down every word with its time.
3. **Cards:** Amazon Bedrock groups her words into ordered recipe cards: ingredients, terms ("aavapindi = mustard powder"), conditional advice ("if your chilli is hotter, use less") and the family secret at its exact moment. Every card plays her real clip.
4. **Ask Dadi:** months later, ask a question by voice. The answer comes only from what she said, with a way back to her clip.

## How it's built

```
Browser (Library, Upload, Recipe + Ask Dadi, Evidence)
   │  HTTP (no AWS credentials in the browser)
Local Node.js server (Express + ffmpeg)
   ├─▶ Amazon S3 ............ private bucket: video, transcript, segments, recipe.json
   ├─▶ AWS Lambda process-recording
   │      ├─▶ Amazon Transcribe (batch, te-IN + en-IN, word timestamps)
   │      └─▶ Amazon Bedrock (Converse) drafts the cards
   ├─▶ AWS Lambda ask-recipe ─▶ Amazon Bedrock answers from her words only
   └─▶ Amazon Transcribe Streaming (en-IN): the spoken question → text
Amazon CloudWatch Logs: one JSON line per Lambda call, with a request ID
AWS SAM: infra/template.yaml defines the bucket, both Lambdas, their roles and logs
```

| AWS service | Job in Andaaz Se | Why this one |
|---|---|---|
| Amazon S3 | Stores the video, transcript, segments and recipe | Private, encrypted, versioned; the browser only gets presigned links |
| Amazon Transcribe | Her Telugu + English → words with start and end times | Multi-language identification and word timestamps give us exact clip times |
| Amazon Transcribe Streaming | The learner's spoken question → text | Fast enough for a voice question |
| Amazon Bedrock | Drafts the cards; answers questions | Managed model under an IAM role, no API keys; model ID is a deploy parameter |
| AWS Lambda | `process-recording` and `ask-recipe` | Pay per use; each has its own least-privilege role |
| Amazon CloudWatch Logs | Request-ID log lines, 14-day retention | The Evidence screen's IDs match the logs |
| AWS SAM | Infrastructure as code | One command recreates the stack |

### AI suggests, our code checks

- Bedrock says **which segments** a card came from. **Our code** sets the clip times from those segments' real timestamps.
- An amount is shown only if its number was **spoken** in the cited segments ("one kilo" → 1 kg). Amounts for salt, oil, jaggery, storage or shelf life are never shown.
- An answer must cite real segments, and every amount in it must appear in them. Otherwise the app says *"Dadi didn't talk about that in this recording."*
- Anything removed is listed as a gap for the family to check, never hidden.

## Run it

Full steps: **[docs/RUN-THE-DEMO.md](docs/RUN-THE-DEMO.md)**. In short:

```bash
npm install
npm test
npm run build
sam deploy --guided        # first time; later: npm run deploy
cp .env.example .env       # fill in the three SAM outputs
npm start                  # http://localhost:3000
```

Needs Node.js 22+, AWS CLI v2 (signed in with `aws login`), AWS SAM CLI and ffmpeg.

## Tests

`npm test` runs 25 tests: segment building, card checks (spoken amounts, forbidden amounts, unknown segments, clip padding and ordering) and answer grounding (invented doses refused, citations required).

## What is built, and what isn't yet

**Built and working:** upload → Transcribe → checked cards → saved recipe → library and reopen → clip replay → Ask Dadi by voice or text → Evidence screen (file → job → timed words → card → clip).

**Not built yet (next steps):**
- A public URL and a second device (Amplify Hosting, API Gateway, Cognito sign-in). Today the server runs on the laptop.
- Family editing and confirming of cards.
- Importing from a permitted YouTube link.
- A spoken reply (Amazon Polly).
- Save-conflict protection between two devices.

## Honesty and limits

- Only Telugu (te-IN) and Indian English (en-IN) are configured.
- Quantities come only from what was said aloud. The app never measures anything from the video.
- No visual analysis of heat, colour or doneness.
- **The demo's cooking footage and all voices are AI-generated and labelled in the film.** The app really processed that file; every app and AWS screen in the film is a real recording.

## AI tools used

- **Claude Code** and **Codex**: planning, script reviews and code.
- **Seedance (via Higgsfield)**: the story and cooking footage.
- **Synthetic voices** for Dadi, the granddaughter and the narrator.
- **Amazon Bedrock**: inside the product (cards and answers).

The hackathon workflow notes are in [HACKATHON_WORKFLOW.md](HACKATHON_WORKFLOW.md).
