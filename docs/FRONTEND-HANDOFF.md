# Handoff · Sun 20 Dec 2026

## Update, afternoon: MemReplit is the standalone app

- **`memreplit/`** is the new standalone web app (port 5174) with the two parts you described: **Create a recipe** (camera + mic recording with live Mark step / Wait / Now, upload, processing, family Review) and **Replicate a recipe** (camera and voice on by default, her clip per step, her time vs yours, two-frame Check → Wait / Now / On track / Look again / Can't compare, Amma's reply, compare-by-eye fallback), plus Show Amma, Ask and Evidence. See [memreplit/README.md](../memreplit/README.md).
- **`frontend/`** (port 5173, "Andaaz Se") stays as it was, as the project explainer.
- It speaks **Athreya's Express API** from `docs/ARCHITECTURE.md` (branch `features-and-reports`) plus the additions your diagram needs: [docs/MEMREPLIT-API.md](MEMREPLIT-API.md). `npm run mock` in `memreplit/` runs a mock of all of it.
- Design research from Codex: [docs/design/memreplit-research.md](design/memreplit-research.md) (checkpoint schema, Bedrock observation JSON, the 9-rule `decide()`, timeline, voice, capture UX). GitHub research: [docs/design/GITHUB-RESEARCH.md](design/GITHUB-RESEARCH.md).
- **Codex:** research (above) plus two review rounds on MemReplit (`docs/design/memreplit-review-1.md`, `-2.md`). Every P0 from both rounds is fixed: recorder leaks, a Check → Repeat lock-up, the mic staying muted when autoplay is blocked, double `/build`, the dev-mode processing freeze, save corrupting untouched fields, unordered reference saves, a false-"Now" hole in `decide()`. 51 tests, type-check and build pass.
- **Verified in the browser against the mock server (the real HTTP client):** upload → `/process` → polling → exactly **one** `/build` (in dev StrictMode) → Review; save with `If-Match` (only edited cards marked `editedBy: family`, server fields kept, stale ETag → 409); moving her Wait moment cuts a new reference (checkpoint v2) before the save; Show Amma attempt upload; a pinned reply plays on the first Wait of a cooking run and only once; compare-by-eye; every route at 375 px.
- **Not verifiable here:** camera, microphone and speech (the preview pane blocks them, so test in Chrome on `localhost`), and real AWS (no backend code is pushed yet). Codex's advice for tonight's recording: film a genuinely processed recipe, and show **Compare by eye** unless the real `check-pan` passes its tests (≥ 3/4 clear checks right, 0 early "Now", 2/2 blocked refused).
- **Naming:** "Replit" is an existing company's name; worth a check before a public submission.

---

## Morning: the Andaaz Se frontend

*Written overnight by Claude Code while you were away. Branch `ui/andaaz-se-frontend`, **nothing committed or pushed yet**.*

## TL;DR

- A complete React frontend for **Andaaz Se** now lives in [`frontend/`](../frontend/README.md): a landing page with a procedural 3D pickle jar, upload with real byte progress, a live processing timeline, recipe Q-cards with frame-accurate clip replay, voice-or-typed **Ask Dadi**, a hands-free **cook-along** with camera, an **Evidence** view for the AWS beat, and a **palette lab** with 12 colour themes.
- It follows BLUEPRINT-v6's golden path (1:09 upload → 1:16 cards → 1:43 voice question → 1:58 chilli replay → 2:22 AWS evidence) and its honesty rules: no fake loaders, timers or transcripts; amounts appear only when someone said them.
- Until your friend's backend URL is plugged in, it runs **clearly labelled demo data**. The contract for the backend is [`docs/API-CONTRACT.md`](API-CONTRACT.md); `npm run mock` starts a runnable mock of it.
- Iterated with Codex (GPT-6.3-Astra, ultra): design direction plus **two full review rounds** (`docs/design/codex-review-1.md`, `-2.md`); every P0 and P1 it found is fixed. A third round was cut off when Codex hit its **usage limit at ~05:05 (resets 09:02)**, so I verified the round-2 fixes myself, in code and in the browser. 53 tests pass; type-check, lint (warnings only) and production build are clean.
- The 12 palettes are also on a private page you can open from any device: https://claude.ai/artifact/VmYZFgpp1oAUA4QhiUZMnd

```powershell
cd frontend; npm install; npm run dev
```
Open http://localhost:5173. To use the real backend: click **Demo data** (top bar) → paste the API URL → **Test /health** → **Use this backend**.

## What to decide (only you can)

1. **Default palette.** It's *Guntur Chilli* (ivory + chilli red, Codex's pick). Compare all 12 at `/design` or on the page linked above. To change the default: `DEFAULT_PALETTE_ID` in `frontend/src/lib/palettes.ts` and `data-theme` in `frontend/index.html`. My runner-up for the video: *Haldi Dusk* (dark, turmeric).
2. **Cook-along in the video?** It's outside V6's base cut, so **Ask Dadi** is the primary button and Cook along is secondary. Keep or swap.
3. **Voice question auto-send.** On by default ("Send when I stop speaking"): matches the 1:43 beat with no extra tap. Untick it to edit before sending.
4. **Footage disclosure.** Set `VITE_MEDIA_DISCLOSURE="AI-generated cooking footage for demonstration · AI voices"` (or have the backend send `video.disclosure`): it prints under every player.

## What I verified, and what I couldn't

| Verified in the browser | Not verified |
|---|---|
| Every route on desktop and at 375 px, light and dark; no sideways overflow on any page | **Camera and microphone**: the Claude preview pane blocks them. Denied states were checked; live capture needs Chrome on `localhost` |
| **Live HTTP path** against the contract mock: CORS, `/health`, pre-signed-style PUT with progress, job polling with real stage timestamps, saved recipe, byte-range video, Ask, Evidence | Your friend's **real backend** and real AWS: no backend branch or URL was on GitHub |
| Clip replay stops on the exact second (e.g. 4.0 → 6.96 s; citation 9.5 → 14.96 s) using a 25 s synthetic test pattern | Telugu recognition quality in Chrome's speech API |
| Ask: grounded chilli answer (12 words), jaggery "didn't say how much", refusal off-recipe; "Hear Dadi explain" closes the drawer, centres the card, plays only her advice | Amplify deployment (config written, not run) |
| Upload → pipeline → ready → saved title; demo video survives reload (IndexedDB) | Physical phones (emulated 375 px only) |

## Files

- `frontend/` — the app ([README](../frontend/README.md): routes, voice/camera notes, mock, deploy).
- `docs/API-CONTRACT.md` — every route, JSON shape, CORS, and how to map Amazon Transcribe output. **Send this to your friend first.**
- `frontend/scripts/contract-mock.mjs` — in-memory mock of that contract (`npm run mock`), also a readable reference.
- `docs/design/` — Codex's brief and direction (palettes, motion, 3D, IA), both review rounds, and `palettes.html`.
- `amplify.yml` — Amplify Hosting build for `frontend/` (add the SPA rewrite in the console; see the frontend README).

## Next steps, in order

1. Friend: implement the contract; set S3 + API CORS for `http://localhost:5173`.
2. Point the app at the backend; run the golden path once with the real 25 s input. Check by hand: the **1 kg** card, the chilli citation (Dadi's last ~5.5 s of I03), and the Evidence job name matching the AWS console.
3. Pick the palette and the decisions above; commit the branch; deploy to Amplify.
4. Record the app screens for the video from the **live** backend only (never demo or mock data).
