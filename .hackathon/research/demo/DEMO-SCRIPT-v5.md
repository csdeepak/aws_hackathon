# Demo video script, FINAL (version 5): "Amma, like this?"

*Sat 19 Dec 2026. This merges the two blind-review winners: **X** (Codex's bold cut, "The fight I miss", Codex's pick at 82%) and **Z** (version 4, Claude's pick at 60%). It applies every fix both reviewers agreed on (see [blind2/RESULT.md](blind2/RESULT.md)). All the honesty and filming rules from [DEMO-SCRIPT.md](DEMO-SCRIPT.md) still apply.*

**Runtime: 2:52. Export at most 2:57** (the rules say "under three minutes").

---

## The one-paragraph pitch

Growing up, she and her brother fought over who got to scrape Amma's halwa pan. Now she lives abroad. She has Amma's recipe, but it says *konchem* (a little) and *until it looks right*. Her batch comes out runny and nobody fights over the pan. YouTube is somebody else's Amma, a video call ends, and when she cooks, Amma is asleep. **What she really wants is to turn around, spoon in hand, and ask "Amma, like this?"** So Amma cooks the dish once, out loud. The app turns it into *her* recipe: her words, her hand for "a little", her reasons, and her two moments, Wait and Now. The daughter sends the step where she went wrong. While she sleeps, Amma watches it and records a reply, and the reply doesn't go to a chat. **It waits inside the recipe until her pan looks like that mistake again, and plays at that exact moment.**

**Product line:** *Follow Amma's eyes, not Amma's clock.*

## How it works, in four steps a grandparent would follow
1. **Amma cooks once, out loud.** A phone beside the stove records her pan, her hands and her Telugu and English: what she adds, how much (with her hand) and why.
2. **The app turns it into her recipe.** Amazon Transcribe follows both languages. Amazon Bedrock turns the cook into step cards: her words, a clip of her hand for every "konchem", and her reason. Amma marks two moments in her own pan: **Wait** (milk runs back into the spatula line) and **Now** (the line stays open).
3. **Show Amma where you went wrong.** Attach your failed attempt to the step. Amma watches it in her morning and records a short reply, **attached to what she saw: "play this when her pan looks like this."**
4. **Cook with her.** Point your phone at your pan. Her voice guides each step. Tap **Check**: the app compares your pan with *her* Wait and *her* Now. If it looks like Wait, **her reply to your mistake plays**. Tap **Hear why** for her original reason. When it looks like Now, you hear her *"ippudu"* ("now").

**Why not just a WhatsApp voice note?** *A voice note I'd hear at breakfast and forget by the stove. This one waits for my pan.* That sentence is in the film.

---

## The film as a story (read this aloud to the team)

Two spoons race for the last streak of halwa in a steel pan. *Scrape, scrape, clink.* A sister's voice: *"Growing up, my brother and I fought over one thing: who scrapes Amma's pan."* Cut to her kitchen abroad: one spoon, a runny pan and an empty second chair. *"This year I made it myself. Nobody's fighting over this."*

Amma's recipe on her phone says *konchem sugar · until it looks right*. Her old voice note: *"Amma, konchem ante entha?"* ("How much is a little?") Amma, completely sincere: *"Choodu, telustundi."* ("Look, you'll know.") *"I looked. I didn't know."* YouTube is somebody else's Amma, a call ends, and when she cooks, Amma is asleep. A photo she sent sits frozen while her real pan keeps changing. She tastes it. Her thumb hovers over Call, then she puts the phone down. *"Every try tastes a little less like home. I just want to turn around, spoon in hand, and ask: 'Amma, like this?'"* **Wait / Now.**

*"So this winter, Amma cooked it once, out loud."* A tripod beside Amma's stove. Ten seconds of Amma being Amma, sliding between Telugu and English, showing "konchem" with her hand and saying why the sugar has to wait. Her words light up as Amazon Transcribe follows both languages, and the cook folds into cards: her step, her hand where a number would be, her reason underneath. She marks her two moments: milk running back into the line means Wait, and the line staying open means Now.

11 PM abroad. The sister attaches last night's runny pan to the sugar step: **Show Amma**. Morning in India. Amma, with her tea, watches her daughter's pan, and her fingertip lands on the milk running back. She records five seconds and chooses *play when her pan looks like this*. We don't hear it yet. *"Not a voice note I'd hear at breakfast and forget by the stove. This one waits for my pan."*

The next batch. Amma's voice walks her through each step. At "konchem" she taps **See her hand** and changes her spoonful: *"Oh. That's a little."* Then the sugar. *"Sugar now?"* (two beats, so the audience can guess). She whispers, *"Amma, like this?"*, taps **Check** and draws the spatula. The milk runs back, in the same corner of the frame as yesterday's mistake. *Bedrock: milk refilled the line. Lambda: Wait.* And the voice that plays isn't the old recording. It's this morning's: Amma, talking to *her*, about *her* mistake. The full sugar bowl goes back down. *Knock.* Silence. She taps **Hear why**, and Amma's original reason plays from the day she cooked.

Is it real? A hand covers the lens: **Can't compare**, so it refuses to guess. A fresh run already at Now stays silent: the reply isn't on a timer. *"Bedrock describes what it sees. Our code decides. And every word you heard from Amma, she really said."*

Minutes later she doesn't need the app: *"It's staying open."* She checks anyway: **Now**, and Amma's *"ippudu"*. Two pours, two kitchens, one stream.

At the table a friend leans over the pan: *"You missed a bit."* *"I know."* A second spoon comes in, and hers blocks it. *Clink.* She holds the phone over the pan: *"Amma, listen."* Two spoons scraping, two people laughing. In India, Amma's phone plays it and she laughs too. *"For a second, I was back in our kitchen."* **Wait / Now.**

---

## Beat sheet (172 s = 2:52)

**Types:** S = story (her feelings) · P = product (how it works) · R = proof (AWS and honesty)

### Act 1: The itch (0:00–0:34)
| Time | s | T | Picture | Sound and words |
|---|---:|---|---|---|
| 0:00–0:06 | 6 | S | Overhead: two spoons race for one streak in a steel pan. *(Real family footage, or labelled* **Re-enactment · India***.)* | Scrape, scrape, *clink.* VO: *"Growing up, my brother and I fought over one thing: who scrapes Amma's pan."* |
| 0:06–0:11 | 5 | S | Her kitchen abroad: one spoon, a runny pan, the second chair empty. **Laugh 1.** | *"This year I made it myself. Nobody's fighting over this."* |
| 0:11–0:18 | 7 | S | Her phone: *konchem sugar · until it looks right.* Real voice note → Amma's real reply. Subtitles: *a little… (how little??)* / *Look, you'll know.* | *"Amma, konchem ante entha?"* → *"Choodu, telustundi."* VO: *"I looked. I didn't know."* |
| 0:18–0:25 | 7 | S | A frozen photo of her pan beside the live pan, still changing. | *"YouTube is somebody else's Amma. A video call ends. And when I cook, she's asleep."* |
| 0:25–0:34 | 9 | S | She tastes it. Her thumb hovers over **Call**, then she puts the phone down. She turns, half-reaching for someone who isn't there. **Title: Wait / Now.** | *"Every try tastes a little less like home. I just want to turn around, spoon in hand, and ask: 'Amma, like this?'"* |

### Act 2: Amma, once (0:34–1:06)
| Time | s | T | Picture | Sound and words |
|---|---:|---|---|---|
| 0:34–0:50 | 16 | P | **① Amma cooks once.** A tripod beside her stove, **Record**. Her hand shows "konchem". She stirs and explains. | VO: *"So this winter, Amma cooked it once, out loud."* Then **10 s of Amma's own Telugu and English**, including one real *why*. |
| 0:50–0:58 | 8 | P+R | **② Her recipe.** Her phrase replays over the real Transcribe word spans (code-switch highlighted only where detected). Cards fold out: step, hand clip, reason. A strip on screen reads *Amazon S3 → Amazon Transcribe → Amazon Bedrock*. Real counts: *[25] min → [9] steps · [6] reasons*. | VO: *"The app follows her Telugu and English and turns it into her recipe: what she adds, her hand for 'a little', and why."* |
| 0:58–1:06 | 8 | P | Amma marks **Wait** and **Now**. Both loops side by side, with one arrow on the spatula line. | VO: *"She marks what only she can see. Milk running back: wait. Line stays open: now."* |

### Act 3: Cooking with her (1:06–2:21)
| Time | s | T | Picture | Sound and words |
|---|---:|---|---|---|
| 1:06–1:14 | 8 | P | **③ Show Amma.** 11 PM abroad (a real clock). She attaches last night's runny clip, **framed with the milk lower right**, to the sugar step. | Fridge hum. VO: *"So I showed her where I went wrong."* |
| 1:14–1:26 | 12 | P | Morning in India (a real clock). Amma, tea. Her fingertip on the milk in the lower right. She records five seconds (**sound held back**), then taps **Play when her pan looks like this → Wait**. | Real morning sounds. VO: *"Not a voice note I'd hear at breakfast and forget by the stove. This one waits for my pan."* |
| 1:26–1:34 | 8 | P | **④ Cook with her.** The next batch; the pan goes into Amma's circle. Her voice guides. **See her hand** loops beside the learner's spoon, and the spoonful changes. **Laugh 2.** | Amma's recorded instruction. *"Oh. That's a little."* |
| 1:34–1:36 | 2 | S | Card: **Sugar now?** Bowl lifted. (The audience votes.) | Room tone. Music already gone. |
| 1:36–1:54 | 18 | P+R | **GOOSEBUMP: one unbroken take** (screen recording beside the hands). *"Amma, like this?"* → **Check** → stroke → milk refills **lower right** → large labels: *Bedrock: "milk refilled the line"* · *Lambda: Wait → Amma's reply* → card label **Amma · reply to your attempt** → **this morning's note plays** → the bowl goes down. *Knock.* 1.5 s of silence. | Amma's real reply, literal subtitles. |
| 1:54–1:59 | 5 | P | She taps **Hear why**. Label **Amma · Original cook**. Cut full-frame to Amma's kitchen at that second, then back. | Amma's original reason. |
| 1:59–2:09 | 10 | R | **Is it real?** A hand covers the lens: **Can't compare**. A fresh run already at Now: the reply stays **silent**. One line: *Said Now too early: [x] of [y] blind tests* (only after real scoring). | VO: *"Bedrock describes what it sees. Our code decides. Every word you heard from Amma, she really said."* |
| 2:09–2:21 | 12 | P | *Later · same batch.* She calls it before tapping: *"It's staying open."* **Check → Now** → Amma's *"ippudu"* → the pour, split screen with Amma's original pour, labelled **Original cook**. | *"Ippudu."* The sugar falls. |

### Act 4: Something to give back (2:21–2:52)
| Time | s | T | Picture | Sound and words |
|---|---:|---|---|---|
| 2:21–2:27 | 6 | S | The table, overhead. A friend looks past the full bowl at the pan. | Friend: *"You missed a bit."* Her: *"I know."* |
| 2:27–2:33 | 6 | S | A spoon comes in, and hers blocks it. Half-second match cut to the opening spoons. | *"Hey!"* Real scrapes. *Clink.* |
| 2:33–2:40 | 7 | S | Same hand position as 0:25, but now she lifts the phone *toward the pan*. A voice memo. | *"Amma, listen."* Two spoons scraping, both laughing. |
| 2:40–2:46 | 6 | S | India: Amma's phone plays the scrape. Her real reaction. *(Only if real. Otherwise hold on the sister's face.)* | Amma's real laugh or line, subtitled literally. |
| 2:46–2:52 | 6 | S | Two spoons at rest in an empty pan. **Wait / Now** · *Follow Amma's eyes, not Amma's clock.* · small: *Amazon S3 · Amazon Transcribe · Amazon Bedrock · AWS Lambda* | VO: *"For a second, I was back in our kitchen."* Then silence. |

