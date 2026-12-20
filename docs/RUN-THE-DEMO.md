# Run Andaaz Se and record the demo clips

Everything here runs on the laptop that records the screen. Commands are for **Windows PowerShell**; Mac/Linux differences are noted.

## 1 · Get the code (5 min)

```bash
git fetch origin
git checkout main
git pull
npm install
npm test
```

`npm test` must print `pass 25` and `fail 0`.

## 2 · Deploy to AWS (10 min)

Sign in first (the session expires after a while; run it again if AWS says the token expired):

```bash
aws login
```

Build and deploy:

```bash
npm run build
sam deploy --guided
```

Answers: stack name `andaaz-se`, region `ap-south-1`, ModelId `apac.amazon.nova-lite-v1:0`, confirm `y`, IAM role creation `Y`, disable rollback `N`, save config `Y`, then Enter twice and `y`.

If the stack already exists from Phase 1, `npm run deploy` is enough. It updates the two Lambdas with the real code.

Copy the three **Outputs**: `BucketName`, `ProcessRecordingFunctionName`, `AskRecipeFunctionName`.

## 3 · Configure and start the app (2 min)

```bash
Copy-Item .env.example .env
```

(Mac/Linux: `cp .env.example .env`.) Open `.env` and fill in:

```
AWS_REGION=ap-south-1
BUCKET=<BucketName>
PROCESS_FN=<ProcessRecordingFunctionName>
ASK_FN=<AskRecipeFunctionName>
```

`.env` is gitignored; it holds names, not secrets. Start:

```bash
npm start
```

Open **http://localhost:3000** in Chrome. Allow the microphone when asked.

## 4 · Rehearsal run (do this once before recording, 5 min)

1. **New recipe** → name `Dadi's Avakaya` → **Choose video** → `andaaz-input-v1.mp4` → **Submit**.
2. Wait for **Recipe saved** (about 1–2 minutes: upload, Transcribe, Bedrock).
3. **Open recipe** and check the gate:
   - [ ] Cards in order: mango, mustard (aavapindi), chilli (adjust), taati bellam (secret), mix.
   - [ ] The mango card shows **1 kg** with "spoken: one kilo".
   - [ ] ▶ on the mustard card plays "Idi aavapindi. Mustard powder." and stops.
   - [ ] ▶ on the secret card plays the chilli stopping, then the jaggery falling.
   - [ ] ▶ on the chilli card plays Dadi's full advice with a little quiet before and after.
   - [ ] **Ask by voice**: play `voices\g10.wav` then `voices\g11.wav` into the mic, tap again to stop. The answer keeps "hotter → use less" with no dose, and **Go to Dadi's card** opens the chilli card.
   - [ ] Typed: "What went in right after the chilli?" answers taati bellam.
   - [ ] **How AWS made this** shows the file, the job, the times and the card.

If a card is wrong, upload the same file again with the same name: it replaces the recipe. If Telugu comes back wrong, see the BLUEPRINT-v6 fallbacks and tell the team before recording.

The rehearsal also warms up the Lambdas, so the recorded answer wait is short.

## 5 · Record the 18 clips (1920×1080, Chrome at 100% zoom, 2–3 s spare each end)

| # | Do this in the app |
|---|---|
| 1 | Saved recipes → **＋ New recipe** → name → **Choose video** (file name shows) → **Submit** → "Uploaded … Processing started." |
| 2 | When **Recipe saved** appears with the title → **Open recipe** |
| 3 | Hold on the ordered cards (scroll slowly if needed) |
| 4 | Hold on the mango card: **1 kg · spoken "one kilo"** |
| 5–6 | Mustard card → **▶ Play Dadi's clip** (the player on the left replays it) |
| 7–8 | Secret card → **▶ Play Dadi's clip** (chilli stops, jaggery falls), one take |
| 9 | Saved recipes → open **Dadi's Avakaya** again |
| 10 | **🎤 Ask by voice** → play `g10.wav` then `g11.wav` aloud → tap again |
| 11 | Keep recording through "Finding what Dadi said…" until the answer shows. Don't cut it |
| 12 | **Go to Dadi's card** (the chilli card lights up) |
| 13 | **▶ Play Dadi's clip** on the chilli card |
| 14 | Hold on the saved recipe: title, cards, play buttons |
| 15 | AWS Console → **Amazon Transcribe** → Transcription jobs → `andaaz-dadis-avakaya-…`: service, job name and input file (`recipes/dadis-avakaya/source.mp4`) together |
| 16 | AWS Console → **S3** → the bucket → `recipes/dadis-avakaya/transcript.json` → Open, Ctrl+F `ఘాటు`: the words with `start_time` and `end_time` |
| 17 | App → **How AWS made this** → card "Chilli powder…": job name → words and times → card and its clip range |
| 18 | **Open this card in the app** → the chilli card and its ▶ button |

Use the job name and times exactly as they appear. Never type or edit them.

## Troubleshooting

| You see | Do this |
|---|---|
| `Missing settings: …` when starting | Fill in `.env` (step 3) |
| "AWS sign-in expired" | Run `aws login`, then refresh the page |
| Upload says `ffmpeg_not_found` | Install ffmpeg and open a new terminal |
| Processing fails at Transcribe | Open the job in the Transcribe console; its failure reason is shown there |
| Processing fails at the cards step | Run `sam logs --stack-name andaaz-se --tail` and look for `process-recording` errors; a wrong ModelId shows up here |
| The mic button does nothing | Use Chrome on `http://localhost:3000` (the mic only works on localhost or HTTPS) and allow mic access |
| The answer says "Dadi didn't talk about that" for the chilli question | Send the exact wording again; if it repeats, record the typed fallback and tell the team |
