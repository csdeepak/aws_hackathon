# Andaaz Se · V2 validation and correction log

**Task #22 · 19 December 2026 · Current source [SEEDANCE-PACK-v2.md](REVIEW-claude.md) · Deliverable [SEEDANCE-PACK-final.md](SEEDANCE-PACK.md)**

**Result** · The v2 story order and target frame numbers pass. The final pack keeps them. I corrected the fallback rules that could change the v6 spoon split or lose the actual last grain of chilli, aligned both versions of each prompt and removed a circular G3 rescue from the G2 upload gate. All 20 shots and all 35 timed rows reconcile.

I used [SCRIPT-v6.md](../blueprint/BLUEPRINT-v6.md), [BRIEF.md](BRIEF.md), [Claude’s review](REVIEW-claude.md), [the earlier five fixes](VALIDATION.md) and the local story and food references. Locations below are one-based lines of the **557-line v2** unless marked v6. The older pack and its G3 source times are superseded.

- V2 SHA-256 `5321697034D94128FF3C5059839BC1C7CCC432A8EFEC68A0D29EDFCE8FD76B4B`
- Script SHA-256 `E0128A4BE5C3C1A46ABC77C93742ED4F682BC0383D5C50AC6B57E2C1F96B7B67`

**Scope** · Every planned frame position and supplied prompt was checked. The folder contains Markdown only. No reference pixels, generated frames, recordings, account limits, product run, family sign-off or AWS result could be inspected. No web, account action, upload or generation was used. The visual checks in the pack are acceptance criteria for the actual takes.

## V2 changes verified

| Check | Source location | Result retained in final |
|---|---|---|
| G3 story order | 51–57, 290, 385–418, 503, 530–548 | S01 → M01 → M02 → M03 → M04 → M05 → M06. R01, R14, R15, R16, R17, R18 in that order. Faces only in shots 1 and 6. The two portraits are separated by 17 s of counter footage. |
| Moving spoon | 126, 364, 377, 398, 415, 493 | Both start at twelve. G2 moves at 26.5 and passes four at 27.5. G3 moves at 18 and passes four at 19. The retained moving join is **659 → 456**. The uncut G2 comparison pose is **660**. |
| S08 and M01 | 139, 218, 325, 339, 392 | S08 starts with the phone already mounted. Rig revealed by 28.0, leaving 12 frames before the exclusive 28.5 out. S08 lens +14 cm. Camera backs down, displays up, no screen in either room. |
| G3 decision | 53–54, 394–396, 492, 536–537 | M02 keeps 11.25–13.25. At a stop of 11.75 this gives 12 frames to finish pouring and 36 showing the bank of red. **317 → 348** enters M03 without a cutaway. |
| Setup and acting | 65, 104, 138, 176–218, 343 | Keep front-facing anatomical sides and S07’s downward gaze slightly to frame right. R06 is the sole still use, with pen and brown edge separated. Preserve the continuous S03/S04 rescue only when the source actually lacks a cut. |
| Earlier fixes | 22, 27, 36–57, 325, 360, 392, 444–465 | Retain the reference-count and last-line checks, softer red-stop cue, revised asymmetric spares, mount orientation and 1.5 s target for the visible remainder. The three-video budget overrides the v6 pilot and retakes. |

## Findings and exact fixes

**Blocker** means a lost request or invalid core demonstration. **Major** means a material risk to a required shot, rule, match or proof. **Minor** covers clarity or missing operating detail. Every row is addressed in the final pack. A live check remains open wherever the fix calls for external evidence.

