---
name: initialize-project
description: Initialize a repository created from this Template without making product decisions or implementing product features.
---

# Initialize project

Use this Skill only once, immediately after creating a GitHub repository from the Template. Run it in Codex regardless of the selected `primary_implementation_agent`. Follow `docs/template-spec.md` sections 9–13 exactly.

## Inputs

Require `app_name`, `app_description`, `selected_profile`, and `primary_implementation_agent`. Accept optional `deadline_at` and `app_slug`.

- Trim `app_name`; require 1–80 characters and reject line breaks.
- Trim `app_description`; require 1–200 characters and one paragraph.
- Permit only `static-basic`, `daily-local-app`, or `on-local-data-use-ai-app` for `selected_profile`.
- Permit only `codex` or `claude-code` for `primary_implementation_agent`. Never normalize case, aliases, or near matches; stop on any other value.
- If supplied, require `deadline_at` to be an ISO 8601 instant with an explicit timezone offset, later than `initialized_at`, and no more than 24 hours later.
- If supplied, require `app_slug` to match `^[a-z0-9]+(?:-[a-z0-9]+)*$`. Never normalize it.

## Preconditions and derivation

Before changing files, confirm this is a Git repository, the working tree is clean, initialization placeholders remain, no active Pages workflow and no root `vercel.json` exist, both deployment templates exist (`.github/workflow-templates/deploy-pages.yml.template` and `deploy-templates/vercel.json.template`), and the Template-maintenance tests under `tests/template/` are still present. Save the current HEAD as `pre_initialization_head`.

Read `origin`; accept only `https://github.com/<owner>/<repository>.git`, the same URL without `.git`, or `git@github.com:<owner>/<repository>.git`. Derive `github_owner` and `repository_name`, removing only the final `.git`. Stop without changes for a missing, non-GitHub, ambiguous, or unparseable origin. Never accept manual owner or repository overrides. For a GitHub Pages Profile, stop for a User/Organization Pages repository named `<owner>.github.io`.

Set `initialized_at` once as a timezone-bearing ISO 8601 value. If deadline is omitted, set it to exactly 24 hours later and record derivation `default`; otherwise record `explicit`. Prefer explicit `app_slug`; otherwise validate and use `repository_name` unchanged, recording derivation `explicit` or `repository_name`. Set `human_work_budget_hours` to `3` and `max_monthly_fixed_cost_jpy` to `0`.

## Mutations, in order

1. Replace only the allowed tokens in these project-facing files: all five tokens in `README.md` and `docs/decision-log.md`; `__APP_NAME__` in `index.html`; `__APP_NAME__` and `__APP_DESCRIPTION__` in `src/App.tsx`; and all except `__APP_DESCRIPTION__` in `docs/status.md`.
2. Parse `package.json`, set `name` to `app_slug`, and write valid formatted JSON.
3. Synchronize `package-lock.json` with `npm install --package-lock-only`; do not hand-edit the lockfile.
4. Set Vite `base` by Profile: `/<repository_name>/` for `static-basic` and `daily-local-app`; leave it `/` for `on-local-data-use-ai-app`.
5. Activate exactly the deployment configuration for the selected Profile, then delete both templates.
   - `static-basic` / `daily-local-app`: create `.github/workflows/deploy-pages.yml` from the Pages template. Do not create `vercel.json`.
   - `on-local-data-use-ai-app`: create root `vercel.json` from the Vercel template. Do not create any active Pages workflow, and do not leave the Pages workflow template in the repository.
6. Delete the Template-maintenance-only tests, which assume uninitialized placeholders and both deployment templates. Delete exactly these four paths and nothing else:
   - `tests/template/initialize-project.test.ts`
   - `tests/template/validate-template.test.ts`
   - `tests/template/app-shell-placeholders.test.tsx`
   - `tests/template/fixtures/template-fixture.ts`

   Then remove `tests/template/fixtures`, `tests/template`, and `tests`, in that order and only while each is already empty, so any app-specific test added later under `tests/` survives. Never delete by directory glob, by file-name pattern, or by extension.

   Keep `scripts/validate-template.mjs` and `scripts/validate-template.d.ts` so `npm run template:validate -- --mode initialized` stays runnable, and keep `vitest.config.ts`, `src/test/setup.ts`, and `src/App.test.tsx` so `npm run test` still runs the minimal App Shell test. Do not change the `test` script and never add `--passWithNoTests`.
7. Structurally fill the Initialization Decisions section of `docs/decision-log.md` with every input and derived value, including `selected_profile`, `primary_implementation_agent`, and both derivation methods.
8. Structurally fill the Generated Project Status section of `docs/status.md`; set status to `INITIALIZED_AWAITING_MVP_SPEC`, record `selected_profile` and `primary_implementation_agent` with exactly the same values recorded in the decision log, record every constraint and validation result, and set the next step to `$prepare-mvp`.
9. Keep `docs/mvp-spec.md` at `NOT_PREPARED`.

Do not implement app features, local storage, date handling, Profile behavior, or MVP requirements. For `on-local-data-use-ai-app`, do not create a server API, endpoint path, environment variable name, secret value, or AI integration code; those belong to the approved MVP specification's implementation. Do not push, publish, merge, or edit product scope. Do not run AgentShield.

## Gates and commit

Run, in order: `npm ci`, `npm run lint`, `npm run test`, `npm run build`, `npm run template:validate -- --mode initialized`, and `git diff --check`. Inspect the diff. If any step fails, do not commit; restore safely when possible or report all partial changes without calling initialization complete.

After all gates pass, stage only initialization files, run `git diff --cached --check`, and create exactly one commit named `chore: initialize project for <app_slug>`. Confirm it is directly after `pre_initialization_head` and the tree is clean. Never push.

Report inputs, derived values, `selected_profile`, `primary_implementation_agent`, both budgets, pre-initialization HEAD, commit SHA, changed files, every gate, tree state, and `$prepare-mvp` as the next step. A second run must stop before changes.
