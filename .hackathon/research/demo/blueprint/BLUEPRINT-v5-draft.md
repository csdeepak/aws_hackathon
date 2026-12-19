# Andaaz Se: Dadi's Avakaya · demo script v5 (filming copy)

**Format:** AWS hackathon demo · **2:42 base** (2:45 with one optional extra) · the official rule is under 3:00 · 16:9 · 1080p

**Sources:** the team lead's script ([BLUEPRINT-v1.md](BLUEPRINT-v1.md)) and brainstorm ([SOURCE-brainstorm.md](SOURCE-brainstorm.md)).

**Cooking reference:** the most-viewed Avakaya recipe on YouTube ([AVAKAYA-REFERENCE.md](../AVAKAYA-REFERENCE.md)). **The family locks the real sequence before filming.**

**In one line:** one visit, one recorded batch, one recipe opened again in Mumbai. **The proof chain:** Dadi's chilli line → the transcript line and its timestamp → the card → G acting on it.

## Step 0: what's built? (fill this in before anything is filmed)
Every app moment below is marked **[APP-n]**. For each one, tick **Built**, **Fallback** or **Cut**. The film only shows what's ticked Built.

| # | App moment | Needs | Fallback if not built |
|---|---|---|---|
| APP-1 | 1:18 | Upload a cooking video, process it, get a named saved recipe | None. This is the core. Without it there's no demo. |
| APP-2 | 1:22–1:40 | Ordered Q cards with linked clips, a spoken weight shown in grams, a term card, and the secret's card with its timestamp | Show only the card types that exist |
| APP-3 | 1:44–1:55 | **Voice question** to the assistant, with a spoken answer grounded in this recording | A typed question and a text answer. If grounding can't be shown, G opens the chilli card herself. |
| APP-4 | 1:55 | The answer links to Dadi's source clip | G taps the chilli card herself. Never imply the assistant opened it. |
| APP-5 | 2:15 | Saved-recipe overview (Share, if built) | Overview only |
| APP-6 | 2:37+ (optional, 3 s) | Mom records from another device, **or** a YouTube link import with its processed result | Cut. The base cut doesn't need it. |
| AWS | 2:19–2:37 | The deployed services, plus evidence from **this run** sharing one ID | Show only the stages that are deployed, and say only that |

**Cut-off for the secret ingredient:** Sun 20 Dec, 10:00 IST. If it hasn't arrived by then, the "when?" thread becomes a real family-confirmed step (for example, when the oil goes in) and the word "secret" is dropped. **Never invent one.** The same rule applies to [M], the assistant's reply and the services.

## Characters
- **Dadi:** an elderly Andhra grandmother and experienced home cook, in a traditional cotton saree. Warm and hands-on. She speaks Telugu, and teases her Mumbai-raised granddaughter in Hindi.
- **Granddaughter (G):** a young professional living in Mumbai. She loves Dadi's pickle but can't reproduce it. Her look stays locked across every shot.
- **Narrator:** warm, restrained English. One promise line at the title, then the package and AWS. **Never speaks over Dadi.**
- **Assistant:** the real app's grounded reply, in its own calm voice.

## Items and locations
- **Modern Mumbai apartment kitchen:**
  - cool daylight at the start, warmer at the tasting;
  - an open shop bottle of Avakaya and rice;
  - Dadi's empty cloth-tied *jaadi* on the shelf (the same cloth pattern as at Dadi's);
  - later: a different chilli powder (label facing down), her own glass jar, and the phone clipped to her **chimney edge**.
- **Dadi's traditional home kitchen:**
  - warm amber afternoon light and a dining table;
  - a notebook headed *Dadi's Avakaya* (**the handwriting is added in post**);
  - a kitchen scale;
  - the phone on a stable tripod over the vessel.
- **One batch, family-confirmed:**
  - firm sour raw mangoes, **cut through the stone so pieces carry shell** (lock this in the reference images; AI defaults to cubes);
  - salt, mustard powder (*aavapindi*), chilli powder (*kaaram*), the family's oil and **[SECRET INGREDIENT]**;
  - other ingredients only if the family uses them;
  - a clean, dry vessel, bowls and jar.

