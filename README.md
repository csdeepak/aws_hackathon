<p align="center">
  <img src="docs/readme/banner.svg" alt="Andaaz Se · MemReplit: a cooking video becomes recipe cards that keep her voice" width="100%">
</p>

<p align="center">
  <img alt="Built on AWS" src="https://img.shields.io/badge/Built%20on-AWS-FF9900?style=for-the-badge&logo=amazonwebservices&logoColor=white">
  <img alt="Amazon Bedrock" src="https://img.shields.io/badge/Amazon-Bedrock-01A88D?style=for-the-badge">
  <img alt="Amazon Transcribe" src="https://img.shields.io/badge/Amazon-Transcribe-01A88D?style=for-the-badge">
  <img alt="AWS Lambda" src="https://img.shields.io/badge/AWS-Lambda-ED7100?style=for-the-badge&logo=awslambda&logoColor=white">
  <img alt="Amazon S3" src="https://img.shields.io/badge/Amazon-S3-3F8624?style=for-the-badge&logo=amazons3&logoColor=white">
  <br>
  <img alt="Tests: 179 passing" src="https://img.shields.io/badge/tests-179%20passing-2E7D32?style=flat-square">
  <img alt="Telugu + English" src="https://img.shields.io/badge/languages-te--IN%20%2B%20en--IN-A62D1C?style=flat-square">
  <img alt="Node 22+" src="https://img.shields.io/badge/node-22%2B-339933?style=flat-square&logo=nodedotjs&logoColor=white">
  <img alt="React 19" src="https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black">
  <img alt="AWS SAM" src="https://img.shields.io/badge/IaC-AWS%20SAM-FF9900?style=flat-square">
</p>

<p align="center">
  <a href="#-watch-the-film">Film</a> ·
  <a href="#-the-problem">Problem</a> ·
  <a href="#-how-it-works">How it works</a> ·
  <a href="#-memreplit-create-and-replicate">MemReplit</a> ·
  <a href="#-architecture">Architecture</a> ·
  <a href="#-ai-suggests-our-code-checks">Guardrails</a> ·
  <a href="#-run-it">Run it</a> ·
  <a href="#-honesty-and-limits">Limits</a>
</p>

---

## 🎬 Watch the film

<p align="center">
  <a href="https://github.com/csdeepak/aws_hackathon/raw/main/media/andaaz-footage/demo-final/Andaaz-Se-MemReplit-submission.mp4">
    <img src="media/andaaz-footage/demo-final/Andaaz-Se-thumbnail.jpg" alt="Watch the 2:55 Andaaz Se submission film" width="720">
  </a>
  <br>
  <sub><b>▶ The 2:55 submission film</b> · MP4, 53 MB, downloads when clicked · <a href="media/andaaz-footage/demo-final"><code>media/andaaz-footage/demo-final/</code></a></sub>
</p>

<p align="center">
  <img src="docs/readme/film-strip.svg" alt="Six stills from the film: Mumbai months later, one phone on a tripod, her recipe as cards, her rule in her voice, Ask Dadi, one taste of home" width="100%">
</p>

## 🫙 The problem

You can buy Avakaya in Mumbai, but not *her* taste.

Written recipes lose the decisions a cook makes *andaaz se*, by feel. "How much chilli?" depends on the chilli. "When is it ready?" depends on the smell, the colour, the crackle. Those answers live in one person's hands and voice, and families lose them.

**Andaaz Se keeps those decisions in the cook's own voice.** Record her once while she cooks and talks, in Telugu and English. Months later, anyone in the family can open her recipe as cards, play her real clip for every step, and ask her a question by voice.

## ✨ How it works

<p align="center">
  <img src="docs/readme/how-it-works.svg" alt="1 Record, 2 Understand with Amazon Transcribe and Nova 2 Lite, 3 Her cards with her clips, 4 Cook with her" width="100%">
</p>

1. **Record** the cook while she cooks and talks (Telugu and English).
2. **Upload** the video. Amazon Transcribe writes down every word with its time.
3. **Cards:** Amazon Bedrock groups her words into ordered recipe cards: ingredients, terms ("aavapindi = mustard powder"), conditional advice ("if your chilli is hotter, use less") and the family secret at its exact moment. Every card plays her real clip.
4. **Ask Dadi:** months later, ask a question by voice. The answer comes only from what she said, with a way back to her clip.

### Andaaz: a sign instead of a measurement

A cook who works by feel never says "two spoons". She says *"chaalu"* (enough), or waits for the crackle. So each step card shows her **sign**:

> **Add the oil** · not measured · "Stop when there is a small pool of oil in the pan" · *"చాలు చాలు చాలు"* · plays that moment

