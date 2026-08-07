# Profile: daily-local-app

Use for a static, single-device app whose approved experience includes one local daily item or action and small local history. Do not use when server authority, authentication, cross-device sync, shared records, secret keys, guaranteed backup, or externally authoritative time is required.

Before implementation, decide whether localStorage is truly required. If it is, specify the key, an explicit schema version, field-level validation on read, safe recovery from malformed or unknown data, and behavior when reads or writes fail. Never silently treat corrupt data as valid. State that browser-data deletion removes history and that devices do not synchronize.

Define the user-facing timezone and day boundary as product decisions before coding. Define same-day idempotency so repeating an action cannot duplicate or unintentionally overwrite a record, and ensure aggregates count a logical record only once. Specify the minimal metric, exact formula, and zero-record display; this Profile supplies no defaults or code.

Required tests cover both sides of the date boundary, selection rules, valid and invalid stored data, schema mismatch, recovery, same-day repetition, duplicate prevention, aggregate zero and nonzero cases, and storage failure. Exclude server backup, accounts, sync, background jobs, notifications, date libraries by default, and speculative analytics.
