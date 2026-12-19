# Wait / Now  ·  The fight I miss

**Amma sends a voice note to the exact moment her daughter, half a world away, is about to make the same mistake twice.**

*Winter Hacks · Director’s cut · 2:52 including titles · Maximum export 2:57*

## The film in a room

Two spoons chase each other around a steel pan. That's what this woman in America wants for Sankranti. Growing up, she and her brother would fight over the bit of Amma’s carrot halwa left stuck to the pan. Tonight she's made a whole batch. Nobody wants the last bit.

She has the recipe. She even has a video of the moment she put in the sugar. What she can't do is get her mother in India to stand beside her, look at *her* pan and stop her hand.

So give Amma a way to do exactly that. She records the whole dish once. The daughter attaches yesterday’s attempt to the sugar step. In the morning Amma watches it, touches the place on the screen where her daughter should have been looking and leaves a five-second correction. **She chooses when it should arrive.** On the next cook, opening the sugar card does nothing. The daughter draws her spoon through the carrots. Milk runs back into the track. *Now* the phone plays the message.

A little later the daughter sees the difference herself. She calls it before the phone does.

At the table, we hear the second spoon.

**Creative choice.** The spoon fight, a flatmate and a practice run for Sankranti are a scripted family story. Ask the sister what they really fought over, saved or stole, and who she'd cook for this winter. Use her detail twice if it's stronger. The story works as a clearly labelled re-enactment even if she can only contribute her voice. The working demo needs two local kitchens, one real family cook and one real learner. No US shoot required.

## Why this could win

| Winter Hacks criterion | What the judge actually gets to witness |
|---|---|
| **Idea and impact** | By 0:30, a child who moved away has followed the instructions and still lost a family ritual. The same gap faces grandchildren who can read a translation but have never watched that hand. By 2:23, the learner can point out the cue herself. At 2:40, someone else wants the last scrape. |
| **Built on AWS** | Follow one ingredient from the private **Amazon S3** recording through **Amazon Transcribe**’s timed speech and **Amazon Bedrock**’s reading of the images into a playable card. At the stove, see the actual Bedrock observation and **AWS Lambda**’s choice of which recording to play. Each service changes something the viewer can hear or see. |
| **Design and usability** | A learner copies a gesture, hears instructions while stirring, asks in English, gets Amma’s original explanation with a checked subtitle, then lines up one stroke with the camera. Large **Replay**, **Next** and **Check my pan** controls. Give the phone to someone who hasn't built the screen. |
| **Execution** | One saved recipe crosses devices. A new note survives a reload. In the same step, an early pan releases the correction and a later pan releases the original instruction. Film both checks continuously. A scheduled playback would fail this demonstration. |
| **Demo video** | The audience first hears what the sister misses. Then they learn where to look, take a guess alongside her and finally hear home again. The two spoons, the bowl landing and Amma's voice carry the film. It works without a score. |

**The shot to own in a crowded field** is Amma pointing at yesterday’s mistake on her daughter's screen, followed by her voice correcting it on a fresh pan. Keep the same patch of pan in the same part of the frame. Yesterday she was too late. Today her advice gets there before the sugar. Only this family can supply that footage and that sentence. No market-wide uniqueness claim needed.

## The 172-second cut

Read quoted English in the **sister’s** voice unless another speaker is named. Treat it as screenplay, never as an interview quote. Directions in *italics* describe footage, captions or live sound. Give Amma prompts and let her answer freely in Telugu and English. No actor, synthetic voice or written line stands in for her. Burn in literal, family-checked English subtitles.

Keep **Re-enactment** visible throughout acted material, including memories and scripted narration. For a local stand-in use **Re-enactment · Teammate cooking in India** on every learner shot and **US daughter’s story** at the opening. Let **Live app** appear only on an actual live run. Never imply a remote test by intercutting the sister’s face with someone else’s hands.

