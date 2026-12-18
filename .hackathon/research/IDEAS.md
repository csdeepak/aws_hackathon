# Winter Hacks: every idea in one place

*Compiled Friday 18 December 2026, about 13:45 IST. Sources:*
- *Claude's research: Firecrawl web search, an Apify Reddit scrape, past winners' READMEs.*
- *Two independent second opinions from Codex (GPT-6.3-Astra, ultra reasoning) through Agent Hub.*
- *The team lead's own idea and views, from the voice call.*

*Detailed source files:*
- [pain-point-report.md](pain-point-report.md): Claude's report and the winners analysis.
- [codex/pain-points-codex.md](codex/pain-points-codex.md): Codex's nine pain points.
- [codex-recipe/recipe-second-opinion.md](codex-recipe/recipe-second-opinion.md): Codex on the recipe idea.

---

## 0. Facts about the hackathon

### Event
| | |
|---|---|
| Event | **WeMakeDevs Winter Hacks**, event 3 of the Bharat Builds Tour, with AWS Builder Center. https://www.wemakedevs.org/aws/winter |
| Window | **Thu 17 Dec 08:00 IST → Sun 20 Dec 23:59 IST**. About **58 hours left** when this file was written. Aim to submit by **Sun 20:00 IST**. |
| Who | University students in India, 18 or older. Teams of 1–4. About **23,800 registered**. |
| Theme | Winter and the festive season. *"Start with one person and one moment in their winter."* An app, agent, tool or game all fit. |
| Prizes | AWS credits worth ₹10 lakh in total: $3,000 for 1st place and $1,000 each for 2nd–8th. **The top 10 students get a fast-track interview at Amazon** for a 6-month internship or a full-time role (2027 and 2028 graduates). Winning a prize is neither required nor enough for an interview. |

### Judging criteria
The same five criteria were used at all three events on the tour.

| # | Criterion | The organisers' wording | What it means for us |
|---|---|---|---|
| 1 | Idea and impact | *"Who it's for and why they'd use it this season."* *"A small problem solved well beats a big one solved vaguely."* | One person, one moment, one number. |
| 2 | Built on AWS | **Mandatory to win a prize.** Local AWS open-source tools (Strands, SAM, LocalStack…) count the same as deployed services. | Show AWS on screen in the video. |
| 3 | Design and usability | *"Would someone who isn't on your team know what to do with it?"* | One screen to the answer. |
| 4 | Execution | *"One feature that runs beats five that almost do."* | One core loop, finished, with its failure cases handled. |
| 5 | Demo video | Under 3 minutes. **No live demo: the video is all the judges see.** | Script the video first. |

### Rules that can disqualify you
- The repo must be **public**, and its **history must match the event dates**. Old projects don't count.
- Submit a **YouTube video** (public or unlisted, under 3 minutes) that opens in a signed-out browser, plus a **short writeup**: the problem, what you built, where AWS fits, and **the AI tools used** (we used Claude Code and Codex).
- AWS use must be **visible in the video**. Naming it in the writeup isn't enough.
- **Every teammate verifies their student status on AWS Builder Center.** The rules on the Amazon fast-track interview say to do this *before* the hackathon, so do it now.
- One submission per team, and one team per person.

### What past winners on this tour had in common
Sources: winners of First Commit (Sep) and Environmental Hacks (Oct), and their READMEs.

| Winner | What stood out |
|---|---|
| **Suraksha** (1st) | "Amma (72, Bengaluru)"; agentic voice in Hindi and Hinglish; Galaxy Watch; consent rules; family told only when something is wrong |
| **Beacon Night Shift** (2nd) | "It is 3 AM"; a "judge this in 90 seconds" section; voice approval; refuses when unsure |
| **CampusEvac** (3rd, Best UI) | Won on design |
| **The Vayu Project** (Air track) | "8 am, after Diwali, do we walk to school?"; **says when not to trust itself**; "code decides, AI only words"; replay of real days; ESP32 sensor |
| **WristHeat** (Heat and Water) | Table of cited numbers; escalation (no reply in 90 s, emergency contact emailed); public demo; "Honesty" section |
| **JunkSnap** (Waste and Energy) | Photo, then ward, MLA and MP, then a cited letter; faces blurred; tested in Jodhpur |
| Runners-up: Dhuaan, Teesri Shikayat, Quench and others | Hindi names, a replay of a real bad night, interviews with real people, 150 tests |

