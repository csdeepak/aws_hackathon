# MemReplit — final-day implementation brief

## 1. Replicate — camera checks

**Build one reliable visual checkpoint first.** For Avakaya, use *mix until every piece is coated* (`c5`). The chilli decision remains grounded in Amma’s spoken advice. A camera cannot determine how hot someone’s chilli powder tastes.

### Reference data

Extend the existing recipe cards with an optional `checkpoint`. Keep the existing `segmentIds`, `clip`, `quantity` and `condition` fields.

```json
{
  "cardId": "c5",
  "important": true,
  "checkpoint": {
    "version": 1,
    "mode": "decision",
    "reviewed": true,
    "requires": ["c3", "c4"],
    "mustSee": ["mango"],
    "mustNotSeeYet": [],
    "facts": {
      "mango": "Mango pieces visible in the bowl",
      "bare": "Exposed uncoated mango flesh",
      "coated": "Every visible piece covered in spice mixture"
    },
    "wait": {
      "atSec": 22.5,
      "frameId": "ref-w1",
      "expected": {"bare":"present","coated":"absent"}
    },
    "now": {
      "atSec": 24.7,
      "frameId": "ref-n1",
      "expected": {"bare":"absent","coated":"present"}
    },
    "waitAdvice": "Turn the pieces over and keep mixing.",
    "nowAdvice": "The visible pieces look evenly coated."
  }
}
```

The timestamps above are illustrative. The family must select actual, distinguishable moments in Review.

- **Decision checkpoint** — two approved references, Wait and Now, each with a frame and optional source clip.
- **State checkpoint** — one approved reference describing an expected intermediate state. Supports `on_track`.
- **Ordinary step** — voice and clip guidance only.

For ingredient-addition checkpoints, store the family-approved next action alongside Now. Only include ingredients that remain visually distinguishable. Never require the camera to identify dissolved salt or hidden ingredients.

Express extracts reference JPEGs with ffmpeg. Changing a reference increments its version and invalidates previously associated reply triggers.

### Bedrock observation contract