| Time | s | Type | Picture, voice and exact action |
|---|---:|---|---|
| 0:00–0:06 | 6 | Story | *My brother and me · India. Extreme overhead. Two spoons race for one streak in a cool steel pan. Scrape, scrape, CLINK. Cut on contact to one spoon in the same position.* “Here in America, I miss one fight. Who gets to scrape Amma’s halwa pan?” |
| 0:06–0:10 | 4 | Story | *Practising for my first Sankranti away. The spoon drips. The second place is set.* “Mine came out runny. Nobody’s fighting.” **Laugh 1.** Hold on her making room for a bowl nobody reaches for. |
| 0:10–0:16 | 6 | Story | *Her handwritten copy. Two very different spoonfuls try to obey it.* “I followed her recipe. ‘Konchem.’ A little. ‘Until it looks right.’ I looked.” On “looked”, show her own footage of a spatula track filling back in. Remember this shot. |
| 0:16–0:22 | 6 | Story | “YouTube’s somebody else’s mum. Video calls end. When I cook, Amma’s asleep.” *Her phone holds one paused frame of that attempt. Beside it the real pan keeps moving. No pretend chat.* |
| 0:22–0:30 | 8 | Story | *She tastes it. Quiet. Thumb over the call button, then she puts the phone down.* “I need her hands, her eyes, her reasons. When I can’t ask anymore, will I forget how home tastes?” |
| 0:30–0:42 | 12 | Product | **Wait / Now · 1 · Record.** “So I asked her to cook it once, out loud.” *India. Wide enough to see the phone angled down beside the stove. Record. Give Amma the next seven seconds uninterrupted. Hear the language switch, see the amount leave her hand, hear why she does it. Cut to the completed import, labelled Later · Saved to Amazon S3.* |
| 0:42–0:48 | 6 | Proof | “Wait / Now lines up her Telugu and English with the video.” *Replay the end of Amma’s phrase over the actual Amazon Transcribe time spans. Light only what it detected. Stop the playhead on her hand. Let the viewer see how much “a little” was.* |
| 0:48–0:57 | 9 | Proof | **2 · Make one lesson.** “It picks out what she adds, what she does, what changes in the pan. And why.” *Amazon Bedrock draft. Source frames show an action she didn't name. Expand its card, with her words and reason alongside. Pull back to the whole cook, from first ingredient to serving. Hold the real counts for three seconds.* |
| 0:57–1:07 | 10 | Product | “Amma checks the cards and marks two moments. See the milk run back? Wait. When that line stays open, sugar.” *Show the family review, then loop both real strokes together. Save and share. Open the same recipe on the learner’s device, with its hand clip, English gloss and both pins intact.* |
| 1:07–1:14 | 7 | Product | “But where did **I** go wrong?” *On Add sugar, tap Show Amma. Attach the short clip from 0:10. Same spoon, same drip. Save. Leave the last two seconds on the moving image alone.* |
| 1:14–1:24 | 10 | Product | *India · next morning in the story.* “Too late for this batch. So she saves her reply for the next time my pan looks like that.” *Amma scrubs to the stroke. Her fingertip finds the milk. Record her real correction. Hold on her finger and the recording indicator. Withhold its sound in the edit. She taps* **Play on → Wait** *and saves. Let us read the choice.* |
| 1:24–1:36 | 12 | Product | **3 · Cook with her · Next batch.** “I match her camera angle. Her voice walks me through it.” *New stove. Match the circle. Start. Hear her first instruction. At the amount card, replay her gesture and see the learner actually change her spoonful.* “Oh. **That’s** a little.” **Laugh 2.** *Next starts a different spoken instruction.* |
| 1:36–1:48 | 12 | Product | **Goosebump 1.** *Later · Add sugar. The note is still silent. Submit the visible English question “What if I rush it?” in Ask Amma · Search her recording. A different step and its actual source time appear. The phone starts Amma’s answer. Cut full-frame to those exact seconds in India, her original Telugu and English continuing across the cut. Return on the same breath to the daughter stirring. Caption the real answer.* |
| 1:48–2:07 | 19 | Proof | **Goosebump 2.** “I tap Check. It compares my pan with both of hers.” *One unbroken synchronized view of phone and hands. Check my pan. Sweep. The track fills. Beside the two references, show the live result and its cause. Amazon Bedrock sees the track refill. AWS Lambda selects Wait. The five seconds Amma just recorded finally play, marked Amma · reply to your attempt. The full sugar bowl goes back down. Knock. Leave one second of room tone.* |
| 2:07–2:23 | 16 | Proof | **Goosebump 3.** *Later · same batch. Let the cook look first. Ask for her own call before the tap. If she spots it, keep her actual words. Another continuous Check, stroke and response. This time the track stays open. The phone plays Amma’s original Now instruction. The sugar goes in. Bring Amma’s original pour alongside the still-running learner shot, labelled Original cook. Match the two falling streams for two seconds.* |
| 2:23–2:32 | 9 | Product | *Last card. Hear Amma’s actual finishing instruction. Learner compares the finish with her video, follows it, portions two bowls, then deliberately leaves a streak in the pan.* “Years from now, if my kids ask, I want to show them her hands.” *On “hands”, briefly return to the first card’s gesture.* |
| 2:32–2:36 | 4 | Story | A flatmate spots the streak. |
| 2:36–2:40 | 4 | Story | The second spoon enters from exactly where her brother's did. **Goosebump 4.** |
| 2:40–2:44 | 4 | Story | The daughter reaches for the phone again. This time she knows what to say. |
| 2:44–2:48 | 4 | Story | She records the sound of the two spoons for Amma. |
| 2:48–2:52 | 4 | Story | Her last line and the title, over the pan. |

