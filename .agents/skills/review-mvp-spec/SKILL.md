---
name: review-mvp-spec
description: Independently review MVP specification readiness without modifying its sources of truth or application code.
---

# Review MVP specification

Run in a separate Codex session. Read `docs/mvp-spec.md`, `docs/implementation-plan.md`, `docs/decision-log.md`, `docs/status.md`, `docs/method.md`, and the selected Profile. Do not edit those sources or application code, and never fix findings automatically.

Check whether implementation would require any product decision; scope is reasonable for 24 hours and one complete experience; acceptance criteria are observable; fixed cost remains within its ceiling; sources agree; the Profile applies; and required conditional reviews are identified.

For `on-local-data-use-ai-app`, also check that exactly one browser storage mechanism is fixed, that no user data goes to a server database, that the secret key is confined to a server environment variable and never reaches the client bundle, HTML, logs, or exported data, that the server API keeps a minimal responsibility and persists nothing, that request method, size, content type, timeout, and rate limit are fixed, and that AI failure behavior is defined. Treat an unresolved item among these as a `BLOCKER`.

This review is independent of `primary_implementation_agent` and must run in a session separate from any implementation session.

Classify only implementation-blocking ambiguity, contradiction, unverifiable acceptance criteria, cost breach, invalid Profile, or clear deadline excess as `BLOCKER`. Put improvements that do not prevent safe implementation under `FOLLOW_UP`; follow-ups alone must not block.

Write the review artifact named by the project specification. Output `APPROVED` only with zero blockers; otherwise output `BLOCKED`. Include Verdict, evidence, numbered BLOCKER and FOLLOW_UP findings, and `Ready to implement: YES|NO`. Do not self-approve changed specifications; request another independent review after blocker fixes.
