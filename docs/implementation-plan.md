# Implementation Plan

Status: `MVP_SPEC_APPROVED`

Stage 3 Attempt 1 is `FAIL`, and its reviews remain `BLOCKED` as history. Retry 1 is `IN_PROGRESS`. The separate `$review-mvp-spec` session recorded `APPROVED` and `Ready to implement: YES` in `docs/mvp-spec-review-3.md` (BLOCKER 0, FOLLOW_UP 1). Under Decision MVP-013's human-authorized process deviation, the Retry 1 implementation was started before that independent specification review; this ordering deviation is not the standard Template flow and is preserved in reporting. The remaining release path is the independent Merge Readiness Review, whose latest result is `BLOCKED` (see `docs/status.md`), then one AgentShield scan, GitHub Pages publication, and Production smartphone Human Verification.

## Milestone 1: Validated domain and approved seed

- Target areas: itinerary types/schema, exact nine-item `itinerary.json`, pure time parsing, NOW/NEXT/CRITICAL selectors, and focused tests.
- Completion conditions: the formal seed validates; Asia/Tokyo normalization is device-timezone independent; schedule order is `startTime` ascending then persisted `items` array index ascending; Critical boundaries, all-active ordering, item-009 `criticalTime`, and valid/invalid `?now=` match AC-03 through AC-11, AC-15 through AC-16, and AC-21 through AC-24.
- Verification: focused unit tests, then `npm run test`.
- Out of scope: UI, IndexedDB, editing, maps, note interaction, Figma, and itinerary generation.
- Stop conditions: ambiguity or mismatch in seed, timezone, selector semantics, or the fixed ordering contracts.

## Milestone 2: Idempotent IndexedDB v1 persistence

- Target areas: DB open/upgrade, `itineraries` aggregate read/write, seed-on-absence initialization, completion persistence, and repository tests.
- Completion conditions: DB `travel-day-runner` version 1 creates one `itineraries` store with keyPath `id` and no indexes; existing records are never seeded over; repeated initialization and completion writes do not duplicate logical records; completion/undo survives reload; read/schema/storage failures remain non-destructive and observable.
- Verification: automated new/existing/corrupt/missing-store/unsupported-version/read-write-failure, idempotency, completion, undo, and reload tests; `npm run test`.
- Out of scope: editing persistence, reset, repair, migration, sync, history, and backup.
- Stop conditions: version 2+, migration, silent repair, or an unapproved storage dependency becomes necessary.

## Milestone 3: One-page smartphone-first experience

- Target areas: page shell, trip header, all Active CRITICAL entries, NOW, NEXT, chronological Timeline, completion/undo controls, loading/read-error/all-complete states, responsive CSS, and component tests.
- Completion conditions: the Smallest Complete Experience and AC-03 through AC-13, AC-17 through AC-19, and AC-22 through AC-26 are observable; completion and undo persist and recalculate; failed writes are not shown as successful; semantic controls work; small screens do not scroll horizontally; meaning is not conveyed by color alone.
- Verification: component/repository integration tests, keyboard checks, viewport/manual checks, `npm run lint`, `npm run test`, and `npm run build`.
- Out of scope: editing/modal/bottom sheet, field editing, save/cancel, Maps, note collapse/expand, Figma, Obsidian verification, and real-trip verification.
- Stop conditions: persistence can be misrepresented as successful, or the current action cannot be understood within seconds.

## Milestone 4: Mandatory local gates and independent code review

- Completion conditions: every MVP AC with automated evidence passes and no app behavior exceeds the reviewed scope.
- Verification, in order: `npm ci`, `npm run lint`, `npm run test`, `npm run build`, `git diff --check`, stage後の`git diff --cached --check`, and local primary-flow/responsive checks. Figma comparison is non-applicable because this reduced specification names no Figma artifact; every other Mandatory Gate remains required.
- Required external gate: independent Merge Readiness Review in a separate session. The implementation session does not approve itself, run AgentShield, or publish.
- Stop conditions: any gate failure, review BLOCKER, or material product/specification decision.

## Milestone 5: Security gate, GitHub Pages publication, and Production smartphone Human Verification

- Preconditions: independent code review is `APPROVED` and no BLOCKER remains.
- Completion conditions: run `npx -y ecc-agentshield@1.4.0 scan --path .` exactly once without `--fix`; publish to GitHub Pages at `/travel-day-runner/`; verify `https://nu-ma-elmas.github.io/travel-day-runner/`; smoke-test assets/base path; complete the production smartphone Human Verification declared in AC-19 and AC-20 before Retry 1 formal deadline `2026-08-09T09:32:00+09:00`.
- Stop conditions: AgentShield release blocker, workflow/live-asset failure, persistence failure, Human Verification failure, or deadline breach.

## Deadline decision

- Stage 3 Attempt 1 is permanently recorded as `FAIL` against its unchanged formal deadline `2026-08-08T10:47:12+09:00` (`2026-08-08T01:47:12+00:00`).
- Retry 1 starts at `2026-08-08T09:32:00+09:00` and has the independent formal deadline `2026-08-09T09:32:00+09:00` in `Asia/Tokyo`; this is not an Attempt 1 deadline extension.
- If the Retry 1 independent specification review determines that the remaining time cannot cover implementation and every Mandatory Gate, record Stage 3 Retry 1 as `FAIL`; do not extend its deadline or reinterpret Attempt 1.

## Final implementation constraints

- The only approved future production dependency is Zod, recorded in `docs/decision-log.md`; implementation records its exact installed version before adding it.
- Preserve `daily-local-app`, `claude-code`, GitHub Pages, `/travel-day-runner/`, fixed cost 0, all named ordering/Critical/IndexedDB contracts, and all Mandatory Gates.
- Post-MVP features stay excluded. Any new product, data, dependency, cost, security, or publication decision returns to specification.