**Timing check** · Pain 30 + capture and lesson 37 + delayed reply 17 + guided cook 59 + finish 9 + close 20 = **172 seconds**. Story 50, product 72, proof 50. The proof includes 35 seconds at the stove. The only dedicated AWS close-ups total 15 seconds.

## Last 20 seconds, word for word

Shoot this straight through. A steel pan on a trivet at the table, cool enough to handle. No music, notification chime or applause. Keep the small **Re-enactment** identifier throughout. The text column gives every other editorial word, including captions.

| Time | Picture | Sound | On-screen text |
|---|---|---|---|
| 2:32–2:36 | Overhead. The daughter slides over a full bowl. The flatmate looks past it at the pan. | **Flatmate** “You missed a bit.” **Daughter**, very quietly, “I know.” | *You missed a bit.* Then *I know.* |
| 2:36–2:40 | A spoon comes in from the left. The daughter blocks it with hers. For half a second match-cut to the opening hands, then back to the new pair. | **Daughter** “Hey!” Two real scrapes and the bright click of steel against steel. | *Hey!* Then *[Two spoons clink]* |
| 2:40–2:44 | Same hand and phone placement as 0:22. She starts an ordinary voice memo, screen out of view, and tips the mic towards the pan. | **Daughter** “Amma, listen.” | *Amma, listen.* |
| 2:44–2:48 | Her flatmate steals the last bit. Stay on the daughter’s face as she hears what she's recording. | One long scrape, a second spoon chasing it, both women laughing. | *[Spoons scraping, both laughing]* |
| 2:48–2:52 | Overhead again. Two spoons at rest in an empty pan. Hold all four seconds. | **Daughter, voice-over** “For a second, I was back in our kitchen.” Let the room go quiet. | **Wait / Now** above the pan. *For a second, I was back in our kitchen.* below it. |

The first time she picks up the phone, she needs something from Amma. The last time, she has something to give her.

## How to make the magic visible

### Protect three pictures

1. **Yesterday's mistake.** At 0:10 compose the filled-in track on the lower right. At 1:07 show that exact clip arriving on the sugar card. At 1:14 let Amma stop it with her fingertip there. At 1:48 a new stroke fills that same corner. Those four shots explain the product with the sound off. No animated pointer or pretend computer tracking.
2. **The whole recipe.** Show the source player, a horizontal row of real step thumbnails and one expanded card. Pull the little playhead back from a single word to reveal the actual length of the cook. The overview reads **[elapsed recording] → [reviewed steps] steps · [steps with a spoken reason] whys**. Count unique step IDs with playable reason ranges. Show draft counts labelled *Draft* until the family saves. Use a visual amount check early, the paired **Wait / Now** decision at sugar, and a visual finish check when serving. Each has an action for the learner. Only the sugar comparison needs automation.
3. **The new message.** In review, show the daughter's clip on top and Amma’s two reference loops below. Let her choose a step and a condition, then save the recording. On reopening, a small **1 reply** sits quietly on the card. During Check, hold one large output line at a time, for example *Milk came back* followed by *Wait · Hear Amma’s reply*. Keep the actual service names next to their outputs. On Now, the source label changes to *Amma · Original cook*. A judge can see why different audio came out of the same card.

