# Andaaz Se — Hackathon Demo Production Blueprint
**AWS Winter Hacks | Target runtime: 2:45 | Format: 16:9**

## 1. Characters
- **Dadi:** Andhra grandmother, experienced home cook, traditional cotton saree, warm and natural manner. Her Avakaya is a generational family recipe.
- **Granddaughter:** Young professional living in Mumbai, visiting her grandmother's home. Loves Dadi's pickle but struggles to reproduce it. Keep her appearance consistent across scenes.
- **Narrator:** Warm, restrained voice; English narration with natural Telugu or Hindi family dialogue and English subtitles.
- **Andaaz Se assistant:** Calm conversational voice, grounded in the captured recipe; demonstrate only implemented capabilities.

## 2. Items and locations
- Traditional home kitchen, warm daylight, dining table; modern Mumbai apartment kitchen.
- Raw sour mangoes, mustard powder, chilli powder, salt, oil appropriate to the family recipe, clean dry mixing vessel, utensils, clean dry pickle jar, rice and commercial pickle bottle.
- Smartphone, stable tripod aimed at the mixing vessel, notebook and pen.
- Actual app screens: capture, recipe generation, cue cards, clips, quantities, assistant, saved recipe and supported import options.
- **Secret ingredient:** [USER TO PROVIDE]. Preserve its actual timing and preparation; do not invent it.

## 3. Core idea
A granddaughter can buy Avakaya in Mumbai, but cannot buy the exact taste of her grandmother's recipe. Written instructions fail to capture the experienced decisions behind it. Andaaz Se records cooking video and surrounding conversation and transforms them into a reusable interactive recipe package. The granddaughter later recreates the recipe independently.

## 4. Storyboard and complete narration
| Time | Visual and action | Dialogue / narration |
|---|---|---|
| 0:00–0:07 | Mumbai apartment. Granddaughter tastes commercial Avakaya with rice; subtle disappointment. | Ambient city sounds. No narration initially. |
| 0:07–0:17 | Cut to grandmother's home. Granddaughter eats Dadi's pickle and smiles. | Granddaughter: “Dadi, whenever I eat Andhra food in Mumbai, I miss your Avakaya. No bottle I buy tastes like yours. Teach me your recipe.” |
| 0:17–0:30 | Dadi starts preparing mangoes and spices. Granddaughter writes notes, then looks confused. | Dadi: “The chilli powder depends on how spicy it is. Every brand is different. Add it according to its strength.” Granddaughter: “But how much? And how do I know when it's right?” Dadi: “Andaaz se, beta.” |
| 0:30–0:38 | Close-up of incomplete notebook; music pauses; title reveal. | Narrator: “Some recipes aren't written in grams. They're passed down through experience. Introducing Andaaz Se.” |
| 0:38–0:55 | Granddaughter mounts phone on tripod overlooking the vessel and starts capture. Transition from cinematic camera to actual app feed. | Narrator: “Set up your phone and cook naturally. Andaaz Se captures what you do, what you say, and the knowledge shared along the way.” |
| 0:55–1:13 | Show mango preparation, spice mixing, Dadi explaining chilli strength, oil coating and the family secret at its correct step. Show actual extraction results. | Dadi explains the real family technique. Narrator: “It connects spoken instructions with the relevant moments in the video, preserving the reasoning behind each step.” |
| 1:13–1:25 | Real app generates the recipe package; show ordered cards, linked clips and notes. | Narrator: “A cooking session becomes a recipe you can revisit, understand and follow.” |
| 1:25–1:35 | Title: “A few months later — Mumbai.” Granddaughter opens Dadi's saved recipe. Match cut from Dadi mixing to granddaughter mixing. | Music motif returns. |
| 1:35–1:53 | Granddaughter follows cue cards, replays Dadi's clip and asks the assistant a question about her chilli powder. Show secret ingredient card. | Granddaughter: “My chilli powder is stronger. What did Dadi say about adjusting it?” Assistant: [Actual grounded response from the implemented app.] |
| 1:53–2:05 | Jar stored; time passage according to verified recipe. Granddaughter tastes finished pickle with rice, pauses, smiles with recognition. | Granddaughter: “I did it. Just like Dadi's.” |
| 2:05–2:22 | Recipe package expands into its components; quick montage of mother recording remotely and YouTube import if supported. | Narrator: “Capture together, preserve recipes from afar, or learn from a cooking video. Every recipe becomes an interactive experience.” |
| 2:22–2:39 | Actual AWS architecture diagram and real processing evidence. | Narrator: [Explain the deployed AWS services and how each contributes; use verified implementation only.] |
| 2:39–2:45 | Dadi and granddaughter shots dissolve into logo. | “Andaaz Se. Generations apart. One taste of home.” |