**Timing check:** 34 + 32 + 75 + 31 = **172 s.**

**The arc in one line:** the first time she picks up the phone, she needs something from Amma. The last time, she has something to give her.

---

## What changed from version 4 (from the blind reviews)
| Fix | Asked for by | Done |
|---|---|---|
| Answer "why not a WhatsApp voice note?" | Claude | The 1:14 VO line |
| Remove Transcribe from the live check (it only runs at capture) | Both | Capture strip at 0:50; Bedrock and Lambda labels inside the 1:36 take |
| Cut the Ask Amma search (a third voice mechanism that blurs the reply) | Both | Replaced with **Hear why** (5 s) |
| Cut the unspoken-ghee beat (depends on luck, adds 2–3 h) | Both | Its time went to Amma's own voice (6 s → 10 s) |
| Say plainly what Check compares | Codex | The 0:58 VO line |
| A 2-second audience vote before the check | Codex (from Y) | The 1:34 card |
| Blocked lens, a timer-proof silent run and one real test number | Both | The 1:59 proof beat, moved **before** the pour so nobody swipes after it |
| Codex's viewer would swipe at 2:20, when the pour felt like the ending | Codex | The pour now flows straight into the table, and the ending pays off the opening |
| X's "when I can't ask anymore" (implies losing her mother) | Codex | Not used; Amma is alive and laughing at the end |
| The mistake framed in the same corner four times (0:06, 1:06, 1:14, 1:36) | Claude (from X) | In the beat sheet |
| Different source labels: *reply to your attempt* vs *Original cook* | Claude (from X) | In the beat sheet |