### What must work behind those pictures

| Family action | Smallest implementation that earns the shot |
|---|---|
| **Cook once** | Use the native phone camera for one complete narrated cook. Import it through a local Node page. Store the private original in S3. Have the family explain each ingredient, how much, what their hands are doing, why it matters for taste and how they know when to move on. Keep the chatter. Ask “What would go wrong if I rushed this?” well before the pour. Also get one silent, clearly visible action. |
| **Turn it into training** | Run Amazon Transcribe batch with multiple-language identification and Telugu/Indian English options. Keep real word times and language spans. In the browser, seek the original video and sample frames around timed phrases plus a coarse pass over silent stretches. Send small groups of labelled frames with the matching transcript to multimodal Bedrock. Merge consecutive duplicates and show gaps for review. Require source spans for ingredient, action, hand gesture, visible pan state, spoken reason and instruction. Keep speech and gesture times separately. Missing evidence stays blank. |
| **See what came from where** | On a card, tap the ingredient or action to see its frames, the amount to loop the hand, and **Why** to hear the original explanation. Keep *konchem* beside what she did, with a family-checked English gloss. Show a visual observation absent from the transcript if one was really extracted. Family adjusts clip bounds, edits the draft and marks the reference strokes. Visibly credit edits. If a code-switch is missed, show the actual miss and correction. Claim only the spans detected in this recording. |
| **Share one package** | One revisioned recipe file in S3 points to the source video, reviewed cards, cues and audio by stable object keys. Save and reopen the same revision from a second device in the authorized family session. After the correction, reload the newer revision before the cook. Keep the older one. Reissue media access when opened. Demonstrate reopening today. Long-term family access is the ambition. |
| **Ask a question** | Use a typed English question or native keyboard dictation, visibly. Give Bedrock the question and the reviewed timed transcript passages for this recipe. It returns one clip ID or NONE. Lambda checks membership and bounds. Play the actual passage and restore the current card. Test two differently phrased questions targeting different clips, plus one she never answered. Demand two correct clips and a refusal. If the answer is already on this card or retrieval misses, use **Hear why** and drop the search claim. |
| **Leave advice for the next cook** | Attach one short attempt video to the step. Amma scrubs it in the existing player, records a short reply and chooses **Wait**. Save the audio with the recipe, step, condition and source attempt. The reply is a new layer of family teaching. The reference examples stay intact. On a matching check, play it once per cook. On a later Wait, offer **Replay**. On Now, play the original next instruction. On an unclear view play neither. Confirm a new cook can hear it again. |
| **Check my pan** | On a tap, give a cue to sweep. Capture a frame just after the stroke opens and another about 1.5 seconds later. Use matching offsets for both of Amma’s examples. Bedrock gets the three ordered pairs with neutral IDs. Ask for visibility, whether a track opened and what happened to it. Lambda checks both labelled references are distinct and consistent with Amma’s marks, then matches the learner’s observation to one of them. If unclear, contradictory, blocked or late, show **Can’t compare · Replay both**. Ignore stale responses after a step change. The learner chooses to pour. |

**Ask Amma two different things.** In the original lesson, get her general reason for waiting. When she reviews the attempt, ask “Where was I looking, and where would you look?” Let her point it out in her words. The first clip explains the dish. Only the second could have been recorded after seeing this person’s mistake. If the two answers sound interchangeable, rework the question before shooting the learner.

### Shoot the checks like evidence

- Use a stable side tripod angled down, away from the burner and steam. Match pan position between kitchens with an outline from the reference. Landscape, 1080p/30, locked focus and exposure. Record the actual screen and a second angle on hands and bowl. Sync both with a tap visible and audible at the start. Keep the phone speaker in the room recording. Capture clean room tone, the bowl knock and both spoon performances.
- Before the main shoot, ask Amma if this is actually how she decides. Show the two loops muted to a newcomer. If either test fails, use her genuine visible cue and rewrite every mention of milk, sugar and the stroke together. If the family does something different, film that dish. Never derive grams from a picture or promise identical flavour.
- Reserve **six separate trial clips** away from both references, the daughter's pinned attempt and the two live hero takes. Have Amma label two early, two ready and two obscured before running them blind. Freeze the rule. Use automatic playback only with at least **3/4 clear matches**, **zero early Now calls** and **both obscured views refused**. A clear-view abstention is a miss. Keep all outcomes, including failures, in the test record. This is a filming decision for one dish.
- Also open the sugar step on a **fresh session already at Now**. The new Wait message must stay silent. This catches a fake-looking first-call/second-call sequence. Reload after saving, try another step and try a blocked frame. None may fire the correction. Test the actual speaker with camera access on and a fan running.
- **Clock discipline.** Use a continuous take from each tap through the resulting hand movement. Cut only between checks. Label time jumps and distinguish original footage from the current pan. The five spare seconds belong to real latency. If still long, replace search with a direct clip, freeing up to six seconds. Then shorten the opening tour of the cards, never the answer. Check the rendered file, including its tail, at **177 seconds or less**.

