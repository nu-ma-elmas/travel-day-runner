# Blocker Fix Goal (Goal 2)

## Executor
Run this Goal with the recorded `primary_implementation_agent`, in a session separate from the independent review that produced the findings. Run it only when the independent review reported at least one BLOCKER.

## Sources of truth
Use the approved specification and plan plus the named independent review. The review defines the blocker; it does not authorize follow-ups.

## Purpose and target
Fix only the explicitly listed BLOCKER findings and update directly affected tests or status evidence.

## Exclusions and constraints
Do not address FOLLOW_UP items, redesign the product, expand scope, publish, run AgentShield, push, merge, or weaken gates. Do not silently reinterpret a blocker that requires a product decision. Do not change the primary implementation agent.

## Verification and completion
Reproduce each blocker where possible, add or update regression coverage, and run all relevant checks plus final lint, test, build, validation, and `git diff --check`. Completion requires every named blocker to have concrete evidence of correction.

## Stop and commit conditions
Stop for ambiguous findings, source conflicts, or required product decisions. Commit a focused fix only after `git diff --cached --check` and successful gates.

## Report
Map each blocker to cause, changes, regression evidence, commit, gate results, untouched follow-ups, tree state, and the separate resolution review required next.
