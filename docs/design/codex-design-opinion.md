# Andaaz Se — design direction

**Make it feel like opening a family recipe notebook and finding that you can still hear the person who wrote it.**

## 1. Eight palettes, ranked

All colours are hex. Contrast ratios are calculated for `ink` against `bg` and button text against `accent`. All 16 combinations pass [WCAG AA for normal text](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html). Even muted text passes on both card surfaces.

### Character and typography

| Rank | Palette | Mood | Google Fonts · Display / Body | Body / CTA contrast |
|---|---|---|---|---|
| 1 | **Guntur Chilli** | Sunlit kitchen, handwritten recipes, red chilli oil. | Fraunces / Source Sans 3 | 15.66 / 6.97 |
| 2 | **Brass at Dusk** 🌙 | An evening kitchen lit by a single warm lamp. | Newsreader / DM Sans | 15.30 / 9.92 |
| 3 | **Mango Leaf** | Fresh, botanical, quietly reassuring. | Lora / Atkinson Hyperlegible | 13.14 / 7.95 |
| 4 | **Indigo Cotton** | An heirloom textile translated into editorial design. | Literata / Inter | 14.34 / 9.65 |
| 5 | **Kokum Velvet** 🌙 | Intimate, cinematic, almost a family documentary. | DM Serif Display / Manrope | 15.90 / 9.34 |
| 6 | **Filter Coffee** | A well-thumbed cookbook with softened edges. | Bitter / Work Sans | 12.57 / 9.60 |
| 7 | **Coastal Teal** 🌙 | Contemporary, atmospheric, excellent for video. | Alegreya / Figtree | 14.68 / 9.64 |
| 8 | **Marigold** | Optimistic, celebratory, slightly more playful. | Spectral / Public Sans | 13.93 / 9.72 |

### Foundation tokens

| Palette | `bg` | `surface` | `surface-2` | `ink` | `ink-muted` |
|---|---|---|---|---|---|
| Guntur | `#FFF8ED` | `#FFFEFA` | `#F3E6D1` | `#2B1B16` | `#6E5549` |
| Brass | `#191E1B` | `#222B26` | `#303B33` | `#FCF3DE` | `#C1C8BC` |
| Mango | `#F2F6E9` | `#FDFEF9` | `#E2EBD5` | `#192E23` | `#4E6353` |
| Indigo | `#F3F5FC` | `#FFFFFF` | `#E2E7F4` | `#172242` | `#50607C` |
| Kokum | `#24131F` | `#321D2C` | `#45273B` | `#FFF0E9` | `#D8BCCD` |
| Coffee | `#F4E7D6` | `#FFF8F0` | `#E8D5BE` | `#312218` | `#715849` |
| Coastal | `#0E262B` | `#15343A` | `#20444B` | `#EBFAF6` | `#B1CFCE` |
| Marigold | `#FFF4CF` | `#FFFBEF` | `#F6E5AC` | `#321D39` | `#6E5662` |

### Action and semantic tokens

| Palette | `accent` | `accent-2` | `success` | `warning` | `danger` |
|---|---|---|---|---|---|
| Guntur | `#A62D1C` | `#405C48` | `#146353` | `#895200` | `#901441` |
| Brass | `#F2BE64` | `#94C8AC` | `#9CD8A6` | `#FFD793` | `#FFA49B` |
| Mango | `#225B42` | `#A24624` | `#326344` | `#835009` | `#AA3038` |
| Indigo | `#303F85` | `#A5453F` | `#21664D` | `#83520D` | `#AC2539` |
| Kokum | `#FFA3AD` | `#EBC37B` | `#93D8BC` | `#FFCE82` | `#FF927F` |
| Coffee | `#633B29` | `#1C6363` | `#336548` | `#82500A` | `#A32D2A` |
| Coastal | `#7EDAD0` | `#FFAB7F` | `#A4DC97` | `#FFCC77` | `#FF9990` |
| Marigold | `#692E60` | `#865507` | `#29624A` | `#89480B` | `#A91C3B` |

Button text is `#FFFFFF` on light themes and the respective `bg` on dark themes.

**I would ship Guntur Chilli.** The ivory makes Dadi's footage feel precious, while the chilli red gives the interface a distinctive identity grounded in Avakaya itself. Fraunces brings personality without sacrificing the clarity of Source Sans 3.

