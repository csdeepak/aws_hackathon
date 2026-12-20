# Recording guide: MemReplit and AWS clips (real backend only)

Slots follow `demo-v1/recording-slots.csv` (A01–A14, W01–W06). The v2 build (`demo-v2/build.py`) uses the same in and out times. Length = slot length in the film. **Record each take 3–5 s longer at both ends.** Never use demo data, the mock server or `frontend/`. Never type or edit a result shown on screen. Background for every claim: `PRODUCT-TRUTH.md` in this folder.

## 0. Setup (once, before any take)

**Code and AWS.** The backend is on branch `app-demo`, not `main`.
1. Work in a checkout of `origin/app-demo`. A separate worktree keeps `main` untouched. Then run `npm install` and `npm test` at the repo root.
2. Sign in with `aws login`, using the AWS CLI on the machine that has AWS access. This PC has no AWS CLI or SAM CLI: install them, or record on the teammate's laptop.
3. Run `npm run build` then `npm run deploy` so the Lambdas carry the latest code (`db5a0e1`). Skip this only if the teammate confirms that code is already deployed.
4. Copy `.env.example` to `.env` and fill in `BUCKET`, `PROCESS_FN` and `ASK_FN` from the stack outputs. Check that ffmpeg is installed.
5. Terminal 1: `npm start` (server on :3000).
   Terminal 2: `cd memreplit; npm install; $env:VITE_API_PROXY="http://localhost:3000"; npm run dev`.
   The `.claude/launch.json` entry does **not** set the proxy, so it opens in demo mode. Don't use it for recording.
6. Open `http://localhost:5174`. The pill at top right must read **localhost:5174** in green. If it reads **Demo data**, open it → Connect → `same-origin`. Saved demo mode overrides the proxy.

**Rehearse once, off camera** (from `docs/RUN-THE-DEMO.md:61-75`):
- Upload `D:\Deepak_work\andaaz-footage\input\andaaz-input-v1.mp4` as **Dadi's Avakaya**.
- Check the cards: mango 1 kg, mustard/aavapindi, chilli "use less" (type **Depends**), taati bellam (**Her secret**), mix.
- Check that each "Hear her" clip plays the right words, and that Ask returns the chilli rule with **Hear Dadi explain**.
- Uploading again with the same name replaces the recipe. Rehearsing also warms up the Lambdas.