| ID | Severity | V2 location and problem | Exact fix applied |
|---|---|---|---|
| B1 | Blocker | 33, 437, 446, 482, 493, 538–539, 547–548 · The early-pose branch changes 24 + 48 to 18 + 54. “Any” three seconds with most of the turn can also detach the bridge from the first second of uploaded I06. Both conflict with v6 81, 105, 154. | §§1, 7–8 lock I06 to [T−24,T+48) before upload. Require a complete turn. Always use its first 24 frames followed by [T′,T′+48) from G3. Remove the alternate split. Use the same steady 24 + 48 fallback twice if the moving match fails. |
| B2 | Blocker | 30, 360–362, 446, 482 · C “at” Ls omits the last moving red grain at an exclusive out. No strict ordering of C and C′. The allowed early stop could also leave the replay with only settled red. | §1 requires C−24 ≤ Ls ≤ C−2 and C ≤ C′ = Fs. Retain moving chilli in the last second, one or more settled frames and the first actual flake. Delete only registered stillness. Test the full pair and stop if either action is missing. |
| B3 | Blocker | 23, 435, 471 · The G2 rescue asks for G3 footage before submission, but G3 depends on the completed G2 run. R11 first flakes are also called a settled pad. | §§7–8 require G2 alone for the input. Use R10 and R11 to check the stop and onset. Never freeze a falling flake. Hold both story slots if the pair fails. Only later M03 can borrow an actual matching G2 macro, with no board or sleeve visible. |
| B4 | Blocker | 22, 442–449, 464 · Draft finishing as the same 1080p take is unverified. An error without delivery can still be pending or charged. | Preflight and §7 default to direct 1080p once. Draft only if preview plus final cost one slot together, preserve the take and timing and need no regeneration. Treat a returned take as spent. Re-submit only a confirmed failed, uncharged request with no take or pending output. |
| M1 | Major | 22, 302, 312–418, 461 · The actual full prompts reach 4,767 characters and G3 compact reaches 2,029 before tags. A truncated compact prompt loses its avoid list too. | §6 keeps full and compact prompts, trims repetition and retains technical details in §§2–5. §7 checks both versions after actual tag binding. Paste one complete fence. If both truncate, hold the request. No assumed platform limit. |
| M2 | Major | 313, 319, 327, 335–340 · G1 requests action inside settled pads. The jar can disappear despite R04 retaining its flank. The compact version loses shell, glint, gaze and clamp cues. R02 partially exposes hands while G1 bans them. | §§5–6 conceal fingers in saree folds, move between the rests, retain a cream sliver and tray glint, specify a resting pen, shell, down-right gaze, supported rear-only phone and a hold after 28. Match the avoid line across versions. |
| M3 | Major | 352–378 · Compact G2 merges 18–26 without the 20.5 action boundary. “About two seconds” after an unspecified start could cut the stop off. Compact loses circle scale and the explicit grated name. | Both §6 versions use six identical timing rows, five views and four cuts. Start clean, taper near 20, show Image 2 as endpoint and Image 3 as first taati bellam on the same visible red patch with no second chilli stream. Restore 84% bowl size, exact spoon phases and common exclusions. |
| M4 | Major | 385–418 · Compact G3 omits attached shell, screen-up orientation, grip position and fold scale. “As Image 3” can open on an already stopped cup, “As Image 5” on the four pose. | §6 both versions set R14 as the level, R15 as the endpoint, R16 as the first flake and R17 as a moving waypoint only. Start at twelve, turn at 18, cross four at 19 and finish by 21. Enforce the same shell, red bank, textured gratings, connected clamp and granite-only overhead surround. |
| M5 | Major | 29–34, 446–448 · Seconds are subtracted from a “frame”, guard margins are implicit and no G3 crossing bound is given. The claimed model tolerance has no supplied measurement. | §1 defines zero-based frames, all four measured events and clean-region tests. Use S−12 through exclusive S+36, F through F+48, T−24 through T+48 and T′ through T′+48 with verified run-up. Preserve fixed durations. The bounds below measure space, never model accuracy. |
| M6 | Major | 284–290, 302, 460–461 · “Listed pairs” lack a map. Vertically stacked sheets cannot be checked like single 16:9 images. “Never edit” conflicts with mandatory tag substitution. | §5 specifies three sheet slots per master, including R13 alone. Prebind all repeated tags to correct panels. Prefer individual 6 / 5 / 6 images. Verify complete panels or singleton, order, clarity and prompt fit before use. Stop if unsupported. |
| M7 | Major | 23, 171, 263, 269, 290, 298, 465 · Match plates are “approved” before G2 and later rebuilt unconditionally. Extra images could use the constrained budget. | §§5–7 mark R16 and R17 provisional and make G2 the source of the texture, moving pose and adjacent speed references for G3. Where separate still cost is cleared, refresh from actual G2 first flake and moving four pose, compare R05 and R08 and refresh acceptable drift. Retain Mumbai light and surround. Otherwise use verified existing references, slight registration crop or the steady rescue. No extra video attachments. |
| M8 | Major | 126, 142, 148, 164, 242, 272, 364, 398 · A 36 mm lens at +60 cm over a 10 cm high, 28 cm basin gives about 99.6% rim height on a 36 mm wide 16:9 gate. It conflicts with the 84% target. | §§3, 5–6 keep +60 cm and 84% in both rooms. At the rim, 28 ÷ 0.84 ≈ 33.3 cm vertical field at 50 cm range implies about 30 mm equivalent. Use the framing as the guide. Keep the actual spoon head at (61,61) at four. |
| M9 | Major | 89, 110–126, 224–242, 266–272 · The wider overhead can expose feet, table edges or the poured cup. Shell and peel “ten and two” could be far outside the macro. | §§3, 5 tie those landmarks to the impact, keep the steel glint at rim ten, fix the crest and impact at (50,12) and (52,52), allow the real wood edge, keep the spent cup and rig out and restrict Mumbai surrounds to granite. |
| M10 | Major | 20–23, 438–465, 555–557 and v6 15–28, 159–180, 205–210 · The operator card lacks the separate unprompted grounding test, exact native-review lines and detailed stop decisions. | Preflight and §7 give the restored lines, family approvals, real save and reopen, clip checks, recipe ID and retrieval, independent secret question, real wait and response, privacy and fallback log. Require new evidence after changed input. Hold AWS without a linked operation. |
| N1 | Minor | 20–21 · The pack points to an absent brainstorm and says the local brief is missing. | Cite only present local files. BRIEF.md explicitly requires the shell. Retain family approval of full-size R09 before G2 despite the different comparison method. |
| N2 | Minor | 27, 38–57 · The spare totals pass, but all pads are described as stable. M02 has live pouring in its head and M04 has a moving run-up. | §1 lists source and kept frame intervals and separate head / tail counts. Use actual steady frames only where a hold is needed. M04 head 36 includes 12 stationary frames and 24 moving frames. |
| N3 | Minor | 104, 158, 194–206, 215–218 · Resting versus suspended pen and two entry directions. S08 lacks the S06 layout parent. | §§3–5 fix a resting tip at (57,51), shaft from just right of bottom center, clear of the brown edge. Keep S04 blank and hide the secret until 0:31. Use R06 for R08 geometry and R11 texture only in still preparation. |
| N4 | Minor | 81, 87, 93–108, 454–465 · Lighting times can read as travel times. “Tick each one before” includes steps only possible after the render. | §3 treats wall times as light guides and keeps M06 wholly faceless. §7 separates pre-submit steps 1–6 from return steps 7–9. Log originals, cadence and actual trims. |
| N5 | Minor | 471–557 · Target time ranges are sound but lack a complete per-row frame crosswalk and regional speech boundaries. | §8 adds source and upload frames, 47 film ranges, event checks, 36 timed scripted caption cues, replay spans and the real assistant allowance. Keep all type off generated material and the clean input. |

