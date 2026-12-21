"use strict";
/**
 * tools/testing-contracts.js — `@villeui/core/testing` Lightweight Contract Harness
 * (`STRAT-TEST-01` & `STRAT-CORE-15`).
 *
 * Thin, zero-dependency helpers designed for native `node:test` + `node:assert/strict`:
 *   - `verifyDataAdapter(adapter, fixtures)` — self-verifying contract test for custom `IDataAdapter`s
 *   - `verifyErrorNormalizer(normalizer, fixtures)` — self-verifying contract test for custom `IErrorNormalizer`s
 *   - `withEnvironment(overrides, fn)` — scoped `qx.$$environment` overrides with automatic restore
 *   - `flush()` — awaits microtask flush & invokes `ville.html.Element.flush()` when available
 *   - `renderHtml(widgetOrFactory, options)` — convenience SSR snapshot wrapper
 */

const assert = require("assert");
const path = require("path");

function loadCore() {
  return require(path.resolve(__dirname, "../dist/index.cjs"));
}

/**
 * Verifies a custom or preset `IDataAdapter` against canonical query and response fixtures.
 *
 * @param {string|Object} adapterOrPreset Preset name (`"laravel"`, `"spring"`, `"drf"`, `"offset"`, `"cursor"`) or custom adapter `{ buildQuery, parseResponse }`.
 * @param {{
 *   queryInput?: Object,
 *   expectedQueryKeys?: string[],
 *   responsePayload: any,
 *   expectedItemCount: number,
 *   expectedTotal?: number|null,
 *   expectedHasMore?: boolean
 * }} fixtures
 * @returns {{ query: Object, parsed: Object }}
 */
function verifyDataAdapter(adapterOrPreset, fixtures) {
  const { DataAdapter } = loadCore();
  assert.ok(DataAdapter, "ville.data.DataAdapter must be available in @villeui/core");
  assert.ok(fixtures && typeof fixtures === "object", "verifyDataAdapter requires a fixtures object");

  const query = DataAdapter.buildQuery(
    fixtures.queryInput || { page: 2, pageSize: 25, sortBy: "name", sortDir: "desc", search: "test" },
    adapterOrPreset
  );
  assert.ok(query && typeof query === "object", "buildQuery() must return a query parameter object");
  if (Array.isArray(fixtures.expectedQueryKeys)) {
    for (const k of fixtures.expectedQueryKeys) {
      assert.ok(
        Object.prototype.hasOwnProperty.call(query, k),
        `Expected query key "${k}" in buildQuery() output (got: ${Object.keys(query).join(", ")})`
      );
    }
  }

  const parsed = DataAdapter.parseResponse(fixtures.responsePayload, adapterOrPreset);
  assert.ok(parsed && Array.isArray(parsed.items), "parseResponse() must return { items: Array }");
  if (typeof fixtures.expectedItemCount === "number") {
    assert.strictEqual(
      parsed.items.length,
      fixtures.expectedItemCount,
      `Expected ${fixtures.expectedItemCount} items, got ${parsed.items.length}`
    );
  }
  if (fixtures.expectedTotal !== undefined) {
    assert.strictEqual(parsed.total, fixtures.expectedTotal, "Parsed total matches expectedTotal");
  }
  if (fixtures.expectedHasMore !== undefined) {
    assert.strictEqual(Boolean(parsed.hasMore), Boolean(fixtures.expectedHasMore), "Parsed hasMore matches expectedHasMore");
  }

  return { query, parsed };
}

/**
 * Verifies a custom or preset `IErrorNormalizer` against backend error payload fixtures.
 *
 * @param {string|Function|Object} normalizerOrPreset Preset name, `"auto"`, adapter object, or `(payload) => ({ fieldErrors, formErrors })`.
 * @param {{
 *   payload: any,
 *   expectedFieldErrors?: Record<string, string|RegExp>,
 *   expectedFormErrorCount?: number
 * }} fixtures
 * @returns {{ fieldErrors: Record<string, string>, formErrors: string[] }}
 */
function verifyErrorNormalizer(normalizerOrPreset, fixtures) {
  const { DataAdapter } = loadCore();
  assert.ok(DataAdapter, "ville.data.DataAdapter must be available in @villeui/core");
  assert.ok(fixtures && typeof fixtures === "object", "verifyErrorNormalizer requires a fixtures object");

  const result = DataAdapter.normalizeErrors(fixtures.payload, normalizerOrPreset);
  assert.ok(result && typeof result.fieldErrors === "object", "normalizeErrors() must return { fieldErrors: Object }");
  assert.ok(Array.isArray(result.formErrors), "normalizeErrors() must return { formErrors: Array }");

  if (fixtures.expectedFieldErrors) {
    for (const [field, expected] of Object.entries(fixtures.expectedFieldErrors)) {
      const actual = result.fieldErrors[field];
      assert.ok(typeof actual === "string" && actual.length > 0, `Expected non-empty error for field "${field}"`);
      if (expected instanceof RegExp) {
        assert.match(actual, expected, `Field "${field}" error should match ${expected}`);
      } else {
        assert.strictEqual(actual, expected, `Field "${field}" error mismatch`);
      }
    }
  }
  if (typeof fixtures.expectedFormErrorCount === "number") {
    assert.strictEqual(
      result.formErrors.length,
      fixtures.expectedFormErrorCount,
      `Expected ${fixtures.expectedFormErrorCount} formErrors, got ${result.formErrors.length}`
    );
  }

  return result;
}

/**
 * Executes `fn` with temporary `qx.$$environment` overrides and restores originals afterward.
 *
 * @param {Record<string, any>} overrides
 * @param {Function} fn
 * @returns {Promise<any>|any}
 */
function withEnvironment(overrides, fn) {
  const { qx } = loadCore();
  const env = (qx.$$environment = qx.$$environment || {});
  const prev = {};
  for (const [k, v] of Object.entries(overrides || {})) {
    prev[k] = Object.prototype.hasOwnProperty.call(env, k) ? env[k] : Symbol.for("ville.unset");
    env[k] = v;
  }
  const restore = () => {
    for (const [k, v] of Object.entries(prev)) {
      if (v === Symbol.for("ville.unset")) delete env[k];
      else env[k] = v;
    }
  };
  try {
    const out = fn();
    if (out && typeof out.then === "function") {
      return out.finally(restore);
    }
    restore();
    return out;
  } catch (err) {
    restore();
    throw err;
  }
}

/**
 * Flushes pending microtasks and `ville.html.Element` queues.
 */
async function flush() {
  await Promise.resolve();
  const { ville } = loadCore();
  if (ville?.html?.Element && typeof ville.html.Element.flush === "function") {
    ville.html.Element.flush();
  }
}

/**
 * Renders a widget or factory to semantic HTML via `@villeui/core/ssr`.
 */
function renderHtml(widgetOrFactory, options = {}) {
  const ssr = require(path.resolve(__dirname, "../dist/ssr.cjs"));
  return ssr.renderToString(widgetOrFactory, options);
}

module.exports = {
  verifyDataAdapter,
  verifyErrorNormalizer,
  withEnvironment,
  flush,
  renderHtml
};
