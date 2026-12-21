#!/usr/bin/env node
"use strict";
/**
 * Ville UI v1.0.0 (`Guadalupe` — Track 2B `STRAT-CORE-15`) Backend Shapes Test Suite
 * (`tools/test-backend-shapes.js`).
 *
 * Verifies:
 *   1. `ville.data.DataAdapter`: `buildQuery` & `parseResponse` across all 5 presets
 *      (`offset`, `laravel`, `spring`, `drf`, `cursor`), custom `IDataAdapter`,
 *      instance wrapper, and key-casing helpers (`toSnakeCase`, `toCamelCase`, `convertKeys`).
 *   2. `ville.data.DataAdapter.normalizeErrors` & `Form#applyServerErrors` across
 *      Laravel 422, Inertia flat bags, RFC 9457 Problem Details, FastAPI/Pydantic v2
 *      (`detail[].loc` prefix stripping), Django/DRF, and custom `IErrorNormalizer`.
 *   3. `Form#hydrate`, `Form#toPatch` (dirty fields only), and `keyCase: "snake"` on
 *      `toJSON()` & `toFormData()` (with 100% backwards-compatibility when no args passed).
 *   4. `Validator.fromJsonSchema` (OpenAPI 3.1 + Pydantic v2 `anyOf` optional fields,
 *      nullable type arrays, `minLength`, `maxLength`, `minimum`, `maximum`,
 *      `exclusiveMinimum`, `exclusiveMaximum`, `pattern`, `format` (`email`, `uri`,
 *      `uuid`, `date`), `enum`, `$defs/$ref`, `required`, and `Form#setSchema`).
 *   5. `ville.data.store.Fetch`: Laravel `XSRF-TOKEN` URL-decoded cookie -> `X-XSRF-TOKEN`,
 *      `ETag` -> `If-None-Match` -> `304 Not Modified` cached return, `Idempotency-Key`
 *      (explicit & `autoIdempotency`), and `adapter: "laravel"` / `"spring"`.
 *   6. `ville.io.Transport`: `"sse"` (`EventSource` mock) and `"ndjson"` (chunked
 *      `ReadableStream` splitting JSON lines & multi-byte UTF-8 across chunk boundaries)
 *      plus clean abort/disconnect.
 */

const assert = require("assert");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");