### Event bounds and edge tests

I enumerated frame indices 0–719 for each single-event rule and all ordered C, C′ and Ls combinations in the guarded and outer G2 intervals. Each passing combination has room for the required lengths. Picture acceptance also needs real motion, registered backgrounds, a visible result and no overlap.

| Event | Clean region | First and last passing index, both included | Target |
|---|---|---|---|
| G2 red stop and first flake | 438–618 | 486 ≤ C ≤ C′ ≤ 498, 2,093 combinations including the last-grain test | C 486, C′ 498 |
| G2 clean outer rescue | 432–624 | 480 ≤ C ≤ C′ ≤ 504, 7,475 combinations including the normal region | Never use smeared boundary frames |
| G3 first stopped frame S | 246–330 | 258 to 294, 37 positions | 282 |
| G3 first landing F | 342–414 | 342 to 366, 25 positions | 348 |
| G2 moving four T | 630–714 | 654 to 666, 13 positions | 660 |
| G3 moving four T′ including full run-up | 426–546 | 450 to 498, 49 positions | 456 |

At the nominal cut C = 486, Ls must be 462 through 484. A last moving grain at 485 needs a later C so one settled frame survives. A flake before the red stops fails. A clean stationary tail may extend a finished I05 only as a logged rescue. The slot limit never permits a retake.

