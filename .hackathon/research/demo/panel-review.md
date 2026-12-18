# Panel review of the demo draft (role-play)

*Sat 19 Dec 2026. This review covers `claude-demo-draft.md`, read against `team-product-flow.md` and IDEAS.md sections 0 and 2B. Six personas watched the beat sheet as if it were the finished video. These are imagined reactions, not real interviews.*

---

## 1. Priya, 29, New Jersey (the daughter)

**0:00 last spoon:** this got me. The steel dabba Amma packed between my clothes is real. I'd keep it.

**0:08 WhatsApp chat:** true, but the words are wrong. My mother has never said "swalpa" or "andaaz se". She says "konchem" and "chudu, telustundi" ("look, you'll know"). If the subtitles come from a different language, I stop believing it's my life.

**Two clocks, one grey tick:** half true. I know the time difference, so I'd call her on Sunday. What actually kills me is the photo: "is this ok??" goes out, and the reply arrives after the halwa is ruined. The **"attempt 3" container** is the most honest frame in the draft. I laughed, because I have that container.

**"Call ended · 47:12":** this reads like someone died. I cringed. Cut it.

**1:28 my kitchen:** if it looks like Amma's kitchen, I don't buy it. My kitchen has an electric coil stove and a microwave over the range. There's no chimney to mount anything on. Show that difference, because it's the point.

**1:28–2:05 sugar bowl down:** yes. Hearing Amma's voice say "inka konchem sepu" ("a bit longer") in my apartment would make me cry. **I'd download it for that alone.**

**2:32 "Same as mine":** fake. No Telugu mother says that. She says "baagundi… kaani ghee inka konchem veyyalsindi" ("good… but you should have added a little more ghee"). *That* is home. It's funnier, and it's truer.

## 2. Amma, 58, Hyderabad

**Would I be filmed?** Yes, if it's for my daughter and only my hands and the pan are in frame. I won't do it if you film my face in a sweaty house sari, or show my kitchen tiles.

**What embarrasses me:**
- Being told to look into the camera and say "idhu, ippo" (1:05). That isn't even my language; it's Tamil. In Telugu I'd say "idi chudu, ippudu" ("look at this, now"). I won't perform a line. I'll say it if it comes naturally while I cook.
- The app saying "Wait, just like Amma's **first try**." First try? I don't have first tries. I marked "too early" on purpose, to teach her. Change it.

**What makes me proud:** the *why*. While I cook I say things like "paalu inkipovali, lekapothe halwa neellaga untundi" ("the milk must dry up, otherwise the halwa turns watery"), or "ghee lo veyinchu, appude vaasana vastundi" ("fry it in ghee, that's when the smell comes"). The draft keeps my timing and throws away my reasons. My reasons *are* the recipe.

**What I actually say:** Telugu, with English dropped in, all the time: "medium flame lo pettu", "sugar add cheyyi", "stir chestu undu". Film that. Don't translate me into a script.

## 3. Judge 1: AWS Solutions Architect (video 143 of 200 today)

**0:00–0:42:** a nicely shot emotional opening, but I've seen eleven "Amma" openings today. I'm waiting for the product, and there's none for 42 seconds. That's about 25% of the runtime. I'm checking my phone by 0:30.

**0:42–1:05 capture:** the tripod and the "Wait"/"Now" marking get my attention back. No AWS is visible yet.

**1:05 recipe card:** "we never invent grams" is the first sentence that sounds like an engineer. Good.

**2:15–2:32 diagram:** too late and too short, and it's a diagram, which anyone can draw. **"Bedrock describes, code decides" isn't convincing as shown.** If Bedrock says "the milk flows back" and code maps that to WAIT, then Bedrock made the decision. Show me:
- the **structured JSON** Bedrock returns, with fields such as `spatula_gap_stays_open`, `liquid_pooling`, `view_blocked` and a confidence value;
- the **rule** in Lambda that compares those fields with Amma's saved Wait and Now features, and refuses when they conflict or confidence is low.

Two seconds of each on screen and I believe you.

**The strongest AWS proof you have isn't in the draft:** the Transcribe job output showing **te-IN and en-IN segments switching mid-sentence** on Amma's real audio. That's real, it's visible, and almost nobody else will show it. Flash it during capture at 1:05, not at the end.

**"6 test attempts: x/4 right":** six is thin, and a placeholder is fatal if it survives into the cut. Show the real result as a table, and run 12 or more attempts if time allows.

**2:05 honesty beat:** I like it. Refusing when the view is blocked is what separates you from a demo that only shows the happy path.

## 4. Judge 2: design and product

**The 10-second test fails.** At 0:10 I know *who* it's for (someone missing her mother's food), but I don't know *what it does* until 1:28. Add a single promise line by about 0:20, something like: *"Amma cooks once. Her eyes guide you forever."*

**The UI is half believable:**
- The **Check my pan** screen with three frames side by side, at 1:28, is clear on a laptop and unreadable on a phone 60 cm away over a pan. In real use the cook won't read it; she'll *hear* it. Make the voice the interface: she says "check", Amma's voice answers, and the screen just shows a big WAIT or NOW. Let the three-frame view appear only as an edit overlay for judges.
- Greasy hands won't tap a screen. The product flow already says "say 'check' or 'next'". Show that.
- **Missing:** the actual replay experience. The product is *step-by-step voice guidance plus visual cards with Amma's why*, and the draft only shows one checkpoint. Give 8–10 seconds to one card: ingredient, Amma's clip, her "why" line, and "Amma took about 12 min here" as a reference rather than a timer.
- A **"set up like Amma" framing outline** on the replay screen is good design and quick to build. Show it at 1:20.

