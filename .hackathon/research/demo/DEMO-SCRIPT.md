# Demo video script: "Wait / Now"

*FINAL (version 3.2, retimed to 2:52 with a 2:57 maximum export), Sat 19 Dec 2026. Built from:*
- *the team lead's idea and product flow;*
- *Claude's draft and walkthrough;*
- *Codex rounds 1 and 2;*
- *the six-persona panel;*
- *the creative and research pass;*
- *the aws-hackathon-strategy rules.*

*Then a **blind A/B review**: a Codex reviewer and a Claude reviewer each saw only two unlabelled scripts. **Both picked this version over version 2.** Codex scored it 30/35 against 24, with 88% confidence. Claude scored it 29/35 against 25, with 72% confidence. Their shared fixes are applied below. Reviews: [blind/REVIEW-codex.md](blind/REVIEW-codex.md), [blind/REVIEW-claude.md](blind/REVIEW-claude.md). Version 2: [DEMO-SCRIPT-v2.md](DEMO-SCRIPT-v2.md).*

> **The rule above all:** every frame is real. Amma's real words, a real second kitchen, real AWS output and real test counts. Anything acted is labelled **Re-enactment** while it plays. We build only what this video shows.

---

## 1. The idea in one breath

**Recipe videos keep the "add it now". They cut Amma's "not yet". We saved both, in her voice.**

1. **Capture.** Amma cooks once, with a phone on a tripod beside the stove or on the front edge of the hood. She talks the way she always does, in Telugu and English. She says what she adds, roughly how much, and **why**.
2. **Package.**
   - Amazon Transcribe turns her mixed speech into a timed transcript.
   - Amazon Bedrock drafts step cards. Her amounts stay *in her words*, beside her hand gesture, and each card carries her reason.
   - The family corrects the cards and pins two moments for the key decision: **Wait** (too early) and **Now** (ready).
3. **Replay.**
   - Anyone, in any kitchen, cooks it later, guided step by step by Amma's own recorded clips.
   - At the checkpoint they tap **Check**. The app says whether their pan looks like Amma's *Wait* or her *Now*, or *"Can't compare"* if it can't see.
   - Amazon Bedrock describes each frame; an AWS Lambda rule decides.

**Product line:** *Follow Amma's eyes, not Amma's clock.*

---

## 2. Three decisions before anyone films

| Decision | Do this | Why |
|---|---|---|
| **The dish and the cue** | Use **the dish Amma really makes**, where her "ready" is something **you can see**. **Default: carrot halwa.** "Sugar now?" Drag the spatula: the gap fills back in (wait) or stays open (now). **Alternative: a jaggery-syrup sweet** (the drop dissolves in water, or forms a soft ball). If you use it, frame the **water bowl**, not just the pan, and never show raw jaggery being added. | One pan, one stroke and one ingredient (sugar), from the question to the pour. **Test it:** someone who doesn't know the dish should be able to tell her two clips apart, muted, on a phone. |
| **Language** | **Only Amma's real Telugu and English.** No Hindi, Kannada or Tamil anywhere (not "sakkare", not "andaaz"). Use her actual word for sugar. | Consistency is credibility, and the switch between Telugu and English is our clearest AWS proof. |
| **The second cook** | **A teammate at a genuinely different stove** (a different room or house), with a tripod. Labelled truthfully: *"Teammate · second kitchen"*. Your US sister contributes **one real voice note**. She doesn't have to film a staged US kitchen. | Codex: a US insert plus a local check looks staged. A truthfully labelled second kitchen is stronger. |

**Working title: "Wait / Now".** It's universal and it matches the buttons. If Amma naturally says **"Aagu"** ("Wait") on camera, it makes a strong alternative title. Don't put a line in her mouth to get it.

---

## 3. Hooks: what keeps a tired judge watching

Codex watched version 2 as the 143rd video of the day. It looked away at 0:08, reached for the phone at 0:24, and lost interest during the jokes that explained too much. Version 3 keeps the hooks that are **real, quick and part of the story**, and cuts the ones that lean on stereotypes or props.

