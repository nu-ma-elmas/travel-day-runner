# Profile: static-basic

Use for a static app with one or a few screens whose smallest complete experience uses input, calculation, and display with temporary React state. Do not use when the product needs a server, database, authentication, cross-device sync, secret API key, mandatory durable history, or complex routing.

Prefer one screen; add a small number only when the approved experience cannot remain coherent otherwise. Keep state local and minimal. Persistent storage is not required and must not be added without an explicit product decision. This Profile documents questions and constraints; it never generates or composes implementation code.

Required tests cover the primary operation, input boundaries, empty and error states that exist, keyboard operation, and behavior at narrow widths. Publication uses Vite static output on GitHub Project Pages. Exclude backend services, auth, database, syncing, router, state library, analytics, PWA, and speculative extension.

Example acceptance criteria: a user can complete the primary flow using only a keyboard; invalid input produces a textual message; an empty state explains the next action; content does not overflow at 320 CSS pixels; a reload resets temporary state as disclosed.

Deadline risks include extra screens, elaborate visual polish, durable storage, imported content pipelines, and multiple alternate flows. Reduce those features before weakening quality gates.