1. **Names:** Bedrock lists the ingredients in her words. Our code keeps only those really in the transcript.
2. **Look:** Amazon Nova 2 Lite watches the video in 30-second pieces with a clock in the picture, three times each, and lists what goes into the pan and when.
3. **Steps:** our code starts a step when something new goes in. Salt that no look could see is placed where she names it.
4. **Join:** Bedrock words each step. Signs such as the colour changing, the smell or the crackle are found in her words by our code. A card says whether the sign is from *her words* or was *seen in the video*.

## 🍳 MemReplit: Create and Replicate

**MemReplit** ([`memreplit/`](memreplit/README.md)) is the family-facing web app. It has two parts:

| | **Create a recipe** | **Replicate a recipe** |
|---|---|---|
| **Who** | The family, with the cook | Anyone who wants to cook it later |
| **What happens** | Record in the browser (camera + mic) or upload. Tap *Mark step*, *Wait* or *Now* while she cooks. Watch the processing stages. **Review**: fix misheard words, confirm amounts only as said, flag important steps. | Pick a recipe and set the phone on a tripod. Each step plays **her clip** and shows **her time** next to yours. A voice assistant answers *next, back, repeat, why, how much*. |
| **Her judgement** | Pick her *not yet* and *now* moments from the video | **Compare by eye** with her two moments: Wait or Now. **Show Amma** a recording of your attempt and her reply plays on your next Wait. |

The same recipe also opens in the **Library → Recipe → Ask → Evidence** screens, which show the whole chain from file to job to timed words to card to clip.

> **Status, plainly:** Create, Review, recipe cards, clips, Ask and Evidence run on the real AWS backend. The automatic camera check (`check-pan`), reference frames, attempts and replies are specified in [`docs/MEMREPLIT-API.md`](docs/MEMREPLIT-API.md) and run against the mock server. The real server answers them with `501 not built`, so on AWS the app falls back to **compare by eye**.

## 🏗 Architecture

<p align="center">
  <img src="docs/readme/architecture.svg" alt="Browser to a local Express server to AWS: S3, Lambda process-recording, Lambda ask-recipe, the podi Lambdas, Transcribe, Bedrock, Transcribe Streaming, CloudWatch Logs" width="100%">
</p>

<details>
<summary>The same diagram as text</summary>

