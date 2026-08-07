# Deadline-Driven Lightweight SDD

## Purpose

Publish one small but complete MVP within 24 hours while limiting human work to three hours. AI coding agents accelerate execution; humans retain product decisions and approval. Codex runs Template initialization and specification preparation; the implementation agent is chosen at initialization as `codex` or `claude-code`.

## Five principles

1. **Deadline First:** optimize the critical path from start to verified publication.
2. **Scope Before Code:** settle the smallest complete experience, exclusions, and acceptance criteria first.
3. **No Product Decisions During Implementation:** stop and return to specification when a material choice remains.
4. **Reduce Scope, Not Quality:** remove capabilities, never the gates that establish correctness and publishability.
5. **Evidence-Based Evolution:** change the shared Template only for needs demonstrated repeatedly.

## Standard flow

Initialize the repository; brainstorm the decision bundle; prepare the MVP specification and plan; obtain independent Implementation Ready Review approval; run Goal 1 to implement milestones; run the independent Merge Readiness Review in a separate session; run Goal 2 to fix blockers and separately verify them; conduct any predeclared conditional review; run Goal 3 to scan with AgentShield once, publish, and verify the live app; then record a retrospective.

Goal 1 never includes AgentShield or production publication. The implementation session never approves itself.

## Mandatory gates

Every implementation passes `npm ci`, lint, automated tests, TypeScript and production build, repository validation, and diff checks; `docs/quality-gates.md` is the consolidated reference. Independent specification review, independent code review, one AgentShield scan before publication, and verification of the deployed URL are mandatory. Data-bearing apps also test validation, corruption recovery, idempotency, and failure behavior defined by their specification. Apps using the AI Profile additionally prove that the secret key never reaches the client.

## Conditional review

The MVP specification must identify whether specialized content, accessibility, security, privacy, or domain review is necessary, who or what performs it, what artifact is reviewed, and what blocks release. Do not create a standing process for a condition that does not apply.

## Scope reduction

Cut optional features, additional screens and states, advanced styling, future abstractions, and automation. Preserve the one complete experience, observable error handling, accessibility baseline, data integrity, all quality gates, independent review, and live publication confirmation.

## Success and evolution

Success means the approved experience works at the real public URL — GitHub Pages or Vercel, depending on the selected Profile — within the deadline, within fixed-cost and human-work budgets, with every gate recorded. A Template change requires recurring evidence in multiple retrospectives, a clear reduction in future critical-path risk, and no disproportionate maintenance or gate cost.