## Labels and tags
- **[AI]:** generated footage. Burn in *"AI-generated cooking footage for demonstration."* on cooking shots and their replays, including inside screen recordings. Other generated shots and voices are labelled *AI-generated*.
- **[INPUT]:** the **one continuous overhead video** the app actually processed, with its conversation. Build it from about 6 generated clips, each started from the last frame of the one before.
- **[APP]:** a real screen recording. **[RUN]:** real AWS evidence from the same input.
- **Subtitles:** English only, on screen. The Telugu script and transliteration below are for the voice actors.
- **Telugu lines** play off-face (hands, over the shoulder, back of the head), since Seedance can't speak Telugu.

---

## 1 · She asks to learn (0:00–0:49)

| Time | Visual and action | Dialogue → English subtitle | Pain |
|---|---|---|---|
| 0:00–0:05 | [AI] *Mumbai*, cool light. An open shop bottle beside rice already mixed by hand. She takes a bite. Cut to her face: disappointed. Behind her, Dadi's empty cloth-tied jaadi on a shelf. Small title: *Avakaya · Andhra mango pickle*. | City sound. No music, no narration. | She can buy Avakaya, but it isn't Dadi's |
| 0:05–0:07 | [AI] Her travel bag at a wooden doorway. Dadi's arms around her. Super: *Dadi's home*. | Door, a happy "Vachchaavaa!" (*You're here!*) | She's come a long way |
| 0:07–0:17 | [AI] Warm afternoon light. Dadi's Avakaya on her rice (the same cloth-tied jaadi on the table). One bite: **she smiles** and goes straight back for more. She slides her notebook across. The warm motif begins. Shoot over the shoulder, lips out of frame. | **G:** "Every time I eat Andhra food in Mumbai, I miss your Avakaya. No bottle tastes like yours. Dadi, let me learn your recipe." | She wants to make it herself |
| 0:17–0:22 | [AI] Dry mangoes on the board. Dadi indicates the next bowl. G echoes the word and writes *aavapindi?* (writing added in post). | **Dadi:** "Mundu maamidikaayalu kosukundaam. Tarvaata aavapindi…" → *First, let's cut the mangoes. Then aavapindi…* **G:** "Aavapindi?" | A word she doesn't know |
| 0:22–0:35 | [AI] G writes *chilli ___ g*. Dadi rests a hand on the chilli packet. **G's pen waits for a number. None comes.** A beat. Dadi, amused, teases her in her "Mumbai Hindi". | **G:** "How much chilli?" **Dadi:** "Kaaraanni batti. Okko kampenidi okkolaa untundi." → *Depends on the chilli. Every brand is different.* (The pen waits.) **Dadi:** "Andaajugaa…" → *By feel…* (A smile.) **"Andaaz se, beta."** → *By feel, dear.* | Grams can't answer "how much" |
| 0:35–0:40 | [AI] Dadi sets **[SECRET INGREDIENT]** aside, by the family's real gesture. G draws an arrow, crosses it out, and writes *when?* | **Dadi:** "Adi tarvaata." → *That goes in later.* **G:** "And when does that go in?" | She's lost the order already |
| 0:40–0:49 | Close-up of the half-empty notebook: *aavapindi? · chilli ___ g · when?* The music pauses. The narrator speaks after the pen stops. Then **ANDAAZ SE · by feel**, held 1 s in silence. | **Narrator:** "Some recipes aren't written in grams. Andaaz Se turns her cooking, and every word around it, into a recipe you can follow." | The promise: what the product makes |

## 2 · The phone records everything (0:49–1:18)

| Time | Visual and action | Dialogue → English subtitle | Pain |
|---|---|---|---|
| 0:49–0:53 | [AI] G caps her pen and mounts the phone on the tripod over the vessel. The phone's screen faces away from the camera. *(No fake app viewfinder. The real app appears at 1:18.)* | **Dadi:** "Identi, cinema shootinga?" → *What's this, a film shoot?* **G:** "Keep talking, Dadi." | She can watch instead of writing |
| 0:53–0:58 | [INPUT] Fixed overhead, hands and vessel in view. Dry mangoes; Dadi checks with her palm. The cut pieces go onto the **kitchen scale**. | **Dadi:** "Okka chukka neellu kooda undakoodadu." → *Not one drop of water.* **G** (off camera, reading the scale): "That's [M] grams of mango." | A real weight is said aloud |
| 0:58–1:02 | [INPUT] G's hand hovers over the bowls. Dadi touches the mustard powder. | **Dadi:** "Idi aavapindi." → *This is aavapindi: mustard powder.* | The word gets a bowl |
| 1:02–1:09 | [INPUT] Dadi checks the chilli the family's real way. G's question comes from outside the frame. **Dadi's answer is recorded clean and complete, and its start and end are logged in the input file.** | **G:** "What if mine's hotter?" **Dadi:** "Kaasta ruchi choodu. Ghaatu ekkuvaite takkuva veyyi." → *Taste a little. If it's hotter, use less.* | The judgement is in the background talk |
| 1:09–1:18 | [INPUT] **In the family's locked order:** the spices, mango and oil are mixed by Dadi's hands until every piece is coated. **[SECRET INGREDIENT] goes in at its real step, uncut, with Dadi's words and the action just before it.** | **Dadi:** "Mukka mukkakee baagaa pattaali." → *Every single piece, well coated.* At the secret: **[Dadi's real words]**. | Everything is captured in order, including the secret |

