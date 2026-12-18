# Blind review: script A vs script B (claude)

## 1. Scorecard

| Criterion (out of 5) | A | B |
|---|---|---|
| Idea and impact | 4 | 4 |
| Built on AWS, visibly | 4 | 5 |
| Design and usability | 3 | 4 |
| Execution (proves it works) | 3 | 5 |
| The video itself | 4 | 4 |
| Hook strength | 5 | 3 |
| Feasibility in 40 hours | 2 | 4 |
| **Total (out of 35)** | **25** | **29** |

The core idea is the same in both: save Amma's "not yet", then compare the learner's pan with her Wait and Now. So idea scores tie. The gap is in how each script proves it and what it asks the team to film by Sunday.

## 2. As the user (29, USA, failed Amma's dish three times)

### Script A

**Best**
- **0:24–0:28, the fridge of shame.** Three steel boxes marked Attempt 1, 2, 3. That's me. This is the single most "seen" moment in either script.
- **0:12–0:24, "konchem ante entha?"** A real voice note, then "look, you'll know" and the caption *Spoiler: she did not know.* I laughed, and it's the exact conversation I've had.
- **2:20–2:36, the ghee nitpick.** Amma watching someone else's attempt and still asking for more ghee is the lump-in-the-throat ending.

**Worst**
- **1:12–1:20, "Two winters later (re-enacted)".** A time jump labelled as fake on screen. It makes me think "so none of this happened".
- **1:50–1:58, the wedding-uncle caption.** A stretch for a laugh. It interrupts the payoff I just felt at the pour.
- **0:50–0:58, "Receipts 🧾".** Internet-speak over a transcript. I don't care about language tags, and the emoji makes it feel like a meme page.

### Script B

**Best**
- **0:00–0:09, "Sugar now?" then the app on screen.** I see in nine seconds what this is and that it's for me.
- **1:17–1:31, the unbroken Check take and the knock.** The full sugar bowl going back down is the exact moment I always got wrong. Seeing the app catch it, in one continuous take, makes me want it.
- **2:15–2:31, "One judge left."** Amma stopping the clip where she'd add sugar, with the app's answer hidden, is real suspense, and it puts her above the AI, which feels right.

**Worst**
- **0:13–0:16, the two-spoon gag.** A prop bit with a *Re-enactment* label on it. The label kills the joke and it's less funny than my real text thread.
- **1:51–2:06, "Find the word WAIT. Wrong window."** An engineering in-joke. As a user I'm lost here.
- **0:09–0:13, my sister for four seconds.** The person whose pain this is gets one line. The heart of the story is underfed.

## 3. As the critic (judge, video 143, AWS background)

### Script A risks
1. **The product shows up late.** 36 seconds of pain and jokes before the name card. I don't see a working app screen until ~1:05. Thirteen hooks in 165 seconds reads like a comedy reel that happens to have an app in it. A tired judge wants to know what it is by 0:15.
2. **The default cue is the hardest one to build.** A jaggery-syrup ball test means filming a water bowl, small drops and a judgement that Bedrock vision has to read reliably. Nothing in the beat sheet frames the bowl. The halwa one-liner at 0:28 also doesn't match the syrup dish.
3. **Scope and self-contradiction.** A US sister's kitchen footage, a two-winters re-enactment, a `/health` page, a name debate, a "__ times" placeholder in a caption. It also bans Hindi, then suggests "andaaz" and the Hindi name *Abhi Nahi*. And the honesty gate asks for one continuous take, but the beat sheet never stages one. That's a plan that slips on Sunday night.

### Script B risks
1. **Act 4 is 49 seconds of proof.** Request IDs, Bedrock JSON, a Lambda rule, a test table, then the blind judge. That's the strongest AWS evidence I'll see today, but 1:51–2:15 is where attention drops, and "Wrong window" will land with maybe one judge in ten.
2. **The emotional setup is thin.** Act 1 is 23 seconds, the sister is a four-second voice note, and the laughs are fewer and drier. The brief asks for "a problem statement told with feeling", and B under-delivers on that half.
3. **The blind-judge climax can turn against it, and the gate is late.** If Amma disagrees with the app on camera, the last 25 seconds undercut the demo. The script bravely says show it anyway, but nobody has planned how to frame it. And a Sunday-noon pass/fail gate leaves about 12 hours to recut, caption, render and upload.

On feasibility, B is the one I believe: carrot halwa with a spatula gap is one pan, one stroke and an easy visual for both the model and the viewer. It names a "Cut entirely" list, and it tells the team to run Transcribe on 30 seconds first to find out which claims they can make. A needs too many things to go right.

## 4. Verdict

**Film script B. Confidence: 72%.**

B wins on what judges score: the product appears by 0:09, there's an unbroken Check take on a split screen, a request ID that matches between phone and log, honest test numbers, and a cue that's buildable in 40 hours. A is more fun to watch and better at making the user feel seen, but its proof is weaker and its plan is bigger than the time left. A's best parts are cheap to steal; B's structure is not cheap to retrofit into A.

## 5. Steal list (from A into B)

1. **The fridge of shame (0:24), only if the boxes are real.** It replaces the two-spoon gag with a gag that's also the pain point.
2. **The "konchem ante entha?" voice note plus the *Spoiler: she did not know* caption (0:12–0:24).** It gives the sister a real moment and gives B the laugh it lacks.
3. **"AI knows 10,000 halwa recipes. It doesn't know Amma's."** It fits B's carrot-halwa default even better than it fits A's syrup.
4. **A's clean numbered ① S3 ② Bedrock ③ Lambda strip (1:58).** Show service names in order, alongside B's request-ID match, instead of the "Wrong window" bit.
5. **The closing line "We kept the part where Amma said 'wait'."** It's a stronger final card than repeating the product name.

## 6. Final 5 fixes for script B (ranked)

1. Replace the two-spoon gag (0:13–0:16) with the sister's real "konchem ante entha?" voice note, A's subtitle joke and the real fridge boxes; take the 3–4 seconds from Act 4.
2. Cut "Find the word WAIT / Wrong window" and show a labelled S3 → Transcribe → Bedrock → Lambda strip with the request ID, with the tagline "Bedrock describes. Code decides." said aloud.
3. Compress the test table (2:06–2:15) to about 6 seconds with the one headline number, "Said Now too early: 0 of 2", and give the time back to Act 1's feeling.
4. Film "One judge left" on Saturday and decide by Sunday morning how to frame a disagreement (for example "The cook still decides"); never discover it in the edit.
5. Move the pass/fail decision gate from Sunday noon to Sunday 8 am IST, so a "Manual comparison" recut still leaves time to caption, render and upload before 23:59.
