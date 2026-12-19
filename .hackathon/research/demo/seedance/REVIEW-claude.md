# Review of the Seedance pack

*Sat 19 Dec 2026. An independent, strict review of [SEEDANCE-PACK.md](SEEDANCE-PACK.md) against [SCRIPT-v6.md](../blueprint/BLUEPRINT-v6.md), [INTENT.md](../INTENT.md), [TEAM-LEAD-SCRIPT.md](../blueprint/BLUEPRINT-v1.md), [AVAKAYA-REFERENCE.md](../AVAKAYA-REFERENCE.md) and [VALIDATION-so-far.md](VALIDATION.md). Every fix below is applied in [SEEDANCE-PACK-reviewed.md](SEEDANCE-PACK.md).*

**Counts:** 1 blocker · 6 major · 12 minor.

## What I recomputed and found correct

I recomputed all of these independently, and no change was needed:

- **Coverage.** All 20 v6 IDs are covered exactly once: 19 in video, plus S06 as the R06 still.
  - Usable seconds: G1 23, G2 25 and G3 18, which is 66 s of motion.
  - With S06's 5 s, that makes 71 s. This equals v6's 32 S + 25 I + 14 M.
  - Handles: 7 + 5 + 12 = 24 s.
- **Tiling.** All three prompts tile 0–30 s, with 6, 6 and 7 windows.
- **Conform table.** It has 47 rows from 0:00 to 2:45 with no gap or overlap. The film-time uses match the v6 timed copy, including:
  - S07 at 0:29–0:31, after “Andaaz se, beta” at 0:27–0:28.5;
  - the 2 + 3 mustard replay and the 2 + 1 + 5 secret replay;
  - the 3 s spoon nest used twice.
- **Input file.** It is 25 s, and every voice interval matches the v6 pace column:
  - G2 ↔ file offset 0.50, 1.50, 2.50, 3.25, 3.75 and 4.50 s;
  - the I03 replay is file 9.50–15.00 ↔ G2 12.00–17.50;
  - the I04 replay is file 16–17 ↔ G2 19.25–20.25.
- **24 fps frame checks.** All are correct for the original timings:
  - I04 → I05 is G2 485 → 498, skipping 486–497, and upload 407 → 408;
  - M02 → M03 is film 3071 → 3072;
  - the matches are film 3143 → 3144 and 3863 → 3864;
  - the pen hold is 72 frames, a master is 720 frames, the upload 600 frames, and the film has 3,960 frames ending on frame 3,959.
- **Spoon geometry.** On a 16:9 frame with the bowl at 84 % of the height, twelve at (50,28) gives r = 22 % H. Four o'clock is then (50 + 0.866·22·9/16, 50 + 11) = (60.7, 61). The pack's (61,61) and (39,61) are right.
- **Rules.**
  - No face appears on any Telugu or Hindi line.
  - No hands touch food.
  - No readable text, digits, logos or phone screen is generated.
  - Grated taati bellam lands straight on the red in both kitchens.
  - The only amount is G's spoken 1 kg.
  - Audio is off in all three prompts.
  - No app or AWS screen is generated.

The problems are in feasibility, in the G2 → G3 match, in the G3 shot order and in day-of operation. The arithmetic is sound.

---

## Blocker

### B1 · No fallback if the prompt box truncates
- **Where:** “Before anyone spends a video”, item 3 (“the prompt box takes each prompt **to its last line**”), and §6, all three fences.
- **Why it matters:**
  - The fences are 3,575 (G2), 3,782 (G1) and 4,076 (G3) characters, and the box's limit is unverified.
  - The pack tells the operator to check for truncation but gives nothing to paste if the check fails. The operator would be rewriting a 30 s, six-shot prompt under deadline.
  - The avoid list sits last, so a silent truncation drops exactly the bans (faces, hands, text, phone screen) that protect the video.