## Frame-by-frame verification

I parsed the v2 and corrected ledgers and compared each ID with the v6 usable seconds. I filled separate frame arrays for each 30 s master, the 25 s file, the v6 timed copy and the 47-row conform. Each assignment was checked for overlap, gaps, non-integer boundaries and out-of-bounds ranges. The prompts’ times were compared with the ledger and each source use with the appropriate keep. The tables below show the resulting plan. Zero-based frame ranges include the in and exclude the out. Arrows between individual frames show adjacent visible frames.

### Three requests

| Master | Windows | Hard cuts in local seconds | Kept + spare frames | Full characters v2 → final | Compact characters v2 → final |
|---|---:|---|---|---:|---:|
| G1 | 6 | 4, 10, 17, 21, 24 | 552 + 168 | 4041 → 2541 | 1872 → 1781 |
| G2 | 6 | 5, 9, 18, 26 | 600 + 120 | 3997 → 2447 | 1941 → 1839 |
| G3 | 7 | 6, 10, 14, 17.5, 23, 26 | 432 + 288 | 4767 → 2992 | 2029 → 1893 |

Each row totals **720 frames**. G2 has five camera compositions. Its 20.5 s division at frame 492 is a timing mark inside one view. No cut there. Counts use prompt bodies without fences or trailing newline, with LF line breaks. Actual tags and sheet substitutions change length. No platform limit or timing precision is assumed.

### Every v6 shot · primary use

| ID | Master and visual anchor | Generated frames | Kept frames | Required frames | First film interval |
|---|---|---:|---:|---:|---|
| S01 | G3 · R01 | 0–144 | 24–120 | 96 | 0:00–0:04 |
| S02 | G1 · R02 | 0–96 | 12–84 | 72 | 0:04–0:07 |
| S03 | G1 · R03 | 96–240 | 108–228 | 120 | 0:07–0:12 |
| S04 | G1 · R03 → R04 | 240–408 | 252–396 | 144 | 0:12–0:18 |
| S05 | G1 · R05 | 408–504 | 420–492 | 72 | 0:18–0:21 |
| S06 | Still · R06 only | — | still | 120 | 0:21–0:26 |
| S07 | G1 · R07 | 504–576 | 516–564 | 48 | 0:29–0:31 |
| S08 | G1 · R08 | 576–720 | 588–684 | 96 | 0:40–0:44 |
| I01 | G2 · R09 basin | 0–120 | 12–108 | 96 | 0:44–0:48 |
| I02 | G2 · R09 left | 120–216 | 132–204 | 72 | 0:48–0:51 |
| I03 | G2 · R09 right | 216–432 | 228–420 | 192 | 0:51–0:59 |
| I04 | G2 · R10 stop | 432–492 | 438–486 | 48 | 0:59–1:01 |
| I05 | G2 · R11 onset | 492–624 | 498–618 | 120 | 1:01–1:06 |
| I06 | G2 · R12 → R13 | 624–720 | 636–708 | 72 | 1:06–1:09 |
| M01 | G3 · R14 | 144–240 | 156–228 | 72 | 1:37–1:40 |
| M02 | G3 · R14 → R15 | 240–336 | 270–318 | 48 | 2:06–2:08 |
| M03 | G3 · R16 | 336–420 | 348–396 | 48 | 2:08–2:10 |
| M04 | G3 · R17 | 420–552 | 456–504 | 48 | 2:11–2:13 |
| M05 | G3 · R18 | 552–624 | 564–612 | 48 | 2:13–2:15 |
| M06 | G3 · R18 crop | 624–720 | 636–708 | 72 | 2:15–2:18 |

The 20 primary rows give 32 + 25 + 14 = **71 unique seconds**. The 19 video windows contribute 1,584 frames. Unused footage is 576 frames, or 24 s. R06 contributes 120 unique frames. Its 72-frame hold and 192-frame return add 264 frames of reuse. S04’s brief blank notebook view is a separate drift. No R06 video or extra endpoint request exists.

