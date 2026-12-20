## 1. Blocking bugs

**P0 — I would fix these before recording.** Paths below are relative to `memreplit/src/`.

| Location | Failure and fix |
|---|---|
| `lib/recorder.ts:76–96,198–204` | Granting permission after navigating away leaks the camera and microphone. Concurrent `open()` calls overwrite the stream reference. Invalidate outstanding requests on cleanup, stop late streams and reject duplicate opens. |
| `lib/recorder.ts:137–162,189–196`, `pages/ShowAmma.tsx:53–56,80–86,157` | Stop, Send and Pin leave tracks running in Show Amma. Redo remounts a blank preview while reporting `ready`. `rec.start()` can also throw outside the try block. Release tracks on completion and failure, reopen for Redo, and guard asynchronous recorder callbacks after unmount. |
| `pages/CreateRecord.tsx:204,345–389,506` | The recording-size guard is literally `false`. At 2.5 Mbps, 30 minutes produces approximately 536 MiB before audio. The resulting take exceeds 480 MiB, disables upload and offers no download. Count chunk bytes, stop early, offer download and revoke object URLs when their owning page exits. |
| `pages/Replicate.tsx:225,319–346,413,626–630` | **Check → Repeat permanently disables Check and mutes voice.** Repeat increments `gen` without changing steps. The pending check returns early without clearing its status. The current-step dot does the same. Separate check and playback generations, explicitly abort and reset superseded checks. |
| `pages/Replicate.tsx:194–208,268–284,514`, `components/ClipPlayer.tsx:131–133` | Video and reply audio share `playing`. The inline video callback reports `false` during an active reply, reopening recognition. The quiet-window effect also runs after a render can already enable listening. Track playback sources separately, suspend recognition synchronously before playback and restart 400 ms after all sources finish. |
| `pages/Replicate.tsx:268–308,323–377,389,436` | Pause, camera-off and unmount fail to invalidate outstanding work. A late `mediaUrl()` can interrupt the next step and play an obsolete reply. Why and How Much lack generation checks after speech. Centralize cancellation, retain the AbortController and check generation after every await. Pause must disable recognition, sampling and controls. |
| `lib/api/client.ts:178–195,203–258` | Two concurrent polls can both observe `COMPLETED` and POST `/build`. The promise map is populated after dispatch and never cleared. A slower poll can overwrite newer state. Deduplicate the entire poll/build operation per job, merge fresh storage before committing, and make backend builds idempotent. Persist the upload ID before attempting `/process` so retries avoid duplicate uploads. |
| `lib/api/client.ts:244–258`, `pages/CreateProcessing.tsx:21–48,99` | Reload recovery reads only top-level `status`, although `getRecipe()` accepts `{recipe}`. Every recovery error is swallowed indefinitely. Leaving during transcription also stops orchestration. Normalize response envelopes, bound recovery, expose pending jobs in Recipes and provide a retry path. |
| `lib/api/server-recipe.ts:62–65,210–243` | **Silent data corruption.** A no-op round-trip changes the sample mango quantity from `confirmed:false` to `true` and credits the family. Removing quantities, disabling checkpoints and clearing meanings or reasons resurrects old values. Editing checkpoints drops unknown nested fields. Apply explicit field-level changes and deletions against raw JSON. Preserve untouched fields verbatim. |
| `pages/Review.tsx:16–34,221–240`, `lib/api/client.ts:341–344` | PUT commits a reviewed checkpoint before reference extraction. Failed extraction leaves a partial save, and retry uses the old ETag, causing 409. Returned frame IDs are discarded and version ignored. Validate timestamps, stage the checkpoint as unreviewed, extract references, refresh the ETag and finalize with returned IDs/version. Ideally make this atomic server-side. |

**Additional playback blocker** — `components/ClipPlayer.tsx:169–183` leaves a pending `loadedmetadata` listener after pause, allowing obsolete playback to start later. Remove it on pause, seek, source replacement and unmount. Clear autoplay errors after successful manual playback.

## 2. Material deviations from the research

- **Checkpoint schema** — `lib/api/types.ts:176–190`, `lib/api/server-recipe.ts:85–100` omit `mustNotSeeYet`. Review cannot author prerequisites or state checkpoints, and considers decision references reviewed without checking `waitSec < nowSec`, bounds or extracted frames. `lib/api/demo.ts:244–249` calculates a new version without persisting it.
- **False Now** — `lib/decide.ts:63–72,96–125` accepts out-of-range fact confidences and applies 0.95 only to `now.expected`. I reproduced `now_match` with mango **absent at 0.88**, bare absent and coated present at 0.97. Require every decisive fact to meet the Now threshold, all `mustSee` facts present, explicit opposing evidence and valid confidence ranges.
- **Timeline and nudges** — `lib/api/server-recipe.ts:120–123,154–158`, `pages/Recipe.tsx:23–30`, `pages/Replicate.tsx:70–75,243–251` infer durations from padded clips and recording length. Missing reviewed boundaries, continuity and timing provenance make even the edited 25-second sample appear to represent kitchen time. The nudge formula is correct, but eligibility and pause suppression are incomplete.
- **Voice and navigation** — `lib/voice.ts:224–249` resets its debounce whenever listening restarts and suppresses different commands within 1.2 seconds. `Replicate.tsx:350–355,413,635` attributes estimates to Amma and lets progress dots and Finish bypass checkpoint confirmation. The sample’s important `c5` is the final step.
- **Reply matching** — `Replicate.tsx:293–308` trusts explicit reply IDs without checking card, trigger or version, accepts unversioned fallbacks and consumes replies before playback succeeds. Enforce exact matching and consume only after successful playback.
- **API integration** — The core Express routes align with `ARCHITECTURE.md:168–178`. References, check-pan, attempts, replies and media are proposed extensions. The referenced branch contains no Express or Lambda implementation. Ask uses browser dictation instead of `/api/transcribe-question`. Evidence omits camera observations. Both the demo and mock refuse visual comparisons.
- **Fallback** — `Replicate.tsx:318–338,519,570–606` uploads frames even for ordinary steps, yet hides manual comparison on failed requests for reviewed checkpoints and whenever the camera is switched off.

## 3. Tonight’s eight highest-value fixes

Each estimate covers a narrowly scoped patch.

| Rank | Fix | Estimate |
|---|---|---:|
| 1 | Always expose manual comparison for saved references, including offline and camera-off cases. | 8 min |
| 2 | Fix recorder release, late permissions and duplicate opens. | 15 min |
| 3 | Add byte-based auto-stop and a download link for every take. | 12 min |
| 4 | Abort and reset checks on Repeat, navigation, pause and camera-off. | 15 min |
| 5 | Separate reply/video playback flags and enforce the quiet window. | 15 min |
| 6 | Preserve untouched quantities and implement explicit Review deletions. | 15 min |
| 7 | Validate reference ordering and recover partial saves using a refreshed ETag. | 18 min |
| 8 | Deduplicate same-client job polling/building and bound reload recovery. | 18 min |

**Recording recommendation:** Use a genuinely processed recipe with verified source clips. Demonstrate manual comparison unless the live vision endpoint passes the research’s blocked-view and false-Now tests. Avoid presenting mock results as AWS inference.

I reproduced the principal races and serialization failures with in-memory tests and simulated browser media APIs. Physical-device capture and live AWS integration remain unverified. No files were edited.