| # | Time | Hook | Kind |
|---|---|---|---|
| H1 | 0:00 | **"Sugar now?"** A 2-second hold so the viewer picks a side, then Amma's real interruption, subtitled: *"Aagu, ippude vaddu."* ("Wait, not just yet.") | Viewer votes, then a twist |
| H2 | 0:05 | **The product, on screen by the 9th second:** a card with two saved clips, **Wait** and **Now**. *"We saved both answers, in Amma's voice."* | Early reveal |
| H3 | 0:09 | **The sister's real question gets the laugh.** Her voice note: *"Amma, konchem ante entha?"* ("how much is 'a little'?"). Amma's real reply: *"Choodu, telustundi"* ("Look, you'll know"). Subtitle: *"a little… (how little??)"*. Then the sister's last words run over the changing pan. *(Both blind reviewers: give the sister the time, and cut the spoon gag.)* | Laugh, and you meet the person with the problem |
| H4 | 0:23 | **"The pan won't wait for a reply."** A still photo of the pan, "is this ok?", sits beside the live pan, where the gap is visibly closing | A truth everyone recognises |
| H5 | 0:42 | **Hear the switch.** Her phrase replays while the Transcribe output highlights the exact point where Telugu becomes English | Proof you can hear |
| H6 | 1:22 | **"Wait or Now? You decide."** Two seconds on the learner's pan, with the answer hidden | Viewer plays along |
| H7 | 1:35 | **The knock:** silence, Amma's real "wait" clip, then the dull knock of a full sugar bowl going back on the counter. Nobody talks over it. | Emotional peak |
| H8 | 1:51 | **A blocked view, then it admits it.** *"Can't compare."* The cook taps **Replay Amma's clips** and carries on. | Trust |
| H9 | 1:58 | **One request, followed all the way.** The same request ID on the phone, then a labelled strip **S3 → Bedrock → Lambda**, Bedrock's enlarged observation, and the Lambda decision. Said aloud: *"Bedrock describes. Code decides."* *(The "Wrong window" joke was cut; both reviewers said it only lands with engineers.)* | Proof you can follow |
| H10 | 2:13 | **"Did it ever say Now too early?"** One headline number, then the six thumbnails flash past with misses visible. **6 seconds.** | A real question |
| H11 | 2:19 | **"One judge left. We hid our answer."** Amma gets **two unlabelled clips of the pan only**, each ending *before* any hand moves toward the sugar. For each she says Wait or Now. Then the app's calls are revealed beside hers, **even if she disagrees**. | Suspense, and Amma's authority |
| H12 | 2:33 | **Amma's real reaction.** If she nitpicks naturally (for example *"baagundi… kaani inkonchem neyyi veyyaalsindi"*, "looks good… but you should've added a bit more ghee"), subtitle it **literally**. Never translate it as "perfect". | Laugh and warmth |
| H13 | 2:41 | **The callback:** the same angle as the opening, a *different* moment, her real *"ippudu"* ("now") and the sugar pour. End card: ***"We kept the part where Amma said 'wait'."*** | Payoff |

**Optional, only if the material is real:** a real family WhatsApp thread with a genuine *"konchem ante entha?"* ("how much is a little?") or an "Amma is typing…" moment. Use a screenshot of the real chat and blur the names. **Never type a fake chat.**

