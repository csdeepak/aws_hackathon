# MemReplit

**Record her cooking once. Cook it with her, anytime.** A memory replicator for family recipes, in two parts:

1. **Create a recipe** — camera + microphone record the cook in the browser (tap *Mark step / Wait / Now* as she cooks). The team's server sends it through Amazon S3 → Amazon Transcribe (te-IN + en-IN) → Amazon Bedrock, which drafts step cards with her clips, her secret, important steps and her timeline. The family reviews: fixes words, confirms amounts only as said, picks her Wait/Now moments.
2. **Replicate a recipe** — pick a recipe, set up a tripod, tap Start: camera and voice assistant are on. Each step plays her own clip; say *next, back, repeat, check, why, how much, pause*. **Check** sends two frames 1.5 s apart to Lambda `check-pan`: Bedrock describes the pan, our rule decides **Wait / Now / On track / Look again / Can't compare**. On the first matching Wait, **Amma's reply** to your earlier attempt plays (from *Show Amma*).

```powershell
cd memreplit; npm install; npm run dev     # http://localhost:5174 (labelled demo data until a server is connected)
```
```powershell
npm test; npm run typecheck; npm run build
```

## Connect the team's server
- `VITE_API_PROXY=http://localhost:3000 npm run dev` — same origin, no CORS needed. Or use the **Demo data** pill → Connect.
- What the server must provide: [`../docs/MEMREPLIT-API.md`](../docs/MEMREPLIT-API.md) (Athreya's ARCHITECTURE.md routes + the additions).
- No server yet? `npm run mock` starts a mock of all of it on port 3001 (no AWS; check-pan always refuses because it has no vision model).

## Screens
| Route | Part | What |
|---|---|---|
| `/` | — | Two doors: Create · Replicate; recent recipes |
| `/create` | 1 | Record (setup checklist with live light/sound checks, full-screen recording with markers + Undo, take review) or upload |
| `/create/:jobId` | 1 | Upload → Transcribe → build, real stage times |
| `/recipes/:id/review` | 1 | Family review: words, meaning, why, important, confirm/remove amounts, camera checkpoint (her Wait/Now from the video) |
| `/replicate`, `/recipes` | 2 | Pick a recipe |
| `/recipes/:id` | 2 | Her timeline, cards with her clips, Ask (extra), Evidence |
| `/recipes/:id/cook` | 2 | Kitchen mode: voice + camera, Check, verdicts, Amma's reply, compare-by-eye fallback |
| `/recipes/:id/show-amma` | 2 | Attempt (record/upload) → Amma's voice reply pinned to Wait/Now |
| `/recipes/:id/evidence` | — | Transcribe job, segments, request IDs |

## Honesty rules built in
- Amounts appear only when said (the app re-checks spoken amounts against her words) or confirmed by the family.
- Her times are a guide, never a timer; one nudge at most, never automatic advance.
- Check refuses rather than guesses; a manual comparison is labelled "by eye". "Now" means it looks like hers, never that it's safe.
- Camera frames leave the device only on Check; replies and attempts only when sent.

## Not verified here
Camera, microphone and speech recognition need a real browser on `localhost`/HTTPS (the Claude preview pane blocks them). No real AWS backend exists yet; the live path was tested against `npm run mock`.
