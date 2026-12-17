---
name: aws-hackathon-strategy
description: Rubric-first strategy for winning an AWS-sponsored hackathon. Use when choosing an idea, stack or architecture, deciding what to build next or what to cut, hardening for judging, deploying on AWS, or preparing the pitch. Complements the win-hackathon phases; it does not replace them.
---

# AWS hackathon strategy (rubric-first)

Adapted for AWS from the rubric-first method in
[arjunmangarath/Make-Life-Vibe](https://github.com/arjunmangarath/Make-Life-Vibe) (MIT).
The original targets Google. Everything here is rewritten for AWS.

## Rule zero: the rubric decides everything

Hackathons are scored, not judged on vibes. Before you write any code:

1. Read `.hackathon/criteria.md` (written by `/win-hackathon:recon`).
2. Map **every** criterion to a concrete, demoable implementation.
3. A feature that maps to no criterion is built last, or not at all.
4. A criterion that no feature claims scores zero. `/win-hackathon:requirements` refuses that case on purpose.

| Typical criterion | What earns it on AWS |
|---|---|
| Use of AWS / sponsor tech | Use every relevant AWS service and name each one by its product name in the demo and README |
| Technical implementation | Clean IaC (CDK, SAM or Terraform), typed code, validation at every boundary, tests |
| Security | IAM roles with least privilege, no keys in code, Secrets Manager or SSM Parameter Store, input validation, prompt-injection guards |
| Impact / problem fit | A specific user and one pain number ("4 hours → 10 seconds") |
| Design / UX | Loading, empty and error states, accessibility basics |
| Presentation | Live demo of the core loop, plus a backup video |

## Stack guidance (sponsor tech wins ties)

- **AI:** Amazon Bedrock, called with the AWS SDK under an IAM role (no API keys in code). Check that model access is enabled in your region **before** the event.
- **Agents/RAG:** Bedrock Agents / Knowledge Bases if the rubric rewards depth on AWS; otherwise a small custom agent is fine.
- **Compute:** AWS Lambda for APIs; containers on ECS Fargate only if you really need them.
- **Data/cache:** DynamoDB, with a TTL attribute for cached AI responses. S3 for files.
- **Frontend hosting:** AWS Amplify Hosting (good for Next.js / React), or S3 + CloudFront for static sites.
- **Secrets:** Secrets Manager or SSM Parameter Store, never `.env` files in the repo.

`/win-hackathon:stack` resolves the final stack: required tech first, then defaults. Apply this guidance there.

## Timeouts that kill live demos

- **Lambda's default timeout is 3 seconds.** Raise it for any function that calls an LLM (maximum 15 minutes).
- **API Gateway's integration timeout defaults to 29 seconds.** Long LLM calls should stream, for example Lambda function URLs with response streaming, or run async with polling.
- **Cache AI responses** in DynamoDB, keyed by a hash of the normalized input, so the demo path is instant. Show a "⚡ Cached" badge so judges see it working.

## The API route pattern (copy for every endpoint)

validate input → check cache → call the AI → **validate the AI's output** (it can return garbage) → store → respond with diagnostic headers (`X-Request-ID`, `X-Response-Time`, `X-Cache`).

Sanitize user text before it enters a prompt: strip control characters and code fences, and cap the length. Inject today's date into prompts.

## Cheap points judges notice

- A `/health` endpoint that lists every integrated AWS service and its status.
- `npm audit fix` (or `pip-audit`) before submitting. Visible CVEs cost security points.
- Accessibility pass (30 minutes): skip link, labels on every input, `aria-live` on results, `role="alert"` on errors.
- A test suite that runs with one command. Even 30 focused tests on validation, caching and sanitizing help.

## Pitch (≈5 minutes)

1. **Pain (10 s):** one sentence, one number.
2. **Live demo (2 min):** the golden path plus one edge case.
3. **Tech (1 min):** architecture diagram; name every AWS service.
4. **Numbers (30 s):** test count, cache hit time, security measures.
5. **Next step (30 s):** what you'd build next.

Keep the GitHub repo open in a tab. Always keep a backup video ready.

## Anti-patterns that lose hackathons

- Building before reading the rubric.
- Long-lived access keys instead of IAM roles.
- Hard-coded secrets. This can disqualify you outright.
- No cache, so the AI call times out during the live demo.
- Deploying in the last hour.
- A generic pitch ("we built an AI app").
