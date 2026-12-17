# Hackathon workflow: how to use this repo

This repo is set up so that Claude Code runs a structured, gated hackathon workflow,
from reading the rules to a judge-ready submission.

| Layer | What | Where it comes from |
|---|---|---|
| Process | **win-hackathon**: 11 gated phases, slash commands `/win-hackathon:*` | Plugin, pinned to tested commit `b4c209d` |
| Engineering engine | **Superpowers**: plan → test-driven build → subagents → code review | Plugin from `claude-plugins-official` |
| Strategy | **`/aws-hackathon-strategy`**: rubric-first tactics for AWS hackathons | `.claude/skills/` in this repo |
| Entry point | **`/hackathon-kickoff`**: checks everything, then starts or resumes the right phase | `.claude/skills/` in this repo |
| Health check | `node scripts/doctor.mjs` | `scripts/` in this repo |

---

## One-time setup per machine (≈2 minutes)

Requirements: **Node.js 20+**, **Git for Windows** (provides the bash the plugin hooks
run in), and Claude Code (desktop app Code tab, or the CLI).

1. Clone the repo and open the folder in Claude Code. **Trust the folder** when asked.
2. Plugins declared in `.claude/settings.json` are *enabled* for the repo but not
   *downloaded* automatically. In a Claude Code session in this folder, run:
   ```
   /plugin marketplace add anthropics/claude-plugins-official
   /plugin marketplace add rogerjeasy/win-hackathon#b4c209d028f04885ba18e1f1f9af248179780b20
   /plugin install win-hackathon@win-hackathon
   /plugin install superpowers@claude-plugins-official
   ```
   Then start a **new session**, so the plugin hooks load.
3. Run `node scripts/doctor.mjs`. It should report `0 fail`.

You'll know it worked when a new session opens with a `## win-hackathon` status block,
and typing `/win-hackathon:` shows the commands.

---

## Phase 1: Ideation (start here)

Type **`/hackathon-kickoff`**. It checks the setup and asks you for:
- the **hackathon URL** (a Devpost page works best; for another site, paste the rules and
  judging criteria when asked);
- how many **hours** you realistically have;
- **solo or team**.

Then it walks you through:

| Step | Command | You get | Your job at the gate |
|---|---|---|---|
| 1 | `/win-hackathon:recon <url>` | `.hackathon/brief.md`, `rules.md`, `criteria.md`: rubric, deadlines (including early ones such as AWS credit forms), required tech, bonus points | Check that the rubric and deadlines are right |
| 2 | `/win-hackathon:brainstorm` | `ideas.md`: 10 ideas from 4 angles; disqualified ones are dropped, the rest are scored against the real rubric | Pick one (or re-run with `--fresh` or `--angle <name>`) |
| 3 | `/win-hackathon:describe` | `project.md` (the product) and `strategy.md` (how it wins) | Approve, and you're done with ideation |

Every phase **stops for your approval**. Nothing advances on its own.

## Later phases (when you're ready)

| # | Command | What happens |
|---|---|---|
| 4 | `/win-hackathon:stack` | Stack choice, with sponsor (AWS) tech first. Apply `/aws-hackathon-strategy` here |
| 5 | `/win-hackathon:architect` | Architecture, data model, diagrams, and repo rules in `AGENTS.md` |
| 6 | `/win-hackathon:requirements` | Feature IDs plus acceptance tests. Fails if any rubric criterion is left unclaimed |
| 7 | `/win-hackathon:spec` | A spec per feature: requirements, design, tasks |
| 8 | `/win-hackathon:build` | Builds feature by feature, test-first, via Superpowers |
| 9 | `/win-hackathon:ship` | Deploys and `curl`-verifies every URL |
| 10 | `/win-hackathon:review` | Code review; blocking findings must be fixed |
| 11 | `/win-hackathon:submit` | README, demo runbook, Devpost draft, video script, screenshot list |

Install these before phases 8–9: **Docker**, the **GitHub CLI (`gh`)** and the **AWS CLI**.
`scripts/doctor.mjs` lists anything missing.

## Commands you'll use all the time

| Command | Use |
|---|---|
| `/win-hackathon:next` | Run whichever phase is next. Use this when unsure |
| `/win-hackathon:status` | Phase board, time left, missing deliverables and tools |
| `/win-hackathon:check` | Prove sponsor tech is really used (file:line evidence) |
| `/win-hackathon:pivot` | Running out of time? Ranks what to cut |
| `/win-hackathon:log <text>` | Note a challenge; it feeds the submission write-up |

## Where things live

- `.hackathon/state.json`: the workflow's source of truth. **Commit it**, so you can switch machines mid-hackathon.
- `.hackathon/*.md`: working documents (brief, ideas, strategy, decisions, challenges).
- `docs/`: judge-facing docs, generated later.
- `README.md`: replaced by `/win-hackathon:submit` at the end; the old one is backed up first.

## Troubleshooting

| Symptom | Fix |
|---|---|
| `/win-hackathon:` commands don't appear | Run the setup step 2 commands, then start a new session |
| No status block at session start | Hooks need Git Bash: install Git for Windows, then start a new session |
| `/hackathon-kickoff` doesn't appear | Make sure the session's folder is this repo's root |
| Recon can't read the event page | Expected for non-Devpost or JavaScript-heavy pages; paste the rules and criteria when asked |
| State looks wrong | `/win-hackathon:status` reports drift; `.hackathon/state.json` is plain JSON and safe to inspect |

## Pinned versions and why

- **win-hackathon** is pinned to commit `b4c209d` (latest `main` on 2026-12-18), **not** to
  the `v1.0.0` tag. That tag predates the `:review` and `:submit` commands. This commit
  passed the plugin's full test suite on Windows (920/920; 1 Docker test skipped). To update
  later, change `ref` in `.claude/settings.json`.
- **Superpowers** comes from Anthropic's official plugin marketplace (7.0.2 at setup time).
