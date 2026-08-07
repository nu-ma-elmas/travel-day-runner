# Merge Readiness Review (Independent Review)

## Executor
Run in a session separate from the implementation session, whatever the recorded `primary_implementation_agent` is. Using the same product's agent is acceptable only with a separate session. The implementation session must never issue its own final APPROVED.

## Sources of truth
Review the approved MVP specification, implementation plan, decision log, status, selected Profile, acceptance criteria, and complete branch diff.

## Purpose and target
Independently determine whether the implemented branch is safe and complete to merge; inspect application, tests, configuration, workflow, and documentation.

## Exclusions and constraints
Do not edit files, fix findings, broaden scope, publish, push, or merge. Separate release-blocking defects from optional improvement.

## Verification and completion
Run the documented gates and targeted checks. Review correctness, acceptance criteria, accessibility, responsive behavior, data integrity, dependency/cost constraints, security, and deployment readiness for the selected Profile — GitHub Pages for `static-basic` and `daily-local-app`, Vercel for `on-local-data-use-ai-app`. For the AI Profile, verify that no secret value reaches the client bundle, HTML, logs, or exported data, that the server API stays minimal and persists nothing, and that the fixed request contract and AI failure behavior are implemented. Complete with `APPROVED` or `BLOCKED` and evidence. Do not run AgentShield here; it belongs to the Publication Goal.

## Stop and commit conditions
Stop and report if the branch or source-of-truth revision is ambiguous. Make no commit.

## Report
Give verdict, reviewed commits, commands/results, numbered `BLOCKER` and `FOLLOW_UP` items with file evidence, `Ready to merge: YES|NO`, and required next action. Return only BLOCKER items to the Blocker Fix Goal; follow-ups alone never block publication.
