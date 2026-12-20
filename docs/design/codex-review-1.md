## 1. Blocking bugs

**Fix the first five before recording.** TypeScript passes. I reproduced several failures with in-memory mocks. Live AWS processing, microphone recognition and playback against the final footage remain unverified.

| Rank | Severity | Finding and fix |
|---|---|---|
| 1 | **P0** | **Cancel can still upload private footage.** `pages/Create.tsx:78–95,253–255`, `lib/api/client.ts:89–110`. Cancel during presigning aborts a signal before XHR registers its listener. I confirmed XHR still sends. Pass the signal through both POSTs, call `signal.throwIfAborted()` before each stage, abort on unmount and reset progress on retries. |
| 2 | **P0** | **Demo results can appear under a live connection.** `pages/Create.tsx:270–278,294–339,385–408`. Switch backend on a completed demo job. A live 404 leaves the previous cards and ready state visible while the demo warning disappears. Key `JobView` by backend URL and job ID. Clear previous results on connection changes. |
| 3 | **P0** | **The chilli citation obscures its destination.** `pages/Recipe.tsx:102–106,207–223`. Desktop keeps the drawer over the card. Mobile initiates competing scrolls to the card and player. Close Ask on both, pin the mobile player and scroll once to the cited card. |
| 4 | **P0** | **Assistant audio can overlap Dadi.** `components/AskPanel.tsx:53–77,150–158`. Pending requests survive dismissal, and synthesized audio continues during citation playback. Abort outstanding requests, pause `audioRef`, cancel speech synthesis before replay and on unmount, and handle rejected `play()` promises. |
| 5 | **P0** | **Malformed successful responses crash screens.** `lib/api/client.ts:67–82,122–125`, `components/ConnectionDialog.tsx:141`, `pages/Library.tsx:83`. A misconfigured SPA endpoint returning HTTP 200 HTML passes through as typed data. I reproduced this. Validate JSON and required fields at the HTTP boundary and throw `ApiError` on mismatch. |
| 6 | **P1** | **Scrubbing leaves stale clip state.** `components/ClipPlayer.tsx:212–218,234–245`. Pointer seeking clears only the end boundary. Keyboard seeking clears nothing. Old captions, highlights and replay boundaries can carry into unrelated footage. Centralize seeking and clear or recompute the active clip and card. |
| 7 | **P1** | **Camera checks can fire unintentionally.** `pages/CookAlong.tsx:159–208`, `lib/voice.ts:181–192,222–231`. Ctrl+C sends a frame. Ordinary speech containing “look” can trigger a check. Ignore modified shortcuts and interactive controls, require a deliberate final voice command, and invalidate pending checks when changing steps or stopping the camera. Revoke replaced frame URLs. |
| 8 | **P1** | **Microphone leak.** `lib/voice.ts:81–82,105–110`. Permission granted after cleanup leaves the newly resolved stream running. Stop every track before returning from the `stopped` branch. |
| 9 | **P1** | **Broken evidence navigation.** `pages/Evidence.tsx:216–223,250–265`. If the independent recipe request is slow or fails, mappings link to `/recipes/?card=…` and playback silently does nothing. Use the route ID directly and disable playback until media is available. |
| 10 | **P1** | **Keyboard users can escape behind dialogs.** `components/ConnectionDialog.tsx:47–81`, `pages/Recipe.tsx:196–225`. Move focus into the dialog, contain Tab navigation, support Escape and restore focus on dismissal. Give mobile Ask proper modal semantics. |

**Demo-only defect:** `lib/api/demo.ts:316–364` creates finished recipes only when the job is polled. I confirmed that leaving early and opening Library misses the completed recipe. Reconcile completed jobs when listing recipes and release `pendingFiles` after completion or cancellation.

## 2. Demo-script gaps

| Priority | Blueprint beat | Required change |
|---|---|---|
| **1** | **1:09–1:16 · Upload and save** | `Create.tsx:270–290,346–390` fetches the saved recipe but never displays its title on the ready screen. Show the actual title beside **Open recipe**, retain the filename and job ID, then demonstrate reopening through Library. |
| **2** | **1:16–1:24 · Ordered cards and mango** | `Recipe.tsx:41–66,164–182` hides the overview below desktop width. The mango quantity presentation works, but the source attribution depends on backend speaker metadata. Show **1 kg · Confirmed · Granddaughter’s voice** from verified data. |
| **3** | **1:24–1:37 · Mustard and secret** | `QCard.tsx:207–230` offers replay even when media is absent. Verify both mustard names play uninterrupted, then the final second of I04 plus all of I05. The secret needs the silent visual lead-in. Ordinary transcript padding alone cannot guarantee it. |
| **4** | **1:43–1:58 · Voice question** | `AskPanel.tsx:40–66,190–215` requires an explicit Send after dictation. Budget and record that tap. The demo answer is 17 words against V6’s 16-word allowance. Measure the genuine answer and wait separately. Use V6’s typed fallback if recognition fails. |
| **5** | **1:58–2:06 · Chilli replay** | `lib/api/demo.ts:101–110` and `docs/API-CONTRACT.md:118` use the entire eight-second I03 exchange. V6 needs the final 5.5 seconds. Return a separately verified citation interval retaining Dadi’s complete advice and surrounding quiet. |
| **6** | **2:22–2:40 · AWS proof** | `Evidence.tsx:69–83` invents equal language proportions when durations are missing. Hide that chart unless measured. Lines 149–156 truncate words and show only start times. Lines 180–184 truncate mappings and floor timestamps. Show the complete hotter-chilli passage, actual word start/end times, precise clip boundaries and matching job identifier together. |