**Screen and capture:**
- 1920×1080 display at 100% Windows scaling, Chrome zoom 100%, full screen (F11) so the address bar is hidden.
- OBS (or Xbox Game Bar): canvas and output 1920×1080 at **30 fps**, or 24 fps if you can set it. High quality (CQP ≈ 18). **Desktop audio on** (clip replays use the player's own sound). Mic track off.
- Use a clean Chrome profile: no bookmarks bar, no other tabs, no extensions that show icons. Turn Windows notifications off (Do not disturb).
- Keep one MemReplit theme and palette for every take.
- Move the mouse slowly and pause ~1 s before each click.

**Privacy (every take):**
- Never show the AWS account ID, the account or user menu (top-right of the console), access keys, or the address bar of a presigned S3 link (it contains `X-Amz-Credential` and a security token). Crop the console's top bar or blur it in the edit.
- Blur ARNs; they contain the account ID.
- Don't show Windows file paths with personal folder names, email, or the taskbar.

---

## Story pass: Dadi's kitchen (MemReplit)

**A01 · New recipe** · film 0:25–0:30 · 5 s
- Click **Create** in the nav. The page shows "Part 1 · Create a recipe".
- Click the **Upload a video** tab, then **Choose a file** and pick `andaaz-input-v1.mp4`. Drag-and-drop from a cropped Explorer window also works. Either way, keep the Windows dialog off camera or cut it.
- On "Name her recipe.", type **Dadi's Avakaya** in **Recipe name**. Leave **Whose recipe is it?** = Dadi, and Telugu + English (India) selected.
- Must be visible: the video preview, the file name, the typed name.

**A02 · Save the video** · 0:30–0:35 · 5 s
- Click **Make the recipe**. The button shows "Uploading N%" with a progress bar. The server is copying the file to S3 and starting Transcribe, so it can sit near 100% for a few seconds: keep rolling.
- The page changes to **"Listening to her, step by step."** with rows **Recipe / File / Transcription job**. That page is the real confirmation.
- Must be visible: the progress bar, then the job name row.

**A03 · After processing** · 0:35–0:39 · 4 s
- Stay on the processing page and record the whole wait (about 1–2 minutes); the editor trims it.
- Stages to see: **Video stored** → **Transcribing her words and when she said them** → **Words and timings ready** → **Building cards with her clips** → **Cards built**. The heading becomes **"Her recipe is drafted."**
- Click **Open recipe**, not "Review the cards".
- Must be visible: the three stages with their service lines (Amazon S3 / Amazon Transcribe / AWS Lambda → Amazon Bedrock), then the recipe opening.

**A04 · Her steps** · 0:39–0:43 · 4 s
- On the recipe page, hold still. Then scroll slowly once through the cards.
- Must be visible: the title, "by Dadi · … · N steps", the **Her recording** player on the left, numbered cards on the right.
- If a yellow "things need the family's check" note appears, it is real. Keep it, or frame below it. Never edit it away.

**A05 · One kilo** · 0:43–0:50 · 7 s
- Hold on the mango card (**Ingredient**).
- Must be visible: **1 kg ✓ Confirmed · said aloud** and the quote block with the transcript words ("one kilo of mango", possibly in Telugu script) and the English meaning.

**A06 + A07 · Aavapindi → Mustard powder** (one take) · 0:50–0:57.25 · 4.25 s + 3 s
- Scroll to the mustard card (**Term**, aavapindi = mustard powder) and click **Hear her 0:xx–0:yy**.
- The player on the left replays "Idi aavapindi. Mustard powder." and stops by itself.
- Must be visible: the card, the button turning to "Playing", and the player. Must be audible: the player's sound.

**A08 + A09 · Her secret → Taati bellam** (one take) · 0:57.25–1:07 · 3.67 s + 6.08 s
- Scroll to the **Her secret** card (palm jaggery / taati bellam) and click **Hear her**.
- The clip starts 1.5 s early by design, so the chilli pour ends before the jaggery falls.
- Must be visible and audible: the end of the chilli pour, the jaggery, and Dadi's line, in one continuous take.

## Mumbai pass: months later (MemReplit)

**A10 · Back in Mumbai** · 1:12–1:16.5 · 4.5 s
- Click **Recipes** in the nav. The page reads "Recipes the family kept."
- Click the **Dadi's Avakaya** tile (its coloured title area). Don't click "Start cooking": cook mode isn't built on the server.

**A11 · Ask by voice** · 1:16.5–1:23 · 6.5 s
- Click **Ask** in the recipe header. The drawer **"Ask about Dadi's recipe"** opens.
- Untick **Send when I stop speaking**. Keep "Speak in" = English.
- Tap the mic button (it turns into a square "stop" button with rings). Play `voices\g10.wav`, then `voices\g11.wav`, out loud. Tap the mic again to stop.
- When the recognised text appears in the box, click the send arrow.
- If the words come out wrong, **do a new take**. Don't correct them on camera.
- Must be visible: the mic tap, the live words under the box, the stop tap, the bubble with "Asked by voice".
- This mic is the browser's speech recognition, not AWS. Narration must not say otherwise.

**A12 · Her answer** · 1:23–1:30.5 · 7.5 s
- Keep recording through "Looking through Dadi's words…" until the answer appears. Don't cut the wait; the editor handles length.
- Must be visible: the answer text, the **From her words** chip, the **Hear Dadi explain · {chilli card} · 0:xx–0:yy** button, and "Answered in N ms".
- The browser reads the answer aloud with its own voice. That's fine; it's not Polly.

**A13 + A14 · Her words → The chilli rule** (one take) · 1:30.5–1:39.25 · 6 s + 2.75 s
- Click **Hear Dadi explain**. MemReplit closes the drawer, scrolls to the chilli card (**Depends**, "If your chilli is hotter, use less") and plays her words in the player. There is no separate "Go to Dadi's card" button in MemReplit.
- Must be visible: the card (its quote is the cited passage) and the player. Must be audible: "Okko kampenidi okkolaa untundi. Ghaatu ekkuvaite takkuva veyyi.", with a beat of quiet after.

## AWS proof (record after the story takes)

For every console take: Region **Asia Pacific (Mumbai) ap-south-1**, F11, top bar cropped or blurred, no ARNs.

**W01 · Amazon S3 · the original file** · 1:45–1:48.1 · 3.1 s
- In MemReplit, on the recipe page, click the **Evidence** icon (magnifier-on-page, right of Ask). The page shows "How this recipe was made."
- Hold on the receipt: **Service: Amazon Transcribe**, **Input: `recipes/dadis-avakaya/source.mp4`**, Job name, Status COMPLETED.
- Second take, AWS Console → **S3** → the stack's bucket (name starts `andaaz-se-mediabucket`) → `recipes/` → `dadis-avakaya/`.
- Must be visible in the console: `source.mp4` (size, type), `transcript.json`, `segments.json`, `recipe.json`.

**W02 · Amazon Transcribe · timed words** · 1:48.1–1:52.4 · 4.25 s
- AWS Console → **Amazon Transcribe** → Transcription jobs → `andaaz-dadis-avakaya-…` (the one matching the Evidence job name).
- Must be visible: status **Complete**, multiple-language identification (te-IN, en-IN), input `s3://…/recipes/dadis-avakaya/source.mp4`, output `…/transcript.json`.
- Timestamps take (the console job page doesn't list per-word times): in MemReplit Evidence → **Her words, with the seconds she said them**. Type `ghaatu` or `ఘాటు` in **Find words**, then open **N word timings** on the chilli line.
- Alternative: S3 → `transcript.json` → Open, then Ctrl+F `ఘాటు` to show `start_time` / `end_time`. This opens a presigned URL, so the address bar must not be visible.

**W03 · Amazon Bedrock · recipe cards** · 1:52.4–1:56 · 3.6 s
- In MemReplit Evidence → **Which seconds became which card**. Hold on the chilli row: the quote, the time range, then the card chip.
- Bedrock proof take, choose one:
  - (a) AWS Console → **Lambda** → the `ProcessRecordingFunction` → Configuration → Environment variables: `MODEL_ID = apac.amazon.nova-lite-v1:0`.
  - (b) AWS Console → **CloudWatch** → Metrics → **Bedrock** → by model ID → **Invocations**, with a spike at the build time (check it appears; unverified).
- Model invocation logging is not set up by our stack. Don't claim Bedrock request logs.

**W04 · AWS Lambda · the clip range** · 1:56–2:01 · 5 s
- AWS Console → **Lambda** → Functions, filtered `andaaz-se`. Both functions must be visible: `…ProcessRecordingFunction…` and `…AskRecipeFunction…`. Blur any ARN.
- Open ProcessRecording → Monitor → View CloudWatch logs → newest stream. Show the `"action":"build"` line for `dadis-avakaya` (`status: ready`, `cardCount`, `segmentCount`, `requestId`).
- Optional tie-in: MemReplit Evidence → **AWS calls in this run** shows the same requestId.
- Optional: S3 → `recipe.json` → the chilli card's `"segmentIds"` and `"clip": {start, end}` (the address bar must not be visible).

**W05 · A question · recipe and transcript** · 2:01–2:06 · 5 s
- AWS Console → CloudWatch → log group `/aws/lambda/…AskRecipeFunction…` → newest stream.
- Show the A11–A12 question's line: `question`, `answer`, `grounded: true`, `segmentIds`, `cardId`, and `passage` (Dadi's words with start and end times).
- Or, in-app: re-ask the typed suggestion "My chilli powder is stronger. What did Dadi say about adjusting it?" and hold on the answer and the **Hear Dadi explain · card · time** button.

**W06 · Back to Dadi · source playback** · 2:06–2:10 · 4 s
- In MemReplit Evidence, click **Back to the recipe**. The chilli card chip opens the recipe page too, but it does not scroll to the card.
- Scroll to the chilli card and click **Hear her**.
- Must be visible: the card and the player starting her words.

---

## Before you hand over the files
- [ ] No "Demo data", "Simulated", "SAMPLE", "not an AWS record" or "demo answer, not Bedrock" anywhere in any frame.
- [ ] No account ID, user menu, ARN, access key, presigned URL or personal path in any frame.
- [ ] Clip sound is the player's own audio. Nothing re-dubbed.
- [ ] Never filmed: Home's "The camera checks your pan", Start cooking, Show Amma, Review. Those are not built or not in the film.
- [ ] Save to `D:\Deepak_work\andaaz-footage\screens\`, named by slot (`A06-A07.mp4`, `W02-console.mp4`, …).