## 5. A cynical rival developer (built "Reel2Recipe Pro")

"Video to recipe card? Video2Recipe, Cooklee and ingrdnt. Relative's voice into a family recipe? Touta. An AI watching your pan? Pan AI. Record a parent and guide someone later? homecookd and Nonna Notes. A frame for every quantity? `omya3/andaaz-se`, in *this same hackathon*.

"So your trick is two reference images and a vision prompt. That's few-shot classification. Here's where I'd catch you: **if both kitchens are the same kitchen, same pan, same light, your demo proves nothing.** And if the 'time skip' at 1:28–2:05 hides a cut where you swapped the footage, I'll find it in the repo.

"I'll grant you one thing. Nobody else saves the *wrong* moment next to the right one. A 'too early' reference that plays the mother's voice saying 'not yet' is new. But it only lands if the second kitchen is **visibly different** (electric stove, steel pan instead of a kadai, different light) and it still matches. And keep her 'why' lines. None of us kept the reasoning."

## 6. A first-time international judge (not Indian)

- **Amma:** clear from context. It works.
- **"Gajar halwa":** lost. Call it **"carrot halwa"** on screen, which is what Telugu families say anyway, with a three-word caption: "slow-cooked carrot pudding".
- **Dabba:** lost, but the image carries it. Caption: "steel tiffin box".
- **"swalpa", "thoda", "andaaz se", "kanna", "idhu, ippo", "innu swalpa", "ippo haaku":** I counted words from four languages, and I can't tell what Amma speaks. That's confusing even before the subtitles.
- **The subtitles have to do emotional work.** "konchem" should read *"a little (how much is a little?)"*. The joke only lands if the subtitle carries the frustration.
- **The milk-reduction cue:** I don't know what "ready" halwa looks like. At 0:42, add one overlay arrow: "spatula line closes = too wet; stays open = ready". After that, the hero beat is readable by anyone.
- **The two clocks** work universally. Keep them.

---

## PANEL VERDICT

### The 3 strongest moments to protect
1. **The sugar bowl going back down (1:28–2:05)**, with Amma's real voice saying "not yet" in Telugu. Every persona, even the rival, called it the heart of the video.
2. **The empty dabba, last spoon (0:00–0:08).** A wordless hook that needs no translation.
3. **The honesty refusal (2:05–2:15).** It's what wins over the architect judge, and it matches the past winners' pattern 3 ("say unknown rather than guess"). Trim it to about 6 seconds, but keep it.

### The 5 biggest problems, ranked
1. **Amma's language and identity don't hold together.** The draft mixes Hindi ("andaaz se", "thoda"), Kannada ("swalpa", "innu swalpa"), Tamil ("idhu, ippo") and Bengaluru, but the real Amma speaks Telugu and English in Hyderabad. That destroys authenticity, and it undercuts the strongest AWS claim (Transcribe detecting te-IN and en-IN switching).
2. **The draft drops the product the team lead described.** There's no step-by-step voice guidance, no visual cards, no Amma's *why*, no hood mount and no code-switching. What's left looks like a one-shot image classifier, and that's exactly what the rival says is already done.
3. **No product for 42 seconds, and "what it does" is unclear until 1:28.** Judges watching 200 videos will drift.
4. **AWS is a 17-second diagram at 2:15 with a placeholder number.** "Code decides" is asserted, not shown. Thread real evidence through instead: the S3 upload at capture, the Transcribe te-IN/en-IN output at 1:05, the Bedrock JSON and the Lambda rule at the check, and a real test table.
5. **Tone risks at the edges.** "Call ended · 47:12" reads like a death, "Same as mine" is saccharine, "Amma's first try" insults Amma, and five pains in 27 seconds is a blur.

### The single most important change
**Film Amma first, unscripted, in her real Telugu and English, then rewrite the script around what she actually said.** Her real words give you the vague measures ("konchem"), the *why* lines for the cards, the "not yet" and "now" voice clips for the hero beat, and the Transcribe code-switch proof for AWS. One recording fixes problems 1, 2 and 4.

### The emotional line
"Every family has one dish that lives only in someone's hands" is pretty, but it's generic. It could open a Swiggy ad. Two lines landed harder with the panel:
- **Problem line (0:30):** *"Every recipe says 'cook until done.' Only Amma knew when that was."*
- **Product line (closing):** *"Follow Amma's eyes, not Amma's clock."* (This comes from the team's own notes, and it's the best line in the repo.)

For the real ending, use Amma's honest critique ("baagundi… kaani ghee inka konchem"), then the end card. That replaces "Same as mine". Love expressed as nitpicking is the most recognisably Indian-mother beat available, and it gets a laugh and a lump in the throat together.

### Five pains, or three?
**Cut to three, in about 20 seconds:**
1. **Vague words.** A WhatsApp chat: "konchem ante entha??" ("how much is konchem??"). Amma replies "chudu, telustundi 🙂" ("look, you'll know").
2. **"Until it looks right".** Close-up on the handwritten card.
3. **Too late.** "is this ok??", a photo, one grey tick, the two clocks, a reply the next morning saying "too early, kanna", then the "attempt 3" container.

This merges the time-zone and late-feedback pains into a single beat. Drop "call ended" entirely. The saved time pays for the missing voice-guided card beat and an earlier AWS flash.