- **Fix (applied):**
  - Item 3 now reads: “The full prompts are about 3,600–4,100 characters. If the box will not take one whole, paste its **compact version** (about 2,000 characters, directly below each prompt in §6) instead. Never let the box cut the end, because the avoid list is last. Turn off any prompt enhancer, auto-prompt, style preset or camera-motion preset the box offers.”
  - §6 gains three compact versions: G1 1,873, G2 1,942 and G3 2,030 characters. Each keeps the same shots, cut times, image numbers, actions and avoid list, without the cm, K and percent numbers the model doesn't use. The intro now reads: “Paste the compact version **only** if the box will not take the full prompt through its last line. Never paste both, and never edit either on the day.”

## Major

### M1 · G3's spoon restarts from rest at the match cut, which is used twice
- **Where:** G3 fence, 24.5–30.0 s: “A broad steel spoon head already rests at four o'clock … Hold to 25.0. Continue clockwise …”. Also the §8 frame check: “Spoon passes four o'clock without a second start”.
- **Why it matters:**
  - G2's spoon is moving as it passes four at 27.5. G3's spoon starts from a hold at four at 25.0.
  - The cut at film 2:11 (and again at 2:41) is therefore moving → starting from rest, which is exactly the “second start” the frame check says won't happen.
  - It also contradicts §3 (“Start at twelve … cross four at +1 s”) and asks Seedance to begin a motion mid-arc from a held pose, which models do badly.
- **Fix (applied):** G3's spoon now makes the same full turn as G2.
  - New prompt text: “A broad steel spoon head already rests at twelve o'clock on the red-and-brown patch just inside the far rim … Hold still for half a second. Then make ONE slow clockwise fold at an even pace, about one second per third of the circle: four o'clock as in Image 5 (61 percent across and down), then eight, then back to twelve.”
  - The keep is four → twelve.
  - §3 now reads: “G's spoon makes the **same full turn from twelve** at the same pace, so both masters pass four o'clock while moving. The edit keeps only G's last two seconds.”
  - The frame check now reads “Both spoons are moving as they pass four o'clock, so there is no second start.”

### M2 · G3 puts two near-identical table portraits back to back across a hard cut
- **Where:** G3 order S01 (0–6) → M05 (6–9): “Hard match to Image 2: the same 50 mm mark, face, hair, plate, table and window, now warm …”. Also the note “The source order deliberately pairs the two table portraits.”
- **Why it matters:**
  - Identical framing across a cut is the likeliest place for a multi-shot generation to morph or dissolve instead of cutting: the kurta turns terracotta, the light warms and the bottle melts into the jar.
  - The pack's own risk register rates “a dissolve eats a cut” High. A morph here ruins S01 (the film's first shot) and M05 (the payoff) at once.
  - Pairing gains nothing: identity comes from the references, not from adjacency.
- **Fix (applied):** G3 is reordered into story order, S01 → M01 → M02 → M03 → M04 → M05 → M06. The two portraits are now 17 s apart, and the still-life M06 takes the last seconds, where generations degrade most and where R18 is a ready rescue.
  - **Images:** 1 R01 · 2 R14 · 3 R15 · 4 R16 · 5 R17 · 6 R18.
  - **New windows and keeps:**

    | Shot | Window | Keep |
    |---|---|---|
    | S01 | 0–6 | 1.00–5.00 |
    | M01 | 6–10 | 6.50–9.50 |
    | M02 | 10–14 | 11.25–13.25 |
    | M03 | 14–17.5 | 14.50–16.50 |
    | M04 | 17.5–23 | 19.00–21.00 |
    | M05 | 23–26 | 23.50–25.50 |
    | M06 | 26–30 | 26.50–29.50 |

  - **Updated everywhere:** the §1 header and ledger, the attachment table, the G3 fence (full text in the reviewed pack), the avoid list (“faces except in the first and sixth shots”), every risk-register image number, the frame checks and the conform rows.
  - **Recomputed frames:** M02 → M03 is now **G3 317 → 348** (13.25 × 24 − 1 and 14.5 × 24), and I06 → M04 is now **G2 659 → G3 456** (19.0 × 24). Film frames are unchanged: 3071 → 3072, 3143 → 3144 and 3863 → 3864. Usable 18 s and handles 12 s are unchanged.