## 5. Recipe reference and technical cues
The following is a preliminary sequence, not a verified preservation recipe. Before filming, select an authentic Avakaya YouTube reference and confirm the sequence, quantities, oil type, curing time and secret ingredient with the family recipe. No specific reference video has yet been verified.

1. Select firm, sour raw mangoes; prepare pieces according to the reference and ensure ingredients and utensils are dry.
2. Prepare the mustard, chilli and salt mixture according to verified proportions.
3. Capture Dadi explaining why chilli strength differs between brands. Do not imply that video alone measures pungency.
4. Mix mango pieces and spices; show the coating visually.
5. Add oil and the family secret at their verified stages; capture Dadi's explanation and gesture.
6. Transfer into the appropriate clean dry jar and follow verified curing and storage instructions.

**Safety:** Do not invent or infer safety-critical salt/oil quantities, storage conditions or shelf life from visual footage. Mark estimates and ask for confirmation. The film's tasting scene is a dramatized outcome, not proof of recipe accuracy.

## 6. Recipe package — product hero
- Ordered interactive cue cards (Q cards).
- Ingredients and confirmed measurements, with uncertain estimates clearly labeled.
- Timestamped original video clips and voice explanations.
- Contextual explanations of unfamiliar terms and techniques.
- Conditional guidance: e.g., Dadi's reasoning about chilli strength, not a fabricated universal gram value.
- Secret ingredient and its correct insertion point.
- LLM assistant grounded in the recipe package.
- Saved and shareable recipe, remote recording and YouTube link ingestion where implemented and permitted.

## 7. Seedance / Higgsfield shot prompts
Generate separate short clips using consistent character references, wardrobe and kitchen layout. Use natural performances, realistic hands, believable food and utensils, and no generated app UI. Record dialogue separately if lip sync is unreliable.

| Shot | Prompt direction |
|---|---|
| A | Cinematic naturalistic Mumbai apartment, young Indian woman tasting commercial mango pickle with rice, restrained disappointment, soft daylight, medium close-up. |
| B | Traditional Andhra home, elderly grandmother in cotton saree welcoming granddaughter, warm afternoon light, intimate documentary style. |
| C | Over-the-shoulder view of granddaughter's notebook, grandmother explaining spice strength while preparing Avakaya, authentic dry ingredients, natural gestures. |
| D | Granddaughter securely mounts smartphone on tripod above mixing area, starts recording, no invented interface visible. |
| E | Fixed overhead phone-camera perspective of grandmother preparing mango pickle; hands and vessel fully visible, stable exposure, continuous realistic actions following verified recipe. Generate individual steps. |
| F | Match-cut close-up of granddaughter mixing in Mumbai, similar hand motion and framing to grandmother. |
| G | Granddaughter tasting matured homemade Avakaya with rice, small surprised smile, quiet emotional recognition, warm close-up. |

Use real screen recordings for all app interactions. Label synthetic footage “AI-generated cooking footage for demonstration.” If using generated cooking clips as test input, actually process those clips and show the resulting output.

## 8. AWS technical section
Suggested architecture to reconcile with the actual build:

`Camera / supported video input → Amazon S3 → Amazon Transcribe (speech) + implemented visual analysis → Strands Agents / implemented LLM orchestration → structured recipe package → app and assistant`

This is a proposed diagram, not a verified deployment inventory. Replace every component with the real implementation, including the visual model, storage and assistant retrieval method. Show a real input/output example and avoid claiming real-time processing unless demonstrated.

## 9. Editing and sound
- Warm amber and natural light for Dadi's home; cooler neutral Mumbai opening, warmer Mumbai ending.
- Use a restrained instrumental motif, kitchen sounds and clean dialogue. Duck music during narration.
- Match-cut the mixing motion to connect generations; use a notebook-to-app transition for the product reveal.
- Add readable English subtitles to regional dialogue. Avoid rapid text, excessive effects and fake loading animations.
- Keep real product footage prominent; export 1080p, 16:9, with consistent audio levels.

## 10. Final production checklist
- [ ] Confirm authentic recipe reference and family secret ingredient.
- [ ] Verify recipe sequence, curing time and safety-critical quantities.
- [ ] Lock character references and generate cinematic clips.
- [ ] Generate or record coherent cooking input; run actual app processing.
- [ ] Record real cue cards, linked clips, assistant and supported import flows.
- [ ] Confirm deployed AWS architecture and evidence.
- [ ] Add synthetic-footage disclosure and distinguish dramatized outcome from real product results.
- [ ] Review current hackathon submission rules and final runtime.

## Final message
**Andaaz Se — Generations apart. One taste of home.**
