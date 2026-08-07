# Publication Goal (Goal 3)

## Preconditions
Run only after the independent review reports `APPROVED` with zero BLOCKER items. Confirm the reviewed SHA, a clean tree, and that lint, test, and build already pass.

## Sources of truth
Use the approved MVP specification, publication acceptance criteria, decision log, status, `docs/quality-gates.md`, and the approved Merge Readiness Review. The selected Profile decides the deployment target.

## Purpose and target
Run AgentShield once, then publish the reviewed main branch through the Profile's deployment target and verify the actual public experience and asset resolution.

## AgentShield
Before deploying, run exactly once:

```bash
npx -y ecc-agentshield@1.4.0 scan --path .
```

Do not omit the version and never use `--fix`. Treat leaked secrets or API keys, dangerous hooks, excessive tool permissions, suspicious or dangerous MCP configuration, dangerous instructions inside project-local Skills, Critical findings, and materially harmful High findings as publication blockers; stop and return them to a fix goal. Do not treat general improvement suggestions, style findings, or post-MVP hardening as publication blockers — record them and the reason they are deferred.

## Deployment by Profile
- `static-basic` / `daily-local-app`: set the GitHub Pages source to GitHub Actions, run the deployment workflow, and confirm it succeeds.
- `on-local-data-use-ai-app`: deploy to Vercel using the repository's `vercel.json`, confirm the production deployment succeeds, and confirm the required server environment variable is set in Vercel's production environment. Never commit the secret value, print it, or include it in the report.

## Exclusions and constraints
Do not change product behavior, add services, add dependencies, bypass gates, rewrite history, or publish an unreviewed commit. Stay within the fixed-cost ceiling.

## Verification and completion
Confirm clean main at the approved SHA, a successful deployment, the expected production URL, HTTP success for HTML, JavaScript, and CSS, the primary flow, responsive layout, and keyboard use. For the AI Profile, also confirm AI failure behavior and that no secret value appears in the served client bundle. Record the AgentShield result, timestamp, and evidence in status.

## Stop and commit conditions
Stop for an unapproved SHA, a publication blocker from AgentShield, a failing gate, an unexpected cost or permission requirement, or a live mismatch. Commit only publication documentation changes after `git diff --check` and `git diff --cached --check`; push only when explicitly authorized by this publication goal.

## Report
Give published SHA and URL, deployment target and run, the AgentShield command, its result, publication blockers and deferred findings with reasons, checks and results, any deployment setting changed, documentation commit, and final status.