## Brutal feasibility

**Four students, one weekend, 36 person-hours total.** The 36-hour window runs Saturday 08:00 to Sunday 20:00 IST. The estimate starts from a blank app. A owns AWS, B owns the phone page, C is the learner and family producer, D directs and edits. A and B get 20 hours between them, including integration. The other 16 pay for filming, family review, tests and the edit. Family participation and time waiting for jobs are outside student labour. Budget assumes familiar tools, authorized AWS access, two phones, a laptop and two available kitchens. This is a tight prototype estimate.

| Feature or piece of work | Owner · hours | Honest risk | Fallback that still films |
|---|---|---|---|
| Private S3, scoped IAM roles, Lambda invocation, model smoke test | A · 2 | No CLI on the checked laptop. Account or model access can eat the weekend. | Use an authorized console and SDK role session. Test with non-family media first. If the services cannot run, film the story and capture only. The AWS demo remains incomplete. |
| Phone camera, local page, upload and playback connection | B · 2 | Mobile camera permissions, insecure origins or unsupported video. | Test one Android browser over USB localhost forwarding immediately. If needed, use the phone as a real camera with laptop controls and show the rig. |
| Timed Telugu and English transcript | A · 1 | A short switch may be swallowed. | Film the real detected span, then the family’s labelled repair. If necessary, use separate real passages. |
| Frame sampling, Bedrock draft and source validation | A · 2 | A gesture may fall between samples. A long cook can overwhelm a single call. | Process selected windows in batches. Credit manual window selection and family-filled steps. Still show one genuine image-derived observation and one spoken reason. |
| Full player, step strip, counts, range review, captions, voice clips and pins | B · 3 | Polished editing tools will consume all three hours. | Use native video controls, two time fields and one reusable card. Review the data in a simple form. Label pre-trimmed clips if needed. |
| Save, reopen, attach attempt, record reply and bind to Wait | B · 2 | Mic capture can interrupt video. A stale copy can lose the reply. | Use the phone's recorder, import the actual audio and save through the same pin form. Reopen on the second phone. If remote access isn't built, identify the shared local session. |
| Compare the three image pairs, validate, play once, handle unclear views | A · 2 + B · 1 | Steam, delay and different pans can defeat the comparison. | Keep the live feed and both loops. Label **Manual comparison**. The cook taps the matching state and the real reply plays. Say “I choose the one that looks like mine.” Remove all automatic-delivery language. |
| Ask Amma across cards | A · 1 + B · 1 | Invented or irrelevant matches. | Direct **Hear why** and the original source time. Keep the audio bridge to India. |
| Integration, tests and Sunday fixes | A · 2 + B · 1 | The note plays on opening or on the wrong attempt. | Disable automatic playback and require a visible **Hear Amma’s reply** tap on the result. Keep the saved family exchange. |
| Consent, staging, two source cooks, extra trials and bilingual review | C · 4 + D · 1 | Busy family or cue invisible on camera. | Hands only with consent. Use one real, shorter family dish with a repeatable visual cue. No substitute for Amma’s own approved audio. |
| Family pin recording, screen evidence and independent scoring | C · 2 | Amma leaves before the interface works. | Record her reply while she watches the clip, import it later with credit to the family member pinning it. Never stage her use of a missing feature. |
| Rough edit and scratch voice | D · 2 | Waiting for final footage leaves no time to cut. | Lock the 172-second edit with empty timed slots in the private project. No invented app screens. |
| Full learner cook, room audio, ending and opening match | C · 2 + D · 2 | Timing the voice and capturing both angles in one batch. | Run both cameras continuously and keep the real wait. If needed, show the manual choice on the same cook. Label any separate test. |
| Final assembly, captions, sound, duration and export | D · 3 | An edit that reads on a laptop may fail on a phone. | Enlarge one real field per shot, cut music entirely and export a simple straight-cut version. |
| **Total** | **A 10 + B 10 + C 8 + D 8 = 36 h** | **20 build and integration + 16 production and testing** | **Keep the full recipe, original voices, saved reply and ending. Simplify input and automation first.** |

