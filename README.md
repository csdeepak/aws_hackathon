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

### Andaaz: a sign instead of a measurement (`v1_podi`)

A cook who works by feel never says "two spoons". She says *"chaalu"* (enough), or waits for the crackle. So each step card shows her **sign**:

> **Add the oil** · not measured · "Stop when there is a small pool of oil in the pan" · *"చాలు చాలు చాలు"* · plays that moment

1. **Names:** Bedrock lists the ingredients in her words. Our code keeps only those really in the transcript.
2. **Look:** Amazon Nova 2 Lite watches the video in 30-second pieces with a clock in the picture, three times each, and lists what goes into the pan and when.
3. **Steps:** our code starts a step when something new goes in. Salt that no look could see is placed where she names it.
4. **Join:** Bedrock words each step. Signs such as the colour changing, the smell or the crackle are found in her words by our code. A card says whether the sign is from *her words* or was *seen in the video*.

This branch has its own small stack, `infra/podi.yaml` (two Lambdas, same private bucket), so the main stack does not change:

```bash
npm run build:podi
npm run deploy:podi -- MediaBucketName=<BucketName output of the main stack>
```

Put its two outputs in `.env` as `PROCESS_FN_V1` and `ASK_FN_V1`. Without them the app uses the main stack. For a recipe uploaded earlier, run `node --env-file=.env scripts/make-look.mjs <recipe-id>` once, then rebuild it.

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

`npm test` runs 72 tests: steps and signs (andaaz), segment building, card checks (spoken amounts, forbidden amounts, unknown segments, clip padding and ordering) and answer grounding (invented doses refused, citations required).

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
- The Look step describes what is in the recording. It does not watch the learner's pan, and it never judges whether food is safe or done.
- Tested on two dishes (Sambar Podi and Avakaya). If a cook explains more than she shows, the cards are made from her words alone, without signs.
- Looking is not perfect: rebuilding the same video three times gave the same steps except one small spice, missed once; a later rebuild put it in the wrong place. The family should check the cards.
- **Sambar Podi uses real footage:** [Anantapur2Beyond on YouTube](https://www.youtube.com/watch?v=3H3dC6OsD6I), CC BY, trimmed and cropped (no faces). The credit stays on the picture.
- **The Avakaya demo's cooking footage and voices are AI-generated and labelled in the film.** The app really processed that file; every app and AWS screen in the film is a real recording.

## AI tools used

- **Claude Code** and **Codex**: planning, script reviews and code.
- **Seedance (via Higgsfield)**: the story and cooking footage.
- **Synthetic voices** for Dadi, the granddaughter and the narrator.
- **Amazon Bedrock** (Nova Lite, Nova 2 Lite): inside the product (watching the video, cards and answers).

The hackathon workflow notes are in [HACKATHON_WORKFLOW.md](HACKATHON_WORKFLOW.md).
