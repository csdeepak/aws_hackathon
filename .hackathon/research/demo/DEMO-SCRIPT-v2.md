# Demo video script: "Wait or Now?"

*Version 2 (combined), Sat 19 Dec 2026. Built from Claude's draft, Codex round 1, the six-person panel, the team lead's product flow, the walkthrough and the aws-hackathon-strategy rules. Codex reviews it next in round 2, and the result becomes the final version.*

> **One rule above all:** every frame shows something real. Amma's real words, a real second kitchen, real AWS output and real test counts. Anything re-enacted is labelled while it plays.

---

## 1. The idea in one line

**Recipe videos cut the moment Amma says "not yet". We built the app around that moment.**

- Amma cooks once, explaining in her own Telugu and English. The app saves her steps, her *reasons*, and two moments for the key decision: **Wait** (too early) and **Now** (ready).
- Years later, anyone cooks it in any kitchen. The app guides them step by step in Amma's own voice. At the key moment they say **"check"**, and it tells them whether their pan looks like Amma's *Wait* or her *Now*.
- **Follow Amma's eyes, not Amma's clock.**

## 2. Decisions the team makes first (before filming)

| Decision | Recommendation | Why |
|---|---|---|
| **Dish** | The one Amma really makes, with a cue you can **see**. Best: a **jaggery syrup "ball in water" test** (chakkera pongali or ariselu, Sankranti sweets). Second best: **carrot halwa** (the spatula line stays open). | The cue has to be visible on camera and readable by the vision model. Sankranti ties it to winter. |
| **Language** | **Only Amma's real Telugu + English.** No Hindi, Kannada or Tamil words anywhere. | The panel caught the draft mixing four languages. The Telugu–English switch is also our strongest AWS proof. |
| **Who cooks the second time** | Best: **your real sister** in the US, if she can film 2 minutes on her phone. Otherwise a **teammate in a visibly different kitchen**, labelled *"Teammate · second kitchen · re-enacted"*. | Never label a local teammate "USA". A different stove, pan and light make the comparison mean something. |
| **Name** | See section 7. Codex picked **Abhi Nahi** ("Not yet"). Claude suggests checking a Telugu option too. | – |

---

## 3. How we keep attention: a hook every 12–15 seconds

Judges watch about 200 videos. **Every 12–15 seconds the viewer gets a reason to keep watching:** a question, a laugh, a reveal, a sound, or a payoff to something set up earlier.