## Honesty rules for the new beats
- **The reply is a real round trip.** Amma really watches the attempt and records a reply, and the next cook really triggers it at the Wait check. Film the fresh-session-at-Now test (it must stay silent), a reload and a blocked frame. None may fire the reply.
- **If the automatic trigger isn't reliable by Sunday 9 AM:** show a visible **Hear Amma's reply** tap on the Wait result. The tap and the result are real; say nothing about "automatic".
- **If the automatic Check fails the test gate** (at least 3 of 4 clear clips right, 0 early Nows, both blocked views refused): label it **Manual comparison**, and the cook taps the loop that matches. Remove all automatic language.
- **The second cook:** best is the sister herself. Otherwise the label **Re-enactment · teammate cooking, standing in for my sister** stays on screen the whole time. (Both reviewers flagged that this label over the climax weakens it, so get her real hands if at all possible.)
- **Amma's voice is only her real recordings. No grams. Literal subtitles. Every Telugu line is checked by the family.**

## Build: what to finish (about 28 hours left)
| Piece | Build + test hours | Fallback that still films |
|---|---:|---|
| Capture → S3 → Transcribe (te-IN + en-IN) → Bedrock cards → family review | 5 | Process selected windows; family fills the gaps, credited |
| Pins (Wait/Now) + guided playback + **See her hand** + **Hear why** | 3 | Native player with two time fields |
| **Show Amma:** attach attempt → record reply → save with step + condition | 2–3 | The phone's recorder, imported into the same form |
| **Check:** two frames 1.5 s apart, Bedrock observation, Lambda picks Wait/Now/Can't compare; plays the reply on Wait (once per cook) | 3–4 | Manual comparison (labelled) + reply on tap |
| Tests: 6 blind clips, a fresh session at Now, a blocked lens, a reload | 1.5 | Report whatever the real numbers are |
| **Total build** | **≈15 h** | Leaves ~13 h for filming, family review and the edit |

