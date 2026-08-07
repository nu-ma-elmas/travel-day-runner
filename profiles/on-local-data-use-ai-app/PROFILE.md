# Profile: on-local-data-use-ai-app

Use for a browser app whose runtime data stays in the user's browser and whose only server responsibility is an AI call that requires a secret key. Do not use when the product needs a server database, authentication, multiple users, cross-device sync, a backend-centric business system, queues, batch jobs, a long-running server, paid infrastructure, or AI agent orchestration. Those needs are outside this Template; choose another foundation instead of extending this Profile during the deadline.

## Frontend

Keep Vite, React, and TypeScript, and keep the Template App Shell. Do not switch to another frontend framework. Deployment output stays the Vite production build in `dist`.

## Local data

The source of truth for runtime data is the user's browser. Decide exactly one storage mechanism in the approved MVP specification: `localStorage` is permitted only for small JSON, and IndexedDB is permitted when the app handles multiple records, structured data, or image blobs. Never store user data in a server database. Because data is device-local, state that browser-data deletion removes it and that devices do not synchronize.

Whichever mechanism is chosen, specify the key or object store name, an explicit schema version, field-level validation on read, safe recovery from malformed or unknown data, and behavior when reads or writes fail. Never silently treat corrupt data as valid.

## AI boundary

The browser never uses a secret API key directly. All AI processing goes through a server API, and the key exists only as a server environment variable. The key must never appear in the client bundle, HTML, logs, or exported data. Keep the server API limited to the minimum responsibility required for AI processing, and never persist images, user records, or AI responses on the server.

Fix these in the approved MVP specification before implementation: request method, maximum request size, content type, timeout, and rate limit. Also define what happens when AI processing fails — retry policy, the user-visible error, or a manual-input fallback. The environment variable name, endpoint path, and provider are product decisions recorded in the MVP specification; this Profile supplies no defaults and no code.

## Publication

Deployment targets Vercel within a ¥0 monthly fixed cost, using a configuration that works on the Vercel free tier. Vite `base` stays `/`; the GitHub Pages form `/<repository_name>/` must not be used with this Profile. Use only the minimal Vercel configuration generated at initialization and do not add Vercel-specific dependencies.

## Required tests

Cover the primary flow, stored data that is valid, invalid, and schema-mismatched, recovery from corruption, the client-side request boundary the specification fixes, AI failure handling including timeout and error display, and any manual-input fallback. Prove by test or explicit check that no secret value reaches the client bundle.

## Deadline risks

Extra screens, richer AI prompt engineering, streaming responses, multi-step agent behavior, server-side persistence, and speculative provider abstraction all threaten the deadline. Reduce those before weakening any quality gate.