**Deployment choice.** One local Node process serves the phone page and invokes the real Lambda under temporary role credentials. The browser gets media via the authorized session. Keep the bucket private, scope access to the one recipe, validate clip IDs and ranges, and keep family recordings, credentials and signed URLs out of Git, logs and screenshots. No public endpoint, chat infrastructure, voice synthesis or custom model training required. The same recipe can be reopened across two authorized devices without claiming a US rollout.

**If there are fewer students**, combine A with editing and B with producing. Move the two morning shoots ahead of coding, do the rough cut Saturday evening and use Sunday morning for integration. Start with native recording, manual range fields and direct **Hear why**. With two people, commit to the manual comparison film unless the automated path passes in time. The detailed call sheet below assumes four.

## Call sheet · India time

**Saturday 19 December** · The early hours before 08:00 are for rest. Get permission for filming, AWS processing and public use separately. Only proceed with authorized activity. The schedule ends at a private review copy. No automatic submission or phase approval.

| IST | On duty | What must be in hand by the end of the hour |
|---|---|---|
| 08:00–09:00 | A B C | A checks account, region, roles and model with a test image. B gets the camera and speaker working together. C confirms permissions, the sister’s real winter memory, the visible cue with Amma and a cold-pan rehearsal. Agree on the actual ingredient and phrasing. |
| 09:00–10:00 | A B C | A proves private S3 read/write and a real Lambda call. B imports a test recording. C records the learner’s practice cook on a locked phone, including the separate old attempt, six distinct trial strokes and a few seconds of the bowl and empty place. No app needed yet. |
| 10:00–11:00 | A B C D | A tests the first mixed-language sample. B builds range playback. C asks Amma to teach the whole dish. D films the rig, gesture, original early and ready strokes, pour and finish. Keep the full phone original. Before she leaves, have Amma watch the 09:00 attempt and record a backup personal reply. |
| 11:00–12:00 | A B C | A starts the real batch job and samples frames. B connects cards to media. C gets Amma's independent trial labels, confirms translations and marks gesture, instruction and answer times. Capture room tone and a clean sister narration or a credited re-enactment read. |
| 12:00–13:00 | A B | A runs image-plus-transcript extraction. B makes the review form and two reference pins. Open a real card from the first and last steps. Verify a silent action and a spoken reason separately. |
| 13:00–14:00 | — | Lunch. Let queued work finish. No one needs to monitor the kitchen. |
| 14:00–15:00 | A B | A checks the two reference pairs. B saves the recipe revision, attaches the old attempt and supports one recorded reply. |
| 15:00–16:00 | A B | A implements comparison and refusal. B links Check to two real camera frames, result and clip playback. Try the blocked view on rehearsal material. |
| 16:00–17:00 | A B | A restricts the question result to a valid saved passage. B wires the input and return to the current step. If either slips, lock direct **Hear why** here. |
| 17:00–18:00 | B C | Film the actual upload result, language span, draft, review, counts and second-device open. C films Amma reviewing the attempt and recording her reply. B verifies the saved pin on reload. Keep a continuous screen recording for the editor. |
| 18:00–19:00 | A C | Freeze the comparison. C runs the six withheld inputs, fresh Now first, wrong step and blocked tests. A checks outcomes, question matches and source audio. Choose the appropriate cut from the evidence. Save a working backup run. |
| 19:00–20:00 | D | Record the scratch read against picture. Cut the opening and the full capture-to-reply sequence. Use the real recording indicator at 1:14 and hold back its sound. |
| 20:00–21:00 | D | Set the exact remaining slots, prepare the manual wording and lock the sound cues. Leave Sunday's cook slots empty. Check the 30-second opening with someone unfamiliar if available. |
| 21:00–22:00 | — | Reserve for a displaced hour. Otherwise wrap. |
| 22:00–23:00 | — | Rest. |
| 23:00–00:00 | — | Rest. No overnight dependency on the sister. |

