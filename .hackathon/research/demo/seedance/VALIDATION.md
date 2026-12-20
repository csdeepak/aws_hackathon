# Validation of the Seedance pack

**Current status:** final after four passes (Codex, Claude reviewer, Codex, Codex Astra 6.3 Ultra audit). Newest first.

*Sat 19 Dec 2026.*

**Who checked it:**
- **Codex** (Agent Hub job #22) began the frame-by-frame check and flagged two errors before it hit its usage limit.
- **Claude** finished the check and applied every fix to [SEEDANCE-PACK.md](SEEDANCE-PACK.md).

## Fourth pass · Codex Astra 6.3 Ultra full audit (job #23) · final

Verdict: **safe after these fixes**. It changed 158 lines: 18 blocker, 88 major and 52 minor. Full audit, with a line-by-line replacement register and web sources: [AUDIT-codex-ultra.md](AUDIT-codex-ultra.md). The pack is now [SEEDANCE-PACK.md](SEEDANCE-PACK.md), with the same 637 lines.

- **Reference tags (blocker).** Higgsfield's prompts name each uploaded image as `@Image 1`, `@Image 2`, and so on. All six prompts now use bound @Image tags instead of plain "Image 1". I confirmed this on the [Higgsfield Seedance help page](https://higgsfield.ai/creator-hub/help-center/ai-models/how-do-i-use-seedance).
- **Images, not sheets (blocker).** Seedance 2.5 takes up to 30 images per generation, so attach 6 / 5 / 6 individual 16:9 stills. The two-panel sheets are dropped, because an 8:9 sheet can turn the video into a panel layout.
- **Direct 1080p (blocker).** The public pages bill a draft and its final render separately, so render each video once at 1080p.
- **Labelled shots.** Every shot is now "Shot N | time | … Hard cut." Shot 2 in Mumbai starts with the spoon already in the chilli, its handle leading to an unseen grip. The jaggery comes from an unseen tipped cup, so nothing falls from nowhere.
- **Camera layout.** Some marks are fixed so each crop can physically fit its subjects: the notebook page with the tray, both cups in the I02/I03 crops, and the 30 mm bowl.
- **Sides and the bible.** The mole, nose stud and pallu sides are written as screen sides. The jars, cups, spoons and light temperatures are now named the same way everywhere.
- **Manual checklist.** A release checklist covers before any video, before the two story videos, and before delivery.

**My additions from the same help page:** Seedance 2.5 needs a **Pro or Plus plan or above**. Higgsfield **Elements** can keep a character consistent across separate generations; this is optional, and only if it changes no @Image binding.

**Still unconfirmed:** the prompt length limit (not published) and whether the web Seedance has a prompt-enhancer toggle. Check both in the box before pressing Generate.

## Third pass · Codex (Agent Hub job #22, run 24) · final

Codex validated the reviewed pack and wrote the final version, now [SEEDANCE-PACK.md](SEEDANCE-PACK.md). It found 4 blockers, 10 major and 5 minor issues and fixed all of them. Full log: [VALIDATION-codex.md](VALIDATION-codex.md). It kept the Claude reviewer's G3 story order, spoon timing and frame numbers. The main changes:

- **Shorter prompts.** The full prompts are now about 2,500–3,000 characters (down from 4,000–4,800). The compact versions are about 1,800–1,900. Both versions of each prompt now use the same timing rows and the same avoid list.
- **Lens fix.** A 36 mm lens 60 cm above the bowl would make it fill the whole frame, not the planned 84%. Both overheads are now about 30 mm.
- **Edit rules locked.** The spoon bridge is always 1 s of G2 and then 2 s of G3. The chilli trim must keep the last moving grain and the first real flake. Each event has frame bounds to check against.
- **No circular rescue.** The cooking input uses G2 footage only, never G3.
- **Draft defaults to a direct 1080p render.** Use a draft only if preview and final together cost one video. A failed job is resubmitted only if it was not charged.
- **A gate before G1 and G3.** Prove the real app and AWS run on the G2 input first.
- **Other G1 fixes.** Dadi's hands stay hidden in saree folds; the pen rests, it doesn't float; the phone shows only its back.

**My one addition:** "chocolate" is back in both G3 avoid lists, so the Mumbai jaggery can't read as chocolate. Codex had dropped it.

## Second pass · isolated Claude reviewer (19 Dec, evening)

An isolated Claude reviewer re-checked the whole pack from scratch: 1 blocker, 6 major, 12 minor. Full report: [REVIEW-claude.md](REVIEW-claude.md). All fixes are now in [SEEDANCE-PACK.md](SEEDANCE-PACK.md). I re-checked the main ones myself:

| Severity | Problem | Fix |
|---|---|---|
| Blocker | No backup if the prompt box cuts a ~4,000-character prompt; the avoid list is last | A compact version (~1,900–2,000 characters) sits under each prompt, with a rule for when to use it |
| Major | G2's spoon is moving at four o'clock, but G3's started from rest there: a hitch at the match cut, used twice | Both spoons start at twelve and turn at one third of a circle per second. G2 passes four at 27.5, G3 at 19.0. G3 is kept 19.00–21.00 |
| Major | S01 and M05 (two near-identical table portraits) were back to back in G3, the likeliest place for a morph | G3 is now in story order: S01, M01–M04, M05, M06. Images, timings and frame checks are recomputed |
| Major | Sub-second marks with no plan for misses | Events in halves and in order, plus trim rules anchored to the real frames, with tolerances |
| Major | "Left" read as screen left, so the nose stud, mole and glance could flip | "Her own left (screen right)" in the stills; "exactly as in Image N" in the videos |
| Major | The Mumbai match stills were made before G2 existed | Rebuild R16 and R17 from G2's real frames before G3; check R05 and R08 against G2 before G1 |
| Major | No day-of operator card | Added to §7: settings, enhancers off, download the original, log its length and frame rate, failed-job rule |

**What I recomputed:**
- G3 windows tile 0–30.
- Frame checks: M02 → M03 is G3 frame 317 → 348; I06 → M04 is G2 frame 659 → G3 frame 456 (19.0 s).
- The conform rows for S01, M01–M06 and the reprise match the new G3 timings, and the film frame numbers are unchanged.

**Still unconfirmed:** the Higgsfield prompt length, 6 reference images per video, and whether a draft costs a video. The family check of the stone-cut mango still is now a hard gate before G2.

## First pass · fixes applied
| Severity | Where | Problem | Fix |
|---|---|---|---|
| Blocker (Codex) | G1, S08, 24–30 s | The tripod reveal slid until 29.5 s, but the edit keeps only 24.5–28.5. The reveal would have been cut off. | The slide now finishes at 28.0, then holds still to 30. |
| Blocker (Codex) | G3, M01, 13–17 s | "Phone face-down" would put the screen down and the cameras up: the wrong way round, and a screen-reveal risk. | Screen faces the ceiling, rear cameras aim down; only the back and underside are seen. |
| Major | G3, M02 | The keep window ended 0.75 s after the pour stopped, so the chilli left in the cup (G's decision) barely showed. | Keep is now 18.25–20.25: the pour ends, then 1.5 s of red left in the cup. The frame check and conform row are updated. |
| Major | G2, I04 | Quarter-second marks ("stop at 20.125") are finer than Seedance follows. | Rounded to "about 18.3" and "by about 20.2". The edit trims handle the rest. |
| Minor | Day-of checks | Nothing said to confirm the reference-image count or the prompt length. | Added: one generation must take 6 reference images, and each prompt must fit to its last line. |

## Checks that passed
- **Every v6 shot is covered exactly once.** S01–S08, I01–I06 and M01–M06 make 20 IDs: 19 in video, plus S06 as the R06 still. That's 66 usable seconds of motion.
- **Each prompt's shot windows tile 0–30 s exactly:**

  | Prompt | Shots |
  |---|---|
  | G1 | 6 |
  | G2 | 6 |
  | G3 | 7 |

- **The film conform table runs 0:00–2:45** in 47 rows, with no gaps.
- **G1 is the Andhra home only:**
  - no phone or tripod before S08 at 24 s;
  - faces only in S02 and S07, and both are silent.
- **G3 is Mumbai only:**
  - cool light for S01, warm for everything after;
  - faces only in S01 and M05, and both are silent.
- **The spoon match cuts on the same pose in both kitchens:** four o'clock at G2 27.5 s and at G3 25.0 s.
- **The order of the cooking is the same in both kitchens:** grated taati bellam lands straight on the red chilli, in G2 (I04 → I05) and in G3 (M02 → M03).
- **The rules hold in all three prompts:**
  - audio off;
  - no lip movement on any Telugu or Hindi line;
  - no hands on the food;
  - no text, digits or logos, and no phone screen;
  - stone-cut mango with its shell;
  - no amounts on screen; the only one is G's spoken 1 kg.

## Not yet verified
- **Your Higgsfield plan:**
  - whether the reference stills are free;
  - whether a 480p draft uses up one of your 3 videos;
  - whether a generation takes 6 reference images;
  - the prompt-length limit.
- **A second full Codex pass** on the whole pack, once Codex's usage resets.
