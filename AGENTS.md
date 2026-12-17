<!-- BEGIN:win-hackathon -->
## win-hackathon

This project is managed by the win-hackathon plugin.
Run `/win-hackathon:status` to see the current phase, or `/win-hackathon:next` to continue.
Phase state lives in `.hackathon/state.json` — treat it as the source of truth.
<!-- END:win-hackathon -->

## Project conventions

- This is an **AWS** hackathon. Apply the `aws-hackathon-strategy` skill to stack,
  architecture, scope and pitch decisions: AWS services first, IAM roles over access keys,
  no secrets in the repo.
- If the user isn't sure what to do, use the `hackathon-kickoff` skill.
- Every win-hackathon phase ends at an approval gate. Never approve on the user's behalf.
- Keep files LF (see `.gitattributes`). Run `node scripts/doctor.mjs` to check setup health.
- User guide: `HACKATHON_WORKFLOW.md`.