## 3 · Open what the phone kept (1:18–1:40)

| Time | Visual and action | Dialogue | Pain |
|---|---|---|---|
| 1:18–1:22 | **[APP-1]** Real screen recording: the cooking video is uploaded and submitted. *After processing* (an honest cut, no fake loader). The named saved recipe, **Dadi's Avakaya**, opens on its ordered Q-card list, **held for 3 s so it's readable.** Notebook-to-app transition. | Quiet. | Where did that session go? |
| 1:22–1:27 | **[APP-2]** Tap the mango card: the weight fills the screen. Its linked clip plays G reading the scale. Show the card's real source time if the app shows one. | **G**, from the recording: "That's [M] grams of mango." | Even her off-camera comment was kept |
| 1:27–1:32 | **[APP-2]** *aavapindi?* matches the spice card. Tap: Dadi's finger on the bowl. The real term and its gloss are held together on screen. | **Dadi**, same audio: "Idi aavapindi." | The meaning comes from Dadi |
| 1:32–1:40 | **[APP-2]** The crossed-out arrow matches the **[SECRET INGREDIENT]** card, between its real neighbours. Tap: the clip starts **just before** the cue. Dadi's audio and the action play to the end, uninterrupted. Then G speaks. | Dadi's real words play out. **G:** "Oh. *That's* when." | She finds the exact moment without searching the whole video |

## 4 · The same hands in Mumbai (1:40–2:15)

| Time | Visual and action | Dialogue | Pain |
|---|---|---|---|
| 1:40–1:44 | [AI] Super: ***A few months later — Mumbai.*** Summer light. The phone is **already clipped to her chimney edge** with *Dadi's Avakaya* open. She tastes a pinch of her new chilli powder and winces: it's strong. | The motif returns. | Her chilli is different from Dadi's |
| 1:44–1:55 | **[APP-3]** Her hands are coated in masala; she can't scroll or call. She **asks out loud.** Hold the real reply for its full length. *(Fallback: a knuckle-tap, then a typed question and the real text reply.)* | **G:** "My chilli's stronger. What did Dadi say?" **Assistant:** [the exact real reply, never rewritten] | Nobody to ask in the middle of cooking |
| 1:55–2:04 | **[APP-4]** Dadi's chilli clip plays (linked from the answer if built, otherwise G opens the card). She holds back part of her chilli, which is visibly left in the bowl. A 2-second glance at the secret card as she adds it on cue. **Match cut:** Dadi's hands mixing → G's hands mixing, at least 3 s of continuous motion. | **Dadi**, original clip: "Kaasta ruchi choodu. Ghaatu ekkuvaite takkuva veyyi." | The chilli blank becomes her own decision |
| 2:04–2:06 | [AI] Her glass jar closes. *Later* (the family-confirmed interval). | Lid shuts. | It takes its real time |
| 2:06–2:10 | [AI] *Dramatized tasting* (labelled through the reaction). Warm close-up, starting after the bite. A small, surprised smile. | **G** (off-camera voice over the plate): "I did it. Just like Dadi's." | The taste she came home for |
| 2:10–2:15 | [AI] The phone on the counter, on speaker. G in profile, the jar in the foreground, grinning. Dadi's laugh carries over the cut. | **Dadi:** "Aavakaaya elaa undammaa?…" → *How's the pickle, dear?…* "Kaaram enta veshaavu?" → *How much chilli did you put?* **G:** **"Andaaz se, Dadi!"** Dadi laughs. | Now she can answer it herself |

