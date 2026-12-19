# Four ways to tell it, from the user's side

*Claude, Sat 19 Dec 2026, written after the team lead's feedback: explain the pain, explain the solution, and tell it from the user's feelings rather than the coder's. These are complete directions for the video, not tweaks. Every option keeps the same product core (capture → understand → guide), so whichever we choose, the build is mostly the same.*

---

## First, the itch in plain words (what every option has to make the viewer feel)

> You moved away. You're fine. Then one evening you want **that** taste, Amma's. You have the recipe. You even watched her make it a hundred times. You follow the steps, and it comes out wrong. **Not bad. Just not hers.**
>
> You call her. It's 6 AM there, and she's asleep. Next morning she says *"konchem ekkuva udikinchaali"* ("it needed to cook a bit longer") and *"choodu, telustundi"* ("look, you'll know"). But you *did* look, and you didn't know.
>
> **What you were missing was never written down.** It's in her eyes, *when* she adds the sugar. It's in her hands, *how much* "konchem" is. And it's in her reasons, *why* she roasts it so long. A recipe card can't hold that. A YouTube video is someone else's mother. A video call is gone when you hang up.
>
> And every year you put off learning it properly.

**The point of using it**, said once and clearly: *"It's the closest thing to Amma standing next to you at the stove."*

## How it works, explained to a non-technical judge (shared by every option)

1. **Amma cooks once, the way she always does.** A phone on the chimney hood or a tripod records her hands, the pan and her voice. She talks in Telugu and English and explains *why*. Nothing changes for her.
2. **The app understands her.** Amazon Transcribe captures her mixed-language words. Amazon Bedrock watches and listens, and turns 25 messy minutes into a step-by-step recipe. Her amounts stay *in her words, beside her hand*, every step carries *her reason*, and the key moments are marked: **Wait** (too early) and **Now** (ready).
3. **Anyone, anywhere, cooks it with her.** Prop up the phone, press start, and Amma's own voice guides each step. Ask *"why?"* and hear her answer. At the tricky moment, tap **Check**, and the app compares your pan with *her* "wait" and *her* "now".
4. **She can still help, even asleep.** *(Option B leans on this.)* Next morning Amma watches your attempt and pins a 5-second voice note to the step where you went wrong. Next time, the app plays it there.

---

## Option A: "Not Bad. Just Not Hers." (the sister's story)

- **Logline:** a daughter abroad tries to cook her mother's festival dish for her first Sankranti away from home, and finally gets it right with Amma's voice beside her.
- **The pain, told by her:** the sister narrates, quietly, like a voice memo to herself. *"Third try. It's fine. It's just not hers."* We see the attempts, the 6 AM call that can't happen, the recipe card that says "until done".
- **The turn:** *"So this winter, when I went home, I asked Amma to cook it one more time, and let the phone watch."*
- **How it works:** told in her voice as she remembers Amma cooking; the app turning it into steps; her reasons.
- **The hero moment:** back in her own kitchen she lifts the sugar. **"Looks like Amma's wait."** Amma's real voice. She puts it down, laughs, and waits. Then "now".
- **The ending:** her flatmates or friends eat at a tiny Sankranti table. She sends Amma a photo. Next morning, Amma's real voice note: *"baagundi… kaani inkonchem neyyi"* ("good… but a little more ghee"). She smiles. 💬 *"Not bad. Finally hers."*
- **Why it wins:** pure user perspective, with a clear want, obstacle and transformation. Every judge has an Amma.
- **Risk:** needs a believable second kitchen, and the sister's real narration recorded remotely. It's cheap: a voice memo from the US.

## Option B: "Two Kitchens, One Recipe" (the living recipe across time zones)

- **Logline:** the 10½-hour time difference becomes a feature. Amma teaches while she's awake, her daughter cooks while Amma sleeps, and the recipe carries Amma's corrections between them.
- **The pain:** a split screen of two clocks *(used once, cleanly)*. When the daughter cooks, Amma sleeps. When Amma wakes, the halwa is already in the bin.
- **How it works:** capture → understand → guide, **plus the loop:** Amma opens her daughter's attempt over morning coffee, scrubs to the moment, and taps the mic: *"Ikkada aagu, inka kaasepu."* ("Stop here, a little longer.") The note is pinned to that step.
- **The hero moment:** the next night the daughter reaches that step and the app plays Amma's **new** note, recorded that morning about *her* mistake. Sugar down. *Knock.*
- **The ending:** *"Amma's recipe isn't a file. It's a conversation that waits for you."*
- **Why it wins:** the most original product idea in the field. It turns the core pain (distance and time) into the product. Nobody else will have it.
- **Risk:** one extra feature (a review screen, a voice note and pinning it to a step), about 4–6 hours. It films well even if the automatic check needs the manual fallback.

## Option C: "Amma, Why?" (the cooking companion you can talk to)

- **Logline:** what a recipe can't answer, Amma can, in her own voice, at your stove.
- **The pain:** a montage of questions every learner has mid-cook: *"How much is konchem?"*, *"Why so long?"*, *"Is this ready?"*. Each one hits a recipe card that says nothing back.
- **How it works:** hands busy, the learner asks out loud: *"Amma, enduku intha sepu?"* ("Amma, why so long?"). The app plays **the exact moment** Amma explained it ("otherwise it smells raw"). *"How much?"* plays the clip of her hand. *"Is this ready?"* runs the Wait/Now check.
- **The hero moment:** three questions and three answers, all in Amma's real voice. On the third, the sugar goes back down.
- **The ending:** *"Every recipe has a 'why'. Now you can ask her."*
- **Why it wins:** the most *usable* option, an obvious everyday product. "Ask Amma" is a big wow, and genuinely buildable with her timed transcript and Bedrock.
- **Risk:** speech in a noisy kitchen. Fallback: tap the question on screen, while still hearing her real answer.

## Option D: "The Last Recipe Card" (generations, and the bigger picture)

- **Logline:** every family has a dish that lives only in one person's hands. This keeps it alive.
- **The pain:** the oldest handwritten recipe in the family, perhaps Ammamma's (grandmother's) faded notebook, if it's real. "Konchem. Andaaz. Until done." Three generations, and the same missing information each time.
- **How it works:** Amma cooks Ammamma's dish while explaining what *her* mother taught her. The app captures it, the daughter cooks it, and the chain continues.
- **The ending:** a shelf of family recipes in the app: *Amma's pongali, Ammamma's pachadi, Atta's…* *(shown honestly as the vision, with only one recipe built)*. 💬 *"Recipes travel. Hands don't. Until now."*
- **Why it wins:** the biggest emotional scale, and it shows a vision beyond the hackathon.
- **Risk:** it can feel sentimental and drift toward loss. It needs a real family notebook, and the generational frame takes time away from the product.

---

## Claude's recommendation: **B + C inside A's story**

The sister's want carries the film (Option A). The product shown is the full package: capture, understand, guide by voice, "Ask Amma" (Option C), and Amma's next-morning correction (Option B). It ends on Amma's real ghee nitpick.

- **The pain:** her feelings, stated plainly, in the first 30 s.
- **The solution:** three plain steps, explained before any tech appears.
- **The "only we have this" moment:** Amma's correction recorded *after* her daughter's mistake, playing at that exact step the next night.
- **The proof:** short and late, about 15 s. One request through S3, Transcribe, Bedrock and Lambda, plus the honest test number.