### Every timed-copy row · 35 intervals, 47 conform rows

The first column refers to [SCRIPT-v6.md](../blueprint/BLUEPRINT-v6.md). Multiple entries in one row partition the stated interval in §8. Replays, returns and the end card reuse the same source or use real recording and post layers.

| v6 line | Film | Film frames | Primary picture in order |
|---:|---|---:|---|
| 63 | 0:00–0:04 | 0–96 | S01 |
| 64 | 0:04–0:07 | 96–168 | S02 |
| 65 | 0:07–0:18 | 168–432 | S03 → S04 |
| 66 | 0:18–0:21 | 432–504 | S05 |
| 67 | 0:21–0:26 | 504–624 | S06 |
| 68 | 0:26–0:31 | 624–744 | S06 still → S07 |
| 69 | 0:31–0:40 | 744–960 | S06 still → Page to title → Title |
| 75 | 0:40–0:44 | 960–1056 | S08 |
| 76 | 0:44–0:48 | 1056–1152 | I01 |
| 77 | 0:48–0:51 | 1152–1224 | I02 |
| 78 | 0:51–0:59 | 1224–1416 | I03 |
| 79 | 0:59–1:01 | 1416–1464 | I04 |
| 80 | 1:01–1:06 | 1464–1584 | I05 |
| 81 | 1:06–1:09 | 1584–1656 | I06 |
| 87 | 1:09–1:13 | 1656–1752 | APP |
| 88 | 1:13–1:16 | 1752–1824 | APP |
| 89 | 1:16–1:20 | 1824–1920 | APP |
| 90 | 1:20–1:24 | 1920–2016 | APP |
| 91 | 1:24–1:29 | 2016–2136 | APP → APP replay I02 |
| 92 | 1:29–1:37 | 2136–2328 | APP → APP replay I04 → APP replay I05 |
| 98 | 1:37–1:40 | 2328–2400 | M01 |
| 99 | 1:40–1:43 | 2400–2472 | APP |
| 100 | 1:43–1:49 | 2472–2616 | APP |
| 101 | 1:49–1:58 | 2616–2832 | APP |
| 102 | 1:58–2:06 | 2832–3024 | APP → APP replay I03 |
| 103 | 2:06–2:08 | 3024–3072 | M02 |
| 104 | 2:08–2:10 | 3072–3120 | M03 |
| 105 | 2:10–2:13 | 3120–3192 | I06 match → M04 match |
| 106 | 2:13–2:15 | 3192–3240 | M05 |
| 107 | 2:15–2:18 | 3240–3312 | M06 |
| 113 | 2:18–2:22 | 3312–3408 | APP |
| 114 | 2:22–2:27 | 3408–3528 | AWS |
| 115 | 2:27–2:34 | 3528–3696 | AWS |
| 116 | 2:34–2:40 | 3696–3840 | AWS / mapping → APP |
| 117 | 2:40–2:45 | 3840–3960 | I06 reprise → M04 reprise → End card |

- Sections total 40 + 29 + 28 + 41 + 27 = **165 s**. All **3,960** positions have one primary picture. Last visible frame 3,959. Text and captions are overlays within those times.
- Independent count by source gives 1,584 first-use motion + 384 R06 + 96 reused motion + 1,464 APP including replays + 360 AWS including mapping + 72 standalone title and logo = **3,960**. The 96 comprise 24 for the first I06 return and 72 for the closing nest. M04’s first 48 frames are already in first-use motion.
- Optional real remote or import evidence at 2:22 adds 144 or 168 frames respectively, never both. Rebuild the downstream marks to 4,104 or 4,128 frames. Recalculate after substitutions. Reject an export at or above 4,320 frames on this clock or 180 s elapsed.

### Input, returns and speech

