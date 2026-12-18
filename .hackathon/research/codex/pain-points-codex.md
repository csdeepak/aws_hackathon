# Winter Hacks India | Which problem should a small team build for?

**Independent recommendation · 18 December 2026 · 2½ build days left**

**Build the winter road claim checker (28/30).** A student is about to pay for a Christmas cab trip. The [district road table][old-road] says Keylong–Leh is open. Scroll down and the page is dated **14 May 2024**. [Reporting on the district’s December shutdown][roads] says Darcha–Sarchu, part of that journey, closed on **8 December 2026**. A judge can check both sources. Show the student finding that conflict before paying.

If the team prefers a physical demo with two phones, choose **the Magh Mela reunion slip (27/30)**. The third choice is **the Manali booking callback check (26/30)**. These are recommendations for the team to review.

## Scores

The [event brief][brief] names five criteria. The [rules][rules] require visible AWS use and a video under three minutes, with no live demo. I gave the five criteria equal weight since I found no published weights. The sixth column of scores is my deadline adjustment. Each score runs from 1 (weak) to 5 (excellent). Execution measures how convincing a working feature could be, including failure cases. Buildability measures the chance of finishing it in 2½ days. The scores reflect my judgment before development.

| Rank and feature | Idea & impact | Built on AWS | Design & usability | Execution | Demo video | Judges /25 | Build /5 | Total /30 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 1. Winter road claim checker | 5 | 5 | 5 | 4 | 5 | 24 | 4 | **28** |
| 2. Magh Mela reunion slip | 5 | 5 | 4 | 4 | 5 | 23 | 4 | **27** |
| 3. Manali booking callback | 4 | 4 | 5 | 4 | 5 | 22 | 4 | **26** |
| 4. Which school circular applies? | 4 | 4 | 4 | 4 | 4 | 20 | 5 | **25** |
| 5. AIIMS family shelter handoff | 5 | 5 | 4 | 3 | 4 | 21 | 3 | **24** |
| 6. Uttarayan bird rescue dispatch | 4 | 5 | 4 | 3 | 4 | 20 | 4 | **24** |
| 7. Wedding attachment warning | 3 | 3 | 4 | 4 | 4 | 18 | 5 | **23** |
| 8. Fog delay pickup card | 3 | 3 | 4 | 4 | 3 | 17 | 5 | **22** |
| 9. Construction wage record | 4 | 3 | 4 | 3 | 3 | 17 | 4 | **21** |

The shelter idea wins its tie on direct evidence of need at a specific location. The bird rescue idea is easier to prototype. Both need an organisation to change how it works.

## Nine people and the moment that matters

I checked public pages and documents using web search. **Free** below means readable source material or inputs the team can create. I did not test production API access, make calls to hotels, contact responders or run paid AWS services. Figures describe the event or incident cited. The proposed interventions and demo scenes are hypotheses.