**The 10 patterns:**
1. A named person in a dated moment.
2. Hard numbers with sources.
3. Rules decide and the AI only words it; say "unknown" rather than guess.
4. A way for judges to try it in 90 seconds (public demo or replay).
5. Alerts that escalate.
6. Hindi or Hinglish.
7. Deployed on AWS with a "why each service" table.
8. Hardware (4 of the 6 top winners).
9. Honesty and limits sections.
10. A Builder Center blog post.

**Areas already won:** air quality (Vayu, Dhuaan, ClearSky) and aging-parent care (Suraksha).

### Context for this season
- **Delhi's winter in 2026 is unusually warm** on Reddit: "Delhi feeling like Japan in peak December" has 1.7k upvotes, and "Winter is not wintering" has 241. Fog and cold-wave pitches for the plains may feel less urgent.
- **Snow in the hills is heavy and in the news:** Atal Tunnel strandings, and 201 roads blocked in Lahaul-Spiti this month.
- **The organisers' six suggested ideas will be crowded:** Fog Mode, Shaadi Seating Solver, Clear Air Window, Andaaz Se, Blanket Run, Secret Santa Sorted.

---

## 1. All ideas at a glance

Scores are out of 30: the five criteria at 1–5 each, plus 1–5 for the chance of finishing in about 2.5 days. Claude and Codex scored independently; "–" means that side didn't score it.

| # | Idea | Who suggested it | Claude | Codex | Competition | Status |
|---|---|---|---|---|---|---|
| A | **Raasta Khula?**: a winter hill-trip road checker | Claude and Codex, independently | 28 | 28 | Low | **Top pick (safe)** |
| B | **Amma's "Wait" versus "Now"**: replicating a family recipe | **Team lead** (a variant of Andaaz Se) | 25* | Conditional yes | **High** | **Top pick (story), gated on a camera test today** |
| C | Angithi Alarm: CO night watch | Claude | 24–26 | – | Low | Backup, **only with hardware** |
| D | Magh Mela reunion slip | Codex | 27 (Codex) | 27 | Low | Strong backup |
| E | Manali booking scam check | Codex | 26 | 26 | Medium | Backup |
| F | Which school circular applies? | Codex | – | 25 | Low | Weaker |
| G | Shelter handoff (AIIMS and cold wave) | Both | 22 | 24 | Low | Weaker (needs partner organisations) |
| H | Uttarayan bird rescue dispatch | Codex | – | 24 | Low | Weaker |
| I | Wedding-invite scam warning | Codex | – | 23 | Medium | Weaker (season has passed) |
| J | Fog: pickup card or expressway crashes | Both | 20 | 22 | Medium (Fog Mode is listed) | Weaker this year |
| K | Construction wage record | Codex | – | 21 | Low | Weaker |
| – | Kashmir power-cut study planner, AQI ideas, aging-parent care, the organisers' six ideas | – | – | – | – | **Dropped** |

\*Claude's score for B, if the Wait/Now camera test passes. Without the twist it drops to about 18, because it's crowded.

---

## 2. Top two in detail

### A. Raasta Khula? ("Is the road open?")

**Person and moment.** A group of students leaves Delhi on 24 December for Sissu and Keylong. The night before, the cab driver wants a deposit, and a forwarded screenshot of the official site says "Keylong to Leh: Open".

