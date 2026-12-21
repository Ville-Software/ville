---
name: adapt-villeui-backend
description: Adapt Ville UI (@villeui/core) forms, validators, FetchStore, and streaming Transports to any backend stack (PHP/Laravel, Python/FastAPI/Django, Java/Spring, Rust, Go, or custom REST APIs) without modifying core, and self-verify contracts via @villeui/core/testing.
---

# Skill: Adapt Ville UI to Any Backend (`STRAT-CORE-15`)

Use this skill whenever wiring a Ville UI (`@villeui/core` v1.0.0+) frontend to a backend API — whether a built-in preset (`laravel`, `spring`, `drf`, `offset`, `cursor`) or a custom organization API contract.

## Authoritative References
1. **Backend Reference:** `llms/backend-integration.md`
2. **Core Adapter & Form APIs:** `source/class/ville/data/DataAdapter.js`, `source/class/ville/data/store/Fetch.js`, `source/class/ville/ui/form/Form.js`, `source/class/ville/ui/form/Validator.js`, `source/class/ville/io/Transport.js`
3. **Self-Verifying Test Harness:** `@villeui/core/testing` (`tools/testing-contracts.js`)
4. **Live MCP Introspection (if connected):** `villeui-mcp` (`get_backend_shape`, `get_class_spec`)

## Guardrails (Non-Negotiable)
- **Never fork or bloat `@villeui/core`** with backend-specific code. Keep custom adapters in app code (`source/class/<app>/data/` or `src/adapters/`).
- **Prefer built-in presets first:** Only write a custom `IDataAdapter` or `IErrorNormalizer` when the backend deviates from `laravel`, `spring`, `drf`, `offset`, `cursor`, or RFC 9457 / FastAPI / Laravel / DRF error shapes.
- **Keep pure ES2025 `.js` + JSDoc:** Zero `.ts` source files, zero third-party HTTP/axios dependencies (use `FetchStore` + native `fetch()` + `AbortController`).

## Workflow

### Step 1 — Classify the Backend Contract
Inspect the target backend's routes/controllers/OpenAPI spec and identify:
1. **Pagination & sorting style:** offset/limit (`offset`), Laravel paginator (`laravel`), Spring Data 0-indexed `Page` (`spring`), Django REST Framework (`drf`), cursor-based (`cursor`), or custom.
2. **Validation error shape:** Laravel 422 / Inertia, RFC 9457 Problem Details, FastAPI/Pydantic v2 `detail[].loc`, Django/DRF, or custom.
3. **Security & HTTP headers:** CSRF cookie/header (`XSRF-TOKEN` → `X-XSRF-TOKEN` for Laravel/Spring; `csrftoken` → `X-CSRFToken` for Django), `Bearer` JWT (`store.setBearerToken()`), `ETag` conditional caching (`useEtag: true`), and `Idempotency-Key` (`autoIdempotency: true`).
4. **Key casing:** `snake_case` wire payloads vs. `camelCase` UI form fields (`keyCase: "snake"` on `Form#toJSON`, `Form#toPatch`, `Form#toFormData`, and automatic matching in `Form#hydrate` & `Form#applyServerErrors`).
5. **Streaming transport (if applicable):** `"sse"` (`EventSource`), `"ndjson"` (`ReadableStream`), `"websocket"`, or `"webtransport"`.

### Step 2 — Wire Core Primitives
1. **Schemas:** If the backend publishes OpenAPI 3.1 / JSON Schema / Pydantic v2 schemas, compile them directly with `form.setSchema(Validator.fromJsonSchema(schema))`.
2. **Forms:** Hydrate edit screens via `form.hydrate(record)`, submit minimal dirty updates via `form.toPatch({ keyCase })`, and apply 422/400 responses via `form.applyServerErrors(payload, presetOrNormalizer)`.
3. **Stores:** Configure `FetchStore` with `{ adapter, csrfCookie, csrfHeader, useEtag, autoIdempotency }` — never hand-roll `XMLHttpRequest` or raw CSRF cookie parsers.
4. **Custom Adapter (only if needed):** Export a plain object implementing `{ buildQuery(params), parseResponse(payload), normalizeErrors(payload) }`.

### Step 3 — Self-Verify With `@villeui/core/testing`
Before finishing, write a fast `node:test` contract test calling `verifyDataAdapter()` and `verifyErrorNormalizer()` from `@villeui/core/testing` using real sample JSON payloads captured from the backend so regressions are caught offline in milliseconds.
