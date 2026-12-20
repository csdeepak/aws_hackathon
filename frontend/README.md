# Andaaz Se · frontend

React 19 + Vite + Tailwind v4 + `motion` + react-three-fiber. One cooking video becomes recipe cards with the cook's own clips, a grounded Q&A, a hands-free cook-along, and an evidence view of the AWS job.

```powershell
cd frontend
npm install
npm run dev        # http://localhost:5173, demo data until a backend is connected
npm test           # 53 unit + component tests
npm run typecheck
npm run build      # dist/
npm run mock       # contract mock on http://localhost:3001 (no AWS; for testing the live HTTP path)
```

**Testing the live path without the real backend:** run `npm run mock`, then in the app click **Demo data** → `http://localhost:3001` → **Use this backend**. Upload any MP4: the mock stores it in memory, walks the job through timed stages, serves the video with byte ranges, answers a few questions and returns evidence marked *MOCK · not an AWS record*. Its source (`scripts/contract-mock.mjs`) doubles as a readable reference for the JSON the frontend expects.

## Connect the backend

- **Build time:** `VITE_API_BASE_URL=https://<api-id>.execute-api.ap-south-1.amazonaws.com/prod`
- **Run time:** click the **Demo data** pill (top bar) → paste the URL → **Test /health** → **Use this backend**. Saved in `localStorage`.
- Optional: `VITE_FEATURED_RECIPE_ID=<id>` makes **Try Dadi's recipe** open that saved recipe.

Contract for the backend: [`../docs/API-CONTRACT.md`](../docs/API-CONTRACT.md) (types in `src/lib/api/types.ts`).

**Demo mode is for design and rehearsal only.** Every screen it drives says *Demo data*; its pipeline stages say *Simulated (demo)*; its answers say *demo answer, not Bedrock*; its evidence says *not an AWS record*. Record the submission video against the real backend.

## Screens

| Route | What | Blueprint beat |
|---|---|---|
| `/` | Hero with the 3D jaadi, the notebook → Q-card scroll moment, how it works, checkpoints, AWS | story |
| `/create` | Drag-and-drop upload with real byte progress, languages (te-IN + en-IN default) | 1:09 |
| `/create/:jobId` | Live pipeline from `GET /jobs/:id`, then the first cards settle in | 1:13 |
| `/library` | Saved recipes as notebook covers | 1:40 reopen |
| `/recipes/:id` | Sticky clip player (frame-accurate clip stop, chaptered timeline) + ordered Q cards + Ask drawer (mic or typed) | 1:16–2:06 |
| `/recipes/:id/cook` | Kitchen mode: big step, her clip, camera with pan outline, voice commands (next / repeat / check / back), wake lock | extra |
| `/recipes/:id/evidence` | Transcribe job receipt, language split, transcript with word timings and search, seconds → card mapping, AWS trace | 2:22–2:40 |
| `/design` | Palette lab: 12 palettes with live WCAG checks, motion tokens | — |

## Voice and camera

- **Voice question:** Web Speech API (Chrome/Edge). Language toggle English / తెలుగు / हिन्दी. The recognised text lands in the box, editable, then sends with `inputMode: "voice"`. Answers are read aloud with the browser voice, or the backend's `audioUrl` (e.g. Polly) if it sends one.
- **Cook-along commands:** continuous recognition, paused while the app speaks so its own voice never triggers a command. Keyboard: ← → R C Esc.
- **Camera:** `getUserMedia` only; brightness from real pixels warns about low light; a frame (JPEG ≤ 960 px) leaves the device only on **Check**.
- Mic/camera need `https` or `localhost`, and a real browser: the Claude desktop preview pane blocks them, so test these in Chrome.

## Design system

- Palettes in `src/lib/palettes.ts` (8 from the Codex review, 4 by Claude). Default **Guntur Chilli** (Fraunces + Source Sans 3). Switch from the palette button or `/design`.
- Motion tokens in `src/lib/motion.ts` (touch 100 ms → story 650 ms; enter `cubic-bezier(.16,1,.3,1)`). `prefers-reduced-motion` turns off tilt, float, scroll choreography and springs.
- Quantity labels: **✓ Confirmed**, **≈ Estimated**, **◇ Not specified**. A missing amount is never shown as an estimate.
- 3D: `src/components/three/JarScene.tsx`, procedural (lathe/instancing/Lightformers, no model files or network), lazy-loaded, DPR ≤ 1.5, paused when off screen, skipped when WebGL is unavailable.

## Deploy (AWS Amplify Hosting)

`amplify.yml` at the repo root builds `frontend/`. In the Amplify console add the SPA rewrite: source `</^[^.]+$|\.(?!(css|gif|ico|jpg|js|png|txt|svg|woff|woff2|ttf|map|json|webp|mp4)$)([^.]+$)/>` → target `/index.html` → type `200 (Rewrite)`, and set `VITE_API_BASE_URL` as an environment variable.
