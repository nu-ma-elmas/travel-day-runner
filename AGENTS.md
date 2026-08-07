# Repository instructions

This repository is a reusable Vite foundation for publishing a small, complete MVP within 24 hours, with no more than three hours of human work as the target.

## Sources of truth

For Template development, use this order: `docs/template-spec.md`, `docs/template-acceptance-criteria.md`, `docs/quality-gates.md`, `docs/extraction-plan.md`, Revision 1 of `docs/template-spec-review.md`, `docs/status.md`, then the active goal. For an initialized project, product decisions live in `docs/mvp-spec.md`, implementation order in `docs/implementation-plan.md`, decisions in `docs/decision-log.md`, and progress in `docs/status.md`. Stop when a material decision is absent or sources conflict.

`CLAUDE.md` holds the project contract for Claude Code and does not override this file or the documents above.

## Profiles and implementation agent

Three Profiles are supported: `static-basic` and `daily-local-app` publish to GitHub Pages with Vite `base` set to `/<repository_name>/`; `on-local-data-use-ai-app` publishes to Vercel with Vite `base` left at `/`, keeps runtime data in the user's browser, and routes AI processing through a minimal server API whose secret key exists only as a server environment variable.

`primary_implementation_agent` is chosen at initialization and is either `codex` or `claude-code`; no other value or alias is valid. The three Skills (`$initialize-project`, `$prepare-mvp`, `$review-mvp-spec`) always run in Codex. Whichever agent implements, the implementation session never issues its own final APPROVED, independent review runs in a separate session, and nothing is published while a BLOCKER remains.

## Working rules

- Deadline First: preserve the 24-hour publication deadline and three-hour human-work budget.
- Scope Before Code: agree on one smallest complete experience, exclusions, and acceptance criteria before implementation.
- No Product Decisions During Implementation: return unresolved product choices to specification.
- Reduce Scope, Not Quality: remove features, screens, advanced design, future extension, or automation—not lint, test, build, independent review, publication verification, or data-integrity protection.
- Evidence-Based Evolution: do not expand this Template without the same need recurring in multiple retrospectives.
- Do not add scope or features outside the selected Profile. Profiles guide specifications; they do not generate code.
- Record the reason and impact of every new production dependency in `docs/decision-log.md` before adding it.
- Use npm and run lint, test, and build. Independent specification and code review and live publication verification are mandatory. `docs/quality-gates.md` lists the mandatory gates.
- Run AgentShield (`npx -y ecc-agentshield@1.4.0 scan --path .`) exactly once, after independent review approval and before production publication. Never use `--fix`, and never add it as a dependency.
- Do not install the full ECC plugin, vendor `frontend-patterns`, or add hooks, MCP servers, memory, orchestrators, state-management libraries, UI frameworks, server databases, or authentication to this Template.
- Separate release-blocking `BLOCKER` findings from non-blocking `FOLLOW_UP` work. Do not implement unapproved follow-ups in a blocker fix.
- Keep monthly fixed cost at or below the recorded ceiling. Never commit secrets, credentials, personal configuration, or personal email addresses.
- For a minor technical choice not covered by the sources, choose the smallest reversible option and record it in `docs/decision-log.md`. Stop for any material product, scope, cost, data, publication, or security decision.
