# Blind review: claude

All three describe the same product. They differ in two ways: who the film is *for* (the viewer, the judge or the crew) and how many features they cram into 172 seconds.

## Role 1: the viewer (26, abroad, scrolling)

**X.** The spoon-fight opening hooks me. "When I can't ask anymore, will I forget how home tastes?" hits hard, maybe too hard. **I'd likely drift at 0:42–1:07:** Transcribe spans, Bedrock drafts and "real counts" come one after another before I've seen her cook. If I stay, the reply firing at 1:48 lands.
- *Pain, as I'd say it:* "Her recipe says 'a little' and 'until it looks right', and when she cooks, Amma's asleep."
- *Solution, as I'd say it:* "Amma records the dish, then… replies to your mistake? And you can search her? And it checks your pan?" Three different ways to hear Amma's voice run together.
- *Want it:* **Maybe.**

**Y.** "Sugar now?" makes me curious. The product shows up at 0:05, before I care. The voice note "konchem ante entha?" made me laugh. **I'd stop at ~1:58:** request IDs and a CloudWatch log are where a viewer swipes away.
- *Pain:* "Recipes don't tell you when it's ready."
- *Solution:* "The app compares your pan to Amma's Wait and Now clips."
- *Want it:* **No.** I could watch her two clips and compare by eye. It feels like a clever gadget, not a reason to install anything. This is exactly the "what is the point?" reaction the lead wants to avoid.

**Z.** I'd watch to the end. "Amma, like this?" is a line I have actually thought while standing at a stove. The tea-in-the-morning reply, held silent until it plays at the pan, is the moment I'd send to my sister.
- *Pain:* "I have her recipe, but I can't turn around and ask her 'like this?' because she's far away and asleep."
- *Solution:* "Amma cooks once on camera. The app turns it into her recipe. She replies to your failed attempt, and the reply plays when your pan makes the same mistake again."
- *Want it:* **Yes, with one doubt:** "Why not just have her send a WhatsApp voice note?" The film never answers that.

## Role 2: critic scores

| | a pain | b steps | c user view | d wow | e AWS | f 30 h | g honesty | **Total** |
|---|---|---|---|---|---|---|---|---|
| **X** | 8 | 6 | 7 | 8 | 7 | 6 | 9 | **51** |
| **Y** | 5 | 8 | 3 | 5 | 9 | 8 | 10 | **48** |
| **Z** | 9 | 9 | 9 | 8 | 6 | 5 | 7 | **53** |

**X.** It has the best production thinking in the folder: the "protect three pictures" continuity, the fresh-session-at-Now test, real hours and real fallbacks. The film on the page, though, is director's notes. The narration is coder-ish ("lines up her Telugu and English with the video"), and the viewer has to track roughly 11 product beats. The 36 person-hours assume four people starting Saturday 08:00, which may already be gone.
- *Best moment:* 1:48–2:07. The milk refills in the same corner of the frame where yesterday's mistake was, and Amma's five-second reply finally plays.
- *Weakest moment:* 1:36–1:48, the Ask Amma search. It is a third Amma-voice mechanism, it blurs the reply payoff, and the script's own risk #2 admits this.

**Y.** It is the safest and most buildable script. It has the clearest AWS proof ("Bedrock describes. Code decides.") and the only honest test numbers. But it is told from the judge's chair. Act 4 spends 54 seconds proving the product and 0 seconds making anyone want it. Without the async reply, it really is one small feature. There is also a broken table cell ("| . A truthfully labelled…").
- *Best moment:* 2:19–2:41, Amma as the blind judge, with "Amma disagreed. She wins." It is original, honest and warm.
- *Weakest moment:* 1:58–2:19. Twenty-one seconds of request IDs, logs and test thumbnails in a row.

**Z.** It best meets the lead's brief. The pain is felt, the four steps are numbered on screen, the story is written in the user's feelings, and there is one clear differentiator: "her correction arrives at the moment you're about to repeat the mistake." The problems are scope and proof:
- **Scope.** The core build row has no estimate ("–"), and the extras add 11.5–13 hours on top of that. That does not fit 30 hours.
- **Proof.** 2:20–2:30 crams the trace, the request ID, the Bedrock observation, the Lambda decision and the blocked lens into 10 seconds. It also routes a pan *check* through Transcribe, which is wrong. A judge reading carefully catches that.
- **The ghee beat.** "Hands said it twice" depends on luck, and the script says it must never be staged.
- *Best moment:* 1:40–1:58. She whispers "Amma, like this?", the result is Wait, and this morning's reply plays instead of the old recording. Then the knock.
- *Weakest moment:* 0:54–1:02, the unspoken-ghee beat. It is conditional, it is a tangent from the pain, and it costs 2–3 build hours.

## The 3 biggest fixes for Z

1. **Answer "why not a WhatsApp voice note?" at 1:18–1:30.** Change the VO to: *"A voice note I'd hear at breakfast and forget by the stove. This one waits for my pan."* Optionally, show the sister's real unread voice notes from Amma at 0:18–0:25 as another failed option.
   - *Why:* the timing of the reply is the whole product. Without this line, a viewer can shrug "she could just text."
2. **Rebuild the proof, and drop the false Transcribe link.**
   - Show capture-time AWS at 0:46: *Amazon S3 → Amazon Transcribe → Amazon Bedrock*.
   - Show check-time AWS *inside* the 1:40 take as two large on-screen labels: *Bedrock: "milk refilled the track"* and *Lambda: Wait → Amma's reply*.
   - Spend 2:20–2:30 on two things only: the blocked lens getting "Can't compare", and Y's real "Said Now too early: _ of 2."
   - *Why:* this makes AWS visible without a slideshow, makes the claims accurate, and adds the one number a judge trusts.
3. **Cut the ghee beat and the Ask Amma search now, not as fallbacks.** Replace the search with a **Hear why** button that plays the same audio.
   - Put the freed ~8 seconds into Amma cooking (her capture beat currently gets only 6 seconds of her real voice).
   - Put the reclaimed ~7 hours into making the reply's automatic trigger and the Check reliable.
   - *Why:* the film only wins if the knock beat really works. Two optional features compete with it for build hours and for screen time.

## Worth stealing into Z

- **From Y:**
  - A 10-second version of Amma as the blind judge, with "Amma disagreed. She wins."
  - The line "Bedrock describes. Code decides."
  - The rule "Never cut 1:22–1:51 and never splice a result into a live take."
- **From X:**
  - The three protected pictures (the mistake in the same corner of the frame, four times).
  - The fresh-session-at-Now silence test, filmed.
  - Different source labels: *Amma · reply to your attempt* vs *Amma · Original cook*.
  - The closing arc: "The first time she picks up the phone, she needs something. The last time, she has something to give."
  - X's hour-by-hour call sheet and thresholds (3/4 clear, 0 early Now, 2/2 blocked refused), since Z has no schedule at all.

**Shared risk (X and Z):** the "Re-enactment · teammate standing in" label runs over the emotional climax. Get the sister's real narration and, if at all possible, her real hands on the second cook, or the heart of the film reads as staged.

**Winner: Z** · 60% confidence · It is the only script a viewer could retell after one watch and want for their own family. Its flaws are scope and proof, which are cheap to fix. X's are density, which isn't.
