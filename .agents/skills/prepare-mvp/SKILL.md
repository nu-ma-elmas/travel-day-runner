---
name: prepare-mvp
description: Convert an approved brainstorming decision bundle into implementation-ready MVP specification documents without changing code.
---

# Prepare MVP

Read `docs/method.md`, the selected Profile, Initialization Decisions, and the complete decision bundle supplied by the user. Edit only `docs/mvp-spec.md`, `docs/implementation-plan.md`, `docs/decision-log.md`, and the Generated Project Status section of `docs/status.md`.

Run this Skill in Codex regardless of the recorded `primary_implementation_agent`.

Confirm explicitly: user, problem, deadline, one smallest complete experience, required features, exclusions, screens and states, data source of truth, persistence, publication route, fixed cost, boundary conditions, acceptance criteria, validation commands, stop conditions, and any conditional content/security/accessibility review. Map each acceptance criterion to an automated test, command, or explicit manual check. Preserve initialization decisions, including `selected_profile` and `primary_implementation_agent`.

When `selected_profile` is `on-local-data-use-ai-app`, additionally settle: exactly one browser storage mechanism (`localStorage` for small JSON only, or IndexedDB for multiple records, structured data, or image blobs); the key or object store name, schema version, read validation, and corruption recovery; the server API's single responsibility and its request method, maximum request size, content type, timeout, and rate limit; the environment variable name holding the secret key; the retry policy, user-visible error, or manual-input fallback when AI processing fails; and explicit confirmation that no user data is stored in a server database and that no image, user record, or AI response is persisted on the server.

Do not alter app code, packages, dependencies, Actions, or Template-development status. Do not invent missing product decisions, begin implementation, or approve your own work. If a material choice is missing or conflicting, record the gap and stop with status `MVP_SPEC_BLOCKED`. When complete, set project status to `MVP_SPEC_AWAITING_REVIEW`, specification review to `NOT_RUN`, and next step to a separate `$review-mvp-spec` session. Run `git diff --check` and report edited files, decisions captured, unresolved blockers, and review readiness.