**Ground truth, all checked:**
- About **1,600 vehicles** were stranded near the Atal Tunnel ([Indian Express](https://indianexpress.com/article/cities/chandigarh/snowfall-himachal-thousands-stranded-tourists-rescued-traffic-through-atal-tunnel-suspended-10586244/)), and thousands spent a freezing night inside it ([TOI](https://timesofindia.indiatimes.com/india/thousands-of-tourists-spend-freezing-night-in-atal-tunnel/articleshow/129622098.cms)).
- **201 roads** were blocked in Lahaul-Spiti ([Tribune](https://www.tribuneindia.com/news/himachal/heavy-snowfall-blocks-201-roads-in-lahaul-spiti-155-dtrs-affected-power-supply-hit/)), and 150 were shut on 13 December 2026.
- **The official [road-status page](https://hplahaulspiti.nic.in/road-status/) says "Keylong to Leh: Open" and "Last Updated: 14.05.2024".** Claude checked it live today.
- Darcha–Sarchu was reported closed on 8 December 2026 (Codex).

**Likely features**

| MVP (must ship) | Stretch |
|---|---|
| Enter route and date, and get each section marked Open, Closed or Unknown, with the source and how old it is | Upload a screenshot and Textract reads the claim from it |
| A "stale source" warning ("last updated 14 May 2024: don't trust it") | Snowfall and visibility forecast along the route (Open-Meteo) |
| One verdict: go, wait until X, or turn back at Y. **Never "safe"** | "Watch my trip": re-check every 30 minutes and alert the group if a section closes |
| Replay of real days for judges, with no login | Hindi interface and explanations |

**AWS:**
- Amplify: frontend.
- API Gateway and Lambda: route checks.
- DynamoDB: road sections, advisory versions, trip watches.
- S3: dated snapshots of each source, kept as evidence.
- Bedrock: pulls facts out of advisory text, and writes the explanation.
- EventBridge Scheduler and SNS: the trip watch.
- Textract (optional): reads screenshots.

**Impact.** It prevents strandings, wasted deposits and dangerous drives during the busiest snow-tourism weeks. The video can show it the same way Vayu did, with a real page contradicting a real closure.

**Claude's view.**
- The safest winning bet. The evidence is strong, there's little competition, and it fits 9 of the 10 winner patterns.
- The answer to "why not just Google Maps?": Maps shows traffic, not official closures; police updates are spread across X and Facebook. This puts them together for one route, shows how old each piece is, and flags stale official pages.

**Codex's view** (28/30, ranked #1).
- The strongest opening shot is an official page contradicting a later closure report.
- Riskiest assumption: matching a route to the right road sections. Fix the scope to **one corridor** (Manali → Atal Tunnel → Sissu → Keylong → Darcha–Sarchu, plus Gramphu–Losar), and return "Unknown" anywhere outside it.
- *"Never issue clearance."*

**Risks.**
- No live official API exists, so sources are hand-checked snapshots.
- A stale record could give false reassurance. Mitigate with Unknown by default and visible source dates.

---

### B. Amma's "Wait" versus "Now" (the team lead's recipe idea)

**The team lead's pitch, from the voice call:**
- "My sister lives in the USA and my mom lives in India."
- When the sister visits, a phone on a tripod near the stove records Mom cooking, video plus voice. It becomes a proper, shareable recipe.
- Two years later the sister sets up her phone the same way and replicates it.
- Unique angle: the camera turns vague words like **"thoda" / "solpa"** into real quantities, so there are fewer errors.
- Should work in any language, with voice commands, and possibly YouTube links.
- On "why not just video-call Mom?": the time difference means Mom is asleep when the sister cooks.

**Ground truth about competition:**

| Already exists | Example |
|---|---|
| Cooking video → recipe card | Video2Recipe, Reel2recipe, ingrdnt, Cooklee |
| A relative's voice or video → shareable family recipe, in several languages | **Touta** (App Store) |
| An AI watching your pan live with voice guidance | **Pan AI**, Glutt, Cook Along, Remy |
| Record a parent, then guide someone cooking later | **homecookd** and **Nonna Notes** (hackathon projects) |
| "thoda ≈ 1 tsp" flagged as an estimate, with the cook's voice | **Haath ka Swaad / "Namak Andaaz Se"** |
| Calibrating a household bowl as a measure | **MeasureBack** |
| Comparing your cooking with a reference video (research) | **AROMA** (arXiv 2507.10963) |
| **In this same hackathon:** every quantity shown with its video frame | **`omya3/andaaz-se`** (created 18 Dec) |

Andaaz Se is also one of the organisers' own six ideas, so expect many teams.

**The gap neither research pass found anyone filling (the differentiator).** Mom marks **two moments for the same decision**:
- *"Wait"*: too early. Milk still flows back when she drags the spatula.
- *"Now"*: ready. The gap stays open, so the sugar goes in.

In the US, the sister taps **Check my pan**. The app says which of Amma's moments her pan looks like, and plays Amma's own voice from that moment. **The key shot: the sister lifts the sugar bowl, sees "Wait, just like Amma's first try", and puts it back down.** Rivals show one ideal photo; showing the mistake alongside the right moment is new. It also fits the theme, because gajar halwa is a winter dish.

**Likely features**

| MVP (must ship) | Stretch | Cut |
|---|---|---|
| Upload Mom's recording, get a draft recipe with timestamps, and the family reviews it | **Calibrated "solpa"**: film Mom's actual spoon once and measure it (say 5 mL), count her pours (2 × 5 mL ≈ 10 mL, calibrated) | YouTube import |
| Pin Amma's **Wait** and **Now** clips for one key step | "Repeat" and "next" voice commands | "Any language" claims |
| **Check my pan**: compare three images, get Wait, Now or **"Can't compare, replay the clips"** | Hindi or Telugu captions | Guessing grams from the camera |
| Replay of Amma's original voice and gesture | | Hardware, agents, DynamoDB, Rekognition |

**AWS (as Codex trimmed it):**
- S3: the private recording, the recipe file and the clip ranges.
- Transcribe (batch): word timings.
- **Bedrock (Nova 2 Lite)**: drafts the recipe, and describes what it sees in each frame. Code makes the match.
- Lambda: one backend with a scoped IAM role.

**Language limits (checked by Codex against AWS docs):**
- Transcribe supports **Telugu (te-IN)** and **Kannada (kn-IN)**, but **won't transcribe numbers** in them.
- Its automatic detection of several languages in one recording **covers Telugu and Indian English but not Kannada**.
- Test 30 seconds of Mom's real speech first.
- Bedrock requests can be processed outside India, so get the family's consent for the footage.

**Impact.**
- About 35 million Indians live abroad (MEA estimate, *not checked in this research*), and every family has dishes that live only in a parent's hands.
- It preserves those dishes with the cook's own judgement, not just a list of ingredients.
- Proof for the video: let a first-time cook decide from the text alone, then with the comparison, and record whether they change their mind. Report it honestly.

**Claude's view.**
- The best emotional story; Suraksha won first place with an "Amma" story.
- But it's crowded and technically risky. Only build it with the Wait/Now twist, and only if the camera test passes today.
- Time zones are a real reason, but don't make them the headline ("just call her on Sunday"). The stronger answer is that **a video call disappears once you hang up**, while this keeps Mom's judgement for years, even when she isn't available or remembers it differently.
- Don't promise grams from a camera.
- Mount the phone on a tripod *beside* the stove, angled at the pan, never over hot oil.

**Codex's view.**
- *"Conditional yes. A family recipe card with voice replay would get lost in this field. Build one decision… Go only if the difference is visible in a second kitchen."*
- Fallback if the camera test fails: the measured-spoon "solpa".
- *"The one shot worth protecting is the daughter putting the sugar back down."*

**The test that decides it (today).** Film Amma's Wait and Now clips, then **six attempts** with a different pan or phone: two too early, two ready, two with the view blocked.
- **Pass:** at least 3 of the 4 clear attempts right, no early attempt called "now", and both blocked ones refused.
- If the model misses but people can still see the difference, ship a manual side-by-side comparison.
- If even people can't tell, switch to the measured spoon.

**Risks.**
- Needs Mom on camera this weekend.
- A different pan, light or camera angle can fool the comparison.
- The field is crowded.

---

## 3. The other ideas

### C. Angithi Alarm: carbon-monoxide night watch (Claude)
- **Person and moment:** a family in Punjab, UP or Bihar sleeps with a coal brazier or gas heater in a closed room.
- **Ground truth:** an AIIMS 15-year study found **95% of CO deaths happen in winter**. In one month: a couple and their **month-old baby** in Tarn Taran, a grandmother and two children in Gaya, and a family of three in Delhi ([News18, 12 Jan 2026](https://www.news18.com/india/as-winter-continues-to-grip-north-india-heater-related-deaths-rise-across-delhi-ws-l-9824063.html)). A Hindi Reddit thread asking "can running a heater all night kill you?" has **203 comments**.
- **Features:**
  - An ESP32 with an MQ-7 CO sensor sends readings to AWS IoT Core, and Lambda checks them against thresholds.
  - A buzzer sounds in the room. With no response in 60 s, SNS calls or texts family in the next room, then a neighbour.
  - A Hindi voice warning from Polly.
- **Impact:** directly prevents deaths.
- **Claude's view:** the most emotional of all; hardware is winner pattern 8. **Only with hardware.** Without it, it's a checklist app scoring about 20. Never film with real CO in a room: use replayed readings, and say so.
- **Codex:** didn't assess it.

### D. Magh Mela reunion slip (Codex #2, 27/30)
- **Person and moment:** an older pilgrim without a phone loses her group at Prayagraj.
- **Ground truth:** **3,379 reunions** at Magh Mela 2026, **72% of them aged 55–90**. The next fair starts **14 Jan 2027**.
- **Features:** a paper QR slip. A helper scans it to make one check-in at a desk, and a private family page updates without exposing anyone's phone number. DynamoDB blocks a scan from being replayed.
- **AWS:** API Gateway, Lambda, DynamoDB.
- **Codex:** "paper changing a second phone's screen makes a strong video". Risky assumption: connectivity in crowds.
- **Claude:** a strong backup. Physical, two phones, clear audience. Less AWS depth.

### E. Manali booking scam check (Codex #3, 26/30)
- **Person and moment:** a student is asked on WhatsApp for an advance by someone claiming to be the hotel.
- **Ground truth:** **126 fake lodging sites** in one national investigation. The Himachal Tourism register publishes property phone numbers.
- **Features:** compare the sender's number with the official register and offer an independent callback. The result is "different from listing" or "unverified", never "trusted".
- **AWS:** Textract, Lambda, S3.
- **Risk:** agents and alternate numbers can be legitimate. Pairs well with A as a second tab.

### F. Which school circular applies? (Codex, 25/30)
A Delhi parent gets conflicting smog notices: hybrid classes on 6 Nov, physical again on 17 Nov. The tool shows which circular applies, by grade and date. Easy to build, but close to air quality and less wintry.

### G. Shelter handoff and cold-wave shelters (both, 22–24)
- **Ground truth:** an AIIMS shelter was full at **80 of 80** beds; there were **3,639 cold-wave deaths** in 2019–23 (NHRC).
- Confirm space for two at a shelter before sending a patient's family across the campus.
- Needs partner organisations, and close to the organisers' Blanket Run.

### H. Uttarayan bird rescue dispatch (Codex, 24/30)
**5,439 birds** were treated in Gujarat on 14 Jan 2026. The tool stops two volunteers claiming the same rooftop. Easy, but a busy organisation may already dispatch well by phone.

### I. Wedding-invite scam warning (Codex, 23/30)
A 71-year-old lost **₹6.4 lakh** to a fake wedding-card app. The tool highlights the `.apk` file suffix. Wedding season has mostly passed.

### J. Fog: pickup card or expressway safety (both, 20–22)
**546 deaths** in Noida winter crashes in 2021–25. But **Delhi's winter is warm this year**, and Fog Mode is already on the organisers' list.

### K. Construction wage record (Codex, 21/30)
A worker is owed ₹25,000 after pollution-related construction stoppages. An itemised record of unpaid shifts. Weak winter fit.

### Dropped
- **Air-quality anything:** already won twice, and listed by the organisers.
- **Aging-parent check-ins:** Suraksha won with this.
- **Secret Santa, wedding seating:** too crowded.
- **Kashmir power-cut planner:** no reliable data source (Codex).

---

## 4. Head to head: A versus B

| | **A. Raasta Khula?** | **B. Amma's Wait/Now** |
|---|---|---|
| Evidence | Strong, current and checkable (the official page is stale today) | Emotional and universal, but hard numbers are thin |
| Competition | Low; not an organiser idea | **High**: an organiser idea, a rival repo already in this hackathon, and many existing apps |
| Winner patterns | 9/10 | 7/10 (story, honesty, replay, Hindi or Telugu, AWS) |
| Technical risk | Low to medium (hand-checked data, one corridor) | **Medium to high** (the vision check must pass today) |
| Needs | Only the team | **Mom on camera this weekend**, plus a second kitchen |
| Video moment | The official page saying "Open", dated May 2024 | The sister putting the sugar bowl back down |
| Claude | **Safer to win** | Higher ceiling, only with the twist |
| Codex | 28/30, #1 | "Conditional yes" |

## 5. Decision for today

1. **If the team wants the recipe idea:** film Amma's Wait and Now clips plus the six-attempt test **this afternoon**. If it passes, build B; if it fails, fall back to the measured spoon, or switch to A.
2. **If you want the safer bet:** build A, scoped to one corridor, and add E (booking check) as a second tab if time allows.
3. **Either way, today:**
   - Every teammate verifies their student status on Builder Center.
   - Run `/win-hackathon:recon https://www.wemakedevs.org/aws/winter`.
   - Install the AWS CLI and confirm Bedrock model access.
   - Write the 3-minute video script before writing code.
