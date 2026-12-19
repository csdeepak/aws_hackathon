# Validate the Seedance pack frame by frame, then fix it

Work only from the files in this folder. No web.

`SEEDANCE-PACK.md` is the merged prompt pack: your earlier pack, plus Claude's one structural change. **S06 (the notebook page) is now an approved still (R06), not video.** That moved S08 (the Andhra tripod) into G1, kept G3 Mumbai-only, and gave G3's motion shots more room. `SCRIPT-v6.md` is the film it must serve.

**The team can generate only THREE Seedance videos, with no retakes,** so treat any error as a lost video.

## Check everything, line by line
1. **Every v6 shot** (S01–S08, I01–I06, M01–M06) and every timecode in the v6 timed copy is covered exactly once by a generation window or a still, with the right usable length. The trim ledger, the prompts' internal times, the frame-check numbers (24 fps) and the film conform table all agree.
2. **Each of the 3 prompts:**
   - internally consistent: shot times add to 30 s, cuts are where the ledger says, image numbers match the attachment table;
   - no contradiction with the stills R01–R18, the continuity bible (sets, light, palette, wardrobe, props, screen directions, lens and height) or the avoid list (for example, the G1 avoid list versus S08 showing a tripod).
3. **Continuity across generations:**
   - the same faces, wardrobe and jewellery sides;
   - the jaadi, cups, the fruit cut and the jaggery texture;
   - G2 → G3: the spoon match at four o'clock, the M03 jaggery matching I05, the window side and the light direction.
4. **The rules:**
   - no lip movement on any Telugu or Hindi line;
   - no hands touching food;
   - no readable text, digits or logos, and no phone screen;
   - stone-cut mango with the shell;
   - grated taati bellam immediately after the chilli;
   - no amounts other than G's spoken 1 kg;
   - audio off.
5. **Seedance feasibility:** anything a single 30 s generation is unlikely to honour (too many simultaneous instructions, tiny timing marks, an over-long prompt). Simplify where that raises the odds of a usable first take without losing a needed shot.
6. **Anything missing** that the user would need on the day (settings, order of work, the draft decision, what to confirm first).

## Deliver
- **`VALIDATION.md`:** every finding, with severity (blocker, major or minor), its location, and the exact fix.
- **`SEEDANCE-PACK-final.md`:** the complete corrected pack, ready to use, with every fix applied and the same structure. Don't trim the detail; correct it.

## Update before this rerun
Your earlier run stopped at the usage limit. Since then Claude has applied your two catches (the S08 reveal now finishes inside its keep window; the M01 phone now has its screen up and cameras down) and three more fixes. They're listed in `VALIDATION-claude.md`, and `SEEDANCE-PACK.md` is the updated pack. Validate this current version in full: confirm those fixes, and find anything else.
