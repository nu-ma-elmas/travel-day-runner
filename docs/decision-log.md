# Decision Log

## Initialization Decisions

This machine-readable list is filled by `$initialize-project` and must remain distinct from later product decisions.

- app_name: `Travel Day Runner`
- app_slug: `travel-day-runner`
- app_description: `すでに作成済みの1日旅行計画を、旅行当日に迷わず実行するためのスマートフォン向けWebアプリ。`
- github_owner: `nu-ma-elmas`
- repository_name: `travel-day-runner`
- selected_profile: `daily-local-app`
- primary_implementation_agent: `claude-code`
- initialized_at: `2026-08-07T01:47:12+00:00`
- deadline_at: `2026-08-08T01:47:12+00:00`
- deadline_derivation: `default`
- slug_derivation: `explicit`
- human_work_budget_hours: `3`
- max_monthly_fixed_cost_jpy: `0`

## Product Decisions

For each approved decision, append an entry. Do not rewrite initialization history.

Record every new production dependency here before adding it. If this project adopts ECC `frontend-patterns` as a single project-local Skill under `primary_implementation_agent: claude-code`, record its project-local path, source, revision, and adoption timestamp as a decision here; see `CLAUDE.md` for the usage contract.

### Decision MVP-001: Single-trip execution experience

- Status: `APPROVED_INPUT`
- Date: `2026-08-07`
- Decision: Build one smartphone-first screen for executing the existing 2026-08-09 Chichibu itinerary, centered on textual NOW, NEXT, and independently evaluated CRITICAL states, with completion/undo and IndexedDB persistence.
- Reason and evidence: The supplied decision bundle identifies rapid in-trip action selection as the complete user outcome.
- Alternatives rejected: itinerary creation, multi-trip/day management, runtime Google Docs integration, navigation/GPS, backend, accounts, AI, notifications, and other listed exclusions.
- Consequences and affected acceptance criteria: AC-03 through AC-13 and AC-18 through AC-19. Editing, Maps, and note interaction are Post-MVP.

### Decision MVP-002: Local runtime data and explicit persistence

- Status: `APPROVED_INPUT`
- Date: `2026-08-07`
- Decision: Use IndexedDB database `travel-day-runner`, version `1`, object store `itineraries`, keyPath `id`, no indexes, and one complete Itinerary aggregate per record. Seed the absent target ID once from validated bundled JSON, then use IndexedDB as the single-device runtime source of truth. Persist completion toggles immediately; never silently repair, delete, reseed over, or overwrite invalid/non-empty data.
- Reason and evidence: The app has structured itinerary records, no server authority, and must retain same-device completed state across reloads.
- Alternatives rejected: runtime Google Docs, server database, editing persistence, and seed overwrite.
- Consequences and affected acceptance criteria: AC-02, AC-12 through AC-14, and AC-17. Browser data deletion loses completion state; there is no backup, sync, migration, reset, or repair UI.

### Decision MVP-003: Zod boundary validation dependency

- Status: `APPROVED_FOR_IMPLEMENTATION_AFTER_SPEC_REVIEW`
- Date: `2026-08-07`
- Decision: Add Zod as the sole approved new production dependency after independent specification approval, for field-level validation of bundled seed and IndexedDB reads. Record the exact installed version when added.
- Reason and evidence: The supplied bundle explicitly selects Zod for untrusted persistence boundaries.
- Alternatives rejected: trusting JSON/type assertions without runtime validation.
- Consequences and affected acceptance criteria: Adds package maintenance but no fixed monetary cost; supports AC-02 and AC-17. No dependency is added during specification preparation.

### Decision MVP-004: Time selection semantics

- Status: `APPROVED_INPUT`
- Date: `2026-08-07`
- Decision: Interpret itinerary wall-clock values in `Asia/Tokyo`, normalize with UTC+09:00 independently of device timezone, use earliest started incomplete item as NOW, next incomplete item as NEXT, never auto-complete, evaluate CRITICAL at `criticalTime ?? startTime`, and accept only exact valid `YYYY-MM-DDTHH:mm` as a JST `?now=` verification hook.
- Reason and evidence: These rules are explicitly supplied and map to observable travel-day behavior.
- Alternatives rejected: end-time selection, automatic skipping, and critical forcibly replacing NOW.
- Consequences and affected acceptance criteria: AC-03 through AC-11 and AC-15 through AC-16. Critical tests cover 31/30/1 minutes before, exact time, and overdue behavior.

### Decision MVP-005: GitHub Pages publication

- Status: `APPROVED_INPUT`
- Date: `2026-08-07`
- Decision: Preserve `daily-local-app`; publish via GitHub Pages at base `/travel-day-runner/`, expected URL `https://nu-ma-elmas.github.io/travel-day-runner/`. Vercel is excluded.
- Reason and evidence: This matches the initialized Profile, active workflow, and Vite base.
- Alternatives rejected: Vercel and Profile change.
- Consequences and affected acceptance criteria: Governs AC-20 and the publication milestone.

