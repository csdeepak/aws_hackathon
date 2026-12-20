# What the GitHub history says, and the idea it points to

*Sun 20 Dec 2026, ~13:45 IST. Sources: `gh` on csdeepak/aws_hackathon (issues, PRs, PR review comments, commit comments, discussions, events), every commit on `main` and `features-and-reports`, and files deleted in the pivot (recovered from history).*

## 1. What's on GitHub

| Looked for | Found |
|---|---|
| Issues, PRs, PR review comments, issue comments, commit comments, discussions | **None.** Discussions are disabled. |
| Collaborators | `csdeepak` (Deepak, 7 commits) and `as-45` (Athreya Shashidhara, 3 commits) |
| Branches | `main`, `features-and-reports` (Athreya, 08:28 today: report, features, architecture, build plan, sample JSON) |
| Backend code | **None yet.** `PROJECT-REPORT.md`: "App code: not started", "AWS: not deployed yet" |

So the "comments" are the commit messages and the review files committed to the repo: Codex red-team rounds, a six-persona panel, two blind reviews, and the team lead's own flow.

## 2. Timeline of the idea

| When (IST) | Commit | What changed |
|---|---|---|
| Sat 03:19 | `18c175a` | Ideation. Codex's recipe review finds the gap nobody fills: **Amma's two moments, "Wait" and "Now", for the same decision.** |
| Sat 03:54 | `d356f00` | Team lead's flow + **screen-by-screen walkthrough**: Capture → recipe package → family Review → Replay with voice guidance and camera Check. Panel and Codex red-team reviews. |
| Sat 09:06 | `2347144` | Script v5 "Amma, like this?". Blind reviews agree the heart is **Amma's reply to a failed attempt, played when the pan repeats the mistake** ("Show Amma"). |
| Sat 16:13 | `9659cd2` | **Pivot to Andaaz Se** (Avakaya, Q cards + clip replay). Wait/Now files deleted. No live camera. |
| Sun 08:28 | `906f7ef` | Athreya's architecture: Express + ffmpeg server, `process-recording` and **`ask-recipe`** Lambdas. "The `check-pan` Lambda is replaced by `ask-recipe`." |
| Sun 13:12 | `ad3881f` | Veo footage pack for the Andaaz Se film. |
| Sun ~13:30 | (your diagram) | **`check-pan` is back**, screens are **Capture · Review · Show Amma · Cook (camera, mic, Check)**, server does **clip/frame cutting**, S3 holds **replies**. |

Your diagram brings back the Wait/Now product flow on top of the Andaaz Se pipeline.

## 3. Decisions and comments worth keeping (from the reviews)

**The product (team lead, `team-product-flow.md`)**
- Amma's phone records **video and voice** while she cooks; she explains what, why, and how it improves the taste.
- The recording becomes one package: **visual cards and checkpoints**.
- Later, the learner mounts a phone the same way; the app **watches the live camera and guides by voice**: what to add, and when.

**Rules every reviewer agreed on**
1. **Follow her eyes, not her clock.** Her timings are a reference ("Amma took about 12 min"), never a timer. Checkpoints decide.
2. **Keep her "why".** "My reasons *are* the recipe" (panel, Amma persona). One why line per card, in her voice.
3. **Bedrock describes, our code decides.** Show Bedrock's structured observation (e.g. `gap_stays_open`, `view_blocked`, confidence) and the Lambda rule that compares it with **Amma's own Wait and Now**; refuse on blocked view or low confidence (**Can't compare**).
4. **Voice is the interface at the stove.** Greasy hands don't tap: "next", "repeat", "check"; the screen shows one big **WAIT / NOW**. The three-frame comparison is for judges, not the cook.
5. **Live, but not constantly.** Check only at checkpoints (tap or "check"), with **two frames 1.5 s apart**.
6. **"Set up like Amma"**: a pan-outline framing guide on capture and on cook.
7. **Show Amma**: the learner attaches a failed attempt to a step; Amma records a short reply and pins it **"play when her pan looks like this"**. It plays once, on a matching Wait. A fresh run already at Now stays silent; a blocked lens never fires it.
8. **Honesty**: no grams from video; amounts only as said; "family-corrected" marks on edits; label re-enactments and AI footage; real test results (≥3/4 clear checks right, 0 early "Now", 2/2 blocked refused) or label it a manual comparison.
9. **Don't call it Amma's "first try".** She marked "too early" on purpose, to teach.
10. **Different second kitchen** (stove, pan, light), or the match proves nothing.

## 4. The idea: MemReplit

**One line:** *Record Amma cooking once. Cook it later with her voice and her eyes guiding you.*

| Screen | Who | What happens | AWS (your diagram) |
|---|---|---|---|
| **1. Capture** | Family, in Amma's kitchen | Browser camera + mic record her cooking (framing guide). Upload. | Express + ffmpeg → **S3** → Lambda `process-recording` → **Transcribe** (te-IN + en-IN) → **Bedrock** drafts cards |
| **2. Review** | Family | Fix misheard words, confirm amounts (as said only), keep her why, **mark Wait and Now** on her video for each checkpoint. Save. | S3 `recipe.json` (If-Match), server cuts **reference frames** at the marks |
| **3. Show Amma** | Learner, then Amma | Learner attaches a failed attempt to a step. Amma watches it and records a voice reply pinned to **Wait** ("play when her pan looks like this"). | S3 (attempts, replies) |
| **4. Cook** | Learner, later, anywhere | Step-by-step voice guidance plays **her clips**; framing guide; say **"check"** → two frames → verdict **WAIT / NOW / Can't compare**. Wait plays **Amma's reply** (once), else her Wait clip; Now plays her "ippudu". **Hear why** replays her reason. | Lambda `check-pan` → **Bedrock** describes the pan → **our rule** decides; **CloudWatch** request IDs |
| Extras | | Library, Evidence (job, words, times, request IDs), Ask (if the backend keeps `ask-recipe`) | |

## 5. Open points for the team

- **Name:** "Replit" is an existing company's name, so check that "MemReplit" is safe for a public submission.
- **Story vs. product:** the filmed story (Andaaz Se, Avakaya, v6) has **no Check**. Avakaya's checkpoint would be "every piece coated" (mix). A clearer Wait/Now cue exists in the old research (halwa's spatula line, jaggery syrup ball in water).
- **Backend:** routes for `check-pan`, attempts, replies and Wait/Now marks aren't in Athreya's `ARCHITECTURE.md` yet. The frontend will propose them in `docs/API-CONTRACT.md`.
