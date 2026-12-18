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
