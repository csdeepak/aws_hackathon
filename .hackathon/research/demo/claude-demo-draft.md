# Demo video: Claude's first draft

*Draft 1, written Sat 19 Dec 2026, 03:30 IST. Codex will critique it, then I'll merge the two.*

## Ground rules

- **Under 3:00. Target 2:45.** The video is the only thing judges see; there's no live demo.
- We build only what's on screen, and everything shown has to really work. Judges may open the repo.
- **Real footage only:** Amma really cooking, a real second kitchen.
- **Label what isn't real:** "Two winters later" is a scenario, and the "sister" can be a stand-in (a teammate or relative). Say it in a small caption.
- AWS has to be **visible** on screen, not just mentioned.
- **The one shot to protect:** the second cook lifts the sugar bowl, the app says *"Wait, just like Amma's first try"* in Amma's own voice, and the bowl goes back down.

## The problem, told as feelings rather than facts

The team asked that the problem not be explained the usual way ("Many people struggle to…"). Show it as a small, real pain that builds up.

### Five pains, each one a 3–5 second moment

| # | The pain | How to show it, with no narration |
|---|---|---|
| 1 | **The words are vague** | A WhatsApp chat on screen. Sister: "Amma, how much sugar?" Amma: "swalpa" / "thoda". Sister: "how much is swalpa??" Amma: "andaaz se, kanna 🙂". A subtitle translates it literally: **"by feel."** |
| 2 | **The real instruction is visual** | Amma's recipe card, handwritten on a page torn from a notebook: "*cook till it looks right.*" Zoom in on "looks right". |
| 3 | **Amma is asleep when you cook** | Split screen with two clocks. **New Jersey 8:10 PM**, the sister at the stove. **Bengaluru 6:40 AM**, Amma's phone face-down, on silent. A message shows one grey tick. |
| 4 | **The feedback arrives too late** | The sister sends a photo of the pan: "is this ok??" Cut to a time-lapse of the clock. Amma's reply arrives *the next morning*: "too early, kanna. sugar after the milk dries 😅". The halwa is already in the bin, or in a container labelled "attempt 3". |
| 5 | **A video call disappears** | Optional, handle gently. A video call ends and the screen goes black with the words "Call ended · 47:12". Text: *"Every time she cooks it, it's gone again."* |

**Possible line to tie the pains together (on screen, not spoken):**
> *"Every family has one dish that lives only in someone's hands."*

### Ideas for "moments that mean a lot"

- **Last spoonful.** Open on the sister scraping the last of a steel dabba of halwa Amma packed in her suitcase. No dialogue. That's the hook: *the dabba is empty, so now she has to make it herself.*
- **Amma's hands, extreme close-up.** Bangles, the spatula, the steam. Hands are the visual shorthand for "andaaz".
- **Amma looking into the camera** while she marks the "Now" moment: *"idhu, ippo"* ("this, now"). She knows she's teaching her daughter across time. This is the emotional anchor.
- **The sister hears Amma's voice in her own kitchen**, from her phone. A beat of silence. She smiles.
- **Full circle at the end:** the sister sends Amma a photo of the finished halwa. Next morning, a voice note back: *"Same as mine."* Or Amma just sends ❤️.

## Draft beat sheet (2:45)

| Time | Beat | What's on screen | Sound |
|---|---|---|---|
| 0:00–0:08 | **Hook** | The empty dabba is scraped. Caption: *"Amma's gajar halwa. Last spoon."* | Spoon on steel. Silence. |
| 0:08–0:35 | **The pain, in five moments** | Pains 1 to 4 above as fast cuts: the chat, the card, two clocks, the late reply. | Phone notification sounds, a ticking clock. Amma's real voice note, "andaaz se". |
| 0:35–0:42 | **The line** | *"Every family has one dish that lives only in someone's hands."* Then the app name. | Music begins. |
| 0:42–1:05 | **Capture in India** | Phone on a tripod beside the stove. Amma cooks normally and talks normally. On her tap, or a family member's, the app saves two moments: **Wait**, when milk still runs back into the spatula line, and **Now**, when the line stays open. She says *"idhu, ippo"* into the camera. | Amma's real voice, subtitled. |
| 1:05–1:20 | **Recipe made from her words** | Speech becomes a draft recipe card. "swalpa sakkare" ("a little sugar") stays visible with a note: *"amount: by feel, see the Wait and Now clips."* We never invent grams. The family reviews it. | Light UI sounds. |
| 1:20–1:28 | **Time jump** | Caption: *"Two winters later (re-enacted)."* A different kitchen, pan and phone. | Cold-weather ambience. |
| 1:28–2:05 | **Hero: Wait versus Now** | The sister drags the spatula and taps **Check my pan**. Three frames side by side: hers, Amma's Wait, Amma's Now. The app highlights **WAIT**. Amma's voice plays: *"innu swalpa, kanna"* ("a little more"). The sister **puts the sugar bowl back down.** A clearly labelled time skip. She checks again: **NOW**. Amma: *"ippo haaku"* ("add it now"). The sugar goes in. | Amma's voice, the sizzle. |
| 2:05–2:15 | **Honesty beat** | A hand covers the camera, or steam hides the pan. The app says: **"Can't compare. Replay Amma's clips."** It doesn't guess. | – |
| 2:15–2:32 | **How it works (AWS)** | One clean diagram: phone → S3 (the private recording) → Transcribe (Amma's words with timings) → Bedrock (the draft recipe, and *describing* each frame) → Lambda (**code** decides Wait, Now or Can't-tell). Then the real test result: *"6 test attempts: x/4 right, 0 early ones called Now, 2/2 blocked ones refused."* | Short voiceover. |
| 2:32–2:45 | **Full circle** | The sister sends Amma a photo. Two clocks again; Amma wakes up. A voice note: *"same as mine."* End card: *"Amma's andaaz, kept for every winter."* | Amma's voice. The music resolves. |

## Things that need deciding

1. **Product name.** "Andaaz Se" is the organisers' own prompt and a rival repo's name. Options:
   - **"Abhi Nahi"** ("not yet")
   - **"Ruko, Beta"** ("wait, child")
   - **"Amma's Andaaz"**
   - **"Wait/Now"**
   - **"Kitna?"** ("how much?")
2. **Amma's language.** Kannada ("swalpa") or Hindi ("thoda")? Use whatever she really speaks. Transcribe supports Kannada and Hindi, but not numbers in Kannada.
3. **The dish.** Gajar halwa is a winter dish with a clearly visible cue, the milk reducing. Use it only if that's how Amma actually decides.
4. **Who plays the sister**, and do we say so on screen?

## Risks

- Five pain beats in about 27 seconds may feel rushed. Three strong ones beat five quick ones.
- The "video call disappears" beat could feel morbid. Keep it light.
- The test numbers have to be real. If automatic matching fails, the hero beat becomes a manual side-by-side, and the video says so.
