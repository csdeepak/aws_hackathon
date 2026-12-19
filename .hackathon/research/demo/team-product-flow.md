# How the product works, as the team lead described it (voice, Sat 19 Dec, early morning)

## 1. Capture (India)
- Amma's phone is mounted at the top of the chimney (the kitchen hood), pointing at the pan and stove.
- It records **video and her voice** while she cooks normally.
- As she adds each ingredient, she explains **what it is, why she adds it, and how it improves the taste**.

## 2. The recipe package
- The recording becomes one package: training material, **visual cards** and **checkpoints**.
- A family member can share it.

## 3. Replay (anywhere, any time later)
- The person cooking it mounts their phone the same way: on the chimney, a tabletop stand or a tripod, pointing at their own pan.
- The app watches the live camera and **guides them by voice**: what to add, and when, following what Amma did at that point.

## More requirements from the team lead (same call)
- **The problem statement has to make people feel *why* recreating Amma's recipe matters** to a person: memory, home, connection. It isn't just about cooking.
- **Vague measures are part of the pain:** "a pinch", "a little", "thoda", "konchem", "andaaz se". None of them can be measured.
- **Multilingual, including switching mid-sentence:** for example **Telugu and English** in the same sentence. The app has to detect the switch rather than assume one language.
- **The vision model has to pull out everything useful:** ingredients, actions, the visual state of the pan.
- **Show the implementation in the video.** Showing that it really works is the strongest part.
- **End with the right conclusion:** how this brings back the connection to home recipes and the memories that come with them.

## Claude's notes on this flow (for the merge)
- **Switching between Telugu and English is supported, so claim exactly that.** Amazon Transcribe's batch multi-language identification (`IdentifyMultipleLanguages`) lists **te-IN and en-IN**, so it really can handle a recording where Amma switches between them. It **won't transcribe numbers in Telugu**, and its automatic multi-language detection doesn't cover Kannada. Demo exactly the language pair Amma really speaks, and claim only that pair.
- **Keep the "why".** Amma explaining *why* (for example, "roast the rava until it smells nutty, otherwise it goes lumpy") is a differentiator. Rivals keep the steps; this keeps her **reasoning**. Put one "why" line on each card, in her own voice.
- **Checkpoints, not a stopwatch.** Repeating Amma's timings ("add sugar at 12:40") fails in another kitchen, where the stove, pan and quantity differ. Show her time only as a reference ("Amma took about 12 minutes here"). Visual checkpoints (Wait/Now) decide when to move on. This is the core of the pitch: **"follow Amma's eyes, not Amma's clock."**
- **Live, but not constantly.** Analysing every frame all the time is expensive, slow and fragile. Voice guidance runs step by step, moving on when the cook says "next". The camera is checked only at checkpoints, either when the cook taps or says "check", or with a frame sampled every few seconds during a checkpoint step. That keeps the "it's watching my pan" feel, and it's possible to build in 44 hours.
- **Mounting on the chimney.** Steam fogs the lens, and the area right above the flame gets hot and greasy. Mount it on the **front edge of the hood, angled down, not directly over the burner**, or use a tripod beside the stove. The angle should match between the two kitchens, so put a "set up like Amma" framing guide (an outline of the pan) on the replay screen.

## The team lead's latest feedback (Sat 19 Dec, mid-morning): the top priority
> "You're not explaining the pain point. You're not explaining properly how you're solving it." Also: "Not enough. Not what I'm imagining. Not an award-winning demo."

What this means for every version from now on:
1. **State the pain clearly and explicitly, not only by hinting at it.** A viewer should be able to say it back after 30 seconds:
   - who has it (children and grandchildren far from the family cook);
   - what exactly fails (recipes say "konchem" and "until it looks right"; the real knowledge is in Amma's eyes, hands and reasons);
   - why today's options fail (written recipes, YouTube recipes from someone else's mother, video calls that are gone when they end, time zones, and the day you can't just ask);
   - what it costs (failed attempts, and a dish, a memory and a connection that fade).
2. **Explain the solution clearly, step by step,** so a non-technical judge understands *how* it works. Narration or on-screen explanation is welcome. Clarity beats "show, don't tell" here.
3. **Go bigger.** Show the full package (capture → understand → guide, plus anything bolder), not one checkpoint.
4. **Tell it from the USER's side, not the coder's.** The team lead: "You have to express the users' feelings more than the code writers'. You're in the perspective of a code writer, not the user." The scripts so far talk about request IDs, Lambda rules and test counts. The viewer has to **feel the itch** first: the sister standing in her kitchen, wanting *that* taste, wanting to feel close to Amma, failing, feeling far away. The product has to read as **scratching an itch she already has**, not fixing some technical edge case. **The viewer should never ask "what's the point of using it?"** The answer should be felt before any tech appears. Tech and proof come *after*, and they're short.