### M3 · Sub-second event marks, with no rule for when the model misses them
- **Where:**
  - G2 18.0–26.0: “From about 18.3 … stop by about 20.2”, “Through 20.75 keep the matching clean frame. At 20.75 start …”, “settle by 24.5”.
  - G3: “stops by 18.75”, “From 21.5”, “Hold to 25.0 … 26.0 … 27.0”.
  - §1: “Treat these as target windows” (no rule given).
- **Why it matters:**
  - Seedance does not honour quarter-second marks.
  - I04 and I05 have only 0.25 s pads, and the conform hard-codes 18.25–20.25 and 20.75–25.75. If the red stops at 19.8 or the flakes start at 21.1, nothing tells the editor whether the take is still usable, so a good take could be judged unusable or cut wrongly.
- **Fix (applied):**
  - The prompts now describe events by halves and by order instead of decimal marks:
    - G2 I04: “It opens on clean bare fruit with no red on it yet. Almost at once a thin stream … lands on the pale wedges for about two seconds, then thins and stops just before 20.5.”
    - G2 I05: “The red rests motionless for only a brief moment, well under half a second. Then fine grated taati bellam … falls DIRECTLY onto the red …”
    - G3 M02: “In the first half of the shot the cup tilts, a thin brick-red stream falls for about one second … For the whole second half the cup stays upright and still with a clear bank of red remaining INSIDE it.”
    - G3 M03: “About half a second in, fine grated taati bellam …”
  - §1 gains **event-anchored trims**, with tolerances computed from the windows:
    - **I04/I05:** cut C ≥ 20.25 and restart C′ ≤ 20.75. The red stop works anywhere from about 18.5 to 20.75, and the first flake from 20.25 to about 21.25. Red still falling when the first flake appears is a Stop.
    - **M02:** keep from the stream end S − 0.50 to S + 1.50. S works from 10.75 to 12.25.
    - **M03:** keep from the first flake Fs to Fs + 2.00. Fs works from 14.25 to 15.25.
    - **Spoon:** the nest is G2 T4 − 1 → T4, then G3 T4′ → T4′ + 2, split 0.75 / 2.25 if T4 < 27.25.
  - The Draft gate, critical joins and frame-check intro now point at this rule. The §8 numbers are labelled targets.

### M4 · Jewellery, mole and eyeline sides are ambiguous to the models
- **Where:** §2 (“Left and right on a person are anatomical”). This convention isn't carried into the prompts:
  - R01 “high left cheek mole … left part and right temple wisp”;
  - R02 “tiny left nostril gold stud … border … over left shoulder”;
  - R07 “left nose stud … on her left shoulder. Eyes down-left”;
  - R18 “left cheek mole … right temple wisp”;
  - G1 0–4 s “tiny gold left nose stud … over her left shoulder”;
  - G1 21–24 s “glances down-left”;
  - G3 0–6 s “a small mole high on her left cheek”.
- **Why it matters:**
  - Image and video models read a bare “left” as screen left.
  - If R02 renders the stud on screen left (her right), the G1 text and the image disagree, and the stud or pallu can flip between S02 and S07. The same goes for G's mole between S01 and M05.
  - “Down-left” is also the wrong screen direction. The book lies to G's right, which is screen right in S07.
