# Ville UI Backend Integration Reference (`STRAT-CORE-15` — v1.0.0 Guadalupe)

> Backend-agnostic contracts in `@villeui/core` for **PHP / Laravel**, **Python 3 (FastAPI / Pydantic v2 & Django / DRF)**, **Java / Spring Boot**, **Rust**, and **Go** — zero backend-specific bloat in core, zero runtime dependencies.

---

## 1. Core Building Blocks

| Export (`@villeui/core`) | Responsibility |
| :--- | :--- |
| `DataAdapter` (`ville.data.DataAdapter`) | Query builder (`buildQuery`), pagination envelope normalizer (`parseResponse`), validation error normalizer (`normalizeErrors`), and deep key-casing (`toSnakeCase`, `toCamelCase`, `convertKeys`). |
| `Form` (`ville.ui.form.Form`) | `hydrate(data)`, `toPatch({ keyCase })` (RFC 7396 dirty fields), `toJSON({ keyCase })`, `toFormData({ keyCase })`, and `applyServerErrors(payload, presetOrNormalizer)`. |
| `Validator` (`ville.ui.form.Validator`) | Composable sync/async schema validation + `Validator.fromJsonSchema(schema)` (OpenAPI 3.1 / Pydantic v2 / JSON Schema Draft 2020-12). |
| `FetchStore` (`ville.data.store.Fetch`) | Full-verb `fetch()` store with `adapter` presets, URL-decoded CSRF cookie/header forwarding (`csrfCookie` → `csrfHeader`), `ETag` / `If-None-Match` (`304 Not Modified`), `Idempotency-Key`, and `AbortController`. |
| `Transport` (`ville.io.Transport`) | Unified streaming client supporting `"webtransport"`, `"websocket"`, `"sse"` (`EventSource`), and `"ndjson"` (`fetch()` + `ReadableStream`). |

---

## 2. Built-In `DataAdapter` Presets

| Preset | `buildQuery()` Params | `parseResponse()` Envelope |
| :--- | :--- | :--- |
| `"offset"` | `offset`, `limit`, `sort`, `order`, `q` | `{ items, total }` or plain `[...]` |
| `"laravel"` | `page`, `per_page`, `sort` (`-field`), `filter[search]` | `{ data, meta: { total, current_page, per_page, last_page }, links }` |
| `"spring"` | `page` (0-indexed), `size`, `sort=field,asc\|desc`, `q` | `{ content, totalElements, number, size, totalPages, last }` |
| `"drf"` | `page`, `page_size`, `ordering` (`-field`), `search` | `{ results, count, next, previous }` |
| `"cursor"` | `cursor`, `limit`, `sort`, `dir`, `q` | `{ items\|data, next_cursor\|nextCursor, has_more\|hasMore }` |

Custom `IDataAdapter` objects need only implement `{ buildQuery(params), parseResponse(payload) }` (and optionally `normalizeErrors(payload)`).

---

## 3. Server Validation Error Normalization (`Form#applyServerErrors`)

`form.applyServerErrors(payload, adapterOrPreset = "auto")` automatically handles all four standard error shapes (matching exact, `snake_case`, and `camelCase` field names):

1. **Laravel 422 / Inertia:** `{ message: "...", errors: { email: ["The email has already been taken."] } }` (and flat Inertia `{ email: "..." }`)
2. **RFC 9457 Problem Details:** `{ type, title, status, detail, errors / invalid_params: [{ name, reason }] }`
3. **FastAPI / Pydantic v2:** `{ detail: [{ loc: ["body", "email"], msg: "value is not a valid email address" }] }`
4. **Django / DRF:** `{ email: ["Enter a valid email."], non_field_errors: ["..."] }`

---

## 4. Stack Quick-Start Recipes

### Laravel 13 + Inertia v3 + Fortify
```js
import { FetchStore, Form } from "@villeui/core";

const store = new FetchStore("/api/projects", null, {
  adapter: "laravel",
  csrfCookie: "XSRF-TOKEN",
  csrfHeader: "X-XSRF-TOKEN",
  useEtag: true
});

// On 422 or Inertia onError:
form.applyServerErrors(errors, "laravel");
```

### FastAPI / Pydantic v2 + OpenAPI 3.1
```js
import { Form, Validator } from "@villeui/core";

form.setSchema(Validator.fromJsonSchema(userCreateOpenApiSchema));
form.hydrate(serverUser);                 // matches snake_case -> camelCase fields
const dirtyPatch = form.toPatch({ keyCase: "snake" }); // RFC 7396 dirty fields only
```

### Spring Boot (0-Indexed `Page` + RFC 9457)
```js
import { FetchStore } from "@villeui/core";

const store = new FetchStore("/api/orders", null, {
  adapter: "spring",
  useEtag: true,
  autoIdempotency: true
});
```

### Streaming (`SSE` & `NDJSON`) for Rust / Go / Python / Node
```js
import { Transport } from "@villeui/core";

const sse = new Transport("/api/events", { preferEngine: "sse" });
const ndjson = new Transport("/api/jobs/stream", { preferEngine: "ndjson" });
ndjson.addListener("message", (e) => console.log(e.getData().data));
ndjson.connect();
```

---

## 5. Self-Verifying Contract Tests (`@villeui/core/testing`)

Every custom backend adapter should be verified offline with `node:test` using `@villeui/core/testing`:

```js
import { verifyDataAdapter, verifyErrorNormalizer } from "@villeui/core/testing";

verifyDataAdapter(myCustomAdapter, {
  queryInput: { page: 2, pageSize: 20, sortBy: "updatedAt", sortDir: "desc" },
  expectedQueryKeys: ["page", "limit"],
  responsePayload: { records: [{ id: 1 }], count: 42 },
  expectedItemCount: 1,
  expectedTotal: 42
});

verifyErrorNormalizer(myErrorNormalizer, {
  payload: { violations: [{ field: "email", message: "Already exists" }] },
  expectedFieldErrors: { email: "Already exists" }
});
```