### Decision MVP-006: Formal deadline

- Status: `APPROVED_INPUT`
- Date: `2026-08-07`
- Decision: Preserve the initialized deadline `2026-08-08T01:47:12+00:00`, equivalent to `2026-08-08T10:47:12+09:00`; discard the former 10:50 JST target. Publication, mandatory gates, and Human Verification must finish before it.
- Reason and evidence: The initialization deadline is the authoritative 24-hour constraint.
- Alternatives rejected: extension to or rounding at 10:50 JST.
- Consequences and affected acceptance criteria: Governs AC-01, AC-20, and publication stop conditions.

### Decision MVP-007: Authoritative nine-item seed and criticalTime

- Status: `APPROVED_INPUT`
- Date: `2026-08-07`
- Decision: Use the complete nine-item JSON recorded in `docs/mvp-spec.md` as the bundled seed. Do not create a separate 20:00 item. Add optional `criticalTime`; CRITICAL uses `criticalTime ?? startTime`, while NOW/NEXT always uses `startTime`.
- Reason and evidence: The user supplied the complete MVP seed derived from the named Google Doc and explicitly consolidated the absolute return deadline into item-009.
- Alternatives rejected: runtime Docs access, an independent 20:00 pseudo-item, and using criticalTime for NOW/NEXT.
- Consequences and affected acceptance criteria: AC-02, AC-04, and AC-06 through AC-11.

### Decision MVP-008: Post-MVP verification boundaries

- Status: `APPROVED_INPUT`
- Date: `2026-08-07`
- Decision: Move all Figma creation, Obsidian Read/Use/Write-back verification, and the actual 2026-08-09 trip Real-world Verification to Post-MVP. None is an implementation prerequisite or release requirement. Production smartphone Human Verification remains mandatory.
- Reason and evidence: The formal deadline leaves insufficient time for the prior scope and all Mandatory Gates; Deadline First requires cutting optional work while preserving product completeness and quality.
- Alternatives rejected: extending the formal deadline, keeping lightweight Figma as a prerequisite, or treating Obsidian/real-trip verification as an MVP release blocker.
- Consequences and affected acceptance criteria: No MVP AC covers Figma, Obsidian, or the real trip; production smartphone Human Verification remains release-blocking under AC-19 and AC-20.

### Decision MVP-009: Deterministic schedule order for equal startTime

- Status: `APPROVED_INPUT`
- Date: `2026-08-07`
- Decision: Define schedule order as `startTime` ascending, then the current persisted `items` array index ascending when `startTime` is equal. NOW is the first started incomplete item in that order; NEXT is the first later incomplete item in that order, including an item with the same `startTime`. Before the trip, NEXT is the first incomplete item in that order. This applies to any same-time items present in the Seed or test fixtures; MVP does not create same-time items through editing.
- Reason and evidence: Human judgment resolved BLOCKER 1 from `docs/mvp-spec-review.md`; the deterministic contract remains valid independently of editing.
- Alternatives rejected: adding `order` / `sortOrder`, adding reordering, rejecting equal times, or tie-breaking with `endTime`, title, id, or other fields.
- Consequences and affected acceptance criteria: AC-04 and AC-21 through AC-22. Completing the first same-time item advances the next same-time incomplete item to NOW.

### Decision MVP-010: Display every Active Critical

- Status: `APPROVED_INPUT`
- Date: `2026-08-07`
- Decision: Keep `criticalDeadline = criticalTime ?? startTime`; an Active Critical is critical, incomplete, and at or after 30 minutes before its deadline. Display every Active Critical in the CRITICAL region, ordered by deadline ascending and then current `items` array index ascending. Completing one removes only that entry. Before, exact, and overdue deadline states remain distinct.
- Reason and evidence: Human judgment resolved BLOCKER 2 from `docs/mvp-spec-review.md`; an overdue earlier Critical must not hide a later active deadline.
- Alternatives rejected: selecting one Critical, hiding later Critical entries behind overdue entries, or adding a Critical priority field.
- Consequences and affected acceptance criteria: AC-06 through AC-11 and AC-23 through AC-25. CRITICAL remains independent and does not force NOW/NEXT changes.

### Decision MVP-011: Deadline-driven MVP scope reduction

