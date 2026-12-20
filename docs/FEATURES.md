# Andaaz Se: features to implement

*Derived from `.hackathon/research/demo/blueprint/BLUEPRINT-v6.md` (Step 0 and the timed copy) and `INTENT.md`. Each feature lists what the demo needs it to prove.*

## The short version

The app does five things, in this order:

1. **Upload** a cooking video.
2. **Understand** it: AWS turns her speech into timed words, then into ordered recipe cards.
3. **Save** the recipe so it can be closed and opened again later.
4. **Replay** Dadi's exact clip from any card.
5. **Ask** a question by voice and get an answer built only from what Dadi said, with a way back to her clip.

A sixth screen, **Evidence**, shows judges the real AWS job behind a card.

## Priorities

- **Base** features are in the 2:45 film. Without them the demo doesn't work. Build these first.
- **Optional** features are an extra 6–7 s in the film, and only if they really work. Build them only after the base is finished and tested.

| ID | Feature | Priority | Film time | Main AWS service |
|---|---|---|---|---|
| F1 | Upload a cooking video | Base | 1:09 | Amazon S3 |
| F2 | Transcribe her speech (Telugu + English, with word times) | Base | 2:22 | Amazon Transcribe |
| F3 | Build ordered Q cards from the transcript | Base | 1:16–1:37 | Amazon Bedrock, AWS Lambda |
| F4 | Recipe library: save, close, reopen | Base | 1:13, 1:40, 2:18 | Amazon S3 |
| F5 | Card viewer with clip replay | Base | 1:20–1:37, 1:58 | (browser + S3 presigned links) |
| F6 | Ask Dadi: grounded assistant with voice input | Base | 1:43–1:58 | Amazon Transcribe (streaming), Amazon Bedrock, AWS Lambda |
| F7 | Evidence view: file → job → words → card → clip | Base | 2:22–2:40 | Amazon Transcribe, Amazon CloudWatch |
| F8 | Remote save: open the same recipe on a second device | Optional | +6 s | AWS Amplify / API Gateway |
| F9 | Import from a permitted YouTube link | Optional | +7 s | Amazon S3, AWS Lambda |
| F10 | Spoken assistant reply | Optional | — | Amazon Polly |
| F11 | Family edit and confirm a card | Optional, recommended | — | Amazon S3 |

---

## F1 · Upload a cooking video

**Simply:** pick the video file, tap Submit, and see it accepted.

**Details**
- Accept MP4, MOV and WebM up to 500 MB. Reject anything else with a clear message.
- The server converts the file to MP4 (H.264/AAC) with ffmpeg if needed, then uploads it to `s3://BUCKET/recipes/{id}/source.mp4` using a multipart upload.
- Show the **actual file name**, an upload progress bar and an acknowledgement ("Uploaded. Processing started.").
- The recipe ID comes from a typed title, for example "Dadi's Avakaya" → `dadis-avakaya`, checked against `^[a-z0-9-]{3,64}$`.

**Done when:** the real file is in S3, its name is shown on screen, and processing starts automatically.

## F2 · Transcribe her speech

**Simply:** AWS listens to the video and writes down every word with the time it was said.

**Details**
- Start an Amazon Transcribe **batch** job named `andaaz-{id}-{timestamp}`.
- Use `IdentifyMultipleLanguages: true` with `LanguageOptions: ["te-IN", "en-IN"]`. Output goes to `recipes/{id}/transcript.json`.
- The page asks for status every 10 seconds (start-then-poll, never one long wait) and shows "Listening to Dadi… (Amazon Transcribe)".
- When the job completes, turn the word list into **segments**: `{id: "s7", start: 51.2, end: 55.7, lang: "te-IN", text: "..."}`. A new segment starts at a pause longer than 0.7 s or at end-of-sentence punctuation.
- Save the segments to `recipes/{id}/segments.json`.

**Done when:** `segments.json` holds G's "one kilo of mango", both mustard names, the hotter/less advice and the taati bellam line, each with real start and end times. Record which language Transcribe actually reported for each line.

**Fallback (v6):** if Telugu recognition fails, use the supported-English input lines from v6 and say which language was processed.

## F3 · Build ordered Q cards

**Simply:** AI groups Dadi's words into recipe cards in the order she cooked. Our code double-checks every card so nothing is invented.

