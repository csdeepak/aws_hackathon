# Why version 3.2 feels "not enough"

*Claude, Sat 19 Dec 2026. The team lead heard version 3.2 told as a story and said the content isn't enough. It isn't about the running time. This memo works out why.*

## Diagnosis

Version 3.2 was shaped mainly by critics: judges, red teams and an honesty gate. It got **safer and thinner** at every round. It's now a careful demo of **one checkpoint**. Measured against what the team lead originally asked for, four things are missing.

| What the team lead asked for | What version 3.2 has | The gap |
|---|---|---|
| "Why recreating Mom's recipe *really matters* to a person: memory, connection, getting those memories back." | 11 s of a voice note, and a tiffin box. | **No emotional arc.** We never learn *why this dish, why now*, or what changes for the sister when she gets it right. A character who wants something, an obstacle, and a change. Version 3.2 has only the obstacle. |
| "One **package**: training, visual cards, checkpoints. Voice assistance that says what to add and when." | One card, one checkpoint, a "Next" tap. | **The product looks small.** A judge sees "a classifier with two reference photos". The package (the whole recipe, many steps, Amma's reasons, the timeline) is never shown at full scale. |
| "Multilingual, switching between languages. The vision model extracting everything." | One Transcribe language-tag screenshot. | **No "wow" of understanding.** We never see the app *understand* Amma: what she added, how much she gestured, why, and when, pulled out of a messy 25-minute cook. |
| "A conclusion that shows how this helps, why it's great, how it brings back memories." | A tagline and an end card. | **No transformation and no bigger picture.** No "after": the sister cooking it for someone, Amma's recipe living on, other families. |

## Possible additions, each honest and buildable

1. **The emotional spine: a real reason this dish matters now.** For example, the first Sankranti or winter festival the sister spends away from home, cooking Amma's dish for her friends or flatmates, or for her own family. *It has to be her true reason; ask her.* One real line from her sets it up and one shot pays it off at the end.
2. **"Ask Amma."** Mid-cook, the learner asks *"Why roast it so long?"* and the app answers by **playing Amma's own clip** where she explained it. It finds the moment in her timed transcript using Bedrock, and **never generates her voice or words**. It shows the package is more than a checkpoint: it's her *reasoning*, searchable. Build effort: moderate, because the transcript and timestamps already exist.
3. **The "it understood her" moment.** A 25-minute messy recording collapses into a clean recipe timeline: 8 steps, each with her clip, amount (her words plus her gesture), and her why. Show the scale: *"25 minutes of Amma → 8 steps, 6 reasons, 1 'wait'."* Use only the real counts from the real run.
4. **Language for the next generation.** Amma speaks Telugu and English, and the sister reads English. Cards show Amma's words plus a translation, perhaps with **Amazon Translate**. Her voice is always the original.
5. **The ending moves forward, not back.** The sister serves the dish, someone at her table tastes it, and Amma gets the photo and replies with her real nitpick. Then one line about the bigger picture, with a real, sourced number (MEA counts 37.28 million overseas Indians; check the date). And then: *"Every family has an Amma's 'wait'."*

## The cost: what gets cut to make room (it still has to come in under 2:57)
- Shrink the AWS trace from 15 s to about 10 s, and fold in the request-ID proof.
- Shrink the test-number beat from 6 s to about 4 s.
- Fold the blocked-view refusal into the AWS proof (3 s) instead of giving it a separate beat.
- Merge "Amma judges blind" with the ending, or make it an alternative to it.