- **Fix (applied):**
  - §2 adds: “Image and video models read a bare ‘left’ as screen left. So every still prompt that names a side on a face or body says it both ways … Video prompts never name a side on a person; they say ‘exactly as in Image N’. After R01 and R02 are approved, record the observed screen side …”
  - **R01:** “a small dark mole high on her own left cheek (screen right as she faces us) … parted on her own left, one short curved wisp at her own right temple (screen left).”
  - **R02:** “a tiny gold stud in her own left nostril (screen right as she faces us) … pallu over her own left shoulder (screen right).”
  - **R07:** the same wording, plus “both exactly as in the doorway frame. Eyes lowered to the near tabletop, slightly to frame right.”
  - **R18:** “the cheek mole, part and temple wisp on exactly the same screen sides as the first portrait.”
  - **G1 0–4 s:** “nose stud and pallu on exactly the sides shown in Image 1.”
  - **G1 21–24 s:** “lowers her eyes toward the near tabletop, slightly to frame right … Nose stud and saree edge exactly as in Image 2.”
  - **G3 0–6 s:** “the small cheek mole, part and temple wisp exactly where Image 1 shows them.”
  - The §3 S07 bullet and the lens table are updated to match.

### M5 · The G3 match stills are made before G2 exists
- **Where:** §5 R16 (R15 + R11) and R17 (R12 + R14 + R16). The attachment-table note “Compare R17 with G2's actual four-o'clock frame”. The note “align R17 … with a small crop”.
- **Why it matters:**
  - The M03 texture and the M04 spoon pose must match what G2 **actually** rendered, not R11 and R12.
  - If G2 drifts slightly (a different flake size, a spoon a few percent off), G3 is generated against stale references, and a crop can't fix a different spoon angle.
  - Stills are planned outside the three videos, so rebuilding them is free insurance.
  - The same applies to R05 and R08 (G1), which must show G2's real cups and vessel.
- **Fix (applied):**
  - Item 4 adds: “**Between G2 and G3, rebuild the two match stills from what G2 really made:** export G2's first clean grated-flake frame and its four-o'clock spoon frame at full size, add them as extra parents, and regenerate R16 and R17 (Mumbai surround kept) before locking G3. Before G1, compare R05 and R08 with G2's actual cups, tray and vessel …”
  - The R16 and R17 headings and the attachment table now say so.
  - The operator card repeats it as step 9.

### M6 · No day-of operator card for platform settings and capture
- **Where:** the Draft gate covers QC, but nothing covers the platform switches that can silently wreck a generation.
- **Why it matters:**
  - These are unverified. Prompt enhancers, auto-prompt or “magic” rewrites, camera-motion presets and duration or ratio resets on attaching references would each destroy a timed multi-shot prompt.
  - Nothing says to download the original file, log its real duration and frame rate, or what to do if the job errors.
  - The deadline (Sun 20 Dec 23:59 IST) isn't tied to the G2 → app → AWS dependency.
- **Fix (applied):** a new “Day-of operator card” at the end of §7 has 9 numbered steps:
  1. time budget;
  2. model and mode fields re-read after attaching;
  3. enhancers and presets off;
  4. references uncropped and in order;
  5. scroll to the last word of the avoid list, or use the compact version;
  6. pre-press log;
  7. download the original and log its duration and frame rate;
  8. a failed job versus an imperfect video;
  9. between-master still rebuilds.

## Minor

### m1 · Wrong spare rule in the trim ledger
- **Where:** §1, “Each shot has **1.00 s total spare** (0.50 at each end) except I04 and I05”.
- **Why it matters:** the rule is false for S01 (2.00), S08 (2.00), M02 (2.00), M03 (1.50) and M04 (3.50), so the editor can't trust it.
- **Fix (applied):** “Most shots have **1.00 s total spare** … The exceptions are I04 and I05 with **0.50 s** each (0.25 at each end), S01 with 2.00 (1.00 each end), S08 with 2.00 (0.50 + 1.50), M02 with 2.00 (1.25 + 0.75), M03 with 1.50 (0.50 + 1.00) and M04 with 3.50 (1.50 + 2.00).” The values are recomputed for the new G3.

