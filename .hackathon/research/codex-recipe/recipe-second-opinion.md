# Would Amma add the sugar yet?

## Verdict

**Conditional yes.** A family recipe card with voice replay would get lost in this field.  
**Build one decision.** Save Amma’s “too early” and “now” for the same gesture, then compare her daughter’s pan with both.  
**Go only if the difference is visible in a second kitchen.** If that fails on Friday, show how one measured “solpa” travels between kitchens instead.

## What a judge may have seen already

The [Winter Hacks brief and rubric](https://www.wemakedevs.org/aws/winter) give every entrant the family story, the gesture problem and a starting stack. Expect overlap. Registration figures tell us nothing about how many teams picked this prompt.

I checked product pages, GitHub READMEs, hackathon submissions and research on 18 December 2026. These are public descriptions. I did not run the competitors or test a family recording.

| Closest work | What it already offers | What that rules out as a headline |
|---|---|---|
| [Cooklee](https://cooklee.app/) and [Cooklist, Shipyard](https://devpost.com/software/cooklist) | Video to ingredients, amounts and steps. Cooklee adds timestamps and questions. | Paste a link and get a card. |
| [Touta](https://apps.apple.com/us/app/touta-family-recipe-keeper/id6755372509) | A relative’s speech, WhatsApp audio or social video becomes a structured, shareable family recipe. | Family preservation and multilingual input alone. |
| [Haath ka Swaad on GitHub](https://github.com/vimla01/recipe-ghost) · [challenge entry](https://dev.to/vimla01/namak-andaaz-se-saving-unwritten-family-recipes-with-gemma-offline-335c) | Indian family speech, original phrases, flagged estimates, missing details and the cook’s actual voice at each step. | Even “thoda, about a teaspoon” with audio has a close precedent. |
| [Pakao on GitHub](https://github.com/iShelar/cooking-ai) · [HelloChef hackathon submission](https://devpost.com/software/pakao) and [Heirloom AI on GitHub](https://github.com/vannu07/Heirloom-AI) | Pakao ties spoken navigation to YouTube timestamps. Heirloom combines family voice notes, quantity conversion and hands-free replay. | Voice commands as the innovation. |
| [homecookd](https://devpost.com/software/homecookd) and [Nonna Notes](https://devpost.com/software/nonna-notes) | The closest product overlap. The former records a parent, asks about quantities and retrieves original clips by voice. The latter documents narrated cooking and uses the camera during guided cooking. | Recording a parent and helping someone cook later. |
| [MeasureBack](https://devpost.com/software/measureback) | Calibrates a household bowl, preserves corrections and leaves unresolved measures open. Its public walkthrough uses authored stages. | Calibration or saying “unknown” alone. |
| [Remy](https://devpost.com/software/remy-9w1phf), [Cook Along](https://cookalongapp.com/ai-cooking-assistant) and [AROMA, §3](https://arxiv.org/html/2507.10963v1) | Camera step checks, even a pan of onions. AROMA goes further and compares observations with knowledge extracted from a reference cooking video. | “AI watches your pan” and even generic reference comparison. |

**The common pattern** is turning a recording or recipe into instructions someone can follow. Several also watch the second cook. **The gap in this sample** is a family cook deliberately marking both sides of one decision, the learner repeating the gesture, and the app showing which of those two moments her attempt resembles, with a visible reason to retry. I found no public description here showing that entire interaction. Skip any “world first” claim.

## Three bets, ranked for Sunday

### 1. Match my pan at one step — Amma’s “wait” and “now”

**On screen.** The daughter raises a bowl of sugar. She draws a spatula through the carrots. Milk flows back into the gap. Two short loops show the same move in Amma’s kitchen. The app highlights **Wait** and says “Milk filled the gap, just like Amma’s first try.” The daughter sets the bowl down. Later the gap stays open, **Matches Amma’s “now”** appears, and she hears the original instruction. She decides whether to continue.

Use this example only if it matches Amma’s method. [One published winter carrot halwa recipe](https://spicecravings.com/gajar-halwa-carrot-halwa) adds sugar after most milk is absorbed. The spatula test is a filming hypothesis for this family. Ask Amma to show how she actually decides. If she uses smell alone, pick a different visible step.

**Why this can win.** A rival needs two labelled moments from the same cook and a second cook genuinely changing course. The first clip teaches the mistake. A single ideal photo leaves that out. Drop the suggested “two more minutes.” A colour difference between kitchens gives no reliable time estimate.

**Feasibility in 2½ days — medium for one checkpoint, low for every step.** Keep the rest of the recipe as ordinary cards. During review, let Amma pin the two clips independently of the speech timestamps. In replay, one large **Check my pan** button starts a countdown. Sweep on the beep. Try freezing each view one second after the sweep. Keep the camera centred on the pan and show the three views together.

Send the three stills to Bedrock with neutral IDs. Ask only whether liquid is visible in each track, absent or unclear. Code checks the two references against Amma’s labels and maps the daughter’s observation to a clip. If the references look alike, the model disagrees with Amma, the view is obscured or the response fails validation, show **Can’t compare · replay clips**. The model can misread a frame. No automatic advance, countdown to doneness, taste claim or safety verdict.

**Biggest risk.** The same swipe can look different with another pan, light, batch depth or camera angle. If people can see it but the model cannot, keep synchronised side-by-side replay and let the cook choose. Label it as a manual comparison.

### 2. Make one “solpa” reproducible in a different kitchen

**On screen.** Scrub from the word to the pour. Freeze on Amma’s spoon and show the calibration beside it. If her full spoon measures 5 mL and she confirms two full pours in the clip, the daughter sees **2 spoonfuls × 5 mL ≈ 10 mL · calibrated**. She can use her own marked measure. An obscured half-pour keeps the clip and says **Amount unknown**.

**Why it travels.** Calling “2 tsp” an estimate still leaves a judge asking where the two came from. Here they can check the gesture and vessel. For a bowl, measure to the actual fill line. A hand supplies a visual example only. For grams, show the same ingredient container on a scale before and after a clean transfer and confirm both readings. The scale supplies the measurement.

**Feasibility — high for one pour.** Store a vessel photo, measured volume and confirmed count with the S3 recipe. Let code do the arithmetic. Skip automatic spoon tracking. **Risk** is mistaking a different fill level or a partial pour for a full one. Never infer depth, density or mass from the overhead image. This is the fallback if the two-pan demonstration fails.

### 3. Hands-free replay in Amma’s own voice

**On screen.** With both hands busy, the daughter says “repeat.” The exact gesture and original mixed-language audio replay with a reviewed English caption. **Why it ranks last.** Hearing Amma makes the moment personal, but homecookd already demonstrates this interaction. It earns usability points.

**Feasibility — high for a replay button, medium for voice.** Use S3 clip offsets and two fixed commands, “repeat” and “next,” via a tested English Transcribe stream only if time remains. **Risk** is fan noise or the clip triggering its own commands. Pause listening during playback and keep large tap controls.

## Where AWS earns its place

| Service | Decision and job |
|---|---|
| [Amazon S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/using-presigned-url.html) | **Keep.** Store one consented MP4, a reviewed recipe JSON file and two clip ranges privately. Save object keys and issue fresh, short-lived playback links when needed. A signed URL will expire long before the next winter. |
| [Amazon Transcribe batch](https://docs.aws.amazon.com/transcribe/latest/dg/how-input.html) | **Keep if it helps on the actual clip.** Take word times from the MP4 transcript. Show nearby frames so the family can move the marker from the spoken “solpa” to the later pour. Keep both times. |
| [Amazon Bedrock with Nova 2 Lite](https://docs.aws.amazon.com/nova/latest/nova2-userguide/using-multimodal-models.html) | **Use for two small tasks.** Draft ingredients and steps from the transcript with source times for human review. At replay, classify the visible cue in three JPEGs on demand. AWS lists spatial reasoning limitations. Test before relying on it. |
| [AWS Lambda](https://docs.aws.amazon.com/lambda/latest/dg/lambda-intro-execution-role.html) | **Keep one backend.** Start the batch job, return its ID and let the client poll. Validate timestamps, allowed labels and missing data. Return the comparison or a retry. Use a scoped IAM execution role. Keep credentials and family footage out of Git. |
| [Amazon Rekognition](https://docs.aws.amazon.com/rekognition/latest/dg/labels.html), DynamoDB, Polly, Strands Agents | **Cut.** Generic labels do not define this cook’s cue. A single recipe file needs no database. Play Amma’s recording directly. A fixed sequence of calls needs no agent. |

**Language limits that change the plan.** The [Transcribe language table](https://docs.aws.amazon.com/transcribe/latest/dg/supported-languages.html) lists Telugu (`te-IN`) and Kannada (`kn-IN`) for batch and streaming, with regional restrictions on streaming. Both show “no” for number transcription. [Batch multi-language identification](https://docs.aws.amazon.com/transcribe/latest/dg/lang-id-batch.html) lists Telugu and Indian English (`en-IN`) but omits Kannada. `IdentifyLanguage` chooses one dominant language. `IdentifyMultipleLanguages` cannot be assumed to cover this family’s three-way mix. [Streaming identification](https://docs.aws.amazon.com/transcribe/latest/dg/lang-id-stream.html) adds format and language-option constraints.

Try at least 30 seconds of real speech. For a Kannada-led segment set `kn-IN` explicitly. For a Telugu–English segment test those two language options. Listen back, correct missed words and quantities, and mark human edits. Keep a manually captioned clip if speech recognition fails. Claim only the combinations demonstrated.

**Check access on Friday.** The [Nova 2 Lite model card](https://docs.aws.amazon.com/bedrock/latest/userguide/model-card-amazon-nova-2-lite.html) lists Mumbai as a global inference source only. Global requests can leave India. Confirm the account, permitted routing and recording consent before using family media. Use cropped pan images for comparison. The setup check here could not find the AWS CLI. Verify SDK access early. The [event rules](https://www.wemakedevs.org/aws/winter) also accept genuine local AWS open-source work. A new deployment is unnecessary if the app already uses AWS services from a local backend.

## The test that decides what ships

On Friday, film the two references and **six separate attempts** with a different pan or phone. Collect two early, two at Amma’s cue and two obscured. Have Amma label them before running the app. Keep the attempts out of prompt tuning. Shuffle their order and hide filenames and elapsed times.

My release threshold is **at least three of four clear matches correct, zero early attempts called “now,” and both obscured attempts rejected**. Count an abstention on a clear view as a miss. If people can distinguish the clips and automation misses this bar, ship manual comparison. If people struggle too, switch to the measured spoon. These are proposed checks. Six trials cannot establish general accuracy.

For impact, give a first-time cook the text alone, record when they would add sugar, then show the comparison and record whether they change their mind. Let Amma judge both choices. Report that single observation and the actual test counts, including misses. Drop the claim of fewer errors if there is no evidence.

## Video plan · 2 minutes 45 seconds

| Time | What the judge sees and hears |
|---|---|
| 0:00–0:12 | Open on the sugar bowl hovering. “My sister in the US wants Amma’s winter halwa. The recipe says ‘until thick.’ Is this thick enough?” Use her real first name with consent and the actual filming date. |
| 0:12–0:32 | Cut to India. Play Amma’s unaltered phrase with subtitles. Show the draft card, slide the timestamp to the gesture, then pin her **Wait** and **Now** clips. |
| 0:32–0:48 | The daughter opens that same card. Label “Two winters later” as a scenario. Identify a stand-in or recorded input if used. Show the tripod and a different pan. |
| 0:48–1:28 | **Hold on the two sweeps.** Milk runs back. The first clip lights up. She puts the sugar down. Mark the time jump. The second sweep resembles Amma’s later clip. Her voice plays and the daughter adds sugar. Keep the app output and hands visible together. |
| 1:28–1:45 | Obscure the view. Show the real retry state or the manual comparison if that shipped. Let the judge read it. |
| 1:45–2:08 | Follow one real request through AWS. Show the source timestamp, cropped inputs, returned observation and code decision. Name only services actually used. Hide signed links and identifiers. |
| 2:08–2:30 | Put the six outcomes and the first-timer’s decision on screen. State the limits of one dish, one family and one checkpoint. |
| 2:30–2:45 | End on both bowls and Amma’s original clip. “Now my sister can see what Amma meant by ‘wait.’” |

## Cut list and deadline

- **Friday 18 Dec** — Run the camera test first. Record one measured pour while Amma is available. Confirm AWS access before building screens.
- **Saturday 19 Dec** — Finish one shareable, reviewed recipe and one replay screen with captions, loading, retry and a large replay button. Record a working backup. Freeze features that evening.
- **Sunday 20 Dec** — Film the real run, label any replay, check subtitles on a phone and finish the repo and write-up. Target 20:00 IST for submission ahead of the [Sunday midnight IST deadline](https://www.wemakedevs.org/aws/winter).

Cut YouTube imports, universal language claims, always-on video, automatic step tracking, multi-dish support, custom hardware, generated voices and open-ended chat. Keep voice commands off the critical path. **The one shot worth protecting is the daughter putting the sugar back down.**