**Cut order:** the auto trigger becomes a tap → the auto Check becomes a manual comparison → See her hand becomes tap-to-replay. **Never cut:** 0:00–0:34, Amma cooking out loud, the 1:36 take, and the ending.

## Schedule (India time)
- **Sat evening:** film Amma's cook (every Telugu line real; ask her *"what happens if the sugar goes in early?"*). Sister records her narration and voice note. Build capture → cards.
- **Sat night:** sister's attempt clip (or the teammate's, labelled). Build Show Amma and the Check. Rough-cut with placeholders.
- **Sun 08:00:** Amma records her reply. Run the test gate. **9:00 decision:** automatic or manual.
- **Sun 10:00–14:00:** the second cook, both angles, unbroken takes. The table scene and Amma's reaction.
- **Sun 14:00–20:00:** edit, subtitles, sound. Check on a phone. Export at most 2:57. **Upload by 21:00**, leaving 3 hours of buffer before 23:59.

## Questions only the family can answer (ask today)
1. What did you and your brother really fight over: the scrapings, the first spoon, something else?
2. Which dish? Who would you cook it for this winter?
3. What actually went wrong when you tried it?
4. Can you record your narration and send last year's voice note tonight?
5. Will Amma watch the attempt tomorrow morning and record a reply, and can we film her doing it?