| # | Hook | Kind | Where |
|---|---|---|---|
| H1 | **"Would you add it now?"**: the screen asks the viewer, then Amma's voice snaps *"Aagu! Inka ledu."* ("Wait! Not yet.") | Question, then reversal | 0:00 |
| H2 | **The subtitle joke:** *"konchem"* → *"a little"* → *"how little??"* → Amma: *"chudu, telustundi"* → *"look, you'll know"* → caption: ***Spoiler: she did not know.*** | Laugh | 0:14 |
| H3 | **The fridge of shame:** three steel boxes labelled *Attempt 1, Attempt 2, Attempt 3* | Visual joke, and a feeling everyone recognises | 0:24 |
| H4 | **The one-liner:** *"AI knows 10,000 halwa recipes. It doesn't know Amma's."* | Hook line | 0:28 |
| H5 | **The turn:** Amma's real "not yet" clip with *"Every cooking video cuts this part. We built an app around it."* | Reveal | 0:30 |
| H6 | **"Receipts 🧾"**: the actual Amazon Transcribe output, with Telugu and English labelled within one sentence | Proof, played for fun | 0:52 |
| H7 | **"0 grams invented."** The card keeps *"konchem neyyi"* exactly as she said it | A promise | 1:05 |
| H8 | **Play along:** *"Wait or Now? You have 2 seconds."* A visible countdown, then the reveal | The viewer takes part | 1:28 |
| H9 | **The sound:** silence, then the dull *knock* of the bowl going back on the counter | Emotional peak | 1:36 |
| H10 | **Honesty, with a joke:** a hand blocks the camera and the app says *"Can't compare."* Caption: ***Unlike every uncle at a wedding, it admits when it doesn't know.*** | Laugh, plus trust | 1:52 |
| H11 | **The numbers card:** *1 Amma · 2 kitchens · __ test attempts · 0 grams invented* | Proof | 2:12 |
| H12 | **The nitpick ending:** Amma watches the result. *"Baagundi… kaani ghee inka konchem veyyalsindi."* Caption: ***Translation: perfect. (Telugu mothers don't say "perfect".)*** | Laugh, then a lump in the throat | 2:24 |
| H13 | **The callback:** the opening question comes back and is finally answered | Payoff | 2:38 |

**Lines to choose from** (use 2 or 3 at most, never all):
- *"Every recipe says 'cook until done.' Only Amma knew when that was."* (the panel's favourite problem line)
- *"Follow Amma's eyes, not Amma's clock."* (the product line; the team's own)
- *"AI knows 10,000 halwa recipes. It doesn't know Amma's."*
- *"Measurements: konchem, chitikedu, andaaz. Units: Amma."* (chitikedu = a pinch)
- *"Amma is 10½ hours ahead. The halwa doesn't wait."* (IST is 10.5 h ahead of US Eastern in winter)
- *"We kept the part where Amma said 'wait'."* (Codex's end-card line)

---

## 4. Beat sheet (2:45)

**Legend:** 🎥 picture · 🔊 sound · 💬 on-screen text · ☁️ AWS on screen · 🪝 hook

### Act 1: The pain (0:00–0:36)

| Time | Beat | Detail |
|---|---|---|
| **0:00–0:06** | **Cold open** 🪝H1 | 🎥 Full frame: the pan, and a hand holding the sugar or jaggery over it. 💬 *"Would you add it now?"* (2-second hold). 🔊 Amma off-camera: *"Aagu! Inka ledu."* The hand freezes. |
| **0:06–0:12** | **Who and where** | 🎥 Optional, *only if real*: the last spoonful scraped from a steel tiffin box Amma packed. 💬 *"Amma · Hyderabad"* / *"My sister · New Jersey · 10½ hours behind"* 🔊 Spoon on steel. |
| **0:12–0:24** | **Pain 1: vague words** 🪝H2 | 🎥 The real WhatsApp chat, or a **real voice note from your sister**: *"Amma, konchem ante entha?"* ("how much is konchem?"). Amma's real reply. The subtitle joke runs. |
| **0:24–0:28** | **Pain 2: too late** 🪝H3 | 🎥 A photo, *"is this ok??"*, one grey tick → *Next morning* → *"too early 😅"* → the fridge with Attempts 1–3. |
| **0:28–0:36** | **The turn** 🪝H4 H5 | 💬 *"AI knows 10,000 halwa recipes. It doesn't know Amma's."* → Amma's real "not yet" clip → 💬 *"Every cooking video cuts this part. We built an app around it."* → **Name card.** |

### Act 2: Capture (0:36–1:12)

| Time | Beat | Detail |
|---|---|---|
| **0:36–0:50** | **Amma cooks; the phone watches** | 🎥 The phone on the front edge of the hood, or a tripod beside the stove (never over the flame). Amma cooks normally and talks: **what, how much, and why.** *"Medium flame lo pettu… pappu baga veyinchali, lekapothe pachi vasana."* ("Medium flame… roast the dal well, otherwise it smells raw.") 💬 Subtitles, plus small tags reading **WHY** on her reasons. |
| **0:50–0:58** | **Receipts** 🪝H6 ☁️ | 🎥 A screen recording of the **real Amazon Transcribe job output** on that clip, with segments tagged **te-IN** and **en-IN** in one sentence, highlighted. 💬 *"Amma switched languages __ times in one minute. Amazon Transcribe kept up."* (only the real count) |
| **0:58–1:05** | **The two moments** | 🎥 A family member scrubs the clip and pins **WAIT** (the drop dissolves, or the line closes) and **NOW** (a soft ball, or the line stays open). An overlay arrow for international viewers: *"dissolves = too early · ball = ready"*. |
| **1:05–1:12** | **The recipe card** 🪝H7 ☁️ | 🎥 One card: the step, Amma's words, the **why** line, the amount *"konchem (as Amma said)"*, and *"Amma took ~3 min more (a guide, not a timer)"*. 💬 ***0 grams invented.*** ☁️ A small tag: *Drafted by Amazon Bedrock · checked by code · corrected by family*. |

### Act 3: Replay, the hero sequence (1:12–1:58)

| Time | Beat | Detail |
|---|---|---|
| **1:12–1:20** | **A different kitchen** | 💬 *"Two winters later (re-enacted)"* or *"Second kitchen · teammate"*. 🎥 **A visibly different** stove (electric or coil), pan and light. The app shows an outline: *"Set up like Amma: pan inside the circle."* |
| **1:20–1:28** | **Step-by-step voice guidance** | 🎥 Hands busy. 🔊 Amma's own clip plays for the step. The cook says **"next"**. The card shows her why-line. |
| **1:28–1:40** | **"Check."** 🪝H8 H9 | 🔊 *"Check."* 💬 **Wait or Now? 2…1…** (the viewer plays along). 🎥 The app shows a big **WAIT**, with the three frames (hers · Amma's Wait · Amma's Now) as an overlay for judges. 🔊 **Amma's real voice:** *"Inka time undi."* ("There's still time.") 🎥 **The bowl goes back down.** 🔊 *knock*. |
| **1:40–1:50** | **Now** | 💬 *Later · same batch* (a labelled time skip). The cook tests again and says *"check"*. 🎥 **NOW · matches Amma's "now"**. 🔊 *"Ippude veyyali."* ("Add it now.") The pour. Hold for 2 seconds. |
| **1:50–1:58** | **Honesty** 🪝H10 | 🎥 A hand blocks the lens. The app says ***"Can't compare. Replay Amma's clips?"*** The uncle caption appears. |

### Act 4: Proof and heart (1:58–2:45)

| Time | Beat | Detail |
|---|---|---|
| **1:58–2:12** | **How it works, from that same request** ☁️ | 🎥 A real screen recording of the check you just watched: <br>① **Amazon S3**: the family's private clip. <br>② **Amazon Bedrock** returns *structured JSON* for each frame, e.g. `{"syrup_state":"dispersed","view_blocked":false}`. <br>③ The **AWS Lambda** rule compares that with Amma's labelled Wait and Now, and refuses if they conflict or the view is unclear. <br>Say it: *"Bedrock describes. Our code decides. Amma has the final say."* Optional 2-second flash of a `/health` page listing each AWS service as live. |
| **2:12–2:20** | **The numbers** 🪝H11 | 🎥 The test table: **clear matches __/4 · early ones called Now __/2 · blocked ones refused __/2**, with Amma's labels. Misses included. 💬 *"One family, one dish, one decision. Tested."* |
| **2:20–2:36** | **Amma reviews it** 🪝H12 | 🎥 At the table, Amma watches the learner's clip on a phone. Optional: she pauses it where *she* would have added it. 🔊 Her real verdict, ideally the nitpick: *"Baagundi… kaani ghee inka konchem."* The caption joke. |
| **2:36–2:45** | **The callback** 🪝H13 | 🎥 Back to the opening shot: the hand over the pan. This time Amma's *"Ippudu."* ("Now.") 💬 ***Follow Amma's eyes, not Amma's clock.*** → name → *"We kept the part where Amma said 'wait'."* |

**Total: 2:45.** If anything runs long, cut from **0:06–0:12** first, then from **2:20–2:36**. **Never cut 1:28–1:50.**

---

## 5. What has to be true for each claim (honesty gate)

| Shown in the video | Must actually exist |
|---|---|
| Telugu–English segments | A real Transcribe batch job on Amma's real audio, with `IdentifyMultipleLanguages` covering te-IN and en-IN. Show the real output. |
| Recipe card "drafted by Bedrock" | Bedrock really ran on this transcript. Family edits are marked. |
| WAIT / NOW verdict | Bedrock's JSON plus the Lambda rule really ran on these frames. One continuous screen take: tap or say → result. |
| Amma's voice in the replay | Her real recorded clip, **never** generated. The app's own text says *"Looks like Amma's Wait"*. We don't put words in her mouth. |
| "Check" and "next" by voice | Only if it works in a noisy kitchen. Otherwise show taps and don't claim it's hands-free. |
| The test numbers | Real counts from attempts Amma labelled. **Never leave a placeholder in the export.** |
| "Two winters later" | Labelled as a re-enactment while it plays. |

**If the automatic match fails the test** (fewer than 3 of the 4 clear attempts right, any early one called Now, or a blocked one not refused): the hero beat becomes **a manual side-by-side comparison** ("you compare, Amma's clips guide you"), and the video says so. Don't recut a failure as a success.

---

## 6. What to film today (Saturday)

**Before cooking:** get Amma's consent (hands and pan only, unless she wants her face shown). Ask which step people get wrong and what she looks at. Prepare a second pan, a tripod and two charged phones.

1. **Rig:** the phone landscape at 1080p/30, on the **front edge of the hood angled down, or a tripod beside the stove**. Test it with a cold pan first.
2. **Amma cooks, unscripted.** Record the whole cook. Ask once, off-camera: *"Why do you do that?"* Get 30 seconds of clean, natural Telugu and English for the Transcribe proof.
3. **WAIT:** before the cue, ask *"Ippudu veyyocha?"* ("Can I add it now?"). Keep her "not yet" **and** her reason.
4. **NOW:** same frame and light. One real pour. Never delay the cooking for a retake.
5. **Cold open:** the hand over the pan, and her *"Aagu! Inka ledu."* (only if she naturally says something like it).
6. **The test batch:** a different pan or phone. Six or more attempts: 2 early, 2 ready, 2 blocked (a card held close to the lens, away from the heat). **Amma labels them before the app sees them.**
7. **Inserts:** her hands, the bowl, steam, the tiffin box and the fridge boxes (only if real), 10 seconds of room tone.
8. **Ask your sister today** for a real WhatsApp voice note: *"Amma, konchem ante entha?"*, plus, if possible, a 1-minute phone video of her own US kitchen and stove.

**Safety:** nothing over a lit burner or hot oil. No trailing cables. Stop if the rig gets in Amma's way.

## 7. Name options

| Name | Meaning | For | Against |
|---|---|---|---|
| **Abhi Nahi** | "Not yet" (Hindi) | Codex's pick. Judges across India get it, and it names the moment rivals cut. | Amma speaks Telugu, not Hindi |
| **Inka Ledu** | "Not yet" (Telugu) | Authentic. It's her actual words. | Judges outside the Telugu states won't get it without a subtitle |
| **Wait / Now** | – | Universal, and matches the interface | Generic |
| **Amma's Eyes** | – | Ties to "Follow Amma's eyes" | Soft |

**Claude's pick:** *Inka Ledu*, with the subtitle **"Not yet."** on the title card, because it's her real voice. If the team wants maximum reach, use *Abhi Nahi*.

## 8. Build list: only what the video shows

1. **Capture:** record, mark Wait/Now, upload to **S3**.
2. **Pipeline:** **Transcribe** (te-IN + en-IN) → **Bedrock** draft → **Lambda** validation → `recipe.json`.
3. **Review screen:** cards showing the clip, Amma's words, the why-line and the translation, with an edit option.
4. **Replay screen:** the framing outline, Amma's clips step by step, **Check** (Bedrock JSON → Lambda rule → WAIT, NOW or Can't compare), and big buttons.
5. **Proof:** a `/health` page, a test sheet, and an IAM role (no keys in the repo).
6. **Only if time allows:** voice "next" and "check", and a calibrated spoon.