**Sunday 20 December**

| IST | On duty | What must be in hand by the end of the hour |
|---|---|---|
| 00:00–01:00 | — | Rest. |
| 01:00–02:00 | — | Rest. |
| 02:00–03:00 | — | Rest. |
| 03:00–04:00 | — | Rest. |
| 04:00–05:00 | — | Rest. |
| 05:00–06:00 | — | Rest. |
| 06:00–07:00 | — | Rest. |
| 07:00–08:00 | — | Breakfast. No code changes. |
| 08:00–09:00 | A B | Smoke-test fresh device access, reply persistence, camera framing, speaker, battery and screen recording. Fix plumbing only. If the rule failed Saturday, use manual comparison. Freeze the filming version at 09:00. |
| 09:00–10:00 | C D | C cooks the full second batch at the other stove. D rolls both cameras. Get setup, the amount, two spoken steps, the question, both uninterrupted checks, final instruction and plating. Save that last streak. |
| 10:00–11:00 | C D | Film the table scene through the last scrape with a locked camera. Shoot the childhood spoon insert from the matched angle using the other portion. Pick up the notebook, solo spoon, silent phone and any missing narration. Copy both recordings. |
| 11:00–12:00 | — | Reserve for a displaced shoot hour. Protect originals. |
| 12:00–13:00 | — | Lunch and a break from the cut. |
| 13:00–14:00 | D | Sync the phone and hands. Keep both decisions intact. Match the pours and the two scrapes. Replace every empty slot. |
| 14:00–15:00 | D | Finish literal subtitles, service labels, source labels, re-enactment marks and room sound. Export the first private master. |
| 15:00–16:00 | — | Render margin. If the export runs over, use the agreed trim order in the final hour. |
| 16:00–17:00 | — | Reserve for a displaced edit hour. No extra feature work. |
| 17:00–18:00 | D | Watch once on a phone muted and once with sound. Inspect real counts, language claims, privacy, labels, uncut decisions, last frame and total duration. Fix, re-export and replay the actual file. |
| 18:00–19:00 | — | Private review window. Leave the master and backup available to the lead. |
| 19:00–20:00 | — | Decision margin for the lead. Target a ready file by 20:00 IST. Keep any public release under the user’s control. |

Reserve hours move work already budgeted above. They add no hidden student-hours.

## Three ways this version could lose

1. **The spoon fight could feel like an ad written by strangers.** The story depends on an intimate detail we don't yet know. Ask the sister, “What did you do with the pan after Amma served everybody?” Record the answer before reading her this script. If she saved a portion for someone or always ate the first bite standing up, shoot that action missing and then restored. Test the opening alone. A stranger should be able to tell you who feels far away, why the recipe and calls failed, and what she’s afraid of losing.
2. **Two clips of Amma could sound like the same trick twice.** At 1:36 the judge needs to hear a reason from the original cook. At 1:48 they need to hear a detail only someone who watched yesterday’s attempt would know. Play the two recordings without pictures to a teammate. If they can’t identify the personal reply, give its full five seconds priority, replace search with the direct reason on the earlier card and spend the recovered time on Amma’s fingertip.
3. **A correct-looking Wait could still be luck.** Two wet pans can look alike at the wrong moment. Preserve the neutral trials and fresh Now-first test, even if the hero take looks great. Show only the delivery mode that passed. If the phone can’t distinguish the cue, let the learner choose between the two loops on camera and hear the note. If the learner can’t tell either, change the cue before shooting. The ending has to be earned by something she learned.

**Final viewing test.** Stop at 0:30. Ask what she wants back. Stop at 1:24. Ask when the new message will play. At 2:52 say nothing. See if the viewer mentions the second spoon.

*Production references* · [Team lead’s flow and latest feedback](../team-product-flow.md) · [Winter Hacks judging notes](../../IDEAS.md) · [Content gaps](../content-gaps.md) · [Story alternatives](../OPTIONS-claude.md) · [Story treatment](../STORY.md) · [Visual concepts](../creative-concepts.md) · [Earlier script and trial design](../DEMO-SCRIPT.md)
