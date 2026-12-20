## 1. Round-one verdicts

Paths relative to `memreplit/src/`. P0 numbering follows the original report.

| P0 | Verdict | Finding |
|---|---|---|
| 1. Late permissions and duplicate opens | **FIXED** | Generation invalidation and duplicate-open protection passed. |
| 2. Recorder release and Redo | **PARTIAL** | Normal Stop releases tracks. Constructor/start failures retain them (`lib/recorder.ts:156–160,190–194`). Switching to upload leaves Show Amma’s camera running (`pages/ShowAmma.tsx:101–108,125`). |
| 3. Recording size and recovery | **PARTIAL** | Byte-based stop and download work. Recorded object URLs still leak on page exit (`lib/recorder.ts:234–245`, `pages/CreateRecord.tsx:449–450,507`). |
| 4. Check → Repeat deadlock | **FIXED** | Repeat and current-dot navigation reset pending checks. |
| 5. Playback isolation and quiet window | **PARTIAL** | Separate flags work. Rejected playback can leave recognition permanently muted (`pages/Replicate.tsx:201–207,236`). |
| 6. Cancellation and pause | **PARTIAL** | Stale Wait advice survives navigation, camera-off leaves reply work alive, and unmount leaves active reply audio playing. Space and several controls bypass pause (`pages/Replicate.tsx:243–255,317–357,460,698–708`). |
| 7. Duplicate builds and upload retries | **PARTIAL** | Same-client deduplication works. Upload ID is persisted after `/process`, build dispatch precedes persistence, and stale whole-store writes remain (`lib/api/client.ts:184–200,239–263,279–283`). |
| 8. Reload recovery | **PARTIAL** | Wrapped responses work. After 100 simulated polls, `recoveryPolls` remained 1. Pending jobs remain undiscoverable (`lib/api/client.ts:266–283`, `pages/Recipes.tsx:13`). |
| 9. Recipe serialization | **FIXED** | Original no-op, quantity, deletion and nested-field cases pass. |
| 10. Reference save | **PARTIAL** | Fresh ETag and returned versions work. Reversed moments pass, missing frame IDs are accepted, and extraction can partially commit (`pages/Review.tsx:229–262`, `lib/api/client.ts:366–369`). |
| Additional playback blocker | **PARTIAL** | Seek retains pending playback. Successful manual playback retains the autoplay error (`components/ClipPlayer.tsx:112–119,215`). |

### Eight priority fixes

| # | Fix | Verdict |
|---|---|---|
| 1 | Manual comparison | **FIXED** for visibility. Race below. |
| 2 | Recorder lifecycle | **PARTIAL** — P0 2 |
| 3 | Byte limit and download | **FIXED** |
| 4 | Check cancellation | **PARTIAL** — cancelled checks still capture frame two (`pages/Replicate.tsx:393–397`). |
| 5 | Playback isolation | **PARTIAL** — P0 5 |
| 6 | Serialization and deletions | **FIXED** |
| 7 | Reference validation and recovery | **PARTIAL** — P0 10 |
| 8 | Poll deduplication and bounded recovery | **PARTIAL** — P0s 7–8 |

## 2. New defects

- **P0 — Processing freezes in development.** `lib/api/client.ts:211–215`, `pages/CreateProcessing.tsx:28–46`. StrictMode remount reuses the first caller’s aborted promise. Reproduced one request, one abort, zero retry timers. Decouple shared polling from individual callers’ abort signals.
- **P0 — Concurrent edits silently overwritten.** `pages/Review.tsx:248–262`. Fresh ETag authorizes stale title/cards. Merge only locally changed fields against the fresh recipe and reject conflicting edits.
- **P0 — Recovery counter resets.** `lib/api/client.ts:281`. The stored counter overwrites the increment. Preserve the greater count.
- **P0 — Blocked autoplay strands the microphone.** `pages/Replicate.tsx:201–207,236`. Failed playback never changes `sounding`, so hold remains set. Release hold explicitly on rejection.
- **Final-step Skip does nothing.** `pages/Replicate.tsx:292–293,690`. Forward navigation clamps to the current step. Call `finish()` on the last step.
- **Manual verdict overwritten.** `pages/Replicate.tsx:404–408,497–500`. A late server result replaces the manual choice. Cancel the pending check before accepting it.
- **Blank title loses a card.** `lib/api/server-recipe.ts:107,224–229`. Clearing the title deletes it, and reload filters out the card. Reject blank titles before saving.

## 3. Recording decision

**NO-GO for the full real-backend walkthrough tonight.** Preprocessed recipe screens and manual comparison are reasonable fallback footage.

**First hand check:** Upload one short real recording in the exact browser and build intended for filming. Verify processing advances automatically, dispatches exactly one `/build`, and reaches Review without refreshing.

Typecheck passed. Findings were tested with in-memory TypeScript and React/jsdom probes. Physical devices and live AWS remain unverified. No files edited.