# Full recheck of script v4

*Sat 19 Dec 2026.*

**Three independent passes, each working only from the team lead's MD, the PDF, the Avakaya reference and v4:**
- **Codex red-team** via Agent Hub: 25 beats, **7 critical, 16 major, 2 minor**. Full report: `agent-hub/work/recheck-codex/RECHECK-v4-codex.md`.
- **Critic panel** (a YouTube viewer, a strict judge, a Telugu viewer, a one-day video editor): **27 problems, scored 32/50**. Full report: `agent-hub/work/recheck-critic/RECHECK-v4-critic.md`.
- **Claude's own pass.**

## Scores (v4 as written)
| Criterion | Codex | Critics | Why it's low |
|---|---|---|---|
| Idea & impact | 8 | 7 | Strong pain. But the payoff is a generic chatbot reply and a staged smile, so the real benefit isn't proven. |
| Use of AWS | 5 | 6 | Every service is still an example name. There's no real evidence from a run, so it reads like a slide. |
| Design & usability | 6 | 5 | The real app screens get 4-second taps, too short to read the cards or see navigation. |
| Execution | 5 | 6 | Everything hard is still a placeholder: the secret, the weight, the reply, the services, Telugu speech and retrieval. |
| Demo video | 7 | 8 | The arc and callbacks work. It's too dense in places, and it ends several times. |

---

## The most important thing we're missing
**The film never proves the app works.**

Every product moment rests on things that don't exist yet:
- one real run of the app on the cooking input;
- the assistant's real answer;
- the card timestamps;
- the deployed AWS services.

A judge's first thought will be: *"The cooking is AI-generated. Did the app really turn that video into those cards, or are the screens staged?"* Right now nothing in the script answers that.

**What would fix it:** one readable proof chain from a single real run, in the app and in AWS:
1. Dadi's chilli line, as audio.
2. That line in the transcript, with its real timestamp and language.
3. The card it built.
4. G opening that card in Mumbai and acting on it.

Plus one detail no one could guess from the question: the secret's exact moment.

**Before any of that, a question only the team can answer:** how much of the app is built and deployed today? The script has about 10 app moments. Each one should be marked as "built", "fallback" or "cut" before filming.

## The next four
| # | Missing | Fix |
|---|---|---|
| 2 | **A plain product promise at the reveal.** Nobody says what Andaaz Se *makes* until 2:11. v4 dropped your "Introducing Andaaz Se", and "a cooking session becomes a recipe" sits 60 s later than your MD put it. About 40% of viewers can't retell the product. | At the title, the narrator says: *"Some recipes aren't written in grams. They're passed down through experience. Andaaz Se turns her cooking, and every word around it, into a recipe you can follow."* Then hold the title for 1 s. |
| 3 | **A reason to ask the app instead of calling Dadi.** At 2:04 she phones Dadi in one tap, so why didn't she just call about the chilli? It's a logic hole. | Use your own "unique" feature: her hands are coated in masala, the phone is on the chimney, and she **asks out loud and hears the answer**, if voice is built. Or cut the call, as Codex suggests. |
| 4 | **Readable app screen time.** The Q cards (the product hero) get 17 s in 4-second taps, which breaks your "avoid rapid text" rule. | Grow the card section to about 25 s: a 3-second hold on the full card list, then each match for 6–7 s. Take the time from the cooking montage (35 → 28 s) and the call. |
| 5 | **A fallback for the open placeholders, with about a day left.** The secret ingredient appears in 6 beats. | Set a cut-off hour. If the secret doesn't arrive, the "when?" thread becomes a real family-confirmed step (for example, when the oil goes in) and the word "secret" is dropped. Never invent one. The same rule applies to the weight, the reply and the services. |

---

