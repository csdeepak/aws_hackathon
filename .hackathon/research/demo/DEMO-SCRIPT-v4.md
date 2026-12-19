# Demo video script, version 4: "Amma, like this?"

*Version 4, Sat 19 Dec 2026. Rebuilt from the user's side after the team lead's feedback: "explain the pain, explain how we solve it, express the user's feelings rather than the coder's, scratch an itch they already have." Combined from:*
- *Codex bold: "The fight I miss", and Amma's correction arriving at the exact moment;*
- *Codex round 3: "Amma, like this?" and Ask Amma;*
- *Codex options: E, what her hands said that she didn't;*
- *the story writer's treatment;*
- *Claude's options A, B and C.*

*All the honesty rules, the filming safety rules and the test gate from [DEMO-SCRIPT.md](DEMO-SCRIPT.md) (version 3.2) still apply.*

**Runtime: 2:52. Export at most 2:57** (the rules say "under three minutes").

---

## The itch, in her words (the whole film exists to make you feel this)

> Growing up, my brother and I fought over one thing: who gets to scrape Amma's halwa pan. *[Use the family's real ritual.]*
> Now I live in [city]. I have her recipe. It says *konchem*, a little, and *until it looks right*. I followed it. It came out runny, and nobody fought over the pan.
> YouTube is somebody else's Amma. A video call ends. And when I cook, she's asleep.
> **I don't need a recipe. I want to turn around, spoon in hand, and ask: "Amma, like this?"**

## The answer, in four steps a grandparent would follow

1. **Amma cooks once, out loud.** A phone beside her stove records her hands, her pan and her voice: Telugu and English, *what* she adds, *how much* (with her hand), and *why*.
2. **The app understands her.** Amazon Transcribe follows her mixed languages. Amazon Bedrock watches and listens, and turns 25 messy minutes into her recipe. Each step comes in her words, with the clip of her hand for every "konchem", her reason, and **even what her hands did that she never said out loud**. Amma marks the moments that matter: **Wait** (not yet) and **Now** (ready).
3. **Show Amma where you went wrong.** You send the step that failed. While you sleep, Amma watches it and records a five-second reply, **pinned to the moment your pan looked like that.**
4. **Cook with her.** Point your phone at your pan. Her voice guides each step. Tap **Check**, and the app compares your pan with her Wait and her Now. **If your pan looks like your mistake again, her reply plays right then.** Ask *"why?"* and you hear her own answer.

**What makes it ours:** her correction arrives at the moment you're about to repeat the mistake, not when she wakes up. *Follow Amma's eyes, not Amma's clock.*

---

## The film as a story (read this aloud to the team)

It opens on two spoons racing for the last streak of halwa in a steel pan, a memory from India. *Scrape, scrape, clink.* The sister, softly: *"Growing up, my brother and I fought over one thing: who scrapes Amma's pan."* Cut to her kitchen abroad. The same spoon, a runny pan, an empty chair. *"This year I made it myself. Nobody's fighting over this."*

She shows us why. Amma's recipe on her phone says *konchem sugar* and *until it looks right*. Her old voice note asks, *"Amma, konchem ante entha?"* ("How much is a little?"). Amma answers, completely sincere: *"Choodu, telustundi."* ("Look, you'll know.") The subtitle gives up: *a little… (how little??)* *"I looked. I didn't know."* YouTube is somebody else's Amma, a video call ends, and when she cooks, Amma is asleep. A photo she sent sits frozen while the real pan keeps changing. Quietly: *"Every try tastes a little less like home. I just want to turn around, spoon in hand, and ask: 'Amma, like this?'"* Title.

*"So this winter, Amma cooked it once, out loud."* A phone on a tripod in Amma's kitchen. She cooks the way she always has, sliding from Telugu into English, showing "konchem" with her hand and saying why the sugar has to wait. The app listens and watches. Her words light up as Amazon Transcribe follows both languages, and 25 minutes of chatter fold into cards: what she added, her hand where a number would be, her reason underneath. Then something nobody expected. *"No words found, but her hands did something."* A second spoon of ghee she never mentioned. Amma watches the clip, laughs, and explains. *She said it once. Her hands said it twice.* She pins her two moments: Wait, when the milk runs back into the line, and Now, when the line stays open.

Back abroad, 11 PM. The sister attaches last night's runny attempt to the sugar step and taps **Show Amma**. Morning in India. Amma, with her tea, watches her daughter's pan. Her fingertip lands on the milk running back. She records five seconds and chooses *Play this when her pan looks like this.* We don't hear it yet.

The next batch. The phone goes into the same circle Amma used. Amma's voice walks her through each step. At "konchem", she taps **See her hand**, watches the loop, and changes her spoonful. *"Oh. **That's** a little."* Then the moment. Sugar bowl in hand, she whispers it: *"Amma, like this?"* She taps **Check** and draws the spatula. The milk runs back. **Looks like Amma's Wait.** And the voice that plays is not the old recording. It's this morning's: Amma, talking to *her*, about *her* mistake. The full bowl goes back down. *Knock.* Silence.