| Person and moment | Evidence of pain | Why this winter | One feature | AWS role | Free data this weekend? | Moment to film | Main risk |
|---|---|---|---|---|---|---|---|
| **1 · Road claim.** A student has a screenshot saying a Christmas drive from Keylong to Leh is possible. The cab deposit is due. | **201** public works roads were blocked across Lahaul and Spiti in the [11 Dec report from The Tribune citing the district authority][roads]. That count covers the district, beyond this highway. | The [district page][old-road] still displayed “Open” with a May 2024 footer when checked this December. [District route notes][route] place Sarchu on the journey. | Compare the claimed route and trip date with a small set of reviewed closures. Highlight the conflicting section and source. | Amazon Textract finds the claim in the image. AWS Lambda checks the route against dated records in Amazon S3. | **Yes, snapshots.** [District advisory index][advisory] and [another closure notice][second-road]. Manually encode two dated examples. No dependable live status API verified. | Zoom out from “Open” to the old footer. The route breaks at Darcha–Sarchu. Change to an uncovered road and see “Unknown.” | A stale or incomplete record could give false reassurance. Never issue clearance. |
| **2 · Reunion slip.** An older pilgrim without a phone reaches a help desk after losing sight of her group in Prayagraj. | Camp organisers reported [**3,379 reunions**, about **72%** aged 55–90][mela] at Magh Mela in Jan–Feb 2026. These count successful reunions. | [Land allocation has begun][mela-next] for the 52-day fair scheduled to start 14 Jan 2027. | Pair a paper QR slip with a private family page so a helper can relay a single desk check-in with the pilgrim’s consent. | API Gateway and Lambda accept a one-time check-in. DynamoDB stores the state and blocks replay. | **Yes, self-generated.** Print one slip. Use two fictional staffed desks and a second browser. No government integration or SMS required. | A volunteer scans paper. The family page updates. Rescanning cannot change the desk or expose a phone number. | The helper and family need connectivity. A scan cannot establish identity. |
| **3 · Booking callback.** A student organising a Manali trip gets a WhatsApp demand for an advance from someone claiming to be the property. | Police linked **126** fake lodging sites to [one national investigation][fraud]. [Kullu police received complaints in 2024][manali] from tourists who arrived without reservations. No local victim total verified. | [12 Dec reporting][tourism] found snow and Christmas enquiries, but only about 35% Kullu occupancy. A holiday rush was still a forecast. | Compare the sender’s number with the selected property’s tourism record and offer an independent callback via that source. | Textract extracts the visible number. Lambda normalises it and reads a dated S3 directory. | **Yes, small sample.** [State register][register], [Angrup Lodge][lodge] and [Hill County][hill] expose public records with phone fields. No bulk API verified. | A convincing offer has the right hotel name and a different number. Tap to reveal the independent listing. | Agents and alternate numbers are legitimate possibilities. Neither a match nor a mismatch establishes trust. |
| **4 · School circular.** A Delhi parent with children in Classes IV and VII gets two smog notices before arranging childcare. | The Directorate of Education switched up to Class V to hybrid where feasible on [6 Nov][school-a] and restored physical classes on [17 Nov][school-b], **11 days** apart. [Parents described planning problems][parents]. | This reversal already happened this season. A saved November forward can resurface in December. | Given a grade and date, show which reviewed circular applies and the exact clause that superseded the old one. | Lambda resolves dates and grade scope against versioned S3 records. Use AWS SAM for replay tests. | **Yes, official PDFs.** Hand-check two records. Use historical dates and show “Check school” beyond coverage. | Scrub from 6 to 17 Nov. The younger child’s card changes. The older one was outside the first order. | A school-specific exam or timetable may override the parent’s inference. Hybrid never guaranteed an online option everywhere. |
| **5 · Shelter handoff.** A volunteer at AIIMS Delhi Gate 3 needs a place for a patient and relative together tonight. | [Patriot found **80 of 80** beds occupied][shelter] at the site it visited. Some tents served men only. | The 16 Dec report describes people sleeping in the subway. The [17 Dec occupancy report][occupancy] showed day/night counts through 16 Dec, with no family availability field. | Ask another desk to confirm space for two together before sending the family across the campus. | Lambda and DynamoDB accept just one confirmation against the last available pair. | **Partial.** [Official shelter list][shelters] gives site codes. Use two simulated desks with manually entered availability. No booking interface verified. | Two tabs request the final pair. One confirmation succeeds and the other stays pending. | Desk participation is essential. Counts cannot guarantee placement or create capacity. |
| **6 · Bird rescue.** An Ahmedabad rescue coordinator has two volunteers responding to the same rooftop report during kite flying. | Gujarat reported [**5,439 birds treated** on 14 Jan 2026][birds]. Duplicate dispatch frequency is unknown. | The next January Uttarayan is weeks away. [Local rescue camps][rescue] recur annually. | Let one volunteer claim an incident while the rest of the team sees who is going. | API Gateway, Lambda and a conditional DynamoDB update arbitrate competing claims. | **Yes for a team trial.** Enter test incidents manually. [Existing public channels][helpline] help find care. No dispatch feed verified. | Two people tap the same case simultaneously. Only one gets assigned, leaving the other free for the next bird. | A busy organisation may already dispatch effectively by phone. An unstaffed app could delay help. |
| **7 · Wedding attachment.** A retired guest receives a wedding invitation from a familiar number and is about to install it. | An Ahmedabad complainant aged **71** reported [**₹6.4 lakh** debited][wedding] after installing a disguised app. [Police describe this lure][police]. | [CAIT projected 52 lakh weddings][cait] for 21 Nov–15 Dec 2026. That window just ended, so immediate seasonal demand is weaker. | Highlight a visible Android installer suffix on a cropped screenshot and explain why to pause in Hindi. | Textract finds the filename. Lambda applies a suffix rule and returns a prewritten warning. | **Yes, synthetic screenshots.** No WhatsApp integration, real attachment, malware or link access needed. | Zoom from the wedding graphic to the tiny **.apk** suffix. | Someone has to check before tapping. A cropped or ordinary-looking name gives no safety assurance. |
| **8 · Fog pickup.** A daughter in Delhi receives a second flight delay while her father is arranging a dawn airport pickup. | [Three flights were delayed by fog][airport] by 7:40 am on 17 Dec at Delhi airport. Family hours wasted were unverified. | [Air India identifies 15 Dec–15 Feb][fog] as this fog season and sends passengers updates. | Turn the traveller’s confirmed arrival revision into one family pickup card that ignores older updates. | Lambda checks the message timestamp. DynamoDB keeps the latest version behind a private link. | **Yes, user input.** Enter redacted arrival times manually. No airline or inbox API required. | Dad’s screen updates. A late copy of the first alert cannot move pickup back. | Forwarding the airline message may be enough. Arrival changes require passenger confirmation. |
| **9 · Wage record.** A Gurugram construction worker leaves a site during pollution restrictions with several completed shifts unpaid. | One worker said [**₹25,000** was outstanding][wage] for over a month. That was pay for work already done. | November stoppages disrupted work in the region. [15 Dec reporting from neighbouring Delhi][construction] documented continuing restrictions and financial distress. | Produce one itemised balance of shifts worked, advances and unpaid wages for the worker and foreman to review. | Lambda totals line items. DynamoDB preserves the acknowledged revision. | **Yes, manual.** Use invented shifts and payments. No identity or benefits database required. | Mark one shift as cancelled. The record separates lost work from money already earned. | A foreman can refuse to acknowledge the balance. The record carries no guarantee of payment. |

