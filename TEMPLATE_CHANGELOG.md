# Template Changelog

## Unreleased

- Separates Template-maintenance tests from initialized projects. Template-only tests and their fixture move to `tests/template/`, `$initialize-project` deletes exactly those four paths, and `src/App.test.tsx` becomes a placeholder-independent minimal App Shell test that survives initialization.
- Adds an initialization regression test for the `on-local-data-use-ai-app` / `claude-code` representative configuration that runs `npm run test`, `npm run build`, and `npm run template:validate -- --mode initialized` inside a temporary initialized fixture.
- Makes `scripts/validate-template.mjs` require the Template-maintenance tests in `template` mode and forbid them in `initialized` mode.

- Adds the `on-local-data-use-ai-app` Profile: browser-local data as the source of truth, AI processing through a minimal server API, secret keys only in server environment variables, and Vercel deployment with Vite `base` at `/`.
- Adds `deploy-templates/vercel.json.template` so the Template ships no active deployment configuration for any Profile; initialization activates exactly one and removes both templates.
- Adds `primary_implementation_agent` as a required initialization input, allowing `codex` or `claude-code`. The three Codex Skills are unchanged and still run in Codex.
- Adds `CLAUDE.md` with the source-of-truth order, implementation principles, and the project-local ECC `frontend-patterns` usage contract. The ECC plugin and `frontend-patterns` itself are not vendored.
- Adds `docs/quality-gates.md` consolidating the mandatory gates and the AgentShield contract (`ecc-agentshield@1.4.0`, one run after independent review approval and before publication, never `--fix`).
- Localizes `README.md` guidance in Japanese while keeping identifiers, commands, file names, and placeholders in English.
- Makes `scripts/validate-template.mjs` Profile-aware in both `template` and `initialized` modes and extends the test suite accordingly.
- Separates the flow into Goal 1 (implementation), independent review, Goal 2 (blocker fix), and Goal 3 (publication with AgentShield and Profile-specific deployment).
- `static-basic` and `daily-local-app` behavior is unchanged: GitHub Pages, active Pages workflow, and Vite `base` of `/<repository_name>/`.

## V1

- Based only on the reusable success factors demonstrated by Case Study 001.
- Supports the demonstrated Vite Static stack; other frameworks remain unproven.
- Adds `static-basic` and `daily-local-app` as documentation Profiles, without code generation.
- Excludes backend services, databases, authentication, and Next.js.
- Future changes require repeated evidence across multiple uses, recorded in retrospectives.
