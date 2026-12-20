# Andaaz Se · demo v1 → v2 critique

How this was checked: v1 (`demo-v1/Andaaz-Se-MemReplit-demo-v1.mp4`, 145.0 s) was sampled at one frame per second across the whole film, with denser frame checks at cuts and on suspicious takes (contact sheets in `contact-sheets/`). Audio was checked by measurement (EBU R128 loudness, silence detection, every speech window from the mix log) and by reading the voice scripts. **I cannot listen to audio**, so pronunciation and delivery notes are based on the scripts, speeds and edits, not on hearing them. Treat those as items to ear-check.

## What v1 already gets right (kept)

The story skeleton follows the brief and stays:

- **Pain in the first second.** "Dadi… no bottle I buy tastes like yours" over G alone in Mumbai with a shop bottle.
- **Humour that motivates the recording.** "What's this, a film shoot?" / "Just keep talking, Dadi."
- **The answer is withheld.** The input cuts away right after "What if mine's hotter?". Dadi's answer is first heard at 1:36, after the retrieval.
- **Question before answer, and Dadi's own voice as the payoff.** 1:17 question → 1:36 Dadi's original line → 1:39 the cup tips back with chilli left in it.
- **No taste claim.** The ending stays on "I never did fill in that blank / But now I know when to stop", with the blank notebook callback and Dadi's smile.
- **Timing and score.** The score (`score.py`) is cued to this structure: silence from 1:14 to 1:41 gives Dadi's advice room, then the music resolves as the cup tips back. v2 keeps every cue.
- **Loudness.** v1 measured −16.6 LUFS integrated, true peak −2.7 dBTP, LRA 4.7. That's already close to target.

## Problems found in v1, with fixes

| v1 time | What is visible / audible | Why it fails | v2 fix |
|---|---|---|---|
| 0:04.0–0:05.8 | Dadi in the doorway from `regen/r2-S02a` frames 50–94; her lips part and teeth show from about frame 69 | Silent character visibly mouthing; breaks the no-lip-movement rule | `S02n`: slow push-in on her closed-smile frame, Veo mark kept |
| 0:13–0:15 | `S07` frames 58–106 | Outside the window validated as a silent smile | `S07` 12–60 |
| 0:09–0:13, 2:14 | Notebook push (old render) | The tight crop cut off the still's ✦ provenance mark | Re-rendered `r06/`: every frame keeps the corner mark; before the S07 cutaway the secret line isn't written and the jaggery is covered with wood |
| 0:39–0:43 | "Her steps" slot shows G's **blank notebook** | Not app content and not the recipe; reads as a random insert | `I02` mustard bowl. It also sets up "which one was aavapindi" ten seconds later |
| 1:07–1:12 | `M01b` from frame 40, mid-gesture | Opens mid-action; the reach and scoop are lost | `M01b` 0–120: she reaches, scoops the chilli, lifts the spoon |
| 1:12–1:16.5 | "Back in Mumbai / Saved recipes" slot shows **the notebook from Dadi's home** | Wrong location right after the Mumbai title; the biggest continuity break | `I01`: Dadi's recipe video, the item she reopens |
| 1:16.5–1:23 | "Ask Dadi" shows `M01b` again from frame 20 | The same footage seen 5 s earlier: a visible repeat | `M01b-hold`: the end of the take, where she hesitates with the loaded spoon, stretched to fit. She is waiting to ask |
| 1:23–1:30.5 | "Her answer" shows **the notebook again** for 7.5 s | Unrelated and static; dead air before the payoff | `I03-r3b` 12–192: the spoon lifts out of Dadi's chilli cup, where the answer comes from |
| 1:30.5–1:36.5 | "Her words" plays `I03-r3b` from frame 1 | The same clip reappears in W06: a duplicate | The input at 9.0–15.0 s, the passage the citation points to |
| 1:39.25–1:42 | `M02a` 55–121 | Starts mid-pour, before the decision reads | `M02a` 60–126: last grains fall, the cup tips back and the kept chilli is clearly visible |
| 1:45–2:10 | AWS narration: three long lines played at **1.145–1.205× speed** with words spliced out | Rushed, robotic, advertising tone; captions run behind | Six short lines, one per slot, at natural speed (`voice/w01–w06`), captions timed to them |
| 1:48–1:52 | "Transcribe / chilli passage" slot shows the **jaggery** pour | Picture contradicts the label | The input's chilli passage (spoon from the chilli cup) |
| 1:56–2:01 | "Lambda / clip range" shows `I06` frames 47–167 | Runs past the validated window (132); mixing has no link to "clip range" | The input at 15–20 s: chilli then jaggery, the range a card links to |
| 2:01–2:06 | "A question" slot reuses `M01b`, the third use of the Mumbai spoon shot | Repeat; reads as filler | The input at 7.5 s: the original "What if mine's hotter?" moment, the question the answer comes from |
| 2:06–2:10 | v1 narration: "she can **always** go back and hear what Dadi actually said" | Not true: a replay exists only when the answer cites a card (`PRODUCT-TRUTH.md`) | "And one tap plays what Dadi actually said." Every v2 AWS line was checked against the `app-demo` branch code |
| 2:06–2:10 | "Back to Dadi" uses `I03-r3b` again | Third use of the same clip | The input at 9.5–13.5 s: the still cup at Dadi's advice |
| 1:52–1:56 | "Bedrock" slot uses `I02` frames 76–163 | Past the validated window | `I02` 12–99 |
| 2:11.5–2:14 | `M05` frames 3–69: G's lips part and teeth show from about frame 40, under her voice-over "I never did fill in that blank" | Reads as her mouthing the line | The "Later" plate (M06) runs 1.25 s longer; G's shot is now frames 0–36 (closed lips, checked in mouth close-ups) |
| 2:17–2:19 | `S07` frames 3–51 | Nearly the same smile as 0:13 | `S07` 144–192, a later smile for the callback |
| 0:25 | "…saved it in Memreplit" | That spelling invites "mem-REP-lit" | The alternate take recorded as "Memm Replit" (`save_b`). **Ear-check** |
| Subtitles | Several captions linger 0.6–0.9 s after speech ends | Distracting on a fast cut | Ends pulled to the speech (≤ 0.45 s tail) |

## What is still weak in v2 (honest)

1. **The voices are still synthetic** (edge-tts: Neerja Expressive for G, Shruti for Dadi, Prabhat for the narrator). Rewriting and natural pacing help, but this is the biggest remaining weakness a jury will notice. The best upgrade costs no credits: record G's and the narrator's lines yourself or with a friend, reading `SCREENPLAY.md` against the picture (Dadi's Telugu could be a family member). The mixer takes any WAV of the same name in `voice/`.
2. **Thirteen app slots and six AWS slots are still placeholders.** A jury will judge the product on these recordings. `RECORDING-GUIDE.md` lists exactly what to capture against the real backend.
3. **The ask moment is a panel, not a scene.** We never see G pick up her phone in Mumbai. One regenerated shot would fix that (`REGEN-WISHLIST.md`, item 1).
4. **The "Her answer" wait (1:23–1:30)** runs 7.5 s. It's kept because the score and the found line are cued to it, but the real screen recording should show the app actually working (the real wait, then the answer), not a static screen.
5. **Not ear-checked:** pronunciation of MemReplit, aavapindi and Avakaya, and the Telugu lines (a Telugu speaker should listen).