```
Browser (Library, Upload, Recipe + Ask Dadi, Evidence · MemReplit on :5174)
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

</details>

| AWS service | Job in Andaaz Se | Why this one |
|---|---|---|
| Amazon S3 | Stores the video, transcript, segments and recipe | Private, encrypted, versioned; the browser only gets presigned links |
| Amazon Transcribe | Her Telugu + English → words with start and end times | Multi-language identification and word timestamps give us exact clip times |
| Amazon Transcribe Streaming | The learner's spoken question → text | Fast enough for a voice question |
| Amazon Bedrock | Drafts the cards; answers questions; Nova 2 Lite looks at the video | Managed models under an IAM role, no API keys; model ID is a deploy parameter |
| AWS Lambda | `process-recording` and `ask-recipe` (plus the podi stack) | Pay per use; each has its own least-privilege role |
| Amazon CloudWatch Logs | Request-ID log lines, 14-day retention | The Evidence screen's IDs match the logs |
| AWS SAM | Infrastructure as code | One command recreates the stack |

The podi version has its own small stack, `infra/podi.yaml` (two Lambdas, same private bucket), so the main stack does not change:

```bash
npm run build:podi
npm run deploy:podi -- MediaBucketName=<BucketName output of the main stack>
```

Put its two outputs in `.env` as `PROCESS_FN_V1` and `ASK_FN_V1`. Without them the app uses the main stack. For a recipe uploaded earlier, run `node --env-file=.env scripts/make-look.mjs <recipe-id>` once, then rebuild it.

## 🛡 AI suggests, our code checks

- Bedrock says **which segments** a card came from. **Our code** sets the clip times from those segments' real timestamps.
- An amount is shown only if its number was **spoken** in the cited segments ("one kilo" → 1 kg). Amounts for salt, oil, jaggery, storage or shelf life are never shown.
- An answer must cite real segments, and every amount in it must appear in them. Otherwise the app says *"Dadi didn't talk about that in this recording."*
- Anything removed is listed as a gap for the family to check, never hidden.
- In MemReplit, a model may only **describe** the pan. A small rule in our code ([`decide.ts`](memreplit/src/lib/decide.ts)) decides Wait or Now, and "Now" needs every fact she set as the sign. A "Now" never means the food is safe.

## 🚀 Run it

Full steps: **[docs/RUN-THE-DEMO.md](docs/RUN-THE-DEMO.md)**. Needs Node.js 22+, AWS CLI v2 (signed in with `aws login`), AWS SAM CLI and ffmpeg.

```bash
npm install
npm test
npm run build
sam deploy --guided        # first time; later: npm run deploy
cp .env.example .env       # fill in the three SAM outputs
npm start                  # http://localhost:3000
```

**MemReplit on the real backend** ([docs/RUN-WITH-MEMREPLIT.md](docs/RUN-WITH-MEMREPLIT.md)), in a second terminal:

```powershell
cd memreplit
npm install
$env:VITE_API_PROXY="http://localhost:3000"; npm run dev    # http://localhost:5174
```

Without a server it opens on labelled demo data. `npm run mock` in `memreplit/` runs a mock of the whole API, including the routes not built on AWS yet.

## 🗂 What's in the repo

| Path | What |
|---|---|
| [`app/server/`](app/server) | Express + ffmpeg server: uploads, presigned links, start/poll/build, ETag saves, Evidence |
| [`app/public/`](app/public) | The original Library, Upload, Recipe + Ask Dadi and Evidence pages |
| [`lambdas/`](lambdas) | `process-recording` (Transcribe, Bedrock cards, the look step) and `ask-recipe` |
| [`infra/`](infra) | AWS SAM templates: `template.yaml` and `podi.yaml` |
| [`memreplit/`](memreplit) | MemReplit: React 19 + Vite + TypeScript, Create and Replicate |
| [`frontend/`](frontend) | The Andaaz Se explainer: 3D jar landing page, cards, Ask, cook-along, palette lab |
| [`docs/`](docs) | Architecture, API contracts, run guides, design research and Codex reviews |
| [`media/andaaz-footage/`](media/andaaz-footage) | The film, its footage, voices and edit scripts |

## 🧪 Tests

| Part | Command | Tests |
|---|---|---|
| Backend and Lambdas | `npm test` | **72**: steps and signs, segment building, card checks (spoken and forbidden amounts, unknown segments, clip padding and ordering), answer grounding |
| MemReplit | `cd memreplit && npm test` | **54**: the Wait/Now rule, server recipe mapping and safe saves, voice commands, formatting, palettes |
| Explainer | `cd frontend && npm test` | **53**: API client and validation, demo data, cards, voice, formatting, palettes |

## ✅ What's built, and what isn't yet

**Built and working:** upload → Transcribe → checked cards → saved recipe → library and reopen → clip replay → Ask Dadi by voice or text → Evidence screen (file → job → timed words → card → clip). MemReplit's Create, Review and recipe screens on the same backend.

**Not built yet (next steps):**
- The automatic camera check, reference frames, attempts and replies on AWS (specified in [`docs/MEMREPLIT-API.md`](docs/MEMREPLIT-API.md)).
- A public URL and a second device (Amplify Hosting, API Gateway, Cognito sign-in). Today the server runs on the laptop.
- Importing from a permitted YouTube link.
- A spoken reply (Amazon Polly).

## 🤝 Honesty and limits

- Only Telugu (te-IN) and Indian English (en-IN) are configured.
- Quantities come only from what was said aloud. The app never measures anything from the video.
- The Look step describes what is in the recording. It does not watch the learner's pan, and it never judges whether food is safe or done.
- Tested on two dishes (Sambar Podi and Avakaya). If a cook explains more than she shows, the cards are made from her words alone, without signs.
- Looking is not perfect: rebuilding the same video three times gave the same steps except one small spice, missed once; a later rebuild put it in the wrong place. The family should check the cards.
- **Sambar Podi uses real footage:** [Anantapur2Beyond on YouTube](https://www.youtube.com/watch?v=3H3dC6OsD6I), CC BY, trimmed and cropped (no faces). The credit stays on the picture.
- **The Avakaya demo's cooking footage and voices are AI-generated and labelled in the film.** The app really processed that file; every app and AWS screen in the film is a real recording.

## 🧰 AI tools used

- **Claude Code** and **Codex**: planning, script reviews, design reviews and code.
- **Google Flow (Veo 3.1 Lite)** and **Seedance (via Higgsfield)**: the story and cooking footage.
- **Synthetic voices** for Dadi, the granddaughter and the narrator.
- **Amazon Bedrock** (Nova Lite, Nova 2 Lite): inside the product (watching the video, cards and answers).

The hackathon workflow notes are in [HACKATHON_WORKFLOW.md](HACKATHON_WORKFLOW.md).

<p align="center"><sub>Made for the WeMakeDevs Winter Hacks on AWS · <i>Generations apart. One taste of home.</i></sub></p>