Send the approved reference images, their observable fact definitions and two learner frames to Amazon Bedrock Converse. Use temperature `0`. Amazon Nova supports [multiple image inputs](https://docs.aws.amazon.com/nova/latest/userguide/modalities-image.html).

Prompt Bedrock to describe each learner frame independently. Prohibit verdicts, instructions, quantities, temperature estimates and assumptions about previous actions.

Validate its response against this JSON Schema in `check-pan`.

```json
{
  "type": "object",
  "additionalProperties": false,
  "required": ["frames"],
  "properties": {
    "frames": {
      "type": "array",
      "minItems": 2,
      "maxItems": 2,
      "items": {
        "type": "object",
        "additionalProperties": false,
        "required": ["view", "confidence", "facts"],
        "properties": {
          "view": {
            "enum": [
              "clear", "blocked", "too_dark",
              "blurred", "out_of_frame", "glare"
            ]
          },
          "confidence": {
            "type": "number", "minimum": 0, "maximum": 1
          },
          "facts": {
            "type": "object",
            "minProperties": 1,
            "additionalProperties": {
              "type": "object",
              "additionalProperties": false,
              "required": ["state", "confidence"],
              "properties": {
                "state": {
                  "enum": ["present", "absent", "unknown"]
                },
                "confidence": {
                  "type": "number", "minimum": 0, "maximum": 1
                }
              }
            }
          }
        }
      }
    }
  }
}
```

Additionally, require the returned fact keys to exactly equal the checkpoint’s registered keys. `absent` means visibly absent from a fully observable area. Anything obscured is `unknown`.

### Deterministic verdict engine

Implement `decide(observation, checkpoint, completedIds)` as a pure TypeScript function in Lambda. Evaluate in this order.

| Priority | Condition | Verdict / reason |
|---|---|---|
| 1 | Invalid JSON, unreviewed references, missing facts or inference timeout | `cant_compare / insufficient_evidence` |
| 2 | Either view unclear or frame confidence below 0.85 | `cant_compare / view_blocked`, `low_light`, `blurred` or `poor_view` |
| 3 | Required fact unknown, confidence below 0.85, or frames disagree on decisive facts | `cant_compare / uncertain` |
| 4 | Both frames show a forbidden later ingredient and a visibly absent prerequisite, each ≥0.90 | `looks_wrong / wrong_order` |
| 5 | Both show a required, normally visible ingredient absent at ≥0.90 | `looks_wrong / missing_ingredient` |
| 6 | State checkpoint matches all expected facts in both frames | `on_track / expected_state` |
| 7 | Both match Wait completely and contradict Now | `wait / wait_match` |
| 8 | Both match Now completely, contradict Wait, satisfy prerequisites and every decisive confidence is ≥0.95 | `now / now_match` |
| 9 | Everything else | `cant_compare / ambiguous` |

For skipped steps, use the learner’s explicitly recorded navigation history. An unconfirmed prerequisite blocks Now and prompts verification. Never claim a photograph proves someone skipped a previous action.

**False-Now protection**

- Require positive evidence of readiness and absence of the opposing cue.
- Never average a poor frame into a good result.
- Never use elapsed time to raise confidence.
- Never advance automatically.
- Treat confidence thresholds as initial engineering parameters. Bedrock’s self-reported confidence is uncalibrated.

### Sampling

| Situation | Behaviour |
|---|---|
| Camera running | Local brightness/framing checks at 1 Hz. |
| Learner says or taps Check | Capture two JPEGs, 1.5 seconds apart, maximum width 960 px. |
| Checkpoint active | Automatically prompt when appropriate. Zero background Bedrock calls for today. |
| Check outstanding | Disable duplicate requests. Timeout after 10 seconds. |
| Step changes or camera stops | Abort request and discard late results. |

Use a five-second cooldown between checks. Keep learner frames transient unless they explicitly choose **Show Amma**.

### Show Amma

The learner attaches a failed attempt. Amma watches it, records a short response and confirms **Play when the pan looks like this** against the matching Wait reference.

On the first matching Wait, play that reply instead of the generic Wait clip. Track playback using `(runId, cardId, replyId)`. A subsequent Wait uses ordinary guidance. A fresh run already at Now or an obstructed view never triggers the correction.

---

## 2. Timeline

Calculate durations from source-video time, independently of playback clip padding.

```ts
start = reviewedStart
     ?? linkedStepMarker
     ?? earliestCitedSegmentStart

end = reviewedEnd
   ?? nextActionStart
   ?? sourceDuration

durationSec = end - start
```

- Use the branch’s transcript segmentation rule of a pause exceeding 0.7 seconds or sentence-ending punctuation.
- Map each action to its cited segments. Fold terms, advice and explanations into their associated cooking action.
- Wait and Now markers annotate an action without splitting it.
- Preserve silence between actions when the footage is continuous.
- Reject negative, overlapping or out-of-range boundaries for family review.
- Store `timingSource: "marker" | "transcript" | "family"` and `continuous: boolean`.

Only show cooking-duration comparisons for continuous, reviewed footage. The 25-second V6 master is an edited teaching excerpt. Its three-second mixing shot cannot establish a real mixing duration.

### Stove display

> **Mix until every piece is coated**  
> Amma took about 12 min  
> You’ve been mixing for 8 min  
>  
> Say “check” when you’re ready.

Use `performance.now()` and accumulate active time per card, excluding pauses. Preserve elapsed time when navigating back.

Nudge once when:

```ts
elapsedSec >= Math.max(durationSec * 1.5, durationSec + 60)
```

“Amma usually finished around now. Shall we check the pan?”

Suppress nudges after Now, during playback and for unconfirmed durations. No countdown, expiry alarm or automatic completion.

---

## 3. Replicate — voice assistant

Start camera and voice by default following the user’s **Start cooking** gesture. Reuse `useCommandListener`, `useSpeaker` and `useCamera` from `memreplit/src/lib/`.

Use Web Speech `SpeechRecognition` or `webkitSpeechRecognition` with `en-IN`, plus `speechSynthesis` for app guidance. Play Amma’s actual recordings through HTML audio/video.

### State machine

| State | Behaviour |
|---|---|
| `idle` | Before start, paused, or microphone unavailable. |
| `listening` | Accept final recognition results and display recognised words. |
| `speaking` | Play one source clip or synthesized utterance. Recognition suspended. |
| `waiting_for_check` | Capture frames, announce “Checking your pan”, await Lambda. |

After playback, wait 400 ms before restarting recognition. Abort recognition before any assistant speech, source clip or reply. Cancel stale audio on navigation.

### Commands

| Command | Action |
|---|---|
| Next | Advance one action. Require confirmation before bypassing an unresolved important checkpoint. |
| Back | Return to the preceding action. |
| Repeat | Replay the current instruction and source clip. |
| Check | Run the current visual checkpoint. |
| Why | Play Amma’s cited explanation. |
| How much | Read the confirmed spoken quantity or preserve her conditional advice. |
| Pause | Stop playback, recognition, sampling and elapsed-time accumulation. Show Resume. |

Match normalized **whole commands**. Ignore interim results and duplicate commands within 1.2 seconds. The existing substring parser could incorrectly advance on “don’t go next.”

### Spoken guidance

| Event | Example |
|---|---|
| Step starts | “Step four. Grate the palm jaggery immediately after the chilli.” Then play her clip. |
| `on_track` | “That looks like Amma’s bowl at this step.” |
| `wait` | “Wait. Some pieces are still bare. Turn them over.” |
| `now` | “Now. The visible pieces look like Amma’s.” |
| `looks_wrong` | “I can’t see the mango pieces. Did you add them?” |
| `cant_compare` | “I can’t see enough of the bowl. Move the spoon and try again.” |
| Unknown amount | “Amma didn’t say how much. Here’s what she said.” |

Preserve the hotter-chilli condition and the immediate chilli → grated taati bellam sequence. Never invent a jaggery amount.

---

## 4. Create — capture UX

### Before recording

Show a live preview with a bowl outline and five checks.

- Tripod stable, away from flame and steam.
- Entire cooking surface inside the outline.
- Camera and microphone permissions granted.
- Adequate light and audible speech test.
- Enough recording capacity.

Prompt Amma to explain **what, why and how she knows when**.

### During recording

Keep the preview dominant. Show recording duration, microphone level, remaining capacity, Stop and three large marker buttons.

| Button | Meaning |
|---|---|
| Mark step | A new cooking action begins. |
| Mark Wait | Deliberately show what too early looks like. |
| Mark Now | Show the approved decision moment. |

Acknowledge each tap with a timestamp and Undo.

```json
[
  {"kind":"step","atSec":32.1},
  {"kind":"wait","atSec":48.4},
  {"kind":"now","atSec":65.8}
]
```

Reuse `useRecorder`. Record at 720p, targeting 2.5 Mbps, MP4 or WebM. Stop at 30 minutes or 480 MB, whichever comes first. Retain the server’s 500 MB hard limit and MOV upload support.

Timestamp markers from the monotonic recording clock. [MediaRecorder chunk intervals can drift](https://developer.mozilla.org/en-US/docs/Web/API/MediaRecorder/dataavailable_event). Verify markers against the normalized video in Review.

| Failure | Recovery |
|---|---|
| Permission denied | Explain site permissions and offer existing-video upload. |
| Brightness below 0.18 for three seconds | “Move the bowl towards the light.” |
| Speech-test RMS below 0.01 for three seconds | “Move closer and say one sentence again.” |
| Recording interrupted | Preserve available chunks and offer preview/download. |
| Upload fails | Retain the recording and markers locally for retry. |

In Review, confirm amounts only against cited speech. Label corrections `editedBy: "family"`.

---

## 5. Express API additions

Use the branch’s Express contract. Extend existing routes where possible. All paths below are relative to `/api/recipes`. Examples show abbreviated JSON responses.

| Method and path | Request | Response |
|---|---|---|
| `POST /` | Multipart `title`, `video`, `markers` JSON | `{"id":"avakaya","markerCount":3}` |
| `PUT /:id` | Existing full recipe with `markers`, `timeline`, card checkpoints and `If-Match` | `{"revision":2,"status":"ready"}` |
| `POST /:id/references` | `{"cardId":"c5","waitSec":22.5,"nowSec":24.7}` | `{"waitFrameId":"ref-w1","nowFrameId":"ref-n1","version":1}` |
| `POST /:id/check-pan` | Multipart `cardId`, `version`, `frameA`, `frameB`, `intervalMs`, `completedIds` | Check response below |
| `POST /:id/attempts` | Multipart `cardId`, `media`, optional `note` | `{"id":"a1","cardId":"c5","mediaId":"m1"}` |
| `POST /:id/attempts/:aid/replies` | Multipart `audio`, `when="wait"`, `version` | `{"id":"r1","attemptId":"a1","when":"wait","mediaId":"m2"}` |
| `GET /:id/media/:mediaId` | None | `{"url":"<presigned>","expiresIn":600}` |

Extend existing `GET /:id` with markers, timeline, references, attempts and replies. Keep `/video` for full-source playback.

```json
{
  "verdict": "wait",
  "reason": "wait_match",
  "confidence": 0.93,
  "replyId": "r1",
  "requestId": "req-82f",
  "latencyMs": 1840
}
```

Include validated observations in Evidence. Return `200` for valid comparison refusals. Use `400`, `409`, `413` and `503` for request, revision, size and service failures.

```json
{"error":"invalid_marker","message":"Wait must precede Now."}
```

Every response carries `X-Request-ID` and `X-Response-Time`. Propagate IDs to CloudWatch. Use private S3 objects, recipe-scoped media IDs, short-lived laptop credentials and least-privilege Lambda roles.

Update `api/types.ts` **and** `api/validate.ts`. The current validator silently converts both new verdicts to `cant_compare`.

## 6. Eight stove-screen details

1. **64–80 px verdict** — WAIT, NOW or CHECK AGAIN.
2. **36–44 px instruction** — one action, maximum two lines.
3. **Permanent Repeat · Check · Next controls** — minimum 64 px touch targets.
4. **Large framing outline** — live camera occupies roughly half the screen.
5. **Guntur Chilli palette** — ivory background, dark ink, amber Wait and green Now with text and icons.
6. **Visible microphone state** — Listening, Speaking, Checking or Paused.
7. **Quiet elapsed-time display** — tabular numerals, no countdown animation.
8. **Distraction-free kitchen mode** — screen wake lock where available, obvious camera stop, no WebGL or evidence panels.

## 7. Risks and fallbacks

- **Unreliable vision** → Test in another kitchen. Require ≥3/4 clear checks correct, zero premature Now and 2/2 blocked refusals. Otherwise show manual comparison.
- **Insufficient V6 references** → Record a separate checkpoint or demonstrate source replay. Label generated footage and voices.
- **Browser speech incompatibility** → Keep oversized controls and typed input. [Speech recognition support varies](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition) and may require network access.
- **Phone camera unavailable over LAN HTTP** → Serve through [HTTPS or localhost](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia).
- **Short bilingual recording** → Try supported English if necessary. [Amazon Transcribe recommends 30 seconds of speech](https://docs.aws.amazon.com/transcribe/latest/dg/lang-id-batch.html).
- **AWS latency or deployment failure** → Keep a genuinely processed recipe available. The local doctor reports AWS CLI missing.
- **Misleading readiness** → Describe visual similarity only. Never certify food safety, heat, taste or preservation.

**Final-day priority:** Perfect one reviewed Wait/Now checkpoint, one matching Amma reply, exact source replay and the honest quantity refusal. The thresholds are proposed starting values and remain unverified against real footage. No repository files were changed.