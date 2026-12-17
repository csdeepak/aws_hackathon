---
name: hackathon-kickoff
description: Start (or resume) the hackathon workflow in this repo. Checks that the win-hackathon and superpowers plugins are loaded, that the repo setup is healthy, and then hands off to the right win-hackathon phase. Use when the user says "start", "kickoff", "let's begin ideation", or isn't sure what to do next.
---

# Hackathon kickoff

Follow these steps in order. Stop and tell the user plainly at the first one that fails.

## 1. Plugins are loaded

Check that slash commands named `/win-hackathon:*` (for example `/win-hackathon:status`)
and the `superpowers` skills are available in this session.

If either is missing, tell the user:

> The workflow plugins aren't loaded yet. Run these in Claude Code, then start a new session:
> `/plugin marketplace add anthropics/claude-plugins-official`
> `/plugin marketplace add rogerjeasy/win-hackathon#b4c209d028f04885ba18e1f1f9af248179780b20`
> `/plugin install win-hackathon@win-hackathon`
> `/plugin install superpowers@claude-plugins-official`
>
> (These match setup step 2 in `HACKATHON_WORKFLOW.md`. The win-hackathon commit is pinned
> on purpose: the `v1.0.0` tag lacks `:review` and `:submit`.)

Then stop. Don't try to imitate the plugin by hand.

## 2. Repo health

Run `node scripts/doctor.mjs` and show the result. If it reports a FAIL, help fix that first.
WARN lines are only needed for later phases; mention them and move on.

## 3. Where are we?

Run `/win-hackathon:status`.

- If `recon` is next, ask the user for:
  1. the hackathon URL (Devpost or the event page);
  2. how many hours they realistically have until the deadline;
  3. solo or team (and teammates' names and roles, if a team).

  Then run `/win-hackathon:recon <url>`. If the page isn't on Devpost or loads thinly,
  the recon agent records gaps under `unresolved` and asks the user to paste the rules
  and judging criteria. That's expected, not an error.
- Otherwise run `/win-hackathon:next`, which picks the right phase from on-disk state.

## 4. Ideation guidance (recon → brainstorm → describe)

While the user is in these phases, also apply the `aws-hackathon-strategy` skill:
rubric-first, sponsor (AWS) services counted explicitly, scope that demos in 90 seconds.

Every phase ends at an approval gate. Never approve on the user's behalf. Show the
output and wait.
