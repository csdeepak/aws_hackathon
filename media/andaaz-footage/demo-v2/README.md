# Andaaz Se · MemReplit · demo v2 (2:25)

A re-cut of `demo-v1` (untouched) that fixes the mismatched and repeated inserts, keeps every shot inside its validated window, and replaces the rushed AWS narration. Built from existing takes only: **no new generation, no credits spent.**

| File | What it is |
|---|---|
| `Andaaz-Se-MemReplit-demo-v2.mp4` | The film: 145.000 s, 3,480 frames, 1920×1080, 24 fps, H.264 + AAC 48 kHz, −16.0 LUFS integrated, −2.0 dBTP |
| `Andaaz-Se-MemReplit-demo-v2.srt` | Subtitles (written by `build.py` from `CAPS`) |
| `SCREENPLAY.md` | Shot-by-shot script with timecodes and speakers (from `screenplay.py`) |
| `SHOT-LIST.csv` | Every shot: film in/out, source file, source in/out frame, slot (from `shotlist.py`) |
| `SHOT-DATABASE.csv`, `SHOT-DATABASE-NOTES.md` | Every available take, with in/out windows and KEEP/TRIM/SUBSTITUTE/REJECT/REGENERATE verdicts |
| `contact-sheets/all/` | One sheet per take · `contact-sheets/v2/`: the cut at 1 fps and one frame per shot |
| `CRITIQUE.md` | v1 problems with timestamps, what v2 changed, and what is still weak |
| `PRODUCT-TRUTH.md` | What the real backend (`app-demo` branch) does; every narration claim was checked against it |
| `RECORDING-GUIDE.md` | How to record the 14 app and 6 AWS slots against the real backend |
| `recording-slots.csv` | Slot in/out times, written by the build |
| `REGEN-WISHLIST.md` | Three optional Flow regenerations, ranked, with prompts. **Not run** |

## Rebuild

```
python record.py w01 w02 w03 w04 w05 w06   # only if voice/*.wav is missing (edge-tts, needs network)
python score.py                            # only if score.wav is missing
python build.py                            # mix + titles + srt + film (offline)
python shotlist.py
python screenplay.py
```

`build.py --reuse-mix` skips the mix step. `M01b-hold.mp4` is `../M01b.mp4` frames 84–192 slowed to 156 frames (the command is in `CRITIQUE.md`'s source notes below).

## Swapping in the real recordings

Each `APP/AWS RECORDING PENDING` panel is one entry in `build.SHOTS` that carries a slot id. When a recording exists, replace that entry's source with the recording (for example `("screens/A01", 0)`) and drop the slot fields. The in/out times stay the same, so the mix and subtitles don't move.

## Source notes

- `M01b-hold.mp4`: `ffmpeg -i ../M01b.mp4 -vf "trim=start_frame=84:end_frame=192,setpts=(PTS-STARTPTS)*1.4445,fps=24" -frames:v 156 -an -c:v libx264 -crf 14 -pix_fmt yuv420p M01b-hold.mp4`
- `voice/` keeps v1's lines plus `w01`–`w06` (en-IN-PrabhatNeural, −2% rate). The mix uses `save_b` ("Memm Replit") instead of `save`.
- AI disclosures (on-screen labels, end-card line) and the Veo / ✦ marks are unchanged.