## Where it goes wrong, beat by beat
| Time | Problem | Severity | Fix |
|---|---|---|---|
| 0:00–0:06 | The empty jaadi and the shop bottle together: viewers may think the bad pickle *is* Dadi's | Major | Start on the shop bottle and the disappointed bite. Show the jaadi only if it reads clearly as Dadi's (same cloth at 0:06). |
| 0:06–0:19 | No visit is shown. Viewers can't tell a trip from a memory. Your PDF says "comes from a very far place". | Major (drift) | Add 1.5 s: her bag at Dadi's door, a hug, the super *Dadi's home*. |
| 0:06–0:19 | The request is 28 words in 13 s while she's eating and smiling. Two "every time" clauses sound recited. | Major | Trim it but keep your words: "Every time I eat Andhra food in Mumbai, I miss your Avakaya. No bottle tastes like yours. Dadi, teach me?" |
| 0:25–0:34 | **The "Andaaz se, beta" moment is crammed:** 5 lines, 4 subtitles and 4 actions in 9 s. The best line in the film is buried. | **Critical** | Give it 14 s. Cut "But how much?" and let the waiting pen say it. Then "Andaajugaa…", a 1-second smile, and **"Andaaz se, beta."** |
| 0:25–0:34 | **Language logic.** G understands Dadi's Telugu at 0:19, then "looks blank" at Telugu at 0:25. | Major | Her blank is at the *non-answer* (no number), not the language. Dadi teases her in "Mumbai Hindi". |
| 0:25–0:42 | "Andaaz" is translated two ways, and "Andaaz se, beta" has no subtitle | Major | Subtitle both as "By feel…" / "By feel, dear." Title: *ANDAAZ SE · by feel*. |
| 0:34–0:42 | 6 events, the title and the narrator in 8 s. "That goes in later" is unclear. | Major | Put the narrator after the pen stops, then the title. G asks: "And when does that go in?" |
| 0:42–0:50 | **The Record screen "in the same framing" can't be made honestly**, because a real phone can't film AI Dadi. The copy still has two branches. | **Critical** | Pick one now. **(a) Upload:** an AI tripod shot, then a real screen recording of uploading the clip. **(b) Honest capture:** the app records a monitor playing the clip, with the label on. Delete the other branch. |
| 0:42–0:50 | Three voices in 8 s, and the narrator talks over Dadi's joke | Major | Keep the joke and "Keep talking, Dadi". The narrator's promise moves to the title (missing #2). |
| 0:42 | "Keeps what she does" implies visual analysis, but AWS never names any | Major (honesty) | If visual analysis isn't deployed, say "keeps every step on video, and every word she says". |
| 0:50–1:17 | 35 s of AI cooking; attention dips around 1:02–1:17 | Major | Trim to about 28 s. Keep the dryness check, aavapindi, the chilli line and the secret. |
| 0:50–0:57 | "[M] grams" comes from nowhere | Minor | Put a kitchen scale in the shot, and G reads it aloud. Never generate scale digits. |
| 1:02–1:09 | **Dadi's chilli line is the key evidence**, and it fills all 7 s. If it's clipped or misheard, the proof chain dies. | **Critical** | Record it clean and complete, and log its start and end in the input file. |
| 1:09–1:17 | **The order (spices → mango → oil) is fixed before the family confirms it.** The reference itself disagrees: the timed summary has oil *before* the mango. | **Critical** | The family locks one sequence. Reorder the shots to match it. Let the secret play uncut, about 10 s. |
| 1:17–1:21 | Upload, processing and the finished recipe in 4 s can look like jumping to prepared slides | **Critical** | Show the real submission, an honest *After processing* cut, the named saved recipe and its real saved state. |
| 1:21–1:25 | "From 01:12" is invented until the real run | Minor | Use the real source time, or drop it. |
| 1:29–1:34 | G's "Oh, that's when!" talks over the very evidence; the clip may start too late | **Critical** | Let Dadi's audio and the action finish alone. Start the clip just before the cue. |
| 1:34–1:38 | A jump, mounting, opening the recipe and a new packet in 4 s. A different brand doesn't prove it's hotter. | Major | Start with the phone already mounted. She tastes her chilli first, then asks. |
| 1:38–1:45 | **The assistant's reply is unknown:** voice or text, how long, how fast. A caption can't prove it came from Dadi. | **Critical** | Test it now and give it 13 s. Show the real route from the answer to Dadi's clip. If it has no source link, G opens the card herself; never imply the assistant did. |
| 1:45–1:55 | 3 beats plus your match cut in 10 s. "Use less" has no visible baseline. | Major | Give it 13 s. The secret card is a 2-second glance. The match cut gets at least 3 s of continuous motion. |
| 1:59–2:11 | **It ends twice:** "I did it. Just like Dadi's" and then "Dadi, it tastes just like yours!" say the same thing. The call needs English lip sync on a grinning face. | Major | Keep your line. In the call, cut G's repeat: Dadi "Aavakaaya elaa undammaa?…" → "Kaaram enta veshaavu?" → **"Andaaz se, Dadi!"**, with the phone on the counter and G in profile. |
| 2:11–2:15 | There's no clip to pull back from after a call, and 10 words in 4 s | Major | Cut from the plate to the opened recipe. Hold the real overview. |
| 2:15–2:22 | Mom and YouTube get 3–4 s each. A local replay or a paste-only screen proves nothing. | Major | Show them only with a real second device or a real imported result. Otherwise cut them and give the time to the cards or AWS. |
| 2:22–2:40 | **AWS:** about 20 s of narration for 18 s, every service a placeholder, and Telugu untested | **Critical** | List today what's actually deployed. Show 1-second real glimpses that all share one ID: the S3 object, then the speech job with its language code and the line's timestamp, then the card. Keep it to 45 words or fewer. |
| 2:40–2:45 | A new jar hand-off after AWS reopens the story and risks AI morphing | Minor | Reprise the two mixing shots. Clean logo for the last 2 s. Your exact sign-off. |

## Production risks: what AI video can't do in a day
- **Handwriting.** The notebook writing will come out as gibberish. Generate a blank page and add the writing in post, or film a real 3-second insert.
- **Telugu speech.** Seedance won't speak Telugu. Use recorded voices, or TTS labelled as AI-generated, and keep every Telugu line off-face: hands, over the shoulder, or the back of the head.
- **Avakaya pieces.** AI defaults to cubes. Real Avakaya is cut through the hard stone, so pieces carry shell. Lock the reference images, and have the family confirm.
- **The cooking input.** About 6 generated clips must become **one** processable overhead video that progresses logically. Generate each clip from the last frame of the one before.
- **Brand text** on the chilli packet will come out garbled. Keep the label facing down.
- **Fingers in rice.** AI hands melt in food. Keep those shots to 2–3 s and pick the best of several takes.
- **Order of work.** Confirm the family details, test a short mixed-language input on the real app, make the final input, process it, and record the app and AWS evidence together. **Then** finish the dramatized scenes.

## Fidelity to your MD and PDF
| Your words | v4 | Verdict |
|---|---|---|
| "Comes from a very far place" / Dadi welcoming her (shot B) | No visit shown | **Restore** it in 1.5 s |
| "Introducing Andaaz Se" (MD 0:30) | Dropped | **Restore** as the product promise |
| "A cooking session becomes a recipe…" (MD 1:13) | Moved to 2:11 | **Bring** a version to the title |
| "Camera feed with voice assistance on the chimney top": **unique** (PDF) | The chimney is there, but voice is "if supported", 7 s | **Under-weighted.** Make it the Mumbai centrepiece if it's built |
| "Avoid rapid text" (MD §9) | 4-second card taps | **Broken.** Fix with 25 s for the cards |
| Visual analysis / Strands (MD §8) | Gone, yet still implied | Show it if built; otherwise drop the claim |
| Secret ingredient: "I'll give it" (PDF) | Still a placeholder | **Blocking.** Needs a cut-off and a fallback |
| Story spine, characters, Avakaya, Mumbai, notebook, match cut, "I did it. Just like Dadi's", Mom, YouTube, AWS last, tagline | Present | On brief |

**Additions worth keeping:** the empty jaadi (if it reads clearly), G's off-camera weight and question, and "Andaaz se, Dadi!".

**The rest:**
- **The call:** keep it only with fix #3.
- **"Cinema shootinga?":** optional, since it costs density. The Telugu critic loved it; Codex would cut it.
