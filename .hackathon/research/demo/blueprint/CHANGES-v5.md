# What changed in v5

*Sat 19 Dec 2026.*

## How v5 was made
1. Claude wrote a draft fixing everything in [RECHECK-v4.md](RECHECK-v4.md). It's kept as [BLUEPRINT-v5-draft.md](BLUEPRINT-v5-draft.md).
2. Codex (Agent Hub job #19, in an isolated folder with only your MD, your PDF, the reference, the recheck and the draft) audited that draft against the recheck, rewrote it as the filming copy, and checked the speaking pace in every row. Full output: `agent-hub/work/v5-codex/SCRIPT-v5-final-codex.md`.
3. Claude merged the two into [BLUEPRINT-v5.md](BLUEPRINT-v5.md). Codex's structure is the base, with your own lines put back where Codex had paraphrased them.

## How well the draft fixed the recheck (Codex's audit)
Of the 22 critical and major problems: **8 fixed, 12 partly fixed, 2 not fixed.**

**Not fixed in the draft:**
- the upload, processing and card list were squeezed into 4 s;
- the chilli replay, holding back, the secret and the match cut were squeezed into 9 s.

**New problems the draft introduced:**
- The subtitle silently added "mustard powder" to "Idi aavapindi". Dadi now says it in the recording.
- The draft called a six-clip assembly "one continuous video". It's now described as one edited file.
- The AWS narration was 42 words in 18 s. It's now 29–30 words over three readable holds.

v5 now fixes all of these.

## Scorecard (Codex's estimate, if the real footage and run exist)
| Criterion | v4 | v5 draft | v5 final |
|---|---|---|---|
| Idea & impact | 8 | 8 | 9 |
| Use of AWS | 5 | 6 | 8 |
| Design & usability | 6 | 7 | 9 |
| Execution | 5 | 6 | 8 |
| Demo video | 7 | 8 | 9 |
| **Total** | **31** | **35** | **43 / 50** |

Codex would withhold the AWS and execution gains if the team can't show the linked run.

## The main changes from v4
| v4 | v5 | Why |
|---|---|---|
| No product promise until 2:11 | 0:34: "Some recipes aren't written in grams. Introducing Andaaz Se. Dadi's cooking video becomes a recipe you can follow, step by step." | Your MD's lines, plus what the app makes |
| No visit | 0:04: her bag at the door, a hug, *Dadi's home* | Your PDF: she comes from far |
| The "Andaaz se" moment in 9 s | 12 s: the pen waits, "Andaajugaa…", a beat, "Andaaz se, beta." Both subtitled "By feel" | It was the most crammed beat |
| A fake Record viewfinder | Upload route only; the phone's screen stays away from the camera | Honesty |
| "Idi aavapindi." | "Idi aavapindi. Mustard powder." | Dadi supplies the meaning, so the app can replay it |
| The secret had no fallback | A Sunday 10:00 IST cut-off. If it's missing, use the family's real coating cue and remove every mention of a secret. | It can't be invented |
| Weight from nowhere | A real scale reading, or Dadi's dryness check instead | No generated digits |
| Cards in 4-second taps | 27 s: submit, the saved result, the list held for 4 s, then 5 + 5 + 8 s matches | Your "avoid rapid text" rule |
| "Oh, that's when!" over the clip | Dadi's clip plays alone | Protect the evidence |
| Why not call Dadi? | Her hands are in the bowl; she asks the app out loud. If there's no voice: clean hands and a typed question. If the assistant can't be grounded: she opens the card herself. | Your voice-assistant feature, honestly |
| "Use less" with no baseline | The bowl level is shown before and after the pour | You can see the decision |
| Two endings (the call) | Ends on your line, "I did it. Just like Dadi's." The call with "Andaaz se, Dadi!" is cut. | One payoff; it also removes the "why not just call" question |
| AWS: 5 quick placeholder views | 3 readable holds from the same run: the service's job, the transcript line with its language and timestamp, then the card's source mapping and the same card in the app | Proof a judge can read |
| Mom and YouTube in 3–4 s | Optional and only if built: 6 s or 7 s each, use one | Enough time to prove them |

## Where the merge differs from Codex
- **Your request line is restored** (Codex had shortened it): "Dadi, whenever I eat Andhra food in Mumbai, I miss your Avakaya. No bottle tastes like yours. Teach me your recipe." The only cut is "I buy", for pace.
- **"Some recipes aren't written in grams" is restored** before "Introducing Andaaz Se". "They're passed down through experience" is cut: there isn't time for it at a readable pace.
- **To fit 2:45:** the mango and aavapindi cards are 5 s each (Codex had 6), and the saved-recipe line is 1 s shorter.
- **The base is 2:45** (Codex had 2:44), with one optional extra allowed (2:51 or 2:52), not both.

## Update: the secret ingredient and all-AI footage
- **The secret ingredient is *taati bellam* (తాటి బెల్లం, palm jaggery)**, from the team lead.
  - G points to the dark block at 0:31.
  - Dadi says "Ippudu taati bellam." → *Now, the palm jaggery.* at its step (1:03).
  - Its card pays off at 1:31.
  - It's in the props list.
  - **The family still confirms:** how it's prepared (grated or crushed) and which step it goes in at. No amount is ever shown or said.
- **All story and cooking footage is generated with Seedance via Higgsfield; nothing is filmed.**
  - The "real scale insert" is now a generated scale with its display turned away, or the real number added in post.
  - The notebook pages are generated blank, with the handwriting added in post.
  - The app screens and AWS views stay as real screen recordings: that's the honesty rule.

- **Confirmed:** the taati bellam is **grated** and goes in **right after the chilli**. The script order already matched this: the chilli check comes at 0:56–1:03, then the taati bellam cue at 1:03–1:12. In Mumbai, the chilli decision at 2:03 is followed by the taati bellam at 2:06.
- **Confirmed:** the mango weight is **1 kg**. G's line is "That's one kilo of mango." and the card shows 1 kg.