### Recording integrity

- `Recipe.tsx:100–101,173–174` overlays one translated quote throughout a clip, including other speakers and silence. Disable that overlay for filming. V6 requires editorial translations outside the product and the **AI-generated cooking footage for demonstration · AI voices** disclosure throughout replays.
- `PipelineTimeline.tsx:14–20` keeps calculating completed-stage durations using the current clock when `endedAt` is missing. Show elapsed time only for running stages or completed stages with both timestamps.
- `lib/api/index.tsx:13–23` gives saved connection overrides precedence over environment variables. Verify the selected backend and real job before capture. `ConnectionDialog.tsx:8–29` currently treats configuration as connection success.
- Record the genuine AWS operation and transcript alongside the application evidence. The local demo’s simulated stages, sample transcript and keyword answers are rehearsal material only.

## 3. UX and visual polish — ten quick wins

Ranked by impact on tonight’s submission. Each is scoped to roughly 20 minutes or less.

1. **Make chilli the visual climax.** `QCard.tsx:150–154` — replace the large branching SVG with a narrow accent rule and set the verified hotter/less instruction in 28px Fraunces.
2. **Keep the footage visible.** `Recipe.tsx:164–181` — sticky, compact 16:9 mobile player below the header, with a matching card scroll offset.
3. **Make the landing example actionable.** `Home.tsx:13–16,101–105` — link the chilli preview directly to the featured recipe’s condition card. If no featured recipe exists, label the CTA **Browse recipes**.
4. **Promote Ask.** `Recipe.tsx:133–143` — give Ask the primary chilli-red treatment. Demote Cook Along to secondary for the submission. It is outside V6’s base cut.
5. **Fix mustard-card contrast.** `QCard.tsx:8–13,122` — measured `--glow` against Guntur’s card surface at **2.15:1**. Use `--warning` for term text (**6.36:1**) and retain gold for decoration.
6. **Remove meaningless quantity badges.** `QCard.tsx:138–148` — omit quantity UI when the field is absent. Preserve explicit “Not specified” for chilli and jaggery.
7. **Make citation playback unmistakable.** `AskPanel.tsx:150–156` — replace the tiny citation chip with a full-width, 48px **Hear Dadi explain** button and a separate tabular timestamp.
8. **Make Evidence searchable during recording.** `Evidence.tsx:199–201` — add `preventScrollReset: true` to search-parameter updates and expand the matching word-timing row automatically.
9. **Shorten motion on working screens.** `lib/motion.ts:18–31`, `QCard.tsx:89–92` — use 160–240ms entrances without blur. Reserve 650ms choreography for Home.
10. **Give missing media a recovery path.** `ClipPlayer.tsx:170–185,203` — offer **Attach video** in demo mode and **Refresh video link** in live mode. Disable every dependent replay action until playable.

## 4. API contract risks

All line references below are in `lib/api/types.ts`.

1. **Language identification — lines 64–70.** AWS recommends at least 30 seconds of speech for best results. V6’s entire master is 25 seconds. Test Telugu/English immediately. Make Kannada exclusive and use `LanguageCode` for a single selected language. [AWS language identification](https://docs.aws.amazon.com/transcribe/latest/dg/lang-id-batch.html)

2. **Incorrect evidence mapping — lines 215–250.** `docs/API-CONTRACT.md:147` points to `results.language_identification[]`. AWS documents multilingual durations under `results.language_codes[]`. Convert timestamp strings to numbers, retain pronunciation items and resolve segment item IDs. [AWS transcription output](https://docs.aws.amazon.com/transcribe/latest/dg/how-input.html)

3. **Speaker identity — lines 113–121.** Transcribe returns labels such as `spk_0`. Add `speakerId`, verified `speakerName` and quote-level source intervals. Never assume the first speaker is Dadi. [AWS diarization](https://docs.aws.amazon.com/transcribe/latest/dg/diarization.html)

4. **Quantity integrity — lines 94–105.** The type permits visually inferred confirmed amounts and non-null unknown values. Use a discriminated union. Validate Bedrock’s prose as well as structured quantities. Reject invented chilli or jaggery doses.

5. **Grounding — lines 172–197.** Require grounded answers to reference existing recipe cards and valid source intervals. Include `recipeId` and transcript segment IDs in responses. Distinguish unsupported questions from supported answers that explicitly decline to supply a quantity.

6. **Completion guarantees — lines 72–82,123–168.** Require `recipeId` when ready. Require playable media and validated clip ranges for replayable cards. Specify URL renewal and how silent visual steps receive source boundaries.

7. **Upload compatibility — lines 28–43.** The UI advertises MOV, which AWS omits from its [supported batch formats](https://docs.aws.amazon.com/transcribe/latest/dg/how-input.html). Normalize uploads server-side or restrict tonight’s input to browser-playable H.264/AAC MP4.

**Tonight’s priority:** Prove one real upload → saved recipe → grounded chilli answer → exact replay → matching AWS evidence. Freeze camera enhancements and additional decorative work until that sequence survives a fresh browser session.

No files were edited.