**Lines worth using** (pick one for the opening and one for the end; never stack them):
- *"Every recipe says 'cook until done.' Only Amma knew when that was."* (panel)
- **"Recipes travel. Hands don't."** (creative pass)
- **"Follow Amma's eyes, not Amma's clock."** (the team's own; the best line in the repo)

**Cut after review, and why:**
- "AI knows 10,000 halwa recipes": an invented benchmark.
- The uncle joke: a stereotype, and it insults relatives.
- "Telugu mothers don't say perfect": turns a person into a type, and the translation is false.
- "Receipts 🧾": slang that needs translating.
- The fridge of labelled boxes: obviously props.
- "0 grams invented": sounds like zero grams added.
- "Konchem isn't an amount": inaccurate, because konchem *is* an amount.
- The two clocks and "two winters later": arithmetic and a fictional calendar.
- "Call ended": reads like a death.
- "Same as mine": scripted sentiment.

---

## 4. Beat sheet: 2:52, with 5 seconds spare for real response times (export at most 2:57)

*The rules say "a demo video **under three minutes**", so the exported file must stay below 3:00. The extra 12 seconds over the 2:40 cut go to the emotional beats: the sister's voice note (+4 s), Amma's "why" (+3 s), Amma judging (+3 s) and the final hold (+2 s).*

**Legend:** 🎥 picture · 🔊 sound · 💬 text · ☁️ AWS on screen

### Act 1: The problem, in 27 seconds

| Time | Beat |
|---|---|
| **0:00–0:05** (H1) | 🎥 The sugar bowl beside the pan, a spatula drawing a line through the halwa. 💬 *"Sugar now?"* (hold 2 s). 🔊 Amma, off-camera, in her own words: *"Aagu, ippude vaddu."* The hand stops. |
| **0:05–0:09** (H2) | 🎥 The actual app: a recipe card with two clips, **Wait** and **Now**. 💬 *"We saved both answers, in Amma's voice."* |
| **0:09–0:20** (H3) | 🎥 *Only if real:* the last spoonful scraped from a steel tiffin box she packed (2 s). **Let her voice note breathe (11 s):** keep one more real sentence from her, about what she misses or which step she keeps getting wrong. 💬 *"My sister · USA"* (add *"10½ hours behind"* only if her location and the date support it). 🔊 **Her real voice note:** *"Amma, konchem ante entha?"* → Amma's real reply *"Choodu, telustundi"* → 💬 *"a little… (how little??)" / "Look, you'll know."* Her last words run over the next shot. *(Optional, only if real: the fridge of failed attempts.)* |
| **0:20–0:23** | **What does "ready" look like?** 🎥 A spatula line in the learner's pan. 🔊 *"Like this?"* 🎥 A brief hold on the gap. |
| **0:23–0:27** (H4) | **Too late.** 🎥 A split screen: the photo sent to Amma stays still while the live pan changes. 💬 *"The pan won't wait for a reply."* |

### Act 2: Capture and package (0:27–1:07)

| Time | Beat |
|---|---|
| **0:27–0:42** | 🎥 A wide shot of the tripod rig and **Record**, then a close-up of her ingredient, her hand gesture for the amount, and the stir. 🔊 **Amma explaining *why*, switching between Telugu and English naturally.** Subtitled. Use a reason that's genuinely about this dish, ideally what goes wrong if the sugar goes in early. *Don't feed her the answer.* **15 s:** room for two of her reasons, or one reason and her small laugh. |
| **0:42–0:50** (H5) ☁️ | 🎥 That phrase replays over the **real Amazon Transcribe batch output**, enlarged, with the language spans highlighted at the boundary the job actually found. 💬 *Amazon Transcribe · Telugu + English*. **If the job didn't separate the languages, show the miss and the family's correction.** Don't fake it. |
| **0:50–0:59** ☁️ | 🎥 Her source phrase beside the **real Amazon Bedrock draft card**: the step, *amount in her words* next to the clip of her hand, and her **why**. A family member fixes one word (tagged *family-corrected*). 💬 Beside the amount: ***"Her words, her hand. 0 grams invented."*** Pull back to show 3–4 step cards: **the recipe package**. 💬 *Drafted by Amazon Bedrock · corrected by family*. |
| **0:59–1:07** | 🎥 On the sugar step, the family pins **Wait** and **Now**. Both clips loop side by side with one arrow: 💬 *"Gap fills = wait · Gap stays open = now"*. This teaches every viewer, including international judges, how to "play" at 1:22. |

### Act 3: Replay, the hero sequence (1:07–1:58)

| Time | Beat |
|---|---|
| **1:07–1:13** | 💬 *"Teammate · second kitchen"*. 🎥 A **visibly different** stove, pan, light and tripod. The **same recipe** opens on that phone. A framing outline reads *"Set up like Amma: pan inside the circle."* |
| **1:13–1:22** | 🎥 Normal guided cooking. 🔊 **Amma's own recorded instruction and reason** play for the step. The cook follows it and taps **Next**. The next card shows the checkpoint instruction. *(Spoken "next" only if it really works with stove noise.)* |
| **1:22–1:38** (H6, H7) | **1:22–1:24:** the learner's pan at full size. 💬 *"Wait or Now? You decide."* **1:24–1:38: one unbroken take**, a split screen of the phone's screen recording beside a second phone filming the hands and pan. The cook taps **Check**, and you see the real wait for a response. When the result lands, the learner's frame appears **beside Amma's Wait and Now** (large, readable on a phone). The app shows **"Looks like Amma's Wait"**, Amma's real clip plays, and **the full sugar bowl goes back down.** *Knock.* |
| **1:38–1:51** | 💬 *"Later · same batch"* (a cut between checks only, never during one). The same handle and angle. **Check** → **"Looks like Amma's Now"** → her real later clip → the pour. Hold for 2 s. |
| **1:51–1:58** (H8) | 💬 *"Separate test · blocked view"*. A hand or steam covers the view → **"Can't compare."** → the cook taps **Replay Amma's clips** → the clips play. |

### Act 4: Proof and heart (1:58–2:52)

| Time | Beat |
|---|---|
| **1:58–2:13** (H9) ☁️ | 💬 *"Back to the first Wait."* <br>① **3 s:** the same frame and the same short request ID on the phone and in the CloudWatch log. <br>② **4 s:** a labelled strip, **Amazon S3 → Amazon Bedrock → AWS Lambda**, the request ID visible throughout. <br>③ **4 s:** the real Bedrock observation for each frame, enlarged (e.g. `"liquid_in_track": "present"`). <br>④ **4 s:** the Lambda rule comparing it with Amma's two labelled moments, returning WAIT (and "can't compare" when they conflict or the view is unclear). 🔊 Said aloud: *"Bedrock describes. Code decides. Amma has the last word."* |
| **2:13–2:19** (H10) | 🎥 One headline: **"Said Now too early: _ of 2"** (filled in **only after scoring**, never pre-read). Then the six thumbnails flash past with expected versus actual, misses visible. 💬 *"One family. One dish. Tested."* |
| **2:19–2:41** (H11, H12) | 💬 *"One judge left. We hid our answer."* 🎥 Amma watches **two unlabelled clips of the pan only**, each ending before any hand moves toward the sugar. For each, she says Wait or Now. Then the app's two calls appear beside hers, **even if she disagrees** (if she does, say so on screen: *"Amma disagreed. She wins."*). 🔊 Her real reaction, subtitled literally. **22 s:** leave room for her to think out loud, and for one laugh. |
| **2:41–2:52** (H13) | 🎥 The opening angle again, at a different moment. Her real *"ippudu"*, and the sugar goes in. 💬 ***Follow Amma's eyes, not Amma's clock.*** → **Wait / Now** → *"We kept the part where Amma said 'wait'."* If the family has one real line about cooking together, it replaces the first tagline. **Hold the last frame for 2 s** in silence before the title. |

**Total: 172 s (2:52).** Act 1: 27 s · Act 2: 40 s · Act 3: 51 s · Act 4: 54 s. The spare 5 seconds absorb real response times, so the **export is 2:57 at most. Check the final file length before uploading; 3:00 or more breaks the rule.** If it runs long, trim the tiffin shot first, then the end hold, then Amma's judging beat back to 19 s. **Never cut the sister's voice note, never cut 1:22–1:51, and never splice a result into a live take.**

---

## 5. Honesty gate: each claim and what must exist

| Shown | Must exist, or change the shot |
|---|---|
| The switch between Telugu and English | **The real Transcribe output on this audio.** Setting `IdentifyMultipleLanguages` only proves the configuration. If a mid-sentence switch isn't detected, show what it did detect. |
| Recipe cards from Bedrock | A real Bedrock run on this transcript. Family edits tagged. Nothing invented: no grams, no reasons she didn't give, no time estimates. |
| Wait / Now results | A real Bedrock observation plus a Lambda rule on these frames, in one unbroken take. **If the code just renames the model's verdict, say so.** |
| Amma's voice in the app | Only her real recorded clips. The app's own text says *"Looks like Amma's Wait"*. We never put words in her mouth. |
| Voice commands | Only after a real run with stove noise. Otherwise taps (still voice-*guided*). |
| Test numbers | Six distinct attempts, separate from her two reference clips, labelled by Amma **before** the app sees them, with neutral filenames. **No placeholders in the export.** |
| The second kitchen | A genuinely different stove, labelled truthfully. |

### The motion problem: test it before filming
**The cue is motion, but the model sees stills.** A gap that just opened and one that stayed open can look the same in a single frame. So each **Check** takes **two frames**: one right at the stroke, and one a fixed beat later (try 1.5 s). The vision model judges whether the gap is *still open* in the later frame. Sample at the same timing in both kitchens. **Test this on the cold-rehearsal footage before the real cook.** If the two states can't be told apart reliably, ship the manual comparison of the two loops.

### Decision gate: Sunday 9 AM IST
*(Moved up from noon, so there are about 15 hours to recut.)* **Cut both edits on Saturday night**, the automatic one and the manual one, so the gate only chooses between them.
**Pass** means at least 3 of the 4 clear attempts correct, 0 of 2 early attempts called Now, and 2 of 2 blocked attempts refused (a refusal on a clear view counts as a miss).
- **Pass:** ship the automatic **"Looks like…"**, and the cook still decides.
- **Miss:** the same timeline, labelled **"Manual comparison"**. The learner compares the two real loops and Amma's voice plays. Drop the claims about refusing; at 1:58 show the Bedrock card draft beside its source instead of the decision rule. Report the failed test honestly.
- **People can't tell the clips apart either:** change the cue before filming.

---

## 6. What to film today (Saturday)

**Consent first:** voice, footage, AWS processing and the public submission. Ask what she's happy to show (hands only or her face too). Ask which step people get wrong and what she looks at.

**Rig:** a **stable tripod beside the stove**, or the front edge of the hood angled down, **never over a burner, hot oil or steam**. No trailing cables. Landscape, 1080p at 30 fps. Lock focus and exposure. Test with a cold pan.

**Protect these, in order:**
1. **The Wait take.** Before the cue, ask *"Ippudu veyyocha?"* ("Can I add it now?") and keep her refusal. Then ask *"What would change if I put it in now?"* and keep her real reason.
2. **The Now take.** The same frame and light, one real pour. Never delay the cooking for a retake.
3. **Mixed speech:** 30 s or more of natural Telugu and English while she explains a step. It's the Transcribe proof.
4. **Her hand gesture** for "konchem", in close-up.
5. **The test batch:** six or more distinct attempts in a different pan or setup (2 early, 2 ready, 2 blocked, with a card held close to the lens away from the heat). **Amma labels them before she leaves.**
6. **The clean learner clip** for "One judge left", kept away from her labels.
7. **Extras:** the tiffin box or another real family detail, room tone, the fridge of failed attempts (only if it really exists).

**Also today:**
- Ask your sister for a real voice note.
- Install the AWS CLI and confirm Bedrock model access.
- Run Transcribe on the 30-second mixed clip **first**. It's the quickest way to learn which language claims we can make.

---

## 7. Build list: only what the video shows

1. **Capture:** record, upload to **Amazon S3** (private).
2. **Package:** **Amazon Transcribe** (te-IN and en-IN batch) → **Amazon Bedrock** step cards (amount in her words, why, source timestamp) → **AWS Lambda** validation → `recipe.json`.
3. **Review screen:** cards showing the clip, her words, the translation and the why, with an edit option (edits tagged), plus pinning Wait and Now.
4. **Replay screen:** the framing outline, Amma's clips step by step, **Next**, and **Check** (Bedrock observation → Lambda rule → Wait, Now or Can't compare), **Replay Amma's clips**, and a small request-ID label for the proof shot.
5. **Proof:** the test sheet, CloudWatch logs and a scoped IAM role. No keys or family media in the repo.
6. **Only if time allows:** voice commands, a calibrated spoon, "send to Amma".

**Cut entirely:** YouTube import, "every language" claims, a US continuity shoot, two-winter time jumps, a `/health` page, generated voices, and always-on video analysis.
