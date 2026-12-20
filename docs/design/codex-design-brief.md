# Design brief: Andaaz Se web app (hackathon, final day)

You are a senior product designer and motion designer giving a second opinion. Be concrete and opinionated. Output Markdown, under 1,800 words. No preamble.

## Product
**Andaaz Se** ("by feel") turns one real home-cooking session (phone video + the cook's voice, often Telugu/English code-switching) into a recipe package someone else can follow later.
- Story: Dadi (Andhra grandmother) makes Avakaya (mango pickle). Her granddaughter in Mumbai can buy Avakaya but not *Dadi's*. Dadi gives no grams: "Andaaz se, beta" (by feel, dear). Chilli depends on the brand's heat: "If yours is hotter, use less." Secret: grated taati bellam (palm jaggery) right after the chilli.
- Tagline: "Generations apart. One taste of home."
- Judges: "Would someone who isn't on your team know what to do with it?" One screen to the answer. Demo video < 3 min, AWS visible (S3, Transcribe, Bedrock, Lambda).

## Screens (React SPA, desktop + phone)
1. **Landing / hero** — the emotional pitch, start CTA.
2. **Upload** — pick the cooking video, submit, acknowledgement (real upload progress only).
3. **Processing** — honest pipeline status from the backend (uploaded → transcribing → building cards → ready). No fake progress bars; show real job states and IDs.
4. **Library** — saved recipes.
5. **Recipe (hero screen)** — ordered "Q cards": ingredient cards (e.g. mango **1 kg**, source = her voice), term cards (aavapindi = mustard powder), conditional cards (chilli: "every brand differs, if hotter use less"), secret step card (taati bellam right after chilli, no quantity). Each card replays the exact source clip interval of Dadi's video + her words. Estimates are visibly labelled vs confirmed.
6. **Ask Dadi's recipe** — voice (mic) or typed question, answer grounded ONLY in her transcript, with a link back to the source card/clip; refuses to invent doses.
7. **Cook-along (camera)** — learner mounts phone; live camera with "set up like Dadi" pan-outline framing guide; step-by-step voice guidance ("next", "repeat", "check"); at checkpoints, a frame is compared to Dadi's reference moments ("Wait" vs "Now" vs "Can't compare").
8. **Evidence** — the AWS Transcribe job: file, language(s), word timings, and the mapping from transcript words → saved clip.

## Constraints
- Honesty rules: no fake viewfinder/loader/transcript/timer. Every animation must reflect real state or be decorative only.
- Warm, Indian-home, heirloom, *classy*, not kitschy. Should look award-winning (Awwwards / Apple-level polish), still readable for an older user.
- Stack: React 19 + Vite + Tailwind v4 + `motion` (Framer Motion) + react-three-fiber/drei. Must run smoothly on a mid laptop.

## What I need from you
1. **Eight distinct colour palettes** suited to this product. For each: a name, the mood in one line, and hex tokens for `bg`, `surface`, `surface-2`, `ink` (body text), `ink-muted`, `accent` (primary CTA), `accent-2`, `success`, `warning`, `danger`, plus a suggested display + body font pairing (Google Fonts). Check that ink-on-bg and accent-button text pass WCAG AA; say the approximate contrast ratio. Mix dark and light themes.
2. **Rank them** for this product and say which one you would ship and why (2-3 sentences).
3. **Motion system**: duration scale, easing curves (cubic-bezier values), spring configs, and 6-8 *signature* motion moments specific to this product (e.g. a notebook page turning into Q cards). Note reduced-motion fallbacks.
4. **3D**: 3-4 tasteful 3D concepts doable in react-three-fiber with procedural geometry only (no external model files), and where each belongs. Flag any that would hurt performance or look cheap.
5. **Workflow / IA critique**: what is wrong or missing in the screen list above for a judge who watches a 3-minute video, and the one change with the biggest impact.
6. **Voice + camera UX**: concrete states, micro-copy, and failure states (mic denied, no speech, camera denied, low light, can't compare).
7. **Ten micro-interactions** that make it feel premium.