## 5 · The package, then AWS (2:15–2:42)

| Time | Visual and action | Narration |
|---|---|---|
| 2:15–2:19 | **[APP-5]** Cut from the plate to the opened recipe. Hold the real overview: ordered cards, the weight, the clip controls (and Share, if built). | "Her steps, her words, and her clips, all in one recipe." |
| *(+3 s, optional)* | **[APP-6]** Only if really built: Mom recording on a second phone in another city, or a YouTube link with its processed result. | "Record from afar." / "Or start from a cooking video." |
| 2:19–2:37 | **[RUN]** **One proof chain, with real 1-second glimpses that all share one ID:** <br>1. the deployed diagram, each service labelled; <br>2. the video file in storage; <br>3. the speech job with its **language code**, and Dadi's chilli line at its **real timestamp** (the English subtitle kept separate); <br>4. the step and card it built; <br>5. the same card on the phone in Mumbai. <br>No fake loading. No boxes that aren't deployed. | "On AWS: [Amazon S3] holds the video. [Amazon Transcribe] finds Dadi's words in Telugu, and when she said them. [The verified model on Amazon Bedrock] ties each line to its step and builds the cards. The assistant answers from that same recording." **[Say only what this run proves; ≤ 45 words.]** |
| 2:37–2:42 | [AI] A brief reprise of the two matched mixing shots, Dadi's hands then G's. Then the clean **Andaaz Se** logo for the last 2 s. | **"Andaaz Se. Generations apart. One taste of home."** |

**Timing:**

| Section | Seconds |
|---|---|
| Ask | 49 |
| Record | 29 |
| Cards | 22 |
| Mumbai | 35 |
| Package | 4 |
| AWS | 18 |
| Logo | 5 |
| **Base total** | **162 (2:42)** |

The optional extra adds 3 s, making 2:45. That leaves about 15 s under 3:00 for the assistant's real reply length.

---

## Order of work (the dramatized scenes come last)
1. **Family:** lock the sequence, the oil, the secret (cut-off Sun 10:00 IST), the curing and storage, and the real chilli check. Both kitchens follow it.
2. **Tick Step 0:** decide what's built, fallback or cut.
3. **Test:** run a short mixed Telugu–English clip through the real app. Check the weight, the word *aavapindi*, the chilli line and the card positions.
4. **The final input:**
   - generate the ~6 overhead clips from the frames before them;
   - mix in the recorded voices;
   - process it, and keep the exact file.
5. **Record the app and the AWS evidence together** from that run. Log the source times, any manual corrections and the unedited reply.
6. **Then generate the story shots:**
   - **Style:** reference-locked faces, wardrobe and kitchens.
   - **Lips:** off-face for Telugu.
   - **Food shots:** short takes of fingers in food, and the stone-cut pieces.
   - **The notebook:** blank pages, with the handwriting added in post.
7. **Edit:**
   - English subtitles only;
   - a restrained motif, ducked under speech;
   - even audio levels;
   - all labels burned in;
   - a check at phone size, with sound on and muted.

**Never:** invent or infer salt, oil, storage or shelf life; rewrite the assistant's reply; show a fake viewfinder or loader; or name an AWS service that isn't deployed.