| Check | Independent reconstruction at 24 fps | Result |
|---|---|---|
| Clean input | I01 0–96, I02 96–168, I03 168–360, I04 360–408, I05 408–528, I06 528–600. First film pass adds 1,056 frames. | 600 frames exactly, no graphic or native audio layer |
| I03 | File 168–180 quiet, 180–228 G, 228–240 quiet, 240–348 Dadi, 348–360 quiet | Last 132 frames preserve the entire condition and both pauses |
| Mustard replay | File 96–168 ↔ G2 132–204 ↔ film 2064–2136 | Full 3 s in the real player after 2 s navigation |
| Secret replay | File 384–408 + 408–528 ↔ G2 462–486 + 498–618 ↔ film 2184–2208 + 2208–2328 | One uninterrupted 6 s playback after a 2 s card hold |
| Chilli replay | File 228–360 ↔ G2 288–420 ↔ film 2892–3024 | 5.5 s after 2.5 s navigation |
| Chilli to bellam | G2 485 → 498 skips 12. File 407 → 408. Film 1463 → 1464, then 2207 → 2208 | Same arc and red patch, no intermediate action |
| Mumbai decision | G3 270–282 then 282–318. G3 317 → 348 skips 30. Film 3071 → 3072 | Tip-back, residue, then first brown on red |
| Match and reprise | G2 636–660 + G3 456–504. Film 3120–3192 and 3840–3912. Visible joins 3143 → 3144 and 3863 → 3864 | Same 72-frame picture and spoon sound, no lesson voice |
| Faces and voice | Reaction frames 0–96, 96–168, 696–744 and 3192–3240. Hindi 648–684. Telugu stays on R06, S08, input or player. G’s final line begins at 3240 | No scripted speech over visible faces. Inspect actual lips and reflections on return |
| Reading check | 36 fixed caption cues including returns, counting punctuation and spaces. Minimum 36 frames, maximum 14.8 characters/s. S08 question gets a 44-frame caption for 1.8 s of voice. | Within v6’s 1.5 s and 15 characters/s rules. Time the genuine response separately |

### Reference and rule checks

| Chain | Confirmed in the corrected instructions |
|---|---|
| G1 attachment order | R02, R07, R03, R04, R05, R08. Prompt order 1 → 3 → 4 → 5 → 2 → 6. Phone ban ends at local 24.0. The hardware appears at 0:40 in the film after the notebook, answer, smile and title. |
| G2 attachment order | R09, R10, R11, R12, R13. Prompt references 1 → 1 → 1 → 2 → 3 → 4 and 5 in the final fold. R10 is red stopped. R11 is the onset of gratings. |
| G3 attachment order | R01, R14, R15, R16, R17, R18. Prompt order 1 → 2 → 3 → 4 → 5 → 6 → 6. The two portraits are separated by the four counter shots. All seven windows stay in Mumbai. |
| Identity and sides | R02 and R07 match Dadi’s bindi, bun, left nostril stud, ear studs, two bangles per wrist where visible and left-shoulder pallu. R01 and R18 keep G’s left cheek mole, left part, right wisp, ear dots and bare neck. Indigo through the visit, terracotta later. |
| Room and objects | Andhra warm left light, teak and honey board, tied ivory jaadi with knot left, ochre mustard left, scuffed red cup right. Mumbai retains left grille, cool to warm, ash meals and granite counter. Banded shop bottle becomes G’s unbanded jar. R14 and R15 carry the same scuffs. |
| Food | Skin-on angular raw wedges with attached hard ivory shell. No loose kernel, hand contact, wet cubes, unverified additions or dose. R06 → R11 → R16 carries the broken amber texture into fine palm jaggery gratings immediately after red. The upload’s sole amount comes from G. The real 1 kg card must agree. |
| Motion match | R12 and R17 use the same centered circle, spoon head (61,61), connected shaft leaving top, clockwise direction and left glint. Granite, upper-right terracotta cuff and warmer light identify G’s side. The actual clean G2 pose controls the final alignment. |
| Generated picture versus proof | Three audio-off settings. No synthetic screen, legible writing, digits, logos or product graphics. R06 writing, captions, Telugu type, disclosures, title and logo are post only. Genuine product and AWS evidence must come from the same run. |

**Release decision** · Rehearse the crops and all voice marks locally. Confirm the account and family checks first. Run G2 once, verify the 25 s file and evidence, then G1 and G3 once each. Stop on unusable core action or missing proof. A paper pass cannot clear any returned frame, actual player boundary or paid setting.