## Why these three lead

### 1. Winter road claim checker · 28/30

The strongest opening shot is a real official page contradicting a later closure report. A forecast alone would leave the student guessing whether the booked route crosses that section. This feature links the places, dates and evidence in a single decision before money changes hands. It works for one traveller without a partner organisation. **Riskiest assumption — the team can reliably match an itinerary to the correct road section.** Test that first with a Keylong–Leh claim via Sarchu, a Gramphu–Losar claim and a trip that ends before the affected section. Show the matched route for confirmation. A missing date, ambiguous route or expired review must return “Unknown — check district advisories.” The old page proves a discrepancy. I found no count of travellers misled by it.

### 2. Magh Mela reunion slip · 27/30

The age breakdown gives this idea the clearest audience, and paper changing a second phone’s screen makes a strong video. [Vi previously printed emergency numbers on bracelets][vi] at Maha Kumbh, and [Magh Mela used public QR codes][mela-app] for reporting issues. The useful difference is a private check-in that reveals no family contact to the scanner. Have the family keep a separate read link and print a large meeting symbol on both halves. **Riskiest assumption — a helper can get a check-in through on a crowded network.** Try it with the helper’s phone offline. Keep the agreed meeting point readable on paper, mark the update unsent and show the family only confirmed submissions. Use a mock desk and consenting adults. The desk must verify any reunion independently.

### 3. Manali booking callback · 26/30

