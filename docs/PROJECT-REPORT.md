# Andaaz Se: project report

*Status as of Sat 19 Dec 2026, evening IST. Deadline: Sun 20 Dec 2026, 23:59 IST (submit by 20:00 for buffer).*

## In one paragraph

**Andaaz Se** turns one real cooking session into a recipe someone else can follow. A phone records the cook's hands, the pan and her voice. The app uploads that video to AWS, where Amazon Transcribe turns her Telugu and English into timed words. Amazon Bedrock then groups those words into ordered **Q cards**: ingredients, steps, unfamiliar terms, her conditional advice ("if your chilli is hotter, use less") and the family secret at its exact moment. Each card is linked to the clip where she said it. Later, the learner opens the saved recipe, plays Dadi's clips and asks an assistant that answers **only from what Dadi actually said**.

**The pain:** you can buy Avakaya in Mumbai, but not *her* taste. Written recipes lose the decisions made "andaaz se" (by feel), and the person who knows may be far away.

## Where the project stands

| Area | Status |
|---|---|
| Idea and story | **Settled.** Andaaz Se, Dadi's Avakaya, granddaughter (G) in Mumbai. Source of truth: `.hackathon/research/demo/INTENT.md` |
| Demo script | **Settled at v6.** `.hackathon/research/demo/blueprint/BLUEPRINT-v6.md` |
| Demo footage plan | **Settled.** Three Seedance generations, no retakes: `.hackathon/research/demo/seedance/SEEDANCE-PACK.md` |
| App code | **Not started in the repo.** Feature list: [FEATURES.md](FEATURES.md) |
| AWS setup | **Not deployed yet.** Plan: [ARCHITECTURE.md](ARCHITECTURE.md), steps: [BUILD-PLAN.md](BUILD-PLAN.md) |
| win-hackathon phases (`.hackathon/state.json`) | All `not_started`; `decisions.md` and `challenges.md` still empty templates |

## Timeline of the repository

| When (IST) | Who | What |
|---|---|---|
| Fri 18 Dec, 00:22–00:40 | Athreya | Hackathon workflow setup (win-hackathon, Superpowers, AWS strategy skill), two fixes |
| Sat 19 Dec, 03:19 | Deepak (csdeepak) | Ideation research: pain points, Codex second opinions, idea summary (`.hackathon/research/IDEAS.md`, `pain-point-report.md`) |
| Sat 19 Dec, 03:54 | Deepak | First demo scripts for the earlier idea, **"Wait / Now"**, with reviews |
| Sat 19 Dec, 09:06 | Deepak | Wait / Now script v5 with a blind review |
| **Sat 19 Dec, 16:13** | Deepak | **Pivot.** All Wait / Now drafts deleted and replaced by the **Andaaz Se** blueprint (v1 to v6), `INTENT.md`, and `AVAKAYA-REFERENCE.md` |
| Sat 19 Dec, 19:22 | Deepak | Seedance prompt pack for the demo footage, validated in three passes |

Note: `main` was force-pushed during the pivot, so older commit IDs (for example `407cc5c`) no longer exist on GitHub. Anyone with an old local copy should run `git fetch origin` and `git reset --hard origin/main` on a clean `main`.

## What changed with the pivot (Wait / Now → Andaaz Se)

| | Wait / Now (dropped) | Andaaz Se (current) |
|---|---|---|
| Dish | Carrot halwa | Avakaya (Andhra mango pickle) |
| Hero moment | A live camera **Check** compares the learner's pan with Amma's | A saved recipe of **Q cards with Dadi's clips**, plus a grounded assistant |
| AI's job | Bedrock describes pan photos; a rule decides Wait/Now | Transcribe gives timed words; Bedrock picks and groups them into cards; Bedrock answers questions only from her words |
| Live camera analysis | Core | **Not used.** The script forbids visual heat detection |
| Footage | Real family filming | **AI-generated (Seedance) and clearly labelled**; voices synthetic; only app and AWS screens are real recordings |

What carries over from the earlier engineering plan: the private S3 bucket, the SAM template, the `process-recording` Lambda (Transcribe plus Bedrock drafting), least-privilege IAM, CloudWatch logs and the "AI suggests, our code checks" pattern. The `check-pan` Lambda is replaced by an `ask-recipe` Lambda.

## The recipe facts the app must get right

These are locked by the team lead in BLUEPRINT-v6:

- **1 kg of mango.** The source is G's spoken line "That's one kilo of mango." No scale, no inserted digits.
- **Order:** chilli check → chilli in → **grated taati bellam (తాటి బెల్లం, palm jaggery) immediately after the chilli** → mix.
- **Aavapindi = mustard powder.** Both names come from Dadi's line.
- **Chilli advice is conditional:** "Every brand is different. If yours is hotter, use less." No gram value.
- **Never show or say:** a jaggery amount, salt, oil, storage time or shelf life.

## How we're judged, and what earns each criterion

| Criterion | What earns it in this project |
|---|---|
| Idea and impact | The blank "chilli ___ g" in the notebook becomes a decision G can make herself, with Dadi's own words |
| Use of AWS (visible in the video) | One traceable chain: uploaded file → S3 → Transcribe job → timed words → saved card → clip played. Plus Bedrock for cards and answers, Lambda, CloudWatch, SAM |
| Design and usability | Big Q cards, one-tap clip replay, voice question with typed fallback, loading, empty and error states |
| Execution | Working upload → save → reopen → replay → ask, with tests and honest fallbacks |
| Demo video | Under 3:00 (target 2:45), AI footage labelled, real app screens |

## Honesty rules (from INTENT.md and BLUEPRINT-v6)

1. Every app interaction in the video is a real screen recording.
2. All AI-generated footage and voices are labelled.
3. The assistant answers only from the captured recipe.
4. No invented quantities, especially safety-critical ones.
5. The AWS section shows only operations that really ran, with real IDs.

## Top risks and the planned fallback

| Risk | Fallback (from BLUEPRINT-v6 "Fallbacks") |
|---|---|
| Telugu + English recognition fails on the synthetic voices | Use the supported-English lines listed in v6, and say which language was actually processed |
| A card is missing or a clip starts late | Rerun; use the real scrubber; drop the extraction claim for that card |
| Voice input doesn't work | Show the same question typed, then a real Send |
| Assistant can't ground its answer | Remove the exchange; show G finding the chilli card herself |
| AWS proof can't link file → job → clip | Use v6's three "linked operation" substitution beats |
| Time runs out | Build the **base** features only (F1–F7 in FEATURES.md); skip all optional ones |

## Documents in this folder

| File | What it is |
|---|---|
| [PROJECT-REPORT.md](PROJECT-REPORT.md) | This report: status, history, rules, risks |
| [FEATURES.md](FEATURES.md) | Every feature to implement, with acceptance checks, priority and a suggested split between two developers |
| [ARCHITECTURE.md](ARCHITECTURE.md) | How the system is built: components, AWS services, data model, API, security |
| [BUILD-PLAN.md](BUILD-PLAN.md) | Phase-by-phase build steps, each with its result |
| [../samples/recipe.sample.json](../samples/recipe.sample.json) and [../samples/segments.sample.json](../samples/segments.sample.json) | Hand-written sample data, so the screens can be built before AWS is ready |