### m2 · S08 “reveals” a phone that v6 and Image 6 show from the start, and the camera height can't hide the contents
- **Where:**
  - G1 24–30 s: “Low 28 mm from 20 cm … slide right 5 cm to reveal … the graphite phone's rear cameras”;
  - the lens table “28 mm · +20 cm”;
  - R08 “lens 20 cm above table”.
- **Why it matters:**
  - v6 says “A phone already points at the bowl”, and Image 6 contains the phone. A model told to reveal what the reference already shows tends to dither.
  - At +20 cm, with the rim at 10 cm, the lens looks over the rim and sees the fruit. That contradicts §3 (“S08 sees the dry vessel from low enough to hide its contents”).
- **Fix (applied):**
  - G1 now reads: “Low 28 mm, lens just above the rim, tilted up … From the first frame the graphite phone's back and rear cameras are visible … After a still half second, slide slowly right about 5 cm, bringing the black planted tripod's mast, feet and connected arm with its padded clamp fully into view. The slide ends by 28.0.”
  - The lens table reads +14 cm, and R08 reads “lens 14 cm above table, just above the vessel rim, tilted up toward the phone.”

### m3 · S03 and S04 may come out as one continuous take
- **Where:** G1 4–10 and 10–17 s (S04 “Start on that tied jar”); conform S03 4.50–9.50 and S04 10.50–16.50.
- **Why it matters:** the S03 end and S04 start are near-identical framings. If the model doesn't cut, the 1 s gap becomes a jump cut at 0:12.
- **Fix (applied):** a G1 edit note was added: “If the master shows no visible cut at 10.0 … take S04 as the 6.00 s that starts where S03 ends, either S03 4.50–9.50 + S04 9.50–15.50, or S03 5.50–10.50 + S04 10.50–16.50 …” The Draft gate points to it.

### m4 · In R06 the pen and the jaggery edge collide
- **Where:** R06: “pen shaft enters from lower right … At the extreme lower right include just a cropped rough edge of … jaggery”.
- **Why it matters:** both elements are aimed at the same corner, so the shaft may cross or rest on the block. This is the film's only still and is held for about 17 s.
- **Fix (applied):** “A single dark grey pen shaft enters from the bottom edge a little right of center, its tip still just right of the page center … Only in the extreme lower right corner, clear of the pen and not touching it, include just a cropped rough edge …”

### m5 · An unclear instruction in G2
- **Where:** G2 fence: “Never show the reference images themselves.”
- **Why it matters:** the sentence can be read as “don't follow the references”.
- **Fix (applied):** “Do not reproduce the reference images as panels, insets or freeze frames.”

### m6 · Powder source wording in overhead shots
- **Where:** G2 “from beyond the top edge”, I05 “Source and total stay outside frame”, G3 M03 “the source beyond the frame”, R11 “Supply remains above the crop”.
- **Why it matters:** in a top-down view, “above” means toward the lens. An unexplained source invites powder appearing from nowhere.
- **Fix (applied):** the prompts say “poured from just beyond the top edge of the frame, enters from that edge” for both falls in G2 and for M03 in G3. R11 is left as is, because a still shows no motion.

### m7 · The jaggery wording differs between G2 and G3
- **Where:**
  - G2 I05: “short irregular tan-brown palm jaggery splinters with amber crystalline tips and sandy crumbs”;
  - G3 M03: “short rough brown palm jaggery flecks with sandy amber tips”.
- **Why it matters:** M03 must match I05. Different words invite a different texture.
- **Fix (applied):** both now read “short ragged tan-brown palm jaggery splinters with translucent amber tips and sandy crumbs, caught in side light”.