*"Why does it have to wait?"* she asks. The app finds the moment in Amma's recording where she explained it, and we cut to India as Amma's own voice answers a question asked today. Minutes later, the sister doesn't need the app: *"It's staying open."* She checks anyway: **Now.** Amma's *"ippudu"*, and two pours, two kitchens, side by side.

For ten seconds we see that it's real. One check traced through Amazon S3, Transcribe, Bedrock and AWS Lambda, and a blocked lens getting *"Can't compare"* rather than a guess. *"Every word you heard from Amma, she really said."*

At the table, a friend leans over the pan: *"You missed a bit."* *"I know."* A second spoon comes in, and hers blocks it. *Clink.* She holds up her phone. *"Amma, listen."* She records the scrape of two spoons fighting over the pan. *"For a second, I was back in our kitchen."* **Wait / Now.**

---

## Beat sheet (172 s = 2:52)

**Types:** S = story (the user's feelings) · P = product (how it works, explained) · R = proof (AWS)

### Act 1: The itch (0:00–0:34)

| Time | s | Type | Picture | Sound and words |
|---|---:|---|---|---|
| 0:00–0:06 | 6 | S | Overhead: two spoons race for one streak in a steel pan. *(Real family video, or labelled* **Re-enactment · India***.)* | Scrape, scrape, *clink.* Sister VO: *"Growing up, my brother and I fought over one thing: who scrapes Amma's pan."* |
| 0:06–0:11 | 5 | S | Her kitchen abroad. One spoon, a runny pan, the second place set and empty. **Laugh 1.** | *"This year I made it myself. Nobody's fighting over this."* |
| 0:11–0:18 | 7 | S | Her phone: *"konchem sugar · until it looks right."* Her real voice note → Amma's real reply. Subtitles: *a little… (how little??)* / *Look, you'll know.* | *"Amma, konchem ante entha?"* → *"Choodu, telustundi."* VO: *"I looked. I didn't know."* |
| 0:18–0:25 | 7 | S | A frozen photo of her pan beside the live pan, still changing. | VO: *"YouTube is somebody else's Amma. A video call ends. And when I cook, she's asleep."* |
| 0:25–0:34 | 9 | S | She tastes it. Puts the spoon down. Turns, half-reaching for someone who isn't there. **Title: Wait / Now.** | VO: *"Every try tastes a little less like home. I just want to turn around, spoon in hand, and ask: 'Amma, like this?'"* |

### Act 2: How it works (0:34–1:10)

| Time | s | Type | Picture | Sound and words |
|---|---:|---|---|---|
| 0:34–0:46 | 12 | P | **① Amma cooks once.** A tripod beside her stove, **Record**. Her hand showing "konchem". The stir. | VO: *"So this winter, Amma cooked it once, out loud."* Then **Amma's own Telugu and English**, 6 s, including one real *why*. |
| 0:46–0:54 | 8 | P+R | **② It understands her.** Her phrase replays over the real Amazon Transcribe spans (Telugu → English highlighted only where detected). The cards fold out: step, her hand clip, her reason. The real counts: *[25] min → [9] steps · [6] reasons*. | VO: *"It follows her Telugu and English, and turns her cooking into her recipe: what she adds, her hand for 'a little', and why."* |
| 0:54–1:02 | 8 | P | A Bedrock card with no words attached: **"No words found · her hands did something"**, showing the clip of an unspoken action. Amma watches it, laughs, explains. *(Only if real. Otherwise use a visible action she did describe, and drop the line.)* | VO: *"It even catches what she never said."* Caption: ***She said it once. Her hands said it twice.*** |
| 1:02–1:10 | 8 | P | Amma pins **Wait** (milk runs back into the line) and **Now** (the line stays open). Both loops side by side, one arrow. Saved and shared; it opens on the sister's phone. | VO: *"She marks the moments only she can see: wait, and now."* |

### Act 3: Cooking with her (1:10–2:20)

| Time | s | Type | Picture | Sound and words |
|---|---:|---|---|---|
| 1:10–1:18 | 8 | P | **③ Show Amma.** 11 PM abroad. She attaches last night's runny clip to the sugar step and taps **Show Amma**. | VO: *"I showed her where I went wrong…"* |
| 1:18–1:30 | 12 | P | Morning in India. Amma, tea, the phone. Her fingertip on the milk running back in her daughter's clip. She records five seconds (**the sound is held back**), then taps **Play when her pan looks like this → Wait**. | Morning sounds from Amma's side. VO: *"…and while I slept, she answered. Not for now. For the moment it happens again."* |
| 1:30–1:40 | 10 | P | **④ Cook with her.** Next batch. The pan goes into Amma's circle. Amma's voice guides. **See her hand** loops beside the learner's spoon, and the spoonful changes. **Laugh 2.** | Amma's recorded instruction. *"Oh. **That's** a little."* |
| 1:40–1:58 | 18 | P | **GOOSEBUMP 1, one unbroken take** (phone screen beside the hands). Sugar bowl hovering. *"Amma, like this?"* → **Check** → a spatula stroke → the milk runs back → **Looks like Amma's Wait** → the label reads *Amma · reply to your attempt* → **this morning's voice note plays** → the full bowl goes down. *Knock.* 1.5 s of silence. | Music stops 3 s before the Check. Amma's real reply, subtitled literally. |
| 1:58–2:08 | 10 | P | **GOOSEBUMP 2.** **Ask Amma · Search her recording**: *"Why does it have to wait?"* → *From Amma's recording, [12:41]* → cut full-frame to India at that moment, her voice continuing across the cut → back to the stirring. | Amma's original explanation. Caption: *Her own words, found in her recording. Never generated.* |
| 2:08–2:20 | 12 | P | **GOOSEBUMP 3.** *Later · same batch.* She calls it before tapping: *"It's staying open."* **Check** → **Now** → Amma's original *"ippudu"* → the pour, split screen with Amma's original pour, two kitchens and one stream. | *"Ippudu."* The sugar falls. |

### Act 4: Proof and heart (2:20–2:52)

| Time | s | Type | Picture | Sound and words |
|---|---:|---|---|---|
| 2:20–2:30 | 10 | R | That first check, traced: **Amazon S3 → Amazon Transcribe → Amazon Bedrock → AWS Lambda**, with the same request ID on the phone and in the log. Bedrock's observation (*"milk refilled the track"*) → Lambda chooses *Wait → play Amma's reply*. A hand blocks the lens: **"Can't compare."** *(Optional: "Said Now too early: _ of 2 tests", only after real scoring.)* | VO: *"Bedrock describes what it sees. Our code decides. And every word you heard from Amma, she really said."* |
| 2:30–2:52 | 22 | S | The table. A friend: *"You missed a bit."* *"I know."* A second spoon enters, and hers blocks it. *Clink.* She holds up the phone: *"Amma, listen."* She records two spoons scraping, both of them laughing. Overhead: two spoons at rest in an empty pan. **Wait / Now** · *Follow Amma's eyes, not Amma's clock.* | Real scrapes, laughter. VO, last line: *"For a second, I was back in our kitchen."* Silence on the title. |

**Timing check:** 34 + 36 + 70 + 32 = **172 s.** Story 56 s · product 96 s · proof 20 s *(the Transcribe moment is shared between product and proof)*.

---

## Which parts are real, and how they're filmed

- **Your sister is the voice of the film.** She records her narration on her phone in the US. It's cheap, and it's real. She rewrites every line in her own words. **She says only what's true for her.**
- **Who cooks in the second kitchen:** best is the sister herself, filming on her phone with the real app. Otherwise a teammate, labelled **"Re-enactment · teammate cooking, standing in for my sister"** throughout. Never pass a teammate's hands off as hers.
- **The spoon fight:** use the family's real ritual (who got the scrapings, the first spoonful, whatever is true). If it's restaged, label it.
- **Amma's reply has to be a real round trip.** She really watches the attempt and records a reply, and the next cook really triggers it at the Wait check. A fresh session that's already at Now must stay **silent**, which proves the reply isn't on a timer.
- **The "hands said it twice" moment:** use it only if the real cook contains an unspoken action that the model really flags. **Never ask Amma to leave something out.**
- **Amma's voice is only her real recordings.** Ask Amma retrieves; it never generates. Amounts stay in her words beside her hand. No grams.

## Build: what version 4 adds to version 3.2, and what to cut first

| Feature | Hours (build + test) | If time runs out |
|---|---:|---|
| The core from version 3.2: capture → S3 → Transcribe → Bedrock cards → review → pins → replay → Check (two frames, 1.5 s apart) → Lambda | (as planned) | Manual comparison of the two loops, labelled |
| **Show Amma:** attach an attempt clip, record a reply, pin it to step + condition, play it on a matching check | 3–4 | Play the reply on the step with a visible **"Hear Amma's reply"** tap after the Wait result |
| **Ask Amma:** Bedrock picks one clip ID or NONE from the timed transcript, and Lambda checks the bounds | 3.5 | **Hear why** button on the card (same 10 s) |
| **See her hand** loop beside the learner's spoon | 0.5 | Tap to replay |
| **Unspoken-action flag** (frames with no matching words → review) | 2–3 | Drop the beat; give its 8 s to Amma's capture |
| Same recipe opened on a second phone (by revision) | 2 | Label *Preloaded reviewed copy* |

**Cut order:**
1. The unspoken-action flag.
2. Search in Ask Amma; use **Hear why** instead.
3. Automatic triggering of the reply; use a tap instead.
4. Automatic Check; use the manual comparison instead.

**Never cut:** the sister's itch (0:00–0:34), Amma cooking out loud, the knock, and the ending.

## Questions only the family can answer (ask today)
1. What did you and your brother really fight over, save or steal from Amma's kitchen?
2. Which dish, and who are you cooking it for this winter?
3. What went wrong when you tried it?
4. Can you record your narration on your phone tonight?
5. Will Amma record a reply to your attempt tomorrow morning?
