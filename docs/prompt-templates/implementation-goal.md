# Implementation Goal (Goal 1)

## Executor
Run this Goal with the recorded `primary_implementation_agent`. For `codex`, use the Codex `/goal` flow. For `claude-code`, pass the approved MVP specification to Claude Code's `/goal` and follow `CLAUDE.md`. Do not change the primary agent after implementation starts.

## Sources of truth
Use `docs/mvp-spec.md`, `docs/implementation-plan.md`, `docs/decision-log.md`, the selected Profile, Figma and official assets where the specification names them, and `docs/status.md`, in that order. Implementation Ready Review must be approved.

## Purpose and target
Implement only the approved smallest complete experience, following milestones and target files in the plan.

## Exclusions and constraints
Do not add excluded features, make product decisions, exceed the fixed-cost ceiling, add unapproved production dependencies, redesign Figma independently, publish, run AgentShield, or address follow-ups. Preserve accessibility, data-integrity rules, and the 24-hour deadline. For `on-local-data-use-ai-app`, keep the secret key in the server environment variable only, keep the server API at its approved minimal responsibility, persist nothing on the server, and honor the fixed request method, size, content type, timeout, and rate limit.

## Verification and completion
Run milestone checks and finally `npm ci`, lint, test, build, and `git diff --check`. Compare the result against Figma where the specification requires it, and exercise the primary flow locally. Completion requires all acceptance criteria, no unresolved blocker, updated status, and a clean tree after logical commits. AgentShield and production publication belong to Goal 3, not this Goal.

## Stop and commit conditions
Stop for missing/conflicting decisions, scope or cost expansion, unsafe data behavior, or failing gates that require product choice. Commit only reviewed logical units after `git diff --cached --check`; never push or merge unless explicitly authorized.

## Report
Report the primary implementation agent, branch/base/final HEAD, commits, changed files, acceptance criteria with evidence, Figma comparison and local primary-flow evidence, all gates, exclusions preserved, blockers/follow-ups, tree state, and the next independent review in a separate session. Do not issue your own final APPROVED.