### m8 · I06 coats the bowl evenly in one turn, and the patch has no position
- **Where:** G2 26–30 s: “exposing evenly brick-red coated facets”.
- **Why it matters:** one turn can't evenly coat a 28 cm basin from a small patch, so the model may “paint” the fruit red at once. The patch position at the start of the wide shot is also unspecified, which invites a continuity jump from I05.
- **Fix (applied):** “Broad steel spoon already touching fruit at twelve o'clock, on the red-and-brown patch just inside the far rim … folding the red-and-brown patch through the pieces so many turned facets come up streaked and coated brick-red, green edges still showing.” §3 adds that the patch sits near twelve, where both spoons start. This follows from the rim close-up geometry: the top arc is at 12 % and the impact at mid-frame.

### m9 · R02 shows bare hands and bangles
- **Where:** R02 (“two fine bangles per wrist”, with no hand direction).
- **Why it matters:** hands are the weakest element of image models. A bad hand in R02 propagates into G1.
- **Fix (applied):** “Hands relaxed at her sides, half hidden in the saree folds.”

### m10 · The stone-cut-with-shell decision rests on a file outside the review folder
- **Where:** “Before anyone spends”, item 2 (“The brief explicitly wants cuts through the stone with attached shell”). v6 says “Keep any hard shell only where confirmed”, and AVAKAYA-REFERENCE removes the stone and inner skin.
- **Why it matters:** BRIEF.md and RECHECK-v4.md aren't in the folder, so I couldn't verify the decision. A wrong cut would be baked into all 19 moving shots.
- **Fix (applied):** item 2 now adds: “v6 still says ‘keep any hard shell only where confirmed’, and the brief is not in the review folder, so the family's approval of R09 at full size is a **hard gate before G2**, not a courtesy.”

### m11 · The Mumbai overhead geometry contradicts M01
- **Where:** §3, “The top edge of a plan view is the far edge, always”. M01 is shot “from behind her”, so G stands at the near side. Yet M04 and R17 send the shaft out of the top edge, with her cuff at upper right.
- **Why it matters:** physically, her spoon would exit the bottom edge. The viewer can't tell unless a backsplash appears at an edge of the overhead, but if one does, the shot reads as wrong.
- **Fix (applied):**
  - §3 now reads: “The top edge of a plan view is the far edge (Dadi's side) in Andhra. The Mumbai overheads M03–M04 are composed to match Andhra … no wall, backsplash or counter edge may appear at any edge of M03–M04, only granite.”
  - The counter view, R16, R17, the G3 fence and the G3 avoid list carry “no wall or backsplash at any edge”.

### m12 · I04 may open with red already on the fruit
- **Where:** G2 18–20.5 s. Image 2 (R10) shows a settled red patch, and the old text only said “Hold the bare fruit briefly”.
- **Why it matters:** reference-to-video models tend to start on the reference state. A pre-existing patch would make the pour land on red and break the “one fall” logic.
- **Fix (applied):** “It opens on clean bare fruit with no red on it yet.”

---

## Not verifiable from these files

- The Higgsfield prompt-length limit, the 6-image limit, Draft accounting and whether the box has an enhancer toggle. The pack now has a path for each.
- Whether Seedance 2.5 renders six or seven hard cuts in 30 s cleanly. This is a residual risk of the whole plan. The settled half-second pads, the event-anchored trims and the still rescues are the mitigation.

## Verdict

**Safe to spend the three videos after these fixes, on four conditions:**
1. **Prompt fit.** The box takes the chosen prompt (full or compact) through its last word, and every enhancer or preset is off.
2. **Family gate.** The family approves R09's stone-cut fruit and R06/R11's jaggery at full size before G2.
3. **Stills are free.** The stills, including the rebuilt R16, R17, R05 and R08, do not consume the video allowance. If they do, skip the rebuilds and rely on the crop and steady-bowl rescues.
4. **Order.** G2 runs first, and its real app and AWS path is proven before G1 and G3.

With the old G3 order and the restarting spoon, I would not have spent the third video. With the fixes, every needed shot has a stated keep window, a tolerance and a rescue that costs no video.