async function runBackendShapesSuite() {
  console.log("======================================================================");
  console.log("🧪 VILLE UI v1.0.0 BACKEND SHAPES TEST SUITE (STRAT-CORE-15)");
  console.log("======================================================================");

  const core = require(path.join(ROOT, "dist/index.cjs"));
  const { ville } = core;

  let assertionCount = 0;
  const check = (cond, msg) => {
    assert.ok(cond, msg);
    assertionCount++;
  };
  const eq = (actual, expected, msg) => {
    assert.strictEqual(actual, expected, msg);
    assertionCount++;
  };
  const deepEq = (actual, expected, msg) => {
    assert.deepStrictEqual(actual, expected, msg);
    assertionCount++;
  };

  const DataAdapter = ville.data.DataAdapter;
  const Form = ville.ui.form.Form;
  const TextField = ville.ui.form.TextField;
  const CheckBox = ville.ui.form.CheckBox;
  const Validator = ville.ui.form.Validator;
  const FetchStore = ville.data.store.Fetch;
  const Transport = ville.io.Transport;

  check(Boolean(DataAdapter), "ville.data.DataAdapter is registered");

  // ---------------------------------------------------------------------------
  // 1. DataAdapter: buildQuery, parseResponse (5 presets + custom) & key casing
  // ---------------------------------------------------------------------------
  eq(DataAdapter.toSnakeCase("firstName"), "first_name", "toSnakeCase camelCase");
  eq(DataAdapter.toSnakeCase("HTTPStatusCode"), "http_status_code", "toSnakeCase acronyms");
  eq(DataAdapter.toSnakeCase("password-confirmation"), "password_confirmation", "toSnakeCase kebab");
  eq(DataAdapter.toCamelCase("first_name"), "firstName", "toCamelCase snake_case");
  eq(DataAdapter.toCamelCase("password_confirmation"), "passwordConfirmation", "toCamelCase multi-word");
  eq(DataAdapter.toCamelCase("user-id"), "userId", "toCamelCase kebab");

  deepEq(
    DataAdapter.convertKeys({ firstName: "Ada", nestedObj: { postalCode: "10001" } }, "snake"),
    { first_name: "Ada", nested_obj: { postal_code: "10001" } },
    "convertKeys deep snake_case"
  );
  deepEq(
    DataAdapter.convertKeys({ first_name: "Ada", items_list: [{ created_at: "2026" }] }, "camel"),
    { firstName: "Ada", itemsList: [{ createdAt: "2026" }] },
    "convertKeys deep camelCase"
  );
  const rawSample = { firstName: "Ada" };
  eq(DataAdapter.convertKeys(rawSample, "raw"), rawSample, "convertKeys raw returns original");

  // 1a. Offset preset
  deepEq(
    DataAdapter.buildQuery(
      { page: 3, pageSize: 25, sortBy: "createdAt", sortDir: "desc", search: "ville" },
      "offset"
    ),
    { offset: 50, limit: 25, sort: "createdAt", order: "desc", q: "ville" },
    "offset buildQuery derives offset from page & pageSize"
  );
  const offsetParsed = DataAdapter.parseResponse(
    { items: [{ id: 1 }, { id: 2 }], total: 100, offset: 50, limit: 25 },
    "offset"
  );
  eq(offsetParsed.items.length, 2, "offset parseResponse items");
  eq(offsetParsed.total, 100, "offset parseResponse total");
  eq(offsetParsed.page, 3, "offset parseResponse page");
  eq(offsetParsed.hasMore, true, "offset parseResponse hasMore");

  const arrayParsed = DataAdapter.parseResponse([{ id: 1 }, { id: 2 }], "auto");
  eq(arrayParsed.items.length, 2, "plain array parseResponse items");
  eq(arrayParsed.total, 2, "plain array parseResponse total");
  eq(arrayParsed.hasMore, false, "plain array parseResponse hasMore");

  // 1b. Laravel preset
  deepEq(
    DataAdapter.buildQuery(
      { page: 2, pageSize: 15, sortBy: "name", sortDir: "desc", search: "chris" },
      "laravel"
    ),
    { page: 2, per_page: 15, sort: "-name", "filter[search]": "chris" },
    "laravel buildQuery desc & filter[search]"
  );
  deepEq(
    DataAdapter.buildQuery(
      { page: 1, pageSize: 10, sortBy: "name", sortDir: "asc", search: "ada", searchParam: "search" },
      "laravel"
    ),
    { page: 1, per_page: 10, sort: "name", search: "ada" },
    "laravel buildQuery asc & searchParam override"
  );
  const laravelResource = DataAdapter.parseResponse(
    {
      data: [{ id: 1 }, { id: 2 }],
      meta: { total: 42, current_page: 2, per_page: 15, last_page: 3 },
      links: { next: "/api/users?page=3", prev: "/api/users?page=1" }
    },
    "auto"
  );
  eq(laravelResource.items.length, 2, "Laravel Resource auto parse items");
  eq(laravelResource.total, 42, "Laravel Resource total");
  eq(laravelResource.page, 2, "Laravel Resource page");
  eq(laravelResource.pageSize, 15, "Laravel Resource pageSize");
  eq(laravelResource.nextCursor, "/api/users?page=3", "Laravel Resource nextCursor");
  eq(laravelResource.hasMore, true, "Laravel Resource hasMore");

  const laravelRoot = DataAdapter.parseResponse(
    {
      data: [{ id: 9 }],
      total: 1,
      current_page: 1,
      per_page: 15,
      last_page: 1,
      next_page_url: null
    },
    "auto"
  );
  eq(laravelRoot.total, 1, "Laravel root paginator total");
  eq(laravelRoot.hasMore, false, "Laravel root paginator hasMore=false");

  // 1c. Spring Data preset
  deepEq(
    DataAdapter.buildQuery(
      { page: 1, pageSize: 20, sortBy: "email", sortDir: "asc", search: "admin" },
      "spring"
    ),
    { page: 0, size: 20, sort: "email,asc", q: "admin" },
    "spring buildQuery 0-indexed page 1 -> 0"
  );
  deepEq(
    DataAdapter.buildQuery(
      { page: 3, pageSize: 10, sortBy: "createdAt", sortDir: "desc" },
      "spring"
    ),
    { page: 2, size: 10, sort: "createdAt,desc" },
    "spring buildQuery page 3 -> 2 & desc"
  );
  const springParsed = DataAdapter.parseResponse(
    {
      content: [{ id: "a" }, { id: "b" }],
      totalElements: 55,
      number: 0,
      size: 20,
      totalPages: 3,
      last: false
    },
    "auto"
  );
  eq(springParsed.items.length, 2, "Spring Page auto parse items");
  eq(springParsed.total, 55, "Spring Page totalElements");
  eq(springParsed.page, 1, "Spring Page 0-indexed number -> 1-indexed page");
  eq(springParsed.pageSize, 20, "Spring Page size");
  eq(springParsed.hasMore, true, "Spring Page hasMore=!last");

  // 1d. Django REST Framework (DRF) preset
  deepEq(
    DataAdapter.buildQuery(
      { page: 2, pageSize: 10, sortBy: "updated_at", sortDir: "desc", search: "core" },
      "drf"
    ),
    { page: 2, page_size: 10, ordering: "-updated_at", search: "core" },
    "drf buildQuery ordering & search"
  );
  const drfParsed = DataAdapter.parseResponse(
    {
      results: [{ pk: 10 }, { pk: 11 }],
      count: 42,
      next: "https://api.example.com/items/?page=3",
      previous: "https://api.example.com/items/?page=1"
    },
    "auto"
  );
  eq(drfParsed.items.length, 2, "DRF auto parse results");
  eq(drfParsed.total, 42, "DRF count -> total");
  eq(drfParsed.page, 2, "DRF inferred page from next link");
  eq(drfParsed.nextCursor, "https://api.example.com/items/?page=3", "DRF nextCursor");
  eq(drfParsed.prevCursor, "https://api.example.com/items/?page=1", "DRF prevCursor");
  eq(drfParsed.hasMore, true, "DRF hasMore");

  // 1e. Cursor preset
  deepEq(
    DataAdapter.buildQuery(
      { cursor: "cur_abc", limit: 30, sortBy: "id", sortDir: "desc", search: "fast" },
      "cursor"
    ),
    { cursor: "cur_abc", limit: 30, sort: "id", dir: "desc", q: "fast" },
    "cursor buildQuery"
  );
  const cursorParsed = DataAdapter.parseResponse(
    { items: [{ id: 1 }], next_cursor: "cur_xyz", has_more: true },
    "auto"
  );
  eq(cursorParsed.items.length, 1, "cursor auto parse items");
  eq(cursorParsed.nextCursor, "cur_xyz", "cursor next_cursor -> nextCursor");
  eq(cursorParsed.hasMore, true, "cursor has_more -> hasMore");

  // 1f. Custom IDataAdapter & instantiable DataAdapter
  const customAdapter = {
    buildQuery: (p) => ({ p_num: p.page, p_lim: p.pageSize }),
    parseResponse: (raw) => ({
      items: raw.records,
      total: raw.records.length,
      page: 1,
      pageSize: raw.records.length,
      nextCursor: null,
      prevCursor: null,
      hasMore: false,
      meta: null
    })
  };
  deepEq(
    DataAdapter.buildQuery({ page: 4, pageSize: 50 }, customAdapter),
    { p_num: 4, p_lim: 50 },
    "custom IDataAdapter buildQuery"
  );
  eq(
    DataAdapter.parseResponse({ records: [1, 2, 3] }, customAdapter).total,
    3,
    "custom IDataAdapter parseResponse"
  );
  const adapterInst = new DataAdapter("laravel", { searchParam: "search" });
  eq(adapterInst.getPreset(), "laravel", "DataAdapter instance getPreset()");
  deepEq(
    adapterInst.buildQuery({ page: 1, pageSize: 5, search: "guadalupe" }),
    { page: 1, per_page: 5, search: "guadalupe" },
    "DataAdapter instance buildQuery with options"
  );
  adapterInst.dispose();

  console.log("✅ [1/6] DataAdapter buildQuery, parseResponse (5 presets + custom) & key-casing verified.");

  // ---------------------------------------------------------------------------
  // 2. DataAdapter.normalizeErrors & Form#applyServerErrors
  // ---------------------------------------------------------------------------
  const errForm = new Form();
  const fFirstName = new TextField("Ada");
  const fEmail = new TextField("bad-email");
  const fAcceptTerms = new CheckBox("Accept Terms");
  errForm.add(fFirstName, "First Name", null, "firstName");
  errForm.add(fEmail, "Email", null, "email");
  errForm.add(fAcceptTerms, "Accept Terms", null, "acceptTerms");

  let completeEvents = [];
  errForm.addListener("complete", (e) => completeEvents.push(e.getData()));

  // 2a. Laravel 422 (with snake_case -> camelCase field matching & unmatched nested key)
  const laravelErrRes = errForm.applyServerErrors({
    message: "The given data was invalid.",
    errors: {
      first_name: ["The first name must be at least 2 characters."],
      email: ["The email field must be a valid email address."],
      "user.role": ["Selected role is invalid."]
    }
  });
  eq(
    fFirstName.getInvalidMessage(),
    "The first name must be at least 2 characters.",
    "Laravel 422 snake_case -> camelCase firstName matched"
  );
  eq(fFirstName.hasState("invalid"), true, "firstName marked invalid");
  eq(
    fEmail.getInvalidMessage(),
    "The email field must be a valid email address.",
    "Laravel 422 email matched"
  );
  deepEq(
    laravelErrRes.unmatched,
    { "user.role": "Selected role is invalid." },
    "Laravel 422 unmatched nested field returned"
  );
  deepEq(
    laravelErrRes.formErrors,
    ["The given data was invalid."],
    "Laravel 422 message -> formErrors"
  );
  eq(completeEvents[completeEvents.length - 1], false, "applyServerErrors fired complete(false)");

  // 2b. RFC 9457 Problem Details (invalid_params array + clears previous firstName error)
  const rfcErrRes = errForm.applyServerErrors({
    type: "https://example.com/probs/validation",
    title: "Your request parameters did not validate.",
    status: 422,
    detail: "Please review the highlighted fields.",
    invalid_params: [
      { name: "email", reason: "must be a corporate email" },
      { name: "accept_terms", reason: "must be accepted" }
    ]
  });
  eq(fFirstName.getInvalidMessage(), "", "Previous firstName error cleared on new applyServerErrors");
  eq(fEmail.getInvalidMessage(), "must be a corporate email", "RFC 9457 email applied");
  eq(fAcceptTerms.getInvalidMessage(), "must be accepted", "RFC 9457 snake_case accept_terms -> acceptTerms");
  eq(fAcceptTerms.getValid(), false, "RFC 9457 CheckBox setValid(false)");
  deepEq(rfcErrRes.formErrors, ["Please review the highlighted fields."], "RFC 9457 detail -> formErrors");

  const rfcNormDirect = DataAdapter.normalizeErrors({
    type: "about:blank",
    title: "Unprocessable Entity",
    status: 422,
    errors: { email: ["Duplicate email"] }
  });
  eq(rfcNormDirect.status, 422, "RFC 9457 status preserved");
  eq(rfcNormDirect.title, "Unprocessable Entity", "RFC 9457 title preserved");
  eq(rfcNormDirect.fieldErrors.email, "Duplicate email", "RFC 9457 Record errors normalized");

  // 2c. FastAPI / Pydantic v2 (`detail[].loc` stripping leading body/query/path)
  const fastapiNorm = DataAdapter.normalizeErrors({
    detail: [
      { loc: ["body", "email"], msg: "value is not a valid email address", type: "value_error.email" },
      { loc: ["query", "first_name"], msg: "String should have at least 2 characters", type: "string_too_short" },
      { loc: ["path", "org_id"], msg: "Input should be a valid integer", type: "int_parsing" },
      { loc: ["body"], msg: "Payload checksum invalid", type: "value_error" }
    ]
  });
  eq(fastapiNorm.status, 422, "FastAPI default status 422");
  eq(fastapiNorm.fieldErrors.email, "value is not a valid email address", "FastAPI strips leading body");
  eq(fastapiNorm.fieldErrors.first_name, "String should have at least 2 characters", "FastAPI strips leading query");
  eq(fastapiNorm.fieldErrors.org_id, "Input should be a valid integer", "FastAPI strips leading path");
  deepEq(fastapiNorm.formErrors, ["Payload checksum invalid"], "FastAPI root-only loc -> formErrors");

  errForm.applyServerErrors({
    detail: [{ loc: ["body", "first_name"], msg: "FastAPI name error", type: "value_error" }]
  });
  eq(fFirstName.getInvalidMessage(), "FastAPI name error", "FastAPI error applied to Form field");
  eq(fEmail.getInvalidMessage(), "", "Previous email error cleared");

  // 2d. Django / DRF validation errors
  const drfErrRes = errForm.applyServerErrors({
    email: ["Enter a valid email address."],
    non_field_errors: ["Unable to log in with provided credentials."],
    detail: "Authentication failed."
  });
  eq(fEmail.getInvalidMessage(), "Enter a valid email address.", "DRF field error applied");
  deepEq(
    drfErrRes.formErrors,
    ["Unable to log in with provided credentials.", "Authentication failed."],
    "DRF non_field_errors & detail -> formErrors"
  );

  // 2e. Custom IErrorNormalizer function
  const customNorm = errForm.applyServerErrors(
    { customCode: "E_EMAIL", msg: "Custom domain blocked" },
    (p) => ({ fieldErrors: { email: p.msg }, formErrors: [p.customCode] })
  );
  eq(fEmail.getInvalidMessage(), "Custom domain blocked", "Custom IErrorNormalizer applied to field");
  deepEq(customNorm.formErrors, ["E_EMAIL"], "Custom IErrorNormalizer formErrors");

  errForm.dispose();
  console.log("✅ [2/6] Error normalization & Form#applyServerErrors verified across Laravel, RFC 9457, FastAPI, DRF & custom.");

  // ---------------------------------------------------------------------------
  // 3. Form#hydrate, Form#toPatch (dirty only), and keyCase on toJSON / toFormData
  // ---------------------------------------------------------------------------
  const patchForm = new Form();
  const pFirst = new TextField("");
  const pLast = new TextField("");
  const pEmail = new TextField("");
  patchForm.add(pFirst, "First Name", null, "firstName");
  patchForm.add(pLast, "Last Name", null, "lastName");
  patchForm.add(pEmail, "Email Address", null, "emailAddress");

  // Hydrate from snake_case backend payload
  const chained = patchForm.hydrate({
    first_name: "Ada",
    last_name: "Lovelace",
    email_address: "ada@analytical.engine"
  });
  eq(chained, patchForm, "hydrate() returns this for chaining");
  eq(pFirst.getValue(), "Ada", "hydrate() matched snake_case -> camelCase firstName");
  eq(pLast.getValue(), "Lovelace", "hydrate() matched snake_case -> camelCase lastName");
  eq(pEmail.getValue(), "ada@analytical.engine", "hydrate() matched snake_case -> camelCase emailAddress");

  // Immediately after hydrate(), zero dirty fields
  deepEq(patchForm.toPatch(), {}, "toPatch() is empty immediately after hydrate()");

  // Modify only one field
  pFirst.setValue("Augusta");
  deepEq(patchForm.toPatch(), { firstName: "Augusta" }, "toPatch() returns dirty fields only");
  deepEq(
    patchForm.toPatch({ keyCase: "snake" }),
    { first_name: "Augusta" },
    "toPatch({ keyCase: 'snake' }) converts dirty keys"
  );

  // Hydrate with resetBaseline: false keeps original baseline
  patchForm.hydrate({ last_name: "King" }, { resetBaseline: false });
  deepEq(
    patchForm.toPatch(),
    { firstName: "Augusta", lastName: "King" },
    "hydrate({ resetBaseline: false }) preserves prior baseline"
  );

  // toJSON() backwards compatibility (no args) vs keyCase: "snake"
  deepEq(
    patchForm.toJSON(),
    { firstName: "Augusta", lastName: "King", emailAddress: "ada@analytical.engine" },
    "toJSON() with no args preserves raw keys"
  );
  deepEq(
    patchForm.toJSON({ keyCase: "snake" }),
    { first_name: "Augusta", last_name: "King", email_address: "ada@analytical.engine" },
    "toJSON({ keyCase: 'snake' }) converts keys"
  );

  // toFormData({ keyCase: "snake" })
  const fdRaw = patchForm.toFormData();
  eq(fdRaw.get("firstName"), "Augusta", "toFormData() no args preserves raw keys");
  const fdSnake = patchForm.toFormData({ keyCase: "snake" });
  eq(fdSnake.get("first_name"), "Augusta", "toFormData({ keyCase: 'snake' }) sets snake_case keys");
  eq(fdSnake.get("email_address"), "ada@analytical.engine", "toFormData({ keyCase: 'snake' }) email_address");

  patchForm.dispose();
  console.log("✅ [3/6] Form#hydrate, Form#toPatch (dirty-only) & keyCase on toJSON()/toFormData() verified.");

  // ---------------------------------------------------------------------------
  // 4. Validator.fromJsonSchema (OpenAPI 3.1 + Pydantic v2)
  // ---------------------------------------------------------------------------
  const userJsonSchema = {
    type: "object",
    $defs: {
      RoleEnum: {
        type: "string",
        enum: ["admin", "editor", "viewer"]
      }
    },
    required: ["email", "age", "role"],
    properties: {
      email: { type: "string", format: "email" },
      age: { type: "integer", minimum: 18, maximum: 120 },
      score: { type: "number", exclusiveMinimum: 0, exclusiveMaximum: 100 },
      role: { $ref: "#/$defs/RoleEnum" },
      // Pydantic v2 Optional[str]
      nickname: {
        anyOf: [{ type: "string", minLength: 3, maxLength: 16 }, { type: "null" }],
        default: null
      },
      // OpenAPI 3.1 nullable type array
      website: { type: ["string", "null"], format: "uri" },
      accountId: { type: "string", format: "uuid" },
      birthDate: { type: "string", format: "date" },
      handle: { type: "string", pattern: "^[a-z0-9_]+$" },
      active: { type: "boolean" }
    }
  };

  const compiledSchema = Validator.fromJsonSchema(userJsonSchema);
  const validPayload = {
    email: "ada@villesoftware.com",
    age: 28,
    score: 99.5,
    role: "admin",
    nickname: null,
    website: null,
    accountId: "550e8400-e29b-41d4-a716-446655440000",
    birthDate: "1998-05-15",
    handle: "ada_lovelace",
    active: false
  };
  const validResult = compiledSchema.validate(validPayload);
  eq(validResult.valid, true, "Validator.fromJsonSchema accepts valid OpenAPI 3.1 / Pydantic v2 payload");

  const invalidResult = compiledSchema.validate({
    email: "not-an-email",
    age: 17.5,
    score: 0,
    role: "superuser",
    nickname: "ab",
    website: "not a url",
    accountId: "not-a-uuid",
    birthDate: "2026-02-30",
    handle: "Bad Handle!",
    active: "yes"
  });
  eq(invalidResult.valid, false, "Validator.fromJsonSchema rejects invalid payload");
  check(Boolean(invalidResult.errors.email), "email format error detected");
  check(Boolean(invalidResult.errors.age), "integer/minimum error detected");
  check(Boolean(invalidResult.errors.score), "exclusiveMinimum error detected");
  check(Boolean(invalidResult.errors.role), "$ref enum error detected");
  check(Boolean(invalidResult.errors.nickname), "anyOf minLength error detected when non-null");
  check(Boolean(invalidResult.errors.website), "nullable uri format error detected when non-null");
  check(Boolean(invalidResult.errors.accountId), "uuid format error detected");
  check(Boolean(invalidResult.errors.birthDate), "invalid calendar date (Feb 30) detected");
  check(Boolean(invalidResult.errors.handle), "pattern error detected");
  check(Boolean(invalidResult.errors.active), "boolean type error detected");

  const missingReqResult = compiledSchema.validate({});
  eq(missingReqResult.valid, false, "Validator.fromJsonSchema enforces required[]");
  check(Boolean(missingReqResult.errors.email), "required email enforced");
  check(Boolean(missingReqResult.errors.age), "required age enforced");
  check(Boolean(missingReqResult.errors.role), "required role enforced");
  eq(missingReqResult.errors.nickname, undefined, "optional anyOf field not flagged when omitted");

  // Integrate directly with Form#setSchema
  const schemaForm = new Form();
  const sEmail = new TextField("bad");
  const sAge = new TextField("15");
  const sRole = new TextField("admin");
  schemaForm.add(sEmail, "Email", null, "email");
  schemaForm.add(sAge, "Age", null, "age");
  schemaForm.add(sRole, "Role", null, "role");
  schemaForm.setSchema(compiledSchema);

  eq(schemaForm.validate(), false, "Form#validate() fails with invalid JSON Schema values");
  check(Boolean(sEmail.getInvalidMessage()), "Form applied JSON Schema email error");
  check(Boolean(sAge.getInvalidMessage()), "Form applied JSON Schema age error");

  sEmail.setValue("valid@villesoftware.com");
  sAge.setValue("25");
  eq(schemaForm.validate(), true, "Form#validate() passes once JSON Schema constraints satisfied");
  schemaForm.dispose();

  console.log("✅ [4/6] Validator.fromJsonSchema (OpenAPI 3.1 + Pydantic v2 + Form integration) verified.");

  // ---------------------------------------------------------------------------
  // 5. Fetch store: CSRF XSRF-TOKEN, ETag/304, Idempotency-Key & adapter presets
  // ---------------------------------------------------------------------------
  const captured = [];
  const csrfStore = new FetchStore(null, null, {
    autoFetch: false,
    csrfCookie: "XSRF-TOKEN",
    csrfHeader: "X-XSRF-TOKEN"
  });
  csrfStore.setFetchImpl(async (url, init) => {
    captured.push({ url, method: init.method, headers: Object.assign({}, init.headers) });
    return {
      ok: true,
      status: 201,
      headers: { "content-type": "application/json" },
      text: async () => JSON.stringify({ created: true })
    };
  });

  await csrfStore.post(
    "/api/posts",
    { title: "Guadalupe" },
    { cookieSource: "laravel_session=xyz; XSRF-TOKEN=eyJpdiI6%2Btoken%3D%3D; theme=dark" }
  );
  eq(
    captured[0].headers["X-XSRF-TOKEN"],
    "eyJpdiI6+token==",
    "Fetch decodes URL-encoded Laravel XSRF-TOKEN cookie into X-XSRF-TOKEN header"
  );

  // GET must not attach CSRF header
  await csrfStore.get("/api/posts");
  eq(
    captured[1].headers["X-XSRF-TOKEN"],
    undefined,
    "Fetch does not attach CSRF header on GET requests"
  );

  // Explicit Idempotency-Key + autoIdempotency on POST/PATCH
  await csrfStore.request({
    url: "/api/orders",
    method: "POST",
    body: { amount: 99 },
    idempotencyKey: "order-req-001"
  });
  eq(
    captured[2].headers["Idempotency-Key"],
    "order-req-001",
    "Fetch attaches explicit Idempotency-Key header"
  );

  await csrfStore.patch(
    "/api/orders/1",
    { status: "paid" },
    { autoIdempotency: true }
  );
  check(
    typeof captured[3].headers["Idempotency-Key"] === "string" &&
      captured[3].headers["Idempotency-Key"].length >= 16,
    "Fetch autoIdempotency generates Idempotency-Key header on PATCH"
  );
  csrfStore.dispose();

  // ETag -> If-None-Match -> 304 Not Modified cached return
  let etagCalls = 0;
  let lastIfNoneMatch = null;
  let etagErrorCount = 0;
  const etagStore = new FetchStore(null, null, { autoFetch: false, useEtag: true });
  etagStore.addListener("error", () => etagErrorCount++);
  etagStore.setFetchImpl(async (_url, init) => {
    etagCalls++;
    lastIfNoneMatch = init.headers["If-None-Match"] || null;
    if (etagCalls === 1) {
      return {
        ok: true,
        status: 200,
        headers: new Headers({ ETag: '"profile-v1"', "Content-Type": "application/json" }),
        text: async () => JSON.stringify({ name: "Ada", role: "architect" })
      };
    }
    return {
      ok: false,
      status: 304,
      headers: new Headers({ ETag: '"profile-v1"' }),
      text: async () => ""
    };
  });

  const firstModel = await etagStore.get("/api/profile");
  eq(firstModel.getName(), "Ada", "ETag 1st GET marshals model");
  eq(lastIfNoneMatch, null, "ETag 1st GET sends no If-None-Match");

  const secondModel = await etagStore.get("/api/profile");
  eq(lastIfNoneMatch, '"profile-v1"', "ETag 2nd GET sends cached If-None-Match header");
  eq(etagStore.getStatusCode(), 304, "ETag 2nd GET records statusCode 304");
  eq(etagStore.getState(), "completed", "ETag 304 completes cleanly");
  eq(etagErrorCount, 0, "ETag 304 does NOT fire error event");
  eq(secondModel.getName(), "Ada", "ETag 304 preserves cached model");
  eq(etagStore.getResponse().role, "architect", "ETag 304 preserves cached raw response");
  etagStore.dispose();

  // Fetch store with adapter: "laravel" & adapter: "spring"
  let requestedLaravelUrl = null;
  const laravelStore = new FetchStore(null, null, {
    autoFetch: false,
    adapter: "laravel"
  });
  laravelStore.setFetchImpl(async (url) => {
    requestedLaravelUrl = url;
    return {
      ok: true,
      status: 200,
      headers: { "content-type": "application/json" },
      text: async () =>
        JSON.stringify({
          data: [
            { id: 1, name: "Guadalupe" },
            { id: 2, name: "Summit" }
          ],
          meta: { total: 42, current_page: 2, per_page: 10, last_page: 5 },
          links: { next: "/api/peaks?page=3", prev: "/api/peaks?page=1" }
        })
    };
  });

  const laravelModel = await laravelStore.request({
    url: "/api/peaks",
    query: { page: 2, pageSize: 10, sortBy: "name", sortDir: "desc" }
  });
  check(
    requestedLaravelUrl.includes("page=2") &&
      requestedLaravelUrl.includes("per_page=10") &&
      requestedLaravelUrl.includes("sort=-name"),
    `Laravel adapter translated query URL (${requestedLaravelUrl})`
  );
  eq(laravelModel.getLength(), 2, "Laravel adapter marshals items into DataArray model");
  eq(laravelModel.getItem(0).getName(), "Guadalupe", "Laravel adapter item reactive getter");
  const lMeta = laravelStore.getLastPageMeta();
  eq(lMeta.total, 42, "Laravel getLastPageMeta().total");
  eq(lMeta.page, 2, "Laravel getLastPageMeta().page");
  eq(lMeta.pageSize, 10, "Laravel getLastPageMeta().pageSize");
  eq(lMeta.hasMore, true, "Laravel getLastPageMeta().hasMore");
  laravelStore.dispose();

  let requestedSpringUrl = null;
  const springStore = new FetchStore(null, null, {
    autoFetch: false,
    adapter: "spring"
  });
  springStore.setFetchImpl(async (url) => {
    requestedSpringUrl = url;
    return {
      ok: true,
      status: 200,
      headers: { "content-type": "application/json" },
      text: async () =>
        JSON.stringify({
          content: [{ id: 10, title: "Spring Task" }],
          totalElements: 55,
          number: 0,
          size: 20,
          totalPages: 3,
          last: false
        })
    };
  });
  const springModel = await springStore.request({
    url: "/api/tasks",
    query: { page: 1, pageSize: 20, sortBy: "title", sortDir: "asc" }
  });
  check(
    requestedSpringUrl.includes("page=0") &&
      requestedSpringUrl.includes("size=20") &&
      requestedSpringUrl.includes("sort=title%2Casc"),
    `Spring adapter translated 0-indexed query URL (${requestedSpringUrl})`
  );
  eq(springModel.getLength(), 1, "Spring adapter marshals content array into model");
  eq(springStore.getLastPageMeta().total, 55, "Spring getLastPageMeta().total");
  eq(springStore.getLastPageMeta().page, 1, "Spring getLastPageMeta().page (1-indexed)");
  springStore.dispose();

  console.log("✅ [5/6] Fetch store CSRF XSRF-TOKEN, ETag/304, Idempotency-Key & Laravel/Spring adapters verified.");

  // ---------------------------------------------------------------------------
  // 6. Transport: SSE (`EventSource` mock) & NDJSON (chunked UTF-8 ReadableStream)
  // ---------------------------------------------------------------------------
  let mockEsInstance = null;
  class MockEventSource {
    constructor(url, init) {
      this.url = url;
      this.init = init;
      this.readyState = 0;
      this.closed = false;
      mockEsInstance = this;
      queueMicrotask(() => {
        if (!this.closed) {
          this.readyState = 1;
          if (typeof this.onopen === "function") this.onopen({});
        }
      });
    }
    emit(data) {
      if (!this.closed && typeof this.onmessage === "function") {
        this.onmessage({ data });
      }
    }
    close() {
      this.closed = true;
      this.readyState = 2;
    }
  }

  const sseTransport = new Transport("https://api.example.com/events", {
    preferEngine: "sse",
    withCredentials: true
  });
  sseTransport._setEventSourceImpl(MockEventSource);

  const sseMessages = [];
  sseTransport.addListener("message", (e) => sseMessages.push(e.getData()));

  const sseEngine = await sseTransport.connect();
  eq(sseEngine, "sse", "SSE connect() resolves with engine 'sse'");
  eq(sseTransport.getEngine(), "sse", "SSE transport engine property");
  eq(sseTransport.getState(), "connected", "SSE transport state connected");
  deepEq(mockEsInstance.init, { withCredentials: true }, "SSE passes withCredentials");

  mockEsInstance.emit(JSON.stringify({ event: "order.created", id: 7 }));
  mockEsInstance.emit("heartbeat");
  eq(sseMessages.length, 2, "SSE delivered 2 messages");
  deepEq(sseMessages[0].data, { event: "order.created", id: 7 }, "SSE auto-parses JSON payloads");
  eq(sseMessages[0].channel, "sse", "SSE message channel === 'sse'");
  eq(sseMessages[0].engine, "sse", "SSE message engine === 'sse'");
  eq(sseMessages[1].data, "heartbeat", "SSE preserves plain text payloads");

  sseTransport.disconnect();
  eq(mockEsInstance.closed, true, "SSE disconnect() closes EventSource");
  eq(sseTransport.getState(), "disconnected", "SSE state disconnected after disconnect()");
  eq(sseTransport.getEngine(), "none", "SSE engine none after disconnect()");
  sseTransport.dispose();

  // 6b. NDJSON streaming with lines & multi-byte UTF-8 ("🚀", "€") split across chunk boundaries
  const encoder = new TextEncoder();
  const ndjsonText =
    '{"seq":1,"text":"Launch 🚀"}\n' +
    '\n' +
    '{"seq":2,"price":"€42.50"}\n' +
    '{"seq":3,"done":true}'; // no trailing newline on final line
  const fullBytes = encoder.encode(ndjsonText);

  // Locate exact byte offset of the 4-byte UTF-8 emoji "🚀" (0xF0 0x9F 0x9A 0x80) and split RIGHT through it!
  let emojiByteIdx = -1;
  for (let i = 0; i < fullBytes.length - 3; i++) {
    if (fullBytes[i] === 0xf0 && fullBytes[i + 1] === 0x9f) {
      emojiByteIdx = i;
      break;
    }
  }
  check(emojiByteIdx > 0, "Located multi-byte UTF-8 emoji in NDJSON byte payload");

  const splitPoints = [
    emojiByteIdx + 2, // cuts right through the middle of "🚀"!
    emojiByteIdx + 12, // cuts mid-line between record 1 and 2
    fullBytes.length - 7 // cuts mid-JSON inside final record
  ];
  const chunks = [];
  let prev = 0;
  for (const pt of splitPoints) {
    chunks.push(fullBytes.slice(prev, pt));
    prev = pt;
  }
  chunks.push(fullBytes.slice(prev));

  const ndjsonTransport = new Transport("https://api.example.com/stream.ndjson", {
    preferEngine: "ndjson"
  });
  ndjsonTransport._setFetchImpl(async () => {
    let idx = 0;
    const stream = new ReadableStream({
      pull(controller) {
        if (idx < chunks.length) {
          controller.enqueue(chunks[idx++]);
        } else {
          controller.close();
        }
      }
    });
    return { ok: true, status: 200, body: stream };
  });

  const ndjsonMessages = [];
  const ndjsonDone = new Promise((resolve) => {
    ndjsonTransport.addListener("message", (e) => ndjsonMessages.push(e.getData()));
    ndjsonTransport.addListener("close", (e) => resolve(e.getData()));
  });

  const ndEngine = await ndjsonTransport.connect();
  eq(ndEngine, "ndjson", "NDJSON connect() resolves with engine 'ndjson'");
  const closeInfo = await ndjsonDone;

  eq(ndjsonMessages.length, 3, "NDJSON emitted all 3 records (ignoring blank line & handling trailing EOF record)");
  deepEq(ndjsonMessages[0].data, { seq: 1, text: "Launch 🚀" }, "NDJSON preserved multi-byte UTF-8 emoji split across chunks");
  deepEq(ndjsonMessages[1].data, { seq: 2, price: "€42.50" }, "NDJSON preserved Euro sign across split chunks");
  deepEq(ndjsonMessages[2].data, { seq: 3, done: true }, "NDJSON flushed final line without trailing newline");
  eq(ndjsonMessages[0].channel, "ndjson", "NDJSON message channel === 'ndjson'");
  eq(ndjsonMessages[0].engine, "ndjson", "NDJSON message engine === 'ndjson'");
  eq(closeInfo.clean, true, "NDJSON closed cleanly on EOF");
  eq(ndjsonTransport.getState(), "disconnected", "NDJSON disconnected after EOF");
  ndjsonTransport.dispose();

  // 6c. NDJSON clean abort/disconnect mid-stream
  let abortSignalCaptured = null;
  let readerCanceled = false;
  const abortTransport = new Transport("https://api.example.com/live.ndjson", {
    preferEngine: "ndjson"
  });
  abortTransport._setFetchImpl(async (_url, init) => {
    abortSignalCaptured = init.signal;
    const stream = new ReadableStream({
      start(controller) {
        controller.enqueue(encoder.encode('{"tick":1}\n'));
      },
      cancel() {
        readerCanceled = true;
      }
    });
    return { ok: true, status: 200, body: stream };
  });

  let abortErrs = 0;
  abortTransport.addListener("error", () => abortErrs++);
  const firstTick = new Promise((resolve) => {
    abortTransport.addListenerOnce("message", (e) => resolve(e.getData()));
  });

  await abortTransport.connect();
  const tickEvt = await firstTick;
  eq(tickEvt.data.tick, 1, "Mid-stream NDJSON received first tick");

  abortTransport.disconnect();
  await new Promise((r) => setTimeout(r, 10));
  eq(abortSignalCaptured.aborted, true, "NDJSON disconnect() aborted AbortSignal");
  eq(readerCanceled, true, "NDJSON disconnect() canceled active stream reader");
  eq(abortTransport.getState(), "disconnected", "NDJSON state disconnected after abort");
  eq(abortErrs, 0, "NDJSON clean disconnect fires zero errors");
  abortTransport.dispose();

  console.log("✅ [6/6] Transport SSE & NDJSON (UTF-8 chunk-boundary split + clean abort) verified.");
  console.log("======================================================================");
  console.log(`🎉 ALL BACKEND SHAPES TESTS PASSED (${assertionCount} assertions, 0 failures)!`);
  console.log("======================================================================");
}

if (require.main === module) {
  runBackendShapesSuite().catch((err) => {
    console.error("❌ Backend Shapes test suite failed:", err);
    process.exit(1);
  });
}

module.exports = { runBackendShapesSuite };
