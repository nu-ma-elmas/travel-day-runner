# Blocker Resolution Review

## Sources of truth
Use the original independent review, approved product sources, and the blocker-fix diff/commit.

## Purpose and target
Independently verify that every original BLOCKER is resolved without regression or unauthorized scope.

## Exclusions and constraints
Do not edit, automatically fix, reconsider unrelated follow-ups, publish, push, or merge. New genuine release blockers may be reported separately.

## Verification and completion
Re-run reproductions, regression tests, and all affected gates. Completion requires an evidence-backed `RESOLVED` or `UNRESOLVED` result per original blocker and an overall verdict.

## Stop and commit conditions
Stop if the reviewed commit or blocker set cannot be identified. Make no commit.

## Report
List reviewed SHAs, per-blocker evidence, regressions, new blockers, gate results, `Ready to merge: YES|NO`, and next action.
