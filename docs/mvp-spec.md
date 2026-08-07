# MVP Specification

Status: `NOT_PREPARED`

`$prepare-mvp` replaces the prompts below only after initialization and a complete brainstorming decision bundle. No implementation may start while this status remains.

## Outcome and constraints

- User:
- Problem:
- Deadline:
- Smallest complete experience:
- Fixed-cost ceiling:
- Selected Profile and fit:

## Scope

- Required capabilities:
- Explicit exclusions:
- Screens and states:
- Primary flow:

## Data and persistence

- Source of truth:
- Data shape and validation:
- Persistence and failure behavior:
- Boundary conditions:

## Local data and AI boundary (`on-local-data-use-ai-app` only)

Delete this section for other Profiles.

- Chosen browser storage (`localStorage` or IndexedDB) and why:
- Key or object store, schema version, read validation, corruption recovery:
- Server API responsibility (minimum required for AI processing):
- Environment variable holding the secret key:
- Request method, maximum request size, content type, timeout, rate limit:
- AI failure behavior (retry, user-visible error, or manual-input fallback):
- Confirmation that no user data reaches a server database and that no image, user record, or AI response is persisted on the server:

## Experience quality

- Semantic structure and keyboard behavior:
- Responsive behavior:
- User-visible errors and recovery:

## Publication

- Route and expected URL:
- Manual confirmation:

## Acceptance criteria

For each criterion, state the observable result and its automated test, command, or explicit manual check.

## Conditional reviews

- Required reviews and release-blocking rules:

## Stop conditions

- Missing or conflicting product decisions:
- Cost, scope, data, or publication conditions requiring specification revision:
