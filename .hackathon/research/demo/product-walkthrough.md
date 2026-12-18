# Walkthrough: one recipe from Amma's kitchen to Priya's

*Claude, Sat 19 Dec 2026. This walks through what the product does, screen by screen, so the demo and the build stay in step. Names are placeholders.*

## Choosing the dish: the "Wait/Now" cue has to be visible on camera

| Dish | Amma's cue | Visible on camera? | Winter fit |
|---|---|---|---|
| **Gajar halwa** | Drag the spatula through the pan. Milk runs back into the gap (wait), or the gap stays open (now). | Yes, though steam can hide it | Winter carrot season |
| **Chakkera pongali / ariselu** (Telugu Sankranti sweets) | **Jaggery syrup test:** drop a little syrup into a steel bowl of water. It dissolves (wait), or it forms a soft ball (now). | **Very clear.** One bowl and one drop, easy for a vision model, and no steam over it. | **Sankranti, the Telugu winter harvest festival on 14 Jan** |
| Onion masala base | Raw pink onion (wait) or golden brown (now) | Yes, but it's a generic "brown onions" cue that rival apps already show | Weak |

**Claude's pick, if Amma really makes it: the jaggery "ball in water" test.**
- It's an *andaaz* test that families really use.
- It's a binary, high-contrast picture.
- It ties to a Telugu winter festival that's coming up.
- It avoids steam over the pan.

Whatever we pick, it has to be how *this* Amma actually decides.

---

## Stage 1: Capture (India, about 25 minutes of real cooking)

**Setup.** The phone clips to the front edge of the chimney hood, angled down at the pan, not over the flame. The app shows a framing guide: *"Keep the pan inside the circle."* Amma taps **Record**. A family member can run the app; Amma only has to cook.

**What Amma says** (Telugu–English mix, subtitled):
> "Ippudu konchem neyyi… just one spoon, ekkuva vaddu." *(Now a little ghee… just one spoon, not more.)*
> "Pesarapappu baga veyinchali, smell vachhe varaku. Lekapothe pachi vasana vastundi." *(Roast the moong dal well, until the smell comes. Otherwise it smells raw.)* ← **a "why" line**
> "Bellam paakam chuddam… choodu, neellalo vesthe karigipothundi. Inka time undi." *(Let's check the jaggery syrup. See, it dissolves in water. Not yet.)* ← **WAIT moment**
> "Ippudu choodu, undalaga ayyindi. Ippude veyyali." *(Now look, it's become a ball. Add it now.)* ← **NOW moment**

**What the app does while recording:** nothing clever. It records the video and audio and drops a marker when someone taps **Mark Wait** or **Mark Now**, or Amma says "ippudu" near a check. The recording is uploaded to **S3** (private) when she's done.

---

## Stage 2: The recipe package (built from the recording, then reviewed by the family)

| Step | AWS | Output |
|---|---|---|
| Speech to text with word timings, detecting the Telugu/English switch | **Transcribe** (batch, `IdentifyMultipleLanguages`: te-IN + en-IN) | A timed transcript |
| Draft the recipe from the transcript plus a few key frames | **Bedrock** (Nova 2 Lite: text plus images) | Steps, ingredients, vague amounts kept *as said*, and "why" lines |
| Check the draft: every step must have a source timestamp, and every amount must be "as said" or "calibrated", never invented | **Lambda** (code) | A validated package, or a list of gaps |
| Store the package | **S3** | `recipe.json` plus clip ranges |

**The family reviews it on one screen.** Each card shows Amma's words, the clip and an editable translation. They fix anything misheard. Edits are marked *"family-corrected"*.

**A sample card:**
```json
{
  "step": 4,
  "action": "Check the jaggery syrup",
  "amma_said": "Bellam paakam chuddam… neellalo vesthe karigipothundi",
  "translation": "Let's check the syrup. If it dissolves in water, not yet.",
  "why": "If you add it too early, the pongali turns runny.",
  "amount": { "as_said": "-", "status": "not applicable" },
  "checkpoint": {
    "test": "Drop syrup in a bowl of water",
    "wait_clip": [612.0, 619.5],
    "now_clip": [801.2, 808.0],
    "amma_took_about": "3 more minutes on her stove (a guide, not a timer)"
  }
}
```
Vague amounts stay honest, for example `"as_said": "konchem neyyi", "status": "by feel - see clip"`. If someone measured Amma's actual spoon once, it becomes `"≈ 5 mL, calibrated"`.

---

## Stage 3: Replay (Priya in New Jersey, "two winters later", re-enacted)

**Setup.** The same framing guide: *"Set up like Amma: pan inside the circle."* Big buttons. Voice commands: **"next"**, **"repeat"**, **"check"**.

**Simulated session:**

| Moment | The app (voice and screen) | Priya |
|---|---|---|
| Step 1 | Amma's own clip plays: *"Ippudu konchem neyyi… just one spoon."* Card: **1 spoon ghee (as Amma said)** | Adds ghee. "Next." |
| Step 2 | Amma: *"…smell vachhe varaku."* Card's "why": *"otherwise it smells raw."* Reference: *Amma roasted about 4 min.* | Roasts and sniffs. "Next." |
| **Step 4: checkpoint** | *"Drop a little syrup in water, then say 'check'."* | Drops syrup. **"Check."** |
| | Three frames side by side: **Priya's bowl · Amma's WAIT · Amma's NOW**. Bedrock describes each one ("syrup dispersed" / "soft ball visible" / "unclear"), and **code** compares Priya's with Amma's labelled two. | |
| | **WAIT. Like Amma's first check.** Amma's voice: *"Inka time undi."* ("There's still time.") | **About to pour the syrup into the rice and dal, she stops and puts the syrup pan back on the flame.** ← hero shot |
| (labelled time skip) | | Tests again. "Check." |
| | **NOW. Matches Amma's "now".** Amma: *"Ippude veyyali."* ("Add it now.") | Adds it. Smiles. |
| Obscured | Steam or a hand blocks the bowl: **"Can't compare. Replay Amma's clips?"** | Taps replay. |
| End | *"Send to Amma?"*, which shares a photo and the two check frames | Sends. Next morning: Amma's voice note. |

---

## What this means for the build (only what the demo needs)

1. **Capture screen:** record, mark Wait/Now, upload to S3.
2. **Pipeline:** Transcribe → Bedrock draft → Lambda checks → `recipe.json`.
3. **Review screen:** cards with clip, words, translation and an edit option.
4. **Replay screen:** card-by-card voice playback of Amma's clips, the framing guide, **Check** with the three-frame comparison, and Wait, Now or Can't-compare.
5. **Test sheet:** 6 attempts (2 early, 2 ready, 2 obscured), reported honestly in the video.

**Stretch goals, only if the core is finished:** voice commands (otherwise tap buttons), calibrated-spoon amounts, and "send to Amma".
