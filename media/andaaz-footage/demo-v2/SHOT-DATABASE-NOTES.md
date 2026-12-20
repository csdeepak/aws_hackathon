# Andaaz Se · shot database notes (demo-v2)

Frames start at 0 at 24 fps. Windows are **[in, out)** in source frames. Every take was checked against a contact sheet of every 12th frame (`contact-sheets/all/<clip>.jpg`, with a `.txt` sidecar listing the frame numbers). Face-region crops were also checked for S01, S02 (all 5 takes), S07 and M05, and close crops for I03, M03 and R06. The full table is in `SHOT-DATABASE.csv`.

Coverage: 74 files. Of these, 65 are distinct takes. The other 9 are byte-identical duplicates: I45a = r2-I45a, M01b = r2-M01b, M02a = r2-M02a, M03-r3a = r3/M03a, I03-r3b = r3/I03b, and local old/v9f3d43b9 = I01. The local master `D:\Deepak_work\andaaz-footage` adds 8 files that are not in the repo: S03n, I03ac, I03bc and five regen/old takes. `input/` and `rough/` hold assembled cuts, not takes, so they were skipped.

| Family | Best usable window | Runner-up | Notes |
|---|---|---|---|
| S01 | `S01-r1` [0,96) | `S01-r1` [0,72) | Lips stay sealed through the whole take. After 96 she only stares. |
| S02 | `S02n` [0,72) (still push) | none | **Cannot be rescued from video.** All 5 Veo takes talk or show teeth. The longest sealed run is about 10 frames (r3/S02a, around 152–162). Keep the still push, or regenerate. |
| S03 | `S03c` [12,132) | `r2-S03a` [24,118) | S03c crops the top of the cloth-tied jar (its knot), so the jar reads as headless. r3/S03b, S03-r1-t2 and old/v3bfba565 all show a face or the wrong person. |
| S04 | `S04n` [0,144) | `S04-r1-t2` [120,192) | The old take's clean 72-frame tail is a usable alternate end hold (same tray order). In r3 a and b the tray slides in through a morph or a ghost. |
| S05 | `S05-r1-t1` [0,48) | [12,48) | **The current [12,84) goes soft after about 44.** Use the sharp head. Freeze or slow it if the slot needs length. |
| S07 | `S07-r1` [12,60) (eyes down, smile) | `S07-r1` [96,168) | Lips stay sealed throughout. [96,168) is a warmer eye-contact smile and has not been used. |
| S08 | `S08-r1-t2` [74,170) | [96,170) | The sparkle twinkles at 12–48, so keep that stretch out. |
| I01 | `I01-r1-t1` [12,108) | [0,96) | Clean. |
| I02 | `I02-r1-t1` [12,84) | [0,72) | Clean. |
| I03 | `I03-r3b` [0,192) | **local `regen/old/v612c3115` [28,192)** | The old take has a slower, more readable loaded lift that clears at about 80, with the correct sparkle mark. It gives only 164 clean frames, because a fingertip shows at about 20. r2-I03a and I03ac look similar but carry a different white-star watermark. |
| I04-05 | `I45-r3a-c` [2,170) | `r3/I45a` [2,170) uncropped | Hard amber pieces remain in every take. r3/I45b pours seeded flakes (the wrong ingredient) and shows a fingertip. old/vdddf7fa7 pours whole chillies. |
| I06 | `I06-r1-t2` [60,132) | **`r2-I06b` [132,192)** | r2-I06b ends on the best glossy red-coated bowl in the family, and that ending has not been used. Use it if a "finished pickle" hold is wanted. I06-r1-t2 flicks the spoon away as a blur at 140–148. |
| M01 | `M01b` [40,112) | `M01b` [96,192) | The later window is pure hesitation: the loaded spoon hovers for 4 s. r2-M01a tips the chilli into the basin, which pre-empts M02. |
| M02 | `M02a` [85,133) | `M02a` [96,192) | r2-M02b has an oversized rayed sparkle and fingers at 60–72. |
| M03 | `M03-r3a` [16,64) | `r3/M03b` [14,62) | **Not fully rescuable.** All 6 M03 takes leave hard amber cubes. r3a's are the smallest, and r3b leaves more red showing. The round-3 retry is still needed. |
| M04 | `M04-r2-t1` [73,121) | `r2-M04b` [144,192) (coated hold) | r2-M04a and r3/M04a carry star watermarks instead of the sparkle, so reject them. Several takes flick the spoon off at about 132–148. |
| M05 | `M05-r1` [126,174) | [108,192) | Teeth show at 36–60. Lips are sealed from about 108. |
| M06 | `M06-r1-t2` [12,84) | [0,192) | Clean. |
| R06 | `r06-tight` + `r06-wide` [0,192) | none | **The round-3 blocker is fixed.** The sparkle is fully in frame at wide 60/66/72. |

## Surprises

- **An unused older take beats a current runner-up.** The local-only `regen/old/v612c3115` (I03) has the best-reading loaded lift of all 7 I03 takes. It does not fit the 192-frame slot without a short hold.
- **An unused, better ending.** `r2-I06b` [132,192) and `r2-M04b` [144,192) are the cleanest "coated bowl" holds. `M01b` [96,192) and `S07` [96,168) are stronger emotional holds than the windows now in use.
- **A weak pick currently in use.** In `S05-r1-t1` [12,84), about 40 of the 72 frames are out of focus. `M03-r3a` still shows chunks. `S03c` crops off the jar top. `S02n` is a frozen frame.
- **A watermark mismatch to watch.** r2-I03a, I03ac, r2-M04a, r3/M04a and old/vdddf7fa7 carry a white-star mark. r3/I45b carries a shield mark and old/v3bfba565 a diamond. None of these can be cut against the sparkle takes without the mark visibly changing.