This beats the attachment warning because it gives the traveller a concrete next action even when the offer looks completely ordinary. A real public lodging directory supplies an independent way to contact the property, consistent with [I4C’s warning about booking impersonation][i4c]. Its weaker winter specificity costs it a point on impact. **Riskiest assumption — public phone records are current and complete enough to be useful.** I opened five records. The two above, [Himalayan Camp][camp] and [Kullu Manali Inn][inn] showed mobile numbers. [Kashyap Guest House][kashyap] listed several landline numbers together. Match property and locality first. Send ambiguous records to manual review. I could not verify that these numbers still work. Use invented offers and masked numbers on film. Report “different from listing” or “unverified” and leave the payment decision to the traveller.

## How to prove the winner in 2 minutes 30 seconds

| Video time | What the judge sees |
|---|---|
| 0–15 s | A student deciding whether to put down a cab deposit. The forwarded crop says the route is open. |
| 15–65 s | Upload the crop, confirm the proposed 24 Dec trip via Sarchu and show the conflicting section, dates and links. Label the evidence snapshot **18 Dec 2026**. |
| 65–95 s | Reveal the original page footer. Try a second road and then an unsupported trip. The last result stays unknown. |
| 95–130 s | Show a real [Textract text box][textract] over the crop and the matching Lambda request with its S3 evidence version. Show one passing test for missing dates. |
| 130–150 s | Return to the student. She holds the deposit and opens the district advisory. End with the exact coverage demonstrated. |

**Weekend cut.** On Friday, hand-check the two closure records and prove the matching logic with typed input. On Saturday, connect the screenshot flow, preserve manual correction and test stale, contradictory and missing records. Reserve Sunday for recording and submission. Use a least-privilege Lambda execution role and keep access keys out of the repo. If Textract is unavailable, keep the typed input and demonstrate the real Lambda lookup with AWS SAM locally, which the [event allows][brief]. Only show services actually used. For the two-phone alternatives, use [DynamoDB conditions][conditional] to prevent duplicate writes and [check expiry on access][ttl] even when automatic deletion is pending.

## One attractive idea I would drop

**An automatic Kashmir study planner that promises an uninterrupted power window.** The [October curtailment plan][kashmir] allowed up to **eight hours of daily cuts** in some rural areas. The visual of moving an online exam or study block around a blackout is compelling. But the [utility’s schedule page][schedule] returned “No Content Found” in my web check, and [residents also reported unscheduled cuts][outages]. I could not verify a current, free feeder-level feed. A manually drawn timetable would make the video work while leaving the main promise untested.

