# Winter Hacks: which pain point to build, and why

*18 December 2026. Research by Claude (Firecrawl web search, Apify Reddit scrape) with an independent second opinion from Codex (GPT-6.3-Astra, ultra reasoning) through Agent Hub. Codex's full report: [codex/pain-points-codex.md](codex/pain-points-codex.md).*

## The answer

**Build "Raasta Khula?" (Is the road open?): a winter hill-trip checker that tells a traveller which part of their route is closed, which information is out of date, and when to leave, before they pay or set off.**

- Codex and Claude reached this area separately. It scored highest in both (Codex 28/30, Claude 27/30).
- It fits the theme exactly: Christmas and New Year snow trips to Manali, Atal Tunnel and Lahaul.
- The pain is hard and current. An official page shows the problem on camera today (below).
- It matches the things past winners had in common: one person, one moment, real data, and an honest "I don't know".
- No past winner has built it, and it isn't one of the organisers' six suggested ideas.

Backup options:
- **Angithi Alarm** (heater carbon-monoxide night watch), if the team has an ESP32 and a CO sensor.
- **Magh Mela reunion slip** (Codex's #2), if you want a two-phone physical demo.

---

## 1. What the judges score (same at all three events)

First Commit (Sep), Environmental Hacks (Oct) and Winter Hacks (now) use the **same five criteria**, word for word:

| Criterion | What the organisers say | What it means for us |
|---|---|---|
| Idea and impact | "A small problem solved well beats a big one solved vaguely." | Name one person and one moment. Give a number. |
| Built on AWS | Mandatory to win a prize. Local open source and deployed projects are scored with the same care. | Show AWS on screen in the video. First Commit added that "architecture is part of the score" when you deploy. |
| Design and usability | "Would someone who isn't on your team know what to do with it?" | One screen to the answer. Hindi and English. |
| Execution | "One feature that runs beats five that almost do." | One core loop, finished, with its failure cases handled. |
| Demo video | Three minutes, no live demo. "The video is what the judges see." | Script the video first, then build what it shows. |

**Rules that disqualify:**
- The repo history must match the event dates, and the repo must be public.
- The video goes on YouTube (public or unlisted), under 3 minutes, and must open in a signed-out browser.
- The writeup must list the AI tools used (Claude Code and Codex).
- Every teammate must verify their student status on AWS Builder Center. The rules on the Amazon fast-track interview say this must be done *before* the hackathon, so do it now.
- Features shown only in the writeup don't count.

## 2. What the past winners had in common

Sources: the winners pages for [First Commit](https://www.wemakedevs.org/aws/first-commit/projects) and [Environmental Hacks](https://www.wemakedevs.org/aws/env/projects), plus each winner's public README.

| Project (place) | Person and moment in its first lines | Winning features |
|---|---|---|
| **Suraksha** (First Commit, 1st) | "Amma (72, Bengaluru)" and children in another city | Agentic voice companion in Hindi and Hinglish; Galaxy Watch hardware; consent rules (Cedar); family alerted only when something is wrong; deployed on Amplify |
| **Beacon Night Shift** (First Commit, 2nd) | "It is 3 AM. Payments are failing." | "Judge this in 90 seconds" section; voice approval as the safety lock; refuses if unsure (shows a 75% transcript refused on film); tests; live Lambda URL |
| **CampusEvac** (First Commit, 3rd, Best UI) | Campus evacuation | Won on design |
| **The Vayu Project** (Env Hacks, Air track) | "8 am, the morning after Diwali. Do we walk to school?" | One answer for one place; **says when not to trust itself** (no advice from readings over 6 hours old); "code decides, AI only words"; replay of 7 real past days; ESP32 room sensor; Hindi |
| **WristHeat** (Env Hacks, Heat and Water) | A runner, or a supervisor of a group | Cited numbers table (WHO, ILO, NCDC); escalation chain (no response in 90 s, emergency contact emailed); public demo with no sign-in; "Honesty" and "Known limits" sections |
| **JunkSnap** (Env Hacks, Waste and Energy) | A resident photographing waste | Photo leads to ward, MLA and MP, then a cited letter; faces blurred for privacy; Rekognition and Bedrock; field run in Jodhpur |
| **Dhuaan** (runner-up) | "A weather forecast for smoke" | Predicts *when* smoke arrives; replay of a real bad night; Telegram alerts in Hindi |
| **Teesri Shikayat** (runner-up) | Three dirty-water complaints in one lane | Simple rule (3 complaints, then a warning); "model decides language, code decides actions"; interviewed 11 real people; shows what's real and what's simulated |
| **Quench**, **FreshTrace**, **Magpie**, **Factcade**, **Expressive captions**, **ClearSky** (runners-up) | Specific operators | Quench lists 150 tests and a load test; FreshTrace has hardware and an architecture spec |

**The patterns, in order of how often they appear:**
1. **A named person in a dated moment** in the first two lines. Every winner does this.
2. **Hard numbers with sources** in the problem section (WristHeat, Teesri Shikayat, Vayu).
3. **Trustworthy AI:** rules decide, the model only words it, and the app says "unknown" rather than guessing (Vayu, Teesri Shikayat, Beacon). Judges noticed restraint.
4. **A way for judges to try it in 90 seconds:** a public demo with no login, or a replay of real past days (Beacon, Vayu, Dhuaan, WristHeat).
5. **Alerts that escalate**, reaching the right person at the right time (Suraksha, WristHeat, Dhuaan, Teesri Shikayat).
6. **India-specific and bilingual**, with a Hindi or Hinglish name and interface (Suraksha, Dhuaan, Teesri Shikayat, Vayu).
7. **Deployed on AWS with a "why each service" table** and an architecture diagram (all top three at Env Hacks).
8. **Physical hardware** in 4 of the 6 top winners (watch, ESP32, sensors). It helps, but isn't required.
9. **Honesty sections**: limits, what's simulated, and the AI tools used.
10. **A Builder Center blog post** linked from the README (Vayu, WristHeat, Teesri Shikayat). Earlier rounds gave prizes for blogs.

**Areas already taken:** air quality (Vayu, Dhuaan, ClearSky, plus the organisers' own "Clear Air Window") and aging-parent care (Suraksha). Avoid them.

## 3. The candidates, scored

Each criterion is scored 1 to 5. "Build" is the chance a small team finishes it in about 2.5 days. "Patterns" counts how many of the 10 winner patterns it naturally fits.

| # | Pain point (person, moment) | Evidence | Impact | AWS | Design | Execution | Video | Build | Patterns | Total /30 |
|---|---|---|---|---|---|---|---|---|---|---|
| **1** | **Raasta Khula?** A group of students leaves Delhi for a Christmas drive to Sissu or Keylong; a WhatsApp forward says the road is open | ~1,600 vehicles stranded near the Atal Tunnel ([Indian Express](https://indianexpress.com/article/cities/chandigarh/snowfall-himachal-thousands-stranded-tourists-rescued-traffic-through-atal-tunnel-suspended-10586244/)); thousands spent a freezing night in the tunnel ([TOI](https://timesofindia.indiatimes.com/india/thousands-of-tourists-spend-freezing-night-in-atal-tunnel/articleshow/129622098.cms)); 201 roads blocked in Lahaul-Spiti ([Tribune](https://www.tribuneindia.com/news/himachal/heavy-snowfall-blocks-201-roads-in-lahaul-spiti-155-dtrs-affected-power-supply-hit/)); **the official [road-status page](https://hplahaulspiti.nic.in/road-status/) says "Keylong to Leh: Open", last updated 14.05.2024** (checked live today) | 5 | 5 | 5 | 4 | 5 | 4 | 9/10 | **28** |
| 2 | **Angithi Alarm.** A family in Punjab or UP sleeps with a coal brazier or gas heater in a closed room | AIIMS 15-year study: 95% of CO deaths happen in winter; in one month, a couple and their month-old baby in Tarn Taran, a grandmother and two children in Bihar, and a family of three in Delhi died ([News18](https://www.news18.com/india/as-winter-continues-to-grip-north-india-heater-related-deaths-rise-across-delhi-ws-l-9824063.html)); a Hindi Reddit thread asking "can running a heater all night kill you?" has 203 comments | 5 | 5 | 4 | 3 | 5 | 2 without hardware, 4 with | 8/10 | 24–26 |
| 3 | **Magh Mela reunion slip** (Codex). An older pilgrim without a phone loses her group at Prayagraj | 3,379 reunions at Magh Mela 2026, 72% of them people aged 55–90; the next fair starts 14 Jan 2027 | 5 | 5 | 4 | 4 | 5 | 4 | 7/10 | 27 (Codex's score) |
| 4 | **Manali booking callback** (Codex). A traveller is asked for an advance by a fake hotel | 126 fake lodging sites in one investigation; Himachal Tourism publishes a register with phone numbers | 4 | 4 | 5 | 4 | 5 | 4 | 6/10 | 26 |
| 5 | **Fog crashes on expressways.** A driver on the Yamuna Expressway at dawn | Noida: 1,314 winter crashes and 546 deaths in 2021–25 ([Jansatta](https://www.jansatta.com/rajya/fog-road-accidents-gautam-buddh-nagar-winter-deaths/4370627/)) | 4 | 4 | 3 | 3 | 3 | 3 | 5/10 | 20 |
| 6 | **Cold-wave night shelters.** A volunteer finds a bed for a homeless person | 3,639 cold-wave deaths in 2019–23 (NHRC); AIIMS shelter full at 80 of 80 beds | 5 | 4 | 3 | 3 | 4 | 3 | 5/10 | 22 |

**Why we rank fog and cold waves in the plains lower this year:** Reddit shows **Delhi's winter in 2026 is unusually warm** ("Delhi feeling like Japan in peak December", 1.7k upvotes; "Winter is not wintering", 241). Judges living through a mild winter may find a fog or cold-wave pitch less urgent. Snow in the hills is the opposite: heavy and in the news this month.

## 4. Recommended build: Raasta Khula?

**Who and when.** Riya, 20, is in a group leaving Delhi on 24 December for Sissu and Keylong. The night before, the cab driver wants a ₹6,000 deposit, and a forwarded screenshot of the official site says "Keylong to Leh: Open".

**The one feature.** Enter the route and date (or upload the screenshot). For each road section it shows:
- **Open**, **Closed** or **Unknown**, each with the source and how old the information is.
- The snowfall forecast along the route.
- One verdict: *go*, *wait until X*, or *turn back at Y*.

It says **"Don't trust this: last updated 14 May 2024"** whenever a source is stale. It never says "safe".

**Winner patterns it uses:**
- **Rules decide, the model only words it.** Closure facts come from dated sources. Bedrock reads the advisory text into structured facts and writes the explanation in Hindi or English, and every number it uses is checked against the facts.
- **Honest unknowns.** A missing, conflicting or old source gives "Unknown: check the district advisory", in the same way Vayu won with "it says when not to trust itself".
- **Escalating watch.** "Watch my trip": EventBridge Scheduler re-checks every 30 minutes until departure, and SNS (or Telegram) alerts the whole group if a section closes.
- **90-second judge demo.** A public replay of real days, such as the Atal Tunnel stranding and the 201-roads-blocked day, with no login.

**AWS stack, one job each:**
- **Amplify Hosting:** the frontend.
- **API Gateway and Lambda:** route checks.
- **DynamoDB:** road sections, advisory versions, and trip watches with a TTL.
- **S3:** dated snapshots of each source page, kept as evidence.
- **Bedrock:** pulls facts out of advisories, and writes the bilingual wording.
- **EventBridge Scheduler and SNS:** the trip watch.
- **Textract (optional):** reads screenshots.

Plus the free **Open-Meteo** snowfall and visibility forecast API.

**3-minute video outline:**
1. Riya and the deposit (0:00–0:15).
2. Route check: the Darcha–Sarchu section shows Closed, with dated sources (0:15–1:00).
3. The stale official page: "Last Updated 14.05.2024" leads to Unknown (1:00–1:30).
4. Watch mode: a second phone receives the SNS alert (1:30–2:00).
5. Architecture and AWS console (2:00–2:35).
6. Riya holds back the deposit and the group leaves on the 26th instead (2:35–2:55).

**Riskiest assumption.** Matching a typed route to the right road sections. Fix the scope to **one corridor** (Manali → Atal Tunnel → Sissu → Keylong → Darcha–Sarchu, plus Gramphu–Losar), with about 10 hand-checked sections. Anything outside it returns Unknown.

**Suggested team split:**
- **Person A:** data and rules (sections, source snapshots, verdict logic and tests).
- **Person B:** Lambda, DynamoDB, Scheduler and SNS on AWS.
- **Person C:** the frontend in Hindi and English.
- **Person D:** the video, README and Builder Center blog post.
- **Codex** (through Agent Hub): a second-opinion review and test cases.

## 5. Backup: Angithi Alarm (only with hardware)

**What it does.**
- An ESP32 with an MQ-7 carbon-monoxide sensor reads the room and sends data to AWS IoT Core.
- Lambda checks the CO level against rising thresholds.
- On danger, a buzzer sounds in the room. If nobody presses "I've opened the window" within 60 s, SNS calls or texts family in the next room, then a neighbour. This is the same escalation idea as WristHeat.
- A Hindi voice warning comes from Amazon Polly.

It carries the strongest emotional weight (a baby died) and has winner pattern number 8 built in. **Risks:**
- Sensor calibration in 2.5 days.
- Never film with real CO in a closed room: use logged or replayed readings, and say so.
- Without hardware it becomes a checklist app, which scores about 20.

## 6. Dropped ideas
- **Anything about air quality:** already won twice, and the organisers list it themselves.
- **Aging-parent check-ins:** Suraksha won with this.
- **Wedding seating and Secret Santa:** these are the organisers' own suggestions, so expect hundreds of entries.
- **Kashmir power-cut study planner** (Codex): no reliable data source.
