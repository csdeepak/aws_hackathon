## 1. Round-one checklist

### Blocking bugs

- **P0 1 — FIXED** Cancellation propagates through both POSTs and PUT, including pre-aborted signals.
- **P0 2 — FIXED** Job and upload views remount on backend changes.
- **P0 3 — PARTIAL** Drawer closes, but fixed mobile scroll offset can obscure the destination. `Recipe.tsx:135–139,198`, `QCard.tsx:74`
- **P0 4 — PARTIAL** Audio cancellation can restart speech through the fallback. `AskPanel.tsx:44–56,105`
- **P0 5 — PARTIAL** HTML rejected correctly. Missing cards, malformed jobs and incomplete health responses still pass. `validate.ts:105–118,127–143,149–159`
- **P1 6 — FIXED** Pointer and keyboard seeking share clip-state cleanup.
- **P1 7 — PARTIAL** “Don't check” still triggers capture. Shift+C bypasses modifier protection. `voice.ts:189–202`, `CookAlong.tsx:229–234`
- **P1 8 — FIXED** Late microphone grants immediately release tracks.
- **P1 9 — FIXED** Evidence uses route ID and disables playback while media is absent.
- **P1 10 — PARTIAL** Connection traps focus. Mobile Ask does not, and its floating opener unmounts. `Recipe.tsx:90–109,233–274`
- **Demo-only — PARTIAL** Library reconciliation works, but successful navigation deletes pending footage. `Create.tsx:51,108`, `demo.ts:291,356–358`

### Script gaps

- **1 — FIXED** Saved title, filename, job ID and Library navigation implemented.
- **2 — PARTIAL** Mobile overview remains hidden and speaker attribution is heuristic. `Recipe.tsx:211–213`, `QCard.tsx:62`
- **3 — PARTIAL** Sample intervals correct, actual footage unverified. Failed media remains replayable. `demo.ts:87,131`, `ClipPlayer.tsx:111`
- **4 — PARTIAL** Auto-send and 12-word demo answer implemented. Contract example still contains 17 words. `API-CONTRACT.md:120`
- **5 — PARTIAL** Demo uses 9.5–15s. Contract example still specifies 7–15s. `demo.ts:110`, `API-CONTRACT.md:122,129`
- **6 — PARTIAL** Full timings and mappings visible, but missing timestamps become fabricated zeroes. `validate.ts:227–235`

### Polish

- **1 — FIXED** Large condition typography and accent rule.
- **2 — PARTIAL** Sticky player implemented without responsive clearance. `Recipe.tsx:198`, `QCard.tsx:74`
- **3 — PARTIAL** Hero works. Final CTA still promises Dadi’s recipe when routing to Library. `Home.tsx:16–17,430–431`
- **4 — FIXED** Ask promoted, Cook Along demoted.
- **5 — FIXED** Mustard text uses warning colour.
- **6 — FIXED** QCard omits absent quantities.
- **7 — FIXED** Prominent citation button and separate timestamp.
- **8 — PARTIAL** Manual collapse permanently suppresses subsequent automatic expansion. `Evidence.tsx:140,161`
- **9 — PARTIAL** Faster card entrances, but recipe header and kitchen transitions remain slow. `Recipe.tsx:144`, `CookAlong.tsx:314–315`
- **10 — PARTIAL** Recovery exists, but Ask and Try This bypass media availability. `AskPanel.tsx:188–198`, `TryThis.tsx:27`

### API contract

- **1 — PARTIAL** Kannada exclusive. Other single-language selections lack explicit `LanguageCode` handling. `API-CONTRACT.md:68–70`
- **2 — PARTIAL** Language mapping corrected. Word content should come from `alternatives[0].content`. `API-CONTRACT.md:157` ([AWS](https://docs.aws.amazon.com/transcribe/latest/dg/how-input.html))
- **3 — PARTIAL** Speaker metadata added, but attribution remains unreliable. `QCard.tsx:60–62,128,155`
- **4 — PARTIAL** Union works. Invented spoken quantities and prose still pass. `validate.ts:43–52,80–82`
- **5 — PARTIAL** Wrong recipe IDs and missing or invalid citation intervals retain grounding. `validate.ts:181–199`
- **6 — PARTIAL** Guarantees documented, duration bounds and playable media unenforced. `validate.ts:34–39,133–143`
- **7 — PARTIAL** MOV receives a warning but remains uploadable. `Create.tsx:56–68,147`

## 2. New bugs and regressions

| Severity | Finding and fix |
|---|---|
| **P0** | `Create.tsx:51,108`, `demo.ts:291` — Reproduced successful navigation aborting the upload controller and losing footage. Clear `abortRef.current` before navigation. |
| **P0** | `AskPanel.tsx:88–105,194–196` — Reproduced pending audio rejection restarting speech over Dadi. Ignore intentional aborts, invalidate stale responses and cancel immediately on dismissal. |
| **P0** | `client.ts:97–110,123` — Empty upload URL sends footage to the current application URL. Require a valid absolute HTTPS storage URL. |
| **P0** | `validate.ts:186–192` — Reproduced reversed timestamps receiving “From her words.” Require matching recipe, card and bounded interval before grounding. |
| **P1** | `QCard.tsx:62,128` — A granddaughter asking “How much?” receives credit for Dadi’s answer. Bind attribution to the quantity’s source quote. |
| **P1** | `validate.ts:151–159`, `Create.tsx:334–347` — Invalid terminal jobs poll indefinitely. Reject malformed statuses and stop non-retryable polling. |
| **P1** | `ClipPlayer.tsx:153,251,342` — Stale metadata listeners can restart playback. Manual play/replay promises reject uncaught. Cancel obsolete listeners and handle every rejection. |
| **P1** | `ConnectionDialog.tsx:13–30,84–95,131` — Reproduced old backend success appearing under an edited URL. Reset health and cancel superseded requests. |
| **P1** | `Recipe.tsx:198`, `QCard.tsx:74` — At 768px, player bottom can exceed 570px against 378px clearance. Measure sticky height dynamically. |
| **P1** | `CookAlong.tsx:137–138,201–202` — Cancelled narration can start an old clip. Verdict speech overlaps replay. Guard announcements by generation and await narration. |
| **P1** | `Evidence.tsx:234`, `CookAlong.tsx:352–358` — Environment-only disclosure disappears outside Recipe. Centralize fallback inside ClipPlayer. |

## 3. Highest-value changes tonight

1. **Enforce grounding and evidence integrity.** Reject invalid citations, invented quantities and fabricated timestamps. Correct contract examples.
2. **Stabilize replay.** Fix audio cancellation, media readiness, mobile clearance and disclosure across players.
3. **Rehearse the genuine AWS sequence.** Upload the actual 25-second master, reopen through Library, time the answer, verify the 5.5-second replay by ear and match the Transcribe job.

TypeScript passed. In-memory mocks reproduced the principal regressions. Live AWS, physical-device layouts and genuine microphone playback remain unverified. No files edited.