- Status: `APPROVED_INPUT`
- Date: `2026-08-08`
- Decision: Preserve the formal deadline `2026-08-08T10:47:12+09:00` and reduce the MVP to the nine-item seeded, single-screen CRITICAL/NOW/NEXT Timeline with completion/undo persistence, fixed time contracts, GitHub Pages publication, and every Mandatory Gate. Move editing and its modal/fields/save/cancel/persistence, Google Maps launch, note collapse/expand, editing-created equal-time cases, Figma, Obsidian verification, and real-trip verification to Post-MVP.
- Reason and evidence: The independent review found that the prior scope plus all Mandatory Gates could not fit the remaining formal deadline. Deadline-Driven Lightweight SDD requires reducing optional scope instead of extending time or weakening quality.
- Alternatives rejected: deadline extension, removal of quality/review/security/publication/Human Verification gates, and partial editing behavior.
- Consequences and affected acceptance criteria: MVP ACs are reduced to AC-01 through AC-26 and retain seed initialization/non-overwrite, time boundaries, deterministic ordering, completion/undo persistence, read/write failure behavior, mobile usability, and publication. If a new independent review still finds the remaining time insufficient, record the DDL-SDD stage-three one-day MVP verification as `FAIL` without extending the deadline.

### Decision MVP-012: Record Attempt 1 FAIL and start independent Retry 1

- Status: `APPROVED_INPUT`
- Date: `2026-08-08`
- Decision: Permanently record DDL-SDD Stage 3, Travel Day Runner, Attempt 1 as `FAIL` against its unchanged formal deadline `2026-08-08T10:47:12+09:00`. Start the independent `Retry 1` experiment at `2026-08-08T09:32:00+09:00`, with formal deadline `2026-08-09T09:32:00+09:00`, timezone `Asia/Tokyo`, and result `IN_PROGRESS`. Retry 1 reuses the already prepared and ambiguity-resolved reduced specification but requires a new independent specification review before implementation.
- Reason and evidence: Attempt 1 spent its available time on specification preparation and independent review, leaving insufficient time to complete implementation, every Mandatory Gate, independent Code Review, AgentShield, GitHub Pages publication, and Production smartphone Human Verification. `docs/mvp-spec-review.md` records the initial blockers and `docs/mvp-spec-review-2.md` records the deadline-excess blocker after scope reduction.
- Alternatives rejected: extending or replacing the Attempt 1 deadline, converting Attempt 1 to PASS, weakening Mandatory Gates, restoring Post-MVP features, or self-approving Retry 1.
- Consequences and affected acceptance criteria: Attempt 1's initial review `BLOCKED`, blocker resolutions, deadline-driven review `BLOCKED`, scope reduction, re-review `BLOCKED`, and final `FAIL` remain traceable and unchanged. Retry 1 keeps the same AC-01 through AC-26 and frozen MVP/Post-MVP boundary; only attempt metadata, deadline, and review status change. Final reporting must separate `Stage 3 Attempt 1: FAIL` from `Stage 3 Retry 1: PASS / FAIL`.

### Decision MVP-013: Human-authorized Retry 1 implementation-order deviation

- Status: `APPROVED_INPUT`
- Date: `2026-08-08`
- Decision: The human user explicitly authorized starting the Retry 1 Claude Code MVP implementation before the Retry 1 independent specification review. This deviation changes the implementation start order only. It does not approve the specification, does not change any review status, and does not change scope, acceptance criteria, the formal deadline, or any Mandatory Gate.
- Reason and evidence: Recorded in `docs/travel-day-runner-retry-1.md` section 1 (`Process override`) as an explicit human decision, with the requirement that review status must not be falsified.
- Alternatives rejected: treating the Retry 1 specification review as `APPROVED`, setting `Ready to implement: YES` without a review, rewriting Attempt 1 history or the `BLOCKED` review artifacts, and treating this order as the normal Template flow.
- Consequences and affected acceptance criteria: The Retry 1 specification review stays `NOT_RUN` and `ready_to_implement` stays `NO`. AC-01 still requires the independent specification review, the independent Code Review, one AgentShield scan, and Production verification; none of them may be self-approved by the implementation session.

### Decision MVP-014: Zod 4.4.3 as the only added production dependency

- Status: `IMPLEMENTED`
- Date: `2026-08-08`
- Decision: Implement Decision MVP-003 by adding `zod` at the exact installed version `4.4.3` as the sole new production dependency. It validates the bundled seed and every IndexedDB read at the persistence boundary. No other production dependency and no new development dependency were added; the IndexedDB boundary is exercised in tests by an in-repository in-memory double under `src/test/`.
- Reason and evidence: `npm install zod` resolved `zod@4.4.3`, recorded in `package.json` and `package-lock.json`. `npm audit` reports one pre-existing high advisory in the transitive development package `nanoid`, unrelated to this addition.
- Alternatives rejected: a different validation library, hand-written validation without runtime checks, and adding an IndexedDB polyfill package for tests.
- Consequences and affected acceptance criteria: Adds package maintenance but no fixed monetary cost; supports AC-02, AC-17, and AC-26. Fixed cost remains 0 JPY.
