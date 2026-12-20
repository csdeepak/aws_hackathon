# Andaaz Se · film footage

Media for the demo film (2:45, 24 fps). Rebuild everything with the scripts in
[`.hackathon/research/demo/edit/`](../../.hackathon/research/demo/edit/).

| Path | What |
|---|---|
| `I01…I06`, `S01…S08`, `M01…M06` `.mp4` | Kept AI takes from Google Flow (Veo 3.1 Lite), 1280×720, 8 s. Model audio is stripped in the edit. See `VEO-PACK.md` §4.1 for which take each file is |
| `R06.png` | The notebook-page still (Flow, Nano Banana) |
| `r06/` | The page with handwriting (`r06-composite.png`) and its push and widen moves |
| `input/andaaz-input-v1.mp4` | The 25 s cooking clip, with voices, to upload into MemReplit |
| `voices/` | The 35 AI voice lines (G, Dadi, Andrev) and `lines.json` with cues and captions |
| `sound/` | Synthesized music motif, Mumbai room tone and spoon sound, placed on the film timeline |
| `rough/andaaz-rough-v0.mp4` | Full 2:45 cut, voiced; app and AWS slots are labelled slates until recorded |
| `rough/andaaz-story-v0.mp4` | 89 s story-only cut (Dadi and G) |
| `rough/andaaz-rough-v0.srt` | Subtitles for the full cut |
| `screens/` | Drop the app and AWS screen recordings here |

All footage and voices are AI-generated and labelled in the film. The Flow watermark is kept.

## Regeneration rounds (20 Dec)

Codex validated the footage (`.hackathon/research/demo/edit/VALIDATION-footage.md`, `VALIDATION-round2.md`). Flagged shots were regenerated in Google Flow (Veo 3.1 Lite, Frames, x2):

- `regen/r2-*.mp4`: round 2, prompts in `REGEN-PROMPTS.md`.
- `regen/r3/*.mp4`: round 3, Codex's sharper prompts from `VALIDATION-round2.md`.

Now in the cut:

| Shot | File | Note |
|---|---|---|
| S02 | `S02n.mp4` | Slow push-in on one closed-smile frame (`regen/S02-f48-still.png`); Veo kept showing teeth. Anchored bottom-right, so the Veo mark stays. |
| S03 | `S03c.mp4` | Round-3 take a reframed: top-left cropped so G's chin never enters; her own hand eats. Bottom-right anchored. |
| S04 | `S04n.mp4` | Round-2 take a frames 88–192 (no shoulder, no hand), last frame held 40 frames. |
| I03 | `I03-r3b.mp4` | Round-3 take b, untouched. |
| M01 | `M01b.mp4` | Round-2 take b, Codex pick. |
| M02 | `M02a.mp4` | Round-2 take a, Codex pick. |
| I04-05 | `I45a.mp4` | Round-2 take a, interim until Codex's round-3 pick. |
| M03 | `M03-r4b.mp4` | Round-4 retry, take b, frames 24–72 in the 2:45 film. Finer grated stream that lands on visible chilli; a few translucent cubes remain. Take a was rejected: its shavings coil into spirals that read as pasta. Replaces `M03-r3a` (amber cubes). demo-v2 (2:25) doesn't use M03. |