[brief]: https://www.wemakedevs.org/aws/winter
[rules]: https://www.wemakedevs.org/aws/winter/rules
[old-road]: https://hplahaulspiti.nic.in/road-status/
[roads]: https://www.tribuneindia.com/news/himachal/heavy-snowfall-blocks-201-roads-in-lahaul-spiti-155-dtrs-affected-power-supply-hit/amp
[route]: https://hplahaulspiti.nic.in/buddhist-circuits/
[advisory]: https://hplahaulspiti.nic.in/travel-advisory/
[second-road]: https://hplahaulspiti.nic.in/notice/office-order-regarding-closure-of-gramphu-to-losar-road-nh-505/
[mela]: https://timesofindia.indiatimes.com/city/allahabad/happy-ending-3379-reunited-with-families-during-mela/articleshow/128394493.cms
[mela-next]: https://timesofindia.indiatimes.com/city/allahabad/magh-mela-land-allotment-begins-110-bighas-earmarked-for-dandi-seers/articleshow/136760805.cms
[vi]: https://www.myvi.in/content/dam/vodafoneideadigital/StaticPages/PressReleases/2025/Press-Release--Vi-introduces-Number-Rakshak-at-Kumbh-Mela-2025.pdf#page=1
[mela-app]: https://timesofindia.indiatimes.com/city/allahabad/cm-launches-app-for-digital-assistance/articleshow/126456518.cms
[fraud]: https://theprint.in/india/126-fake-sites-22000-victims-how-a-gang-pulled-off-massive-scam-targeting-tourists-booking-stays-online/3015252/
[manali]: https://www.tribuneindia.com/news/himachal/cyber-thugs-create-fake-websites-of-manali-hotels-to-dupe-tourists-596979/amp
[tourism]: https://www.theweek.in/wire-updates/national/2026/12/12/himachal-s-winter-wonderland-awaits-its-tourist-rush-as-snowfall-fails-to-fill-hotels.amp.html
[register]: https://himachaltourism.gov.in/search-accommodation/
[lodge]: https://himachaltourism.gov.in/single-user-result/?id=8317
[hill]: https://himachaltourism.gov.in/single-user-result/?id=12999
[inn]: https://himachaltourism.gov.in/single-user-result/?id=13074
[i4c]: https://www.pib.gov.in/PressReleaseIframePage.aspx?PRID=2122832&lang=2&reg=48
[school-a]: https://www.edudel.nic.in/mis/misadmin/frmCircular_pdf_File.aspx?id=010000003F57A52B84945A11DC6AB7497E20A4D2E61DA5CA1D00B46C47319BBF9B0004FAB8DA0DF2397A9FB163C5A010B8ADFC72#page=1
[school-b]: https://edudel.nic.in/mis/misadmin/frmCircular_pdf_File.aspx?id=0100000027C6933F162C18EA02C9CE6E67691DE3DD4DB021204A74D4998985CD61DABC5BA25198E0AEB0D9A8BCE21FDD56F7D0A1#page=1
[parents]: https://www.newindianexpress.com/cities/delhi/2026/Nov/17/delhis-poor-air-quality-and-hybrid-classes-add-to-parents-worries-over-childrens-health-and-studies
[shelter]: https://thepatriot.in/human-interest/no-beds-poor-upkeep-aiims-patients-sleep-on-subway-floor-93391
[occupancy]: https://delhishelterboard.in/occupancy-report/
[shelters]: https://delhishelterboard.in/occupancy-report/index-ag2.php
[birds]: https://www.theweek.in/wire-updates/national/2026/01/16/5-439-birds-injured-by-kite-strings-rescued-in-gujarat-during-uttarayan-festivities.html
[rescue]: https://rescuefoundationgujarat.org/what-we-do/bird-rescue/
[helpline]: https://deshgujarat.com/2026/01/13/karuna-abhiyan-injured-bird-helpline-number-released-for-kite-flying-festival-in-gujarat/
[wedding]: https://timesofindia.indiatimes.com/city/ahmedabad/ahmedabad-wedding-card-on-whatsapp-wipes-out-6-4l-from-71-yr-olds-accounts/amp_articleshow/134444739.cms
[police]: https://www.tribuneindia.com/news/rajasthan-police-warn-against-scams-through-wedding-invites-on-whatsapp/
[cait]: https://cait.in/%E2%82%B97-5-lakh-crore-wedding-economy-india-gears-up-for-its-biggest-wedding-business-boom-52-lakh-weddings-in-25-days-indias-consumption-engine-set-for-an-unprecedented-surge/
[airport]: https://indianexpress.com/article/weather/fog-today-haze-delhi-igi-airport-flights-delay-cancelled-imd-forecast-visibility-11009251/
[fog]: https://www.airindia.com/in/en/newsroom/press-release/air-india-fog-care-initiatives-fog-season.html
[wage]: https://indianexpress.com/article/cities/delhi/construction-ban-gurugram-workers-facing-bleak-diwali-delhi-air-pollution-10955176/
[construction]: https://indianexpress.com/article/cities/delhi/pollution-construction-banned-delhi-aid-workers-unions-11006043/lite/
[kashmir]: https://risingkashmir.com/top-stories/revised-power-cut-schedule-for-kashmir-12686148
[schedule]: https://kpdcl.jk.gov.in/page/Ni8vV2ZFR0Z1eHJmc0lXdTNLYkVIQT09
[outages]: https://www.greaterkashmir.com/kashmir/power-paradox-imports-rise-unscheduled-cuts-persist-12784668
[textract]: https://docs.aws.amazon.com/textract/latest/dg/API_DetectDocumentText.html
[conditional]: https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/Expressions.ConditionExpressions.html
[ttl]: https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/ttl-expired-items.html
[camp]: https://himachaltourism.gov.in/single-user-result/?id=13011
[kashyap]: https://himachaltourism.gov.in/single-user-result/?id=13065