**Details**
- Send the segments (IDs, times, text) to Bedrock with the Converse API at temperature 0. The prompt asks for JSON cards, and each card must list the **segment IDs** it came from.
- Card types: `ingredient`, `step`, `term`, `condition`, `secret`.
- Each card has a title, Dadi's words (as said), an English meaning, an optional quantity, optional terms and an optional condition.
- **Our code, not the model, sets every clip's times.** A clip runs from the first cited segment's start minus 0.5 s to the last one's end plus 0.5 s, clamped to the video length. This keeps the quiet on both sides that v6 asks for.
- Validation rejects or flags any card that:
  - cites a segment ID that doesn't exist;
  - has a quantity whose number doesn't appear (as digits or number words) in its cited segments. "one kilo" → **1 kg** passes, because the source is her voice;
  - mentions salt, oil, storage or shelf-life amounts;
  - has a jaggery amount (the lead's rule: never show one).
- Rejected cards go into a **gaps** list shown to the family, never silently dropped.
- Cards are ordered by the time of their first segment. The secret (grated taati bellam) must therefore land immediately after the chilli card, because that's when she said it.

**Done when:** for the locked 25 s input, the saved recipe shows, in order: mango **1 kg**, mustard powder (aavapindi), chilli with the "hotter → use less" condition, **grated taati bellam right after the chilli** with no amount, and mix until every piece is coated.

## F4 · Recipe library: save, close, reopen

**Simply:** recipes stay saved, so G can open Dadi's recipe months later.

**Details**
- Save the recipe as `recipes/{id}/recipe.json` with `revision` and `status` (`processing`, `ready` or `failed`).
- The home screen lists saved recipes (title, date, number of cards) by listing `recipes/*/recipe.json` in S3.
- Opening one loads it fresh from S3, so a closed and reopened recipe proves it was saved.
- Saves use an S3 conditional write (If-Match ETag) so two devices can't overwrite each other silently.

**Done when:** close the browser tab, open the app again, and the same recipe shows with the same order, titles, notes and quantities.

## F5 · Card viewer with clip replay

**Simply:** each card has a big ▶ button that plays exactly the moment Dadi said it.

**Details**
- One card at a time, or a scrollable ordered list. Each card shows its type icon, title, Dadi's words, the English subtitle, the quantity (with "spoken" or "estimate" label) and any condition.
- ▶ plays the source video from `clip.start` and **stops at `clip.end`**, using a 10-minute presigned S3 link.
- The term card plays both names ("Idi aavapindi. Mustard powder.").
- The secret card's clip starts before the chilli stops and runs through the jaggery shavings. This comes from the 0.5 s padding plus segment timing; check it by ear.
- Keyboard and screen-reader friendly: buttons have labels, and the playing clip announces itself.

**Done when:** every card's clip starts and ends at the right words, checked by ear against the input.

## F6 · Ask Dadi: grounded assistant

**Simply:** G asks "My chilli powder is stronger. What did Dadi say about adjusting it?" The app answers only with Dadi's own advice and offers to play her clip.

**Details**
- **Voice input:** hold a mic button. The browser records up to 10 s, sends it to the server, and the server streams it to **Amazon Transcribe Streaming** (`en-IN`). The recognised question appears as text before sending.
- **Typed fallback** with a Send button (v6 fallback).
- The `ask-recipe` Lambda loads that recipe's cards and segments and sends them to Bedrock. The instructions: answer only from these segments, keep any condition, never add numbers, and reply as JSON `{answer, segmentIds, cardId}`.
- **Grounding checks in code:**
  - every cited segment ID must exist in this recipe;
  - every number in the answer must appear in a cited segment;
  - if there are no citations, the reply becomes "Dadi didn't talk about that in this recording."
- Show the answer, the passage it used (the recipe ID and segment text) and a **"Play Dadi's clip"** button that opens that card.
- Show the wait time and answer time separately (v6 asks to time them).

**Done when:**
- The chilli question returns the hotter → less condition with no dose, cites the chilli segment, and the button plays I03.
- The second check, "What went in right after the chilli?", returns taati bellam without its name being given in the question.

## F7 · Evidence view

**Simply:** a screen for judges that shows the real chain behind a card.

**Details**
- For a chosen card, show:
  - the uploaded file name and S3 key;
  - the Transcribe **job name**, its status and the languages it reported;
  - the cited segments with their **real start and end times**;
  - the card's clip range.
- Also show the Lambda request ID for the last build and the last answer, which match the CloudWatch log lines.
- Hide account IDs, bucket names and anything personal. Show short IDs only.
- Keep the Transcribe console open on the same job for the film's 2:22 beat.

**Done when:** for "Ghaatu ekkuvaite takkuva veyyi", the job, the segment times and the chilli card's clip line up on one screen.

## F8 · Remote save (optional)

Mom records at home, and G opens the same recipe on another phone.

- Needs the app on a public URL: static pages on AWS Amplify Hosting, plus an API (API Gateway + Lambda) in place of the local server.
- Needs sign-in (Amazon Cognito), so strangers can't see or upload family videos.
- **Done when:** the same recipe is saved on one device and opened on a second one, both shown in real recordings.

## F9 · YouTube import (optional)

- Only for a video you own or have permission to use. Downloading other people's videos can break YouTube's terms.
- Fetch the permitted video's audio on the server, then reuse F1–F3.
- **Done when:** a real permitted link produces a real saved recipe.

## F10 · Spoken assistant reply (optional)

- Read the answer aloud with Amazon Polly (an Indian English neural voice). It's labelled as the app's voice, never Dadi's.

## F11 · Family edit and confirm (optional, recommended)

- Any card field can be edited. Edits are marked "edited by family". A "Confirm" tick turns an estimate into a confirmed value.
- This helps v6's "show a labelled correction" fallback.

---

## Suggested split for two developers

| | Developer 1: AWS and back end | Developer 2: app and front end |
|---|---|---|
| Owns | F2, F3, the F6 Lambda, F7 data | F1 screen, F4 library screen, F5 viewer, F6 voice and answer screen, F7 screen |
| Files | `infra/template.yaml`, `lambdas/process-recording/`, `lambdas/ask-recipe/`, `tests/` | `app/public/*.html`, `app/public/*.js`, `app/public/style.css` |
| Shared | `app/server/` (the Express server) and the recipe JSON format in ARCHITECTURE.md | same |

**Rule for working in parallel:** agree on the `recipe.json` format first (see ARCHITECTURE.md). Developer 2 can then build every screen against a hand-written sample `recipe.json`, without waiting for AWS.

## The gate before filming (from v6 "Order of work" step 4–5)

Run the **one locked 25 s input** through the real app and check all of these before spending Seedance slots two and three:

- [ ] Upload, saved title, close and reopen all work.
- [ ] The mango card shows **1 kg** from G's voice.
- [ ] The term card plays both mustard names.
- [ ] The secret card sits right after chilli and plays from the last red second through the shavings, with no jaggery amount.
- [ ] The chilli question by voice returns the hotter → less condition, no dose, with the right cited passage.
- [ ] "What went in right after the chilli?" returns taati bellam.
- [ ] The Evidence view and the Transcribe console show the same job, words and times.
