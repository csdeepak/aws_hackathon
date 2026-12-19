# Andaaz Se: the intent (keep this; everything else is a draft)

*Sat 19 Dec 2026. The team lead's own script, [blueprint/BLUEPRINT-v1.md](blueprint/BLUEPRINT-v1.md), is the base. We rewrite it in rounds until it's the best it can be.*

## What we're making
**Andaaz Se** turns one real cooking session into a recipe someone else can follow.
- **Capture:** a phone on a tripod records the cook's hands, the pan and her voice, including the talk around it.
- **Understand:** the app links what she says to the moments in the video. That keeps the experience behind each step: her reasons, her "a little", what to look for and how to adjust (for example, chilli strength).
- **Recipe package:** ordered cue cards, linked clips of her doing each step, confirmed quantities (with estimates clearly marked), explanations of terms, conditional guidance, the family secret at its right step, and an assistant that answers only from what she said.
- **Use it later:** the learner follows the package on her own and gets the same taste.

**The pain it solves:** you can buy the dish, but not *her* taste. Written recipes lose the experienced decisions ("andaaz se", by feel), and the person who knows may be far away or not always there to ask.

## The team lead's own story (from the ChatGPT brainstorm PDF, in their words, condensed)
- **Why AI-generated footage:** "I don't have any time to go record a video of my grandma." The plan is to generate the cinematic shots with Higgsfield Seedance.
- **Characters:** grandma (Dadi) and granddaughter.
- **Why Mumbai:** if she lived in Bengaluru, Avakaya could come by travels or courier from Andhra. Mumbai is far enough that she has to make it herself.
- **Dish:** Avakaya, grandma's most authentic taste and a generational recipe. These were rejected:
  - biryani ("available everywhere, doesn't mean authentic");
  - bobbatlu ("occasional, not frequently made").
- **Beats, in order:**
  1. "Whenever I buy a bottle, it doesn't resemble your taste. Dadi, let me learn your recipe."
  2. Dadi explains step by step. She gives measurements from experience, not grams: "different chilli powder brands have different spice levels," so you add by spice level and by tasting.
  3. The granddaughter is confused by how much to add, by the sequence, and by unknown terms. **This confusion must be shown before the tripod appears.**
  4. **Andaaz Se:** a phone on a tripod (or on the chimney top) points at the vessel. It records everything, including the words and the background talk explaining how it goes.
  5. Everything becomes **Q cards**: video clips, a few gram measurements, and the **secret ingredient at its exact time**, in the same step-by-step sequence Dadi used. *The team lead will give the secret ingredient.*
  6. **Some months later in Mumbai,** she makes it with Andaaz Se, gets Dadi's taste and is excited ("I replicated my grandma's recipe").
  7. **The end:** explain the package, plus the other ways to use it: recording when apart, a mother saving her recipes, a YouTube link. The LLM helps throughout.
- **The recipe must be real.** Base it on a reference Avakaya YouTube video (see [AVAKAYA-REFERENCE.md](AVAKAYA-REFERENCE.md)).

## How the film must feel (the team lead's rules)
1. **User-oriented, not developer-oriented.** Judges watch as users. At first they don't care about the technology.
2. **Order:**
   - the pain, felt;
   - then the product, introduced slowly;
   - then step by step how each pain goes away;
   - **technology (AWS) only after the solution is fully explained.**
3. **One flowing, interesting story.** Not pieces, not thin, not cluttered with labels.
4. **Honest:**
   - real app screens for every interaction;
   - all AI-generated footage and voices are labelled;
   - the assistant only grounded in the capture;
   - no invented safety-critical quantities.

## Hackathon facts
- WeMakeDevs Winter Hacks with AWS. Submission deadline Sun 20 Dec 2026, 23:59 IST.
- **The video must be under 3 minutes** (target 2:45).
- Judged on idea and impact, use of AWS (must be visible in the video), design and usability, execution, and the demo video itself.
- The submission needs the repo, a write-up (including the AI tools used) and a YouTube link.

## Decisions settled
- The base script is the team lead's blueprint (Dadi, granddaughter in Mumbai, Avakaya, "Andaaz se, beta", "Generations apart. One taste of home.").
- Every revision is checked against this file.