Use 18px body text, 1.55 line height, 48px touch targets and [Noto Sans Telugu](https://fonts.google.com/noto/specimen/Noto+Sans+Telugu) for Telugu script. Reserve italics for Dadi's actual words. Avoid ornamental borders, generic mandalas and artificial paper stains.

---

## 2. Motion system

**Motion should express the passage of knowledge from Dadi to the learner.**

### Timing

| Token | Duration | Application |
|---|---:|---|
| Touch | 100ms | Press feedback |
| Quick | 160ms | Icons, focus, colour |
| Settle | 240ms | Card expansion |
| Travel | 380ms | Shared-element transitions |
| Story | 650ms | One-off hero choreography |

**Easing**

- Enter — `cubic-bezier(0.16, 1, 0.3, 1)`
- Exit — `cubic-bezier(0.4, 0, 1, 1)`
- Reposition — `cubic-bezier(0.65, 0, 0.35, 1)`

**Motion springs** — stiffness, damping, mass

- Tactile controls — `480, 32, 0.7`
- Cards and drawers — `260, 30, 1`
- Heavier notebook movement — `140, 24, 1.2`

### Seven signature moments

1. **The living photograph.** A still extracted from Dadi's video sits inside an ivory photographic mount. Tap play and the exact image comes alive. The mount gently recedes.

2. **The notebook opens.** When the recipe becomes ready, a single cover rotates slightly away and the first three real Q cards settle into position, staggered by 55ms.

3. **Words become knowledge.** Select a card and its source transcript words acquire a soft turmeric underline. During playback, highlighting follows actual word timestamps.

4. **The conditional unfolds.** The chilli card expands vertically from “Chilli powder” into “If yours is hotter, use less.” A fine branching line connects the condition to the advice.

5. **Dadi's secret.** At the relevant step, a folded corner opens to reveal the palm jaggery instruction. Keep the instruction accessible without discovering the animation.

6. **Ask becomes evidence.** Tap an answer citation and its timestamp travels into the corresponding card's playback control using Motion's `layoutId`.

7. **The checkpoint resolves.** After a real comparison returns, crossfade the captured frame beside Dadi's reference and reveal the verdict. Never animate toward success while awaiting inference.

**Reduced motion:** Replace travel, rotation, stagger and springs with instant layout changes or 100ms opacity fades. Preserve all feedback and source highlighting.

---

## 3. Procedural 3D

| Concept | Placement | Construction | Verdict |
|---|---|---|---|
| **Ceramic pickle jar** | Landing | `LatheGeometry`, cream glaze, two dark painted bands, cylindrical lid | **Ship this.** Restrained 5° pointer tilt. |
| Bound recipe notebook | Library | Rounded boxes, stacked thin pages, torus binding | Elegant if nearly static. |
| Brass katori | Empty library | Lathed bowl, warm metallic material, procedural studio lighting | Attractive, but poor reflections look cheap. |
| Mustard seeds | Decorative landing detail | Instanced low-poly spheres scattered beside the jar | Optional. Avoid floating particle clouds. |

Use one lazy-loaded canvas, [on-demand rendering](https://r3f.docs.pmnd.rs/advanced/scaling-performance), DPR capped at 1.5 and a soft procedural contact shadow. Avoid transmission, expensive postprocessing and continuous rotation.

**Keep WebGL entirely off the camera screen.** Spend that performance budget on video and inference.

---

## 4. Workflow and information architecture

### The biggest problem

Your current sequence makes the judge invest time before experiencing the product's most compelling capability. Uploading a video is familiar. Recovering a grandmother's conditional cooking wisdom is extraordinary.

### The highest-impact change

**Put a working, already-processed Avakaya recipe directly on the landing screen.**

> *In Mumbai, I can buy Avakaya.*  
> *I can't buy Dadi's.*
>
> Turn a cooking video into a recipe you can follow, question and cook alongside.
>
> **▶ Try Dadi's recipe**　　Upload your own video
>
> Generations apart. One taste of home.

Show an interactive chilli card alongside this copy.

### Collapse eight screens into four destinations

- **Home** — emotional pitch and working example.
- **Create** — upload and processing as successive states.
- **Library** — saved recipes and unfinished jobs.
- **Recipe** — cards, Ask, Cook Along and expandable Evidence.

On desktop, use a sticky 42% video column with scrolling cards on the right. On phones, keep a compact video pinned above the active card.

Give every recipe an obvious **Share recipe** action. The granddaughter receiving it is half the story.

### The card that should win the demo

> **04　CHILLI POWDER**  
> *Depends on the brand*
>
> “If yours is hotter, use less.”
>
> ▶ Hear Dadi explain
>
> **Next · Her secret**  
> Add grated *taati bellam* immediately after the chilli.  
> ◇ Amount not specified

Use distinct labels throughout — **✓ Confirmed**, **≈ Estimated**, **◇ Not specified**. Never silently convert the third into the second.

### A 2-minute 45-second demo

| Time | Show |
|---|---|
| 0:00–0:15 | Dadi's real voice and the granddaughter's problem. |
| 0:15–0:35 | Upload, acknowledgement and live backend status. |
| 0:35–1:05 | Explicitly open the completed example. Demonstrate mango quantity, aavapindi and conditional chilli. |
| 1:05–1:30 | Ask how much jaggery. Demonstrate the refusal and replay her actual instruction. |
| 1:30–2:10 | Phone-mounted cook-along and a genuine checkpoint comparison. |
| 2:10–2:35 | Expand Evidence. Show S3 object, Lambda execution, Transcribe job, word timings and Bedrock-generated card, wherever actually exposed. |
| 2:35–2:45 | Return to Dadi's voice. Close on the tagline. |

---

## 5. Voice and camera UX

### Voice

| State | Microcopy |
|---|---|
| Idle | “Ask about Dadi's recipe” |
| Listening | “Listening… Speak in Telugu or English.” |
| Recognised | Show the actual recognised question, editable. |
| Retrieving | “Looking through Dadi's words…” |
| Grounded | “She adds palm jaggery right after the chilli.” **Hear her say it** |
| Unknown quantity | “Dadi didn't say how much. Here's what she did say.” |
| No speech | “I didn't catch that. Try again or type.” |
| Mic denied | “Microphone access is off. You can still type your question.” |

Only show a waveform driven by actual microphone input. Clearly distinguish generated guidance from original recordings.

### Camera

**Permission → Live framing → Ready → Capture → Comparing → Verdict**

| State | Microcopy |
|---|---|
| Before permission | “Mount your phone above the pan. We'll compare a frame when you say ‘check’.” |
| Framing | “Fit your pan inside the outline.” |
| Low light | “It's a little dark. Move closer to the light.” |
| Camera denied | “Camera access is off. Continue with voice-guided steps.” |
| Wait | “Not quite like Dadi's yet. Compare these two frames.” |
| Now | “This looks like Dadi's reference. Ready for the next step?” |
| Can't compare | “I can't see enough to compare. Adjust the camera or continue manually.” |

Keep **Repeat · Check · Next** permanently visible as large buttons. Pause command recognition while guidance plays to prevent self-triggering. Explain when frames leave the device, and provide an unmistakable stop-camera control.

“Now” indicates visual similarity, never food safety.

---

## 6. Ten premium micro-interactions

1. **Press depth.** Buttons compress to `0.98` with a subtle shadow reduction.
2. **Source preview.** Hovering a timestamp reveals its actual video thumbnail.
3. **Pronunciation.** Tap *aavapindi* to hear Dadi pronounce it from the recording.
4. **Measured typography.** Quantities use tabular numerals so values stay aligned.
5. **Playback memory.** Returning from Evidence restores the exact card and playback position.
6. **Quiet saving.** A bookmark fills only after persistence succeeds.
7. **Tactile navigation.** A short optional haptic confirms a recognised cook-along command on supported devices.
8. **Transcript selection.** Selecting a phrase exposes “Play these words.”
9. **Job receipts.** Copying a real AWS job ID briefly replaces the copy icon with a tick.
10. **Kitchen mode.** Starting Cook Along enlarges instructions, removes navigation clutter and requests screen wake lock where supported.

**Final-day priority:** Perfect the chilli card, exact clip replay, honest jaggery refusal and one working camera checkpoint. Those four moments tell the entire story. The ceramic jar can wait.