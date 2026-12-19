# Blind review: three demo-video scripts (X, Y, Z)

You are reviewing three scripts for the same under-3-minute hackathon demo video. All three describe the same product: a family records Amma (mother) cooking once, in Telugu and English. An app turns that recording into her recipe. Later, someone far away cooks with their phone watching their pan, and the app plays Amma's real voice at the right moments ("Wait" / "Now"). It is built on AWS (S3, Transcribe, Bedrock, Lambda). You don't know who wrote which script. Judge only what is on the page.

**Read:** `script-X.md`, `script-Y.md` and `script-Z.md` in this folder. Read only these files and this brief.

**The hackathon:** WeMakeDevs Winter Hacks with AWS. The video is judged without a live demo. The five criteria are:
1. Idea and impact.
2. Built on AWS, visible in the video.
3. Design and usability.
4. Execution.
5. The demo video itself.

**The team lead's requirements (weight these heavily):**
- The pain point must be explained plainly and felt: who has it, what fails, why today's options fail, and what it costs.
- How the product solves it must be explained step by step, so a viewer could explain it to a friend.
- It must be told from the **user's** feelings, not the coder's. It must scratch an itch people already have. No viewer should ever think "what is the point of using it?"
- It must feel big and award-winning, not one small feature.
- Under 3 minutes. Honest: no faked AI, no generated voice of Amma.
- It must be buildable and filmable by a student team in the ~30 hours left.

## Do this twice, in two roles

### Role 1: a USER (a normal viewer, 26, living abroad, scrolling YouTube)
For each script, imagine watching the finished film. Report:
- the second you would likely stop watching, if you would;
- what you felt;
- whether you could say the pain and the solution back after one viewing (write them in one sentence each, as that viewer);
- whether you would want this app for your own family (yes, maybe or no, and why).

### Role 2: a CRITIC (a hackathon judge plus a film editor)
Score each script from 1 to 10 on:
- **(a)** pain clarity and felt emotion;
- **(b)** solution clarity, step by step;
- **(c)** user's perspective vs coder's;
- **(d)** product wow and scale;
- **(e)** AWS visibility done naturally;
- **(f)** feasibility for ~30 hours;
- **(g)** honesty risk (10 = safe).

Give a total out of 70. Then:
- name the single best moment in each script, and its weakest moment;
- name the 3 biggest fixes for whichever script you pick as the winner, being specific: the beat, the change and the reason;
- name anything from the losing scripts worth stealing into the winner.

## Output
Write `REVIEW-<your-name>.md` in this folder. End it with: **Winner: X, Y or Z** · your confidence (%) · and one line on why. Keep it under 1,200 words. Be brutally honest; the team asked for criticism, not praise.
