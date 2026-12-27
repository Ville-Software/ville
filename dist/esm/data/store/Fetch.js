import { ville, qx } from "../../kernel.js";
import __dep_0 from "../DataAdapter.js";
import __dep_1 from "../marshal/Json.js";

export const Fetch = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0, __dep_1);
  if (!globalThis.ville?.data?.store?.Fetch) {
/**
 * Browser-native `fetch()` + `AbortController` full-verb reactive HTTP/JSON store
 * (`ville.data.store.Fetch` — `STRAT-CORE-09` #7 & `STRAT-QX7-01` Tier 1).
 *
 * Replaces `qx.data.store.Json` and `qx.io.request.Xhr` while preserving the exact
 * `url`, `model`, and `state` properties plus `loaded`, `error`, `parseError`, and
 * `success` events expected by Qooxdoo data bindings (`store.bind("model", controller, "model")`).
 *
 * Full REST & Web API capabilities (Guadalupe v1 Iteration 2):
 * - Supports all HTTP verbs (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`, `HEAD`, `OPTIONS`) via
 *   reactive properties (`method`, `headers`, `body`, `credentials`, `responseType`, `autoFetch`)
 *   and ergonomic verb methods (`request()`, `send()`, `get()`, `post()`, `put()`, `patch()`, `del()`/`delete()`).
 * - Automatically serializes POJOs, arrays, and reactive `ville.data.marshal.Json` Proxy models
 *   to JSON with `Content-Type: application/json`, while passing `FormData`, `URLSearchParams`,
 *   `Blob`, and raw strings through untouched.
 * - Uses native `fetch()` + `AbortController` to cancel in-flight requests when `abort()`
 *   is called or the store is disposed, and composes `AbortSignal.timeout(ms)` when `timeout > 0`.
 * - Supports `setRequestHeader(k, v)`, `getRequestHeader(k)`, `removeRequestHeader(k)`, and
 *   `setBearerToken(token)` for drop-in `qx.io.request.Xhr` parity.
 *
 * @ignore(fetch)
 * @ignore(AbortController)
 * @ignore(AbortSignal)
 * @ignore(AbortSignal.any)
 * @ignore(AbortSignal.timeout)
 */
ville.Class.define("ville.data.store.Fetch", {
  extend: ville.core.Object,

  /**
   * @param {string|null} [url=null] Optional URL to configure or fetch on construction.
   * @param {Object|string|null} [delegateOrMethod=null] Optional store delegate (`manipulateData`, `configureRequest`) or HTTP method string (`"POST"`, `"PUT"`, etc. for `qx.io.request.Xhr` parity).
   * @param {RequestInit} [requestInit] Optional native `fetch()` initialization options.
   */
  construct(url = null, delegateOrMethod = null, requestInit) {
    // @ts-ignore
    this.base(arguments);

    const isMethodStr = typeof delegateOrMethod === "string";
    const delegate = isMethodStr ? null : delegateOrMethod;

    this._marshaler = new ville.data.marshal.Json(delegate);
    this._delegate = delegate;
    this.__requestInit = requestInit ? Object.assign({}, requestInit) : null;
    this.__customHeaders = {};
    this.__fetchImpl = null;
    this.__etagCache = new Map();
    this.__lastPageMeta = null;

    if (requestInit) {
      if (requestInit.method) {
        this.setMethod(String(requestInit.method).toUpperCase());
      }
      if (requestInit.credentials) {
        this.setCredentials(requestInit.credentials);
      }
      if (requestInit.headers && typeof requestInit.headers === "object") {
        Object.assign(this.__customHeaders, requestInit.headers);
      }
      if (requestInit.body !== undefined) {
        this.setBody(requestInit.body);
      }
      if (requestInit.autoFetch !== undefined) {
        this.setAutoFetch(Boolean(requestInit.autoFetch));
      }
      if (requestInit.adapter !== undefined) {
        this.setAdapter(requestInit.adapter);
      }
      if (requestInit.csrfCookie !== undefined) {
        this.setCsrfCookie(requestInit.csrfCookie);
      }
      if (requestInit.csrfHeader !== undefined) {
        this.setCsrfHeader(requestInit.csrfHeader);
      }
      if (requestInit.useEtag !== undefined) {
        this.setUseEtag(Boolean(requestInit.useEtag));
      }
      if (requestInit.autoIdempotency !== undefined) {
        this.setAutoIdempotency(Boolean(requestInit.autoIdempotency));
      }
    }

    if (isMethodStr) {
      const upper = delegateOrMethod.toUpperCase();
      this.setMethod(upper);
      if (upper !== "GET") {
        this.setAutoFetch(false);
      }
    }

    if (url != null) {
      this.setUrl(url);
    }
  },

  events: {
    /**
     * Fired after the response payload has been marshaled into a reactive `model`.
     */
    loaded: "ville.event.type.Data",

    /**
     * Fired when a request completes with a 2xx status (`qx.io.request.Xhr` compatibility).
     */
    success: "ville.event.type.Data",

    /**
     * Fired when JSON parsing fails.
     */
    parseError: "ville.event.type.Data",

    /**
     * Fired when a network, HTTP status, timeout, or abort error occurs.
     */
    error: "ville.event.type.Data"
  },

  properties: {
    /**
     * Reactive model instance (or raw text/blob when `responseType !== "json"`) created from the response payload.
     */
    model: {
      nullable: true,
      init: null,
      event: "changeModel"
    },

    /**
     * Raw unmarshaled response data from the most recent completed request (`qx.io.request.Xhr.getResponse()` parity).
     */
    response: {
      nullable: true,
      init: null,
      event: "changeResponse"
    },

    /**
     * Lifecycle state of the current `fetch()` request (100% compatible with `qx.data.store.Json` and `qx.io.request.Xhr`).
     */
    state: {
      check: [
        "configured",
        "queued",
        "sending",
        "receiving",
        "completed",
        "aborted",
        "timeout",
        "failed"
      ],
      init: "configured",
      event: "changeState"
    },

    /**
     * Target endpoint URL. When `autoFetch` is `true` and `method === "GET"`, setting a non-null URL
     * automatically starts a `fetch()` request.
     */
    url: {
      check: "String",
      nullable: true,
      init: null,
      apply: "_applyUrl",
      event: "changeUrl"
    },

    /**
     * HTTP request method (`"GET"`, `"POST"`, `"PUT"`, `"PATCH"`, `"DELETE"`, `"HEAD"`, `"OPTIONS"`).
     */
    method: {
      check: ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD", "OPTIONS"],
      init: "GET",
      event: "changeMethod"
    },

    /**
     * Map of HTTP request headers merged into every request.
     */
    headers: {
      nullable: true,
      init: null,
      apply: "_applyHeaders",
      event: "changeHeaders"
    },

    /**
     * Default request body payload (`Object`, `Array`, reactive `Proxy` model, `FormData`, `URLSearchParams`, or `string`).
     */
    body: {
      nullable: true,
      init: null,
      event: "changeBody"
    },

    /**
     * Fetch credentials mode (`"omit"`, `"same-origin"`, `"include"`).
     */
    credentials: {
      check: ["omit", "same-origin", "include"],
      init: "same-origin",
      event: "changeCredentials"
    },

    /**
     * Expected response parsing mode (`"json"`, `"text"`, `"blob"`, `"arrayBuffer"`).
     */
    responseType: {
      check: ["json", "text", "blob", "arrayBuffer"],
      init: "json",
      event: "changeResponseType"
    },

    /**
     * Whether setting `url` when `method === "GET"` automatically triggers a request.
     */
    autoFetch: {
      check: "Boolean",
      init: true
    },

    /**
     * HTTP status code from the most recent response (e.g. `200`, `201`, `204`, `404`, `500`).
     */
    statusCode: {
      check: "Integer",
      nullable: true,
      init: null,
      event: "changeStatusCode"
    },

    /**
     * Plain object map of response headers from the most recent response.
     */
    responseHeaders: {
      nullable: true,
      init: null,
      event: "changeResponseHeaders"
    },

    /**
     * Whether a `fetch()` request is currently in flight (`true` during `"sending"` / `"receiving"`).
     */
    loading: {
      check: "Boolean",
      init: false,
      event: "changeLoading"
    },

    /**
     * Optional request timeout in milliseconds (uses `AbortSignal.timeout(ms)` when `> 0`).
     */
    timeout: {
      check: "Integer",
      nullable: true,
      init: null
    },

    /**
     * Optional backend contract adapter preset (`"offset"`, `"laravel"`, `"spring"`,
     * `"drf"`, `"cursor"`) or custom `IDataAdapter` / `ville.data.DataAdapter` instance
     * (`STRAT-CORE-15`). When set, responses are normalized via `DataAdapter.parseResponse()`
     * and pagination metadata is exposed via `getLastPageMeta()`.
     */
    adapter: {
      nullable: true,
      init: null,
      event: "changeAdapter"
    },

    /**
     * Optional CSRF cookie name read on mutating HTTP requests (`POST`, `PUT`, `PATCH`,
     * `DELETE`), e.g. `"XSRF-TOKEN"` (Laravel) or `"csrftoken"` (Django).
     */
    csrfCookie: {
      check: "String",
      nullable: true,
      init: null
    },

    /**
     * Optional CSRF HTTP request header name paired with `csrfCookie`, e.g.
     * `"X-XSRF-TOKEN"` (Laravel) or `"X-CSRFToken"` (Django).
     */
    csrfHeader: {
      check: "String",
      nullable: true,
      init: null
    },

    /**
     * When `true`, caches response `ETag` values per URL, sends `If-None-Match` on
     * subsequent `GET` requests, and cleanly preserves cached data on `304 Not Modified`.
     */
    useEtag: {
      check: "Boolean",
      init: false
    },

    /**
     * When `true`, automatically attaches a unique `Idempotency-Key` header on `POST`
     * and `PATCH` requests unless explicitly provided.
     */
    autoIdempotency: {
      check: "Boolean",
      init: false
    }
  },

  members: {
    /** @type {ville.data.marshal.Json|null} @protected */
    _marshaler: null,

    /** @type {Object|null} @protected */
    _delegate: null,

    /** @type {RequestInit|null} @private */
    __requestInit: null,

    /** @type {Object<string, string>|null} @private */
    __customHeaders: null,

    /** @type {AbortController|null} @private */
    __abortController: null,

    /** @type {Function|null} @private */
    __fetchImpl: null,

    /** @type {Map<string, { etag: string, response: any, model: any, pageMeta: Object|null }>|null} @private */
    __etagCache: null,

    /** @type {Object|null} @private */
    __lastPageMeta: null,

    /**
     * Returns pagination metadata extracted from the most recent adapter-normalized
     * response (`{ total, page, pageSize, nextCursor, prevCursor, hasMore, meta }`),
     * or `null` when no `adapter` is configured.
     *
     * @returns {Object|null}
     */
    getLastPageMeta() {
      return this.__lastPageMeta;
    },

    /**
     * Clears cached `ETag` entries (for a single URL or the entire store cache).
     *
     * @param {string} [url] Optional URL key to evict.
     * @returns {this}
     */
    clearEtagCache(url) {
      if (this.__etagCache) {
        if (url != null) {
          this.__etagCache.delete(url);
        } else {
          this.__etagCache.clear();
        }
      }
      return this;
    },

    /**
     * Checks whether a header name is already present in `headers` (case-insensitive).
     *
     * @param {Object<string, string>} headers
     * @param {string} name
     * @returns {boolean}
     * @private
     */
    __hasHeader(headers, name) {
      if (!headers || !name) return false;
      const lower = name.toLowerCase();
      return Object.keys(headers).some((k) => k.toLowerCase() === lower);
    },

    /**
     * Reads and `decodeURIComponent`-decodes a cookie value by name from `cookieSource`
     * or `document.cookie` (critical for Laravel's URL-encoded `XSRF-TOKEN` cookie).
     *
     * @param {string} cookieName
     * @param {string|null} [cookieSource]
     * @returns {string|null}
     * @private
     */
    __readCookie(cookieName, cookieSource) {
      if (!cookieName) return null;
      const rawCookies =
        typeof cookieSource === "string"
          ? cookieSource
          : typeof document !== "undefined" && typeof document.cookie === "string"
          ? document.cookie
          : "";
      if (!rawCookies) return null;
      const prefix = `${cookieName}=`;
      const parts = rawCookies.split(";");
      for (let i = 0; i < parts.length; i++) {
        const entry = parts[i].trim();
        if (entry.startsWith(prefix)) {
          const val = entry.slice(prefix.length);
          try {
            return decodeURIComponent(val);
          } catch (_) {
            return val;
          }
        }
      }
      return null;
    },

    /**
     * Generates a UUID v4 idempotency key via `crypto.randomUUID()` with safe fallback.
     *
     * @returns {string}
     * @private
     */
    __generateIdempotencyKey() {
      if (
        typeof globalThis.crypto !== "undefined" &&
        typeof globalThis.crypto.randomUUID === "function"
      ) {
        return globalThis.crypto.randomUUID();
      }
      return `ville-${Date.now().toString(36)}-${Math.random()
        .toString(36)
        .slice(2, 12)}`;
    },

    /**
     * Looks up a response header case-insensitively across both `Headers` and plain objects.
     *
     * @param {Headers|Object|null} headers
     * @param {string} name
     * @returns {string|null}
     * @private
     */
    __getResponseHeader(headers, name) {
      if (!headers || !name) return null;
      if (typeof headers.get === "function") {
        return headers.get(name);
      }
      if (name in headers) {
        return headers[name];
      }
      const lower = name.toLowerCase();
      for (const [k, v] of Object.entries(headers)) {
        if (k.toLowerCase() === lower) {
          return v;
        }
      }
      return null;
    },

    /**
     * Returns `true` if `model` is currently pinned inside the `ETag` cache.
     *
     * @param {*} model
     * @returns {boolean}
     * @private
     */
    __isModelInEtagCache(model) {
      if (!model || !this.__etagCache) return false;
      for (const entry of this.__etagCache.values()) {
        if (entry && entry.model === model) {
          return true;
        }
      }
      return false;
    },

    /**
     * Injects a custom `fetch(url, init)` implementation (useful for unit testing,
     * offline fixtures, or custom auth/interceptor pipelines).
     *
     * @param {Function|null} fn Custom fetch function.
     * @returns {this}
     */
    setFetchImpl(fn) {
      this.__fetchImpl = typeof fn === "function" ? fn : null;
      return this;
    },

    /**
     * Returns the active `fetch` implementation (`this.__fetchImpl` or `globalThis.fetch`).
     *
     * @returns {Function}
     */
    getFetchImpl() {
      return this.__fetchImpl || globalThis.fetch;
    },

    /**
     * Property apply handler for `headers`.
     *
     * @param {Object<string, string>|null} value
     * @protected
     */
    _applyHeaders(value) {
      this.__customHeaders = Object.assign(
        {},
        this.__customHeaders || {},
        value || {}
      );
    },

    /**
     * Sets a single HTTP request header (`qx.io.request.Xhr` parity).
     *
     * @param {string} key Header name.
     * @param {string} value Header value.
     * @returns {this}
     */
    setRequestHeader(key, value) {
      if (!this.__customHeaders) {
        this.__customHeaders = {};
      }
      this.__customHeaders[key] = String(value);
      return this;
    },

    /**
     * Retrieves a configured HTTP request header by name (case-insensitive lookup).
     *
     * @param {string} key Header name.
     * @returns {string|undefined}
     */
    getRequestHeader(key) {
      if (!this.__customHeaders || !key) return undefined;
      if (key in this.__customHeaders) return this.__customHeaders[key];
      const lower = key.toLowerCase();
      for (const [k, v] of Object.entries(this.__customHeaders)) {
        if (k.toLowerCase() === lower) return v;
      }
      return undefined;
    },

    /**
     * Removes a configured HTTP request header.
     *
     * @param {string} key Header name.
     * @returns {this}
     */
    removeRequestHeader(key) {
      if (this.__customHeaders && key) {
        delete this.__customHeaders[key];
        const lower = key.toLowerCase();
        for (const k of Object.keys(this.__customHeaders)) {
          if (k.toLowerCase() === lower) {
            delete this.__customHeaders[k];
          }
        }
      }
      return this;
    },

    /**
     * Convenience helper to configure an `Authorization: Bearer <token>` header.
     *
     * @param {string|null} token Bearer token string, or `null` to remove `Authorization`.
     * @returns {this}
     */
    setBearerToken(token) {
      if (token) {
        this.setRequestHeader("Authorization", `Bearer ${token}`);
      } else {
        this.removeRequestHeader("Authorization");
      }
      return this;
    },

    /**
     * Resolves Qooxdoo resource/alias paths and optional query parameters into a final URL string.
     *
     * @param {string} rawUrl Input URL.
     * @param {Object<string, *>|URLSearchParams|null} [queryParams] Optional query parameters to append.
     * @returns {string}
     * @protected
     */
    _resolveUrl(rawUrl, queryParams) {
      let resolvedUrl = rawUrl;
      if (ville.util?.AliasManager) {
        resolvedUrl = ville.util.AliasManager.getInstance().resolve(resolvedUrl);
      }
      if (ville.util?.ResourceManager) {
        resolvedUrl = ville.util.ResourceManager.getInstance().toUri(resolvedUrl);
      }
      if (queryParams && typeof queryParams === "object") {
        const params =
          queryParams instanceof URLSearchParams
            ? queryParams
            : new URLSearchParams(
                Object.entries(queryParams)
                  .filter(([, v]) => v !== undefined && v !== null)
                  .map(([k, v]) => [k, String(v)])
              );
        const qs = params.toString();
        if (qs) {
          resolvedUrl += (resolvedUrl.includes("?") ? "&" : "?") + qs;
        }
      }
      return resolvedUrl;
    },

    /**
     * Property apply handler for `url`.
     *
     * @param {string|null} value New URL.
     * @protected
     */
    _applyUrl(value) {
      if (value != null && this.getAutoFetch() && this.getMethod() === "GET") {
        this._createRequest(this._resolveUrl(value));
      }
    },

    /**
     * Aborts any in-flight `fetch()` request.
     */
    abort() {
      if (this.__abortController) {
        this.__abortController.abort();
        this.__abortController = null;
        this.setLoading(false);
        this.setState("aborted");
      }
    },

    /**
     * Reloads data from the current `url` using current store settings.
     *
     * @param {RequestInit} [overrideInit] Optional per-call `fetch()` options.
     * @returns {Promise<*>|null} Promise resolving to the reactive model, or `null`.
     */
    reload(overrideInit) {
      const url = this.getUrl();
      if (url != null) {
        return this._createRequest(this._resolveUrl(url), overrideInit);
      }
      return null;
    },

    /**
     * Sends the request using the store's currently configured `url`, `method`, `headers`, and `body`
     * (`qx.io.request.Xhr.prototype.send()` drop-in compatibility).
     *
     * @param {*} [bodyOverride] Optional body payload override.
     * @param {RequestInit} [overrideInit] Optional per-call `fetch()` options.
     * @returns {Promise<*>|null}
     */
    send(bodyOverride, overrideInit) {
      const opts = Object.assign({}, overrideInit || {});
      if (bodyOverride !== undefined) {
        opts.body = bodyOverride;
      }
      return this.request(opts);
    },

    /**
     * Executes an HTTP request with arbitrary per-call overrides (`url`, `method`, `headers`, `body`, `credentials`, `responseType`, `queryParams`).
     *
     * @param {{
     *   url?: string,
     *   method?: "GET"|"POST"|"PUT"|"PATCH"|"DELETE"|"HEAD"|"OPTIONS",
     *   headers?: Record<string, string>,
     *   body?: any,
     *   credentials?: "omit"|"same-origin"|"include",
     *   responseType?: "json"|"text"|"blob"|"arrayBuffer",
     *   queryParams?: Record<string, any>|URLSearchParams,
     *   signal?: AbortSignal
     * }} [options={}] Request options.
     * @returns {Promise<*>}
     */
    request(options = {}) {
      const rawUrl = options.url || this.getUrl();
      if (!rawUrl) {
        throw new Error("ville.data.store.Fetch.request() requires a URL.");
      }
      let effectiveQueryParams = options.queryParams;
      const activeAdapter = options.adapter ?? this.getAdapter();
      if (options.query && typeof options.query === "object") {
        const adapted = ville.data.DataAdapter.buildQuery(
          options.query,
          activeAdapter || "offset"
        );
        if (effectiveQueryParams instanceof URLSearchParams) {
          const merged = new URLSearchParams(adapted);
          for (const [k, v] of effectiveQueryParams.entries()) {
            merged.set(k, v);
          }
          effectiveQueryParams = merged;
        } else {
          effectiveQueryParams = Object.assign(
            {},
            adapted,
            effectiveQueryParams || {}
          );
        }
      }
      const resolvedUrl = this._resolveUrl(rawUrl, effectiveQueryParams);
      return this._createRequest(resolvedUrl, options);
    },

    /**
     * Executes an HTTP `GET` request.
     *
     * @param {string|Object} [urlOrOptions] Optional URL string or options object.
     * @param {Object<string, *>} [queryParams] Optional query parameters map.
     * @returns {Promise<*>}
     */
    get(urlOrOptions, queryParams) {
      if (typeof urlOrOptions === "string") {
        return this.request({
          url: urlOrOptions,
          method: "GET",
          queryParams
        });
      }
      return this.request(
        Object.assign({ method: "GET", queryParams }, urlOrOptions || {})
      );
    },

    /**
     * Executes an HTTP `POST` request with automatic JSON body serialization.
     * Supports both `store.post(payload, options)` (using `store.getUrl()`) and `store.post(url, payload, options)`.
     *
     * @param {string|*} [urlOrBody] Endpoint URL string (if 2+ arguments or if `this.getUrl()` is unset) or body payload.
     * @param {*} [bodyOrOptions] Body payload (when first arg is URL) or options object.
     * @param {Object} [options] Optional request options when first arg is URL.
     * @returns {Promise<*>}
     */
    post(urlOrBody, bodyOrOptions, options) {
      return this.__dispatchWriteVerb("POST", urlOrBody, bodyOrOptions, options);
    },

    /**
     * Executes an HTTP `PUT` request with automatic JSON body serialization.
     *
     * @param {string|*} [urlOrBody] Endpoint URL string or body payload.
     * @param {*} [bodyOrOptions] Body payload or options object.
     * @param {Object} [options] Optional request options.
     * @returns {Promise<*>}
     */
    put(urlOrBody, bodyOrOptions, options) {
      return this.__dispatchWriteVerb("PUT", urlOrBody, bodyOrOptions, options);
    },

    /**
     * Executes an HTTP `PATCH` request with automatic JSON body serialization.
     *
     * @param {string|*} [urlOrBody] Endpoint URL string or body payload.
     * @param {*} [bodyOrOptions] Body payload or options object.
     * @param {Object} [options] Optional request options.
     * @returns {Promise<*>}
     */
    patch(urlOrBody, bodyOrOptions, options) {
      return this.__dispatchWriteVerb("PATCH", urlOrBody, bodyOrOptions, options);
    },

    /**
     * Executes an HTTP `DELETE` request.
     *
     * @param {string|Object} [urlOrOptions] Optional URL string or options object.
     * @param {Object} [options] Optional request options when first arg is URL.
     * @returns {Promise<*>}
     */
    del(urlOrOptions, options) {
      if (typeof urlOrOptions === "string") {
        return this.request(
          Object.assign({}, options || {}, {
            url: urlOrOptions,
            method: "DELETE"
          })
        );
      }
      return this.request(
        Object.assign({}, urlOrOptions || {}, { method: "DELETE" })
      );
    },

    /**
     * Standard alias for `del(urlOrOptions, options)`.
     *
     * @param {string|Object} [urlOrOptions]
     * @param {Object} [options]
     * @returns {Promise<*>}
     */
    delete(urlOrOptions, options) {
      return this.del(urlOrOptions, options);
    },

    /**
     * Internal helper that normalizes `(body, options)` vs `(url, body, options)` argument signatures
     * for `post()`, `put()`, and `patch()`.
     *
     * @param {"POST"|"PUT"|"PATCH"} method
     * @param {string|*} urlOrBody
     * @param {*} bodyOrOptions
     * @param {Object} [options]
     * @returns {Promise<*>}
     * @private
     */
    __dispatchWriteVerb(method, urlOrBody, bodyOrOptions, options) {
      if (
        typeof urlOrBody === "string" &&
        (arguments.length >= 3 || !this.getUrl() || urlOrBody.startsWith("http") || urlOrBody.startsWith("/"))
      ) {
        return this.request(
          Object.assign({}, options || {}, {
            url: urlOrBody,
            method,
            body: bodyOrOptions
          })
        );
      }
      return this.request(
        Object.assign({}, bodyOrOptions || {}, {
          method,
          body: urlOrBody
        })
      );
    },

    /**
     * Serializes a request body payload and sets default `Content-Type` header when appropriate.
     *
     * @param {*} rawBody Input body value.
     * @param {Object<string, string>} headers Mutable headers object.
     * @returns {*} Fetch-ready body (`string`, `FormData`, `URLSearchParams`, `Blob`, or `undefined`).
     * @protected
     */
    _prepareRequestBody(rawBody, headers) {
      if (rawBody === undefined || rawBody === null) {
        return undefined;
      }
      if (typeof rawBody === "string") {
        return rawBody;
      }
      if (
        (typeof FormData !== "undefined" && rawBody instanceof FormData) ||
        (typeof URLSearchParams !== "undefined" && rawBody instanceof URLSearchParams) ||
        (typeof Blob !== "undefined" && rawBody instanceof Blob) ||
        (typeof ArrayBuffer !== "undefined" && rawBody instanceof ArrayBuffer)
      ) {
        return rawBody;
      }

      const hasContentType = Object.keys(headers).some(
        (k) => k.toLowerCase() === "content-type"
      );
      if (!hasContentType) {
        headers["Content-Type"] = "application/json";
      }

      const plainPayload = ville.data.marshal.Json.toPlainObject(rawBody);
      return JSON.stringify(plainPayload);
    },

    /**
     * Executes the native `fetch()` request with automatic `AbortController` and
     * `AbortSignal.timeout()` management.
     *
     * @param {string} url Resolved request URL.
     * @param {Object} [overrideInit] Optional per-call `fetch()` options.
     * @returns {Promise<*>} Promise resolving to the marshaled model (or raw response data).
     * @protected
     */
    async _createRequest(url, overrideInit) {
      if (this.__abortController) {
        this.__abortController.abort();
      }

      const controller = new AbortController();
      this.__abortController = controller;

      const timeoutMs = this.getTimeout();
      const signals = [controller.signal];
      if (overrideInit && overrideInit.signal) {
        signals.push(overrideInit.signal);
      }
      if (
        timeoutMs &&
        timeoutMs > 0 &&
        typeof AbortSignal !== "undefined" &&
        typeof AbortSignal.timeout === "function"
      ) {
        signals.push(AbortSignal.timeout(timeoutMs));
      }

      const signal =
        signals.length > 1 &&
        typeof AbortSignal !== "undefined" &&
        typeof AbortSignal.any === "function"
          ? AbortSignal.any(signals)
          : signals[0];

      const effectiveMethod = String(
        overrideInit?.method || this.getMethod() || "GET"
      ).toUpperCase();
      const effectiveCredentials =
        overrideInit?.credentials || this.getCredentials() || "same-origin";
      const effectiveResponseType =
        overrideInit?.responseType || this.getResponseType() || "json";

      const mergedHeaders = Object.assign(
        {
          Accept:
            effectiveResponseType === "json"
              ? "application/json"
              : "*/*"
        },
        this.__requestInit?.headers || {},
        this.getHeaders() || {},
        this.__customHeaders || {},
        overrideInit?.headers || {}
      );

      // CSRF cookie -> header injection on mutating verbs (`POST`, `PUT`, `PATCH`, `DELETE`)
      const isMutating =
        effectiveMethod === "POST" ||
        effectiveMethod === "PUT" ||
        effectiveMethod === "PATCH" ||
        effectiveMethod === "DELETE";
      const csrfCookieName = overrideInit?.csrfCookie ?? this.getCsrfCookie();
      if (isMutating && csrfCookieName) {
        const csrfHeaderName =
          overrideInit?.csrfHeader ??
          this.getCsrfHeader() ??
          (csrfCookieName === "csrftoken" ? "X-CSRFToken" : "X-XSRF-TOKEN");
        if (!this.__hasHeader(mergedHeaders, csrfHeaderName)) {
          const csrfToken = this.__readCookie(
            csrfCookieName,
            overrideInit?.cookieSource
          );
          if (csrfToken) {
            mergedHeaders[csrfHeaderName] = csrfToken;
          }
        }
      }

      // Idempotency-Key header injection (`idempotencyKey` or `autoIdempotency` on POST/PATCH)
      const explicitIdempotencyKey = overrideInit?.idempotencyKey;
      const autoIdem = Boolean(
        overrideInit?.autoIdempotency ?? this.getAutoIdempotency()
      );
      if (
        explicitIdempotencyKey != null &&
        explicitIdempotencyKey !== "" &&
        !this.__hasHeader(mergedHeaders, "Idempotency-Key")
      ) {
        mergedHeaders["Idempotency-Key"] = String(explicitIdempotencyKey);
      } else if (
        autoIdem &&
        (effectiveMethod === "POST" || effectiveMethod === "PATCH") &&
        !this.__hasHeader(mergedHeaders, "Idempotency-Key")
      ) {
        mergedHeaders["Idempotency-Key"] = this.__generateIdempotencyKey();
      }

      // Conditional GET `If-None-Match` ETag header
      const useEtag = Boolean(overrideInit?.useEtag ?? this.getUseEtag());
      if (
        useEtag &&
        effectiveMethod === "GET" &&
        this.__etagCache &&
        this.__etagCache.has(url) &&
        !this.__hasHeader(mergedHeaders, "If-None-Match")
      ) {
        mergedHeaders["If-None-Match"] = this.__etagCache.get(url).etag;
      }

      const rawBody =
        overrideInit && "body" in overrideInit
          ? overrideInit.body
          : this.getBody();

      const preparedBody =
        effectiveMethod === "GET" || effectiveMethod === "HEAD"
          ? undefined
          : this._prepareRequestBody(rawBody, mergedHeaders);

      const init = Object.assign(
        {},
        this.__requestInit || {},
        overrideInit || {},
        {
          method: effectiveMethod,
          headers: mergedHeaders,
          credentials: effectiveCredentials,
          signal
        }
      );

      delete init.queryParams;
      delete init.query;
      delete init.responseType;
      delete init.autoFetch;
      delete init.adapter;
      delete init.csrfCookie;
      delete init.csrfHeader;
      delete init.cookieSource;
      delete init.useEtag;
      delete init.idempotencyKey;
      delete init.autoIdempotency;

      if (preparedBody !== undefined) {
        init.body = preparedBody;
      } else {
        delete init.body;
      }

      if (this._delegate && typeof this._delegate.configureRequest === "function") {
        this._delegate.configureRequest(init);
      }

      this.setLoading(true);
      this.setState("sending");

      const fetchFn = this.getFetchImpl();
      if (typeof fetchFn !== "function") {
        this.setLoading(false);
        this.setState("failed");
        const noFetchErr = new Error("Global fetch() is not available.");
        this.fireDataEvent("error", noFetchErr);
        return null;
      }

      try {
        const response = await fetchFn(url, init);
        if (this.isDisposed() || this.__abortController !== controller) {
          return null;
        }

        this.setState("receiving");
        if (typeof response.status === "number") {
          this.setStatusCode(response.status);
        }
        if (response.headers && typeof response.headers.entries === "function") {
          this.setResponseHeaders(Object.fromEntries(response.headers.entries()));
        } else if (response.headers && typeof response.headers === "object") {
          this.setResponseHeaders(Object.assign({}, response.headers));
        }

        // Clean `304 Not Modified` handling when `useEtag` is enabled
        if (response.status === 304 && useEtag) {
          const cached = this.__etagCache ? this.__etagCache.get(url) : null;
          if (cached) {
            this.__lastPageMeta = cached.pageMeta ?? null;
            if (this.getResponse() !== cached.response) {
              this.setResponse(cached.response);
            }
            if (this.getModel() !== cached.model) {
              this.setModel(cached.model);
            }
          }
          const activeModel = cached ? cached.model : this.getModel();
          this.__abortController = null;
          this.setLoading(false);
          this.setState("completed");
          this.fireDataEvent("loaded", activeModel);
          this.fireDataEvent("success", activeModel);
          return activeModel;
        }

        if (!response.ok) {
          this.setLoading(false);
          this.setState("failed");
          this.fireDataEvent("error", response);
          return null;
        }

        let data = null;
        if (response.status === 204 || effectiveMethod === "HEAD") {
          data = null;
        } else if (effectiveResponseType === "text") {
          data = await response.text();
        } else if (effectiveResponseType === "blob" && typeof response.blob === "function") {
          data = await response.blob();
        } else if (
          effectiveResponseType === "arrayBuffer" &&
          typeof response.arrayBuffer === "function"
        ) {
          data = await response.arrayBuffer();
        } else {
          const rawText =
            typeof response.text === "function"
              ? await response.text()
              : response.body != null
              ? JSON.stringify(response.body)
              : "";
          if (this.isDisposed() || this.__abortController !== controller) {
            return null;
          }
          try {
            data = rawText ? JSON.parse(rawText) : null;
          } catch (parseErr) {
            this.setLoading(false);
            this.setState("failed");
            this.fireDataEvent("parseError", { response, error: parseErr });
            return null;
          }
        }

        if (this._delegate && typeof this._delegate.manipulateData === "function") {
          data = this._delegate.manipulateData(data);
        }

        const activeAdapter = overrideInit?.adapter ?? this.getAdapter();
        let marshalSource = data;
        if (
          activeAdapter &&
          effectiveResponseType === "json" &&
          data !== null &&
          typeof data === "object"
        ) {
          const normalizedPage = ville.data.DataAdapter.parseResponse(
            data,
            activeAdapter
          );
          this.__lastPageMeta = {
            total: normalizedPage.total,
            page: normalizedPage.page,
            pageSize: normalizedPage.pageSize,
            nextCursor: normalizedPage.nextCursor,
            prevCursor: normalizedPage.prevCursor,
            hasMore: normalizedPage.hasMore,
            meta: normalizedPage.meta
          };
          marshalSource = normalizedPage.items;
        } else {
          this.__lastPageMeta = null;
        }

        this.setResponse(data);

        const oldModel = this.getModel();
        const newModel =
          effectiveResponseType === "json" &&
          marshalSource !== null &&
          typeof marshalSource === "object"
            ? this._marshaler.toModel(marshalSource, true)
            : marshalSource;
        this.setModel(newModel);

        // Cache ETag + response/model snapshot for future conditional GETs
        if (useEtag && effectiveMethod === "GET" && this.__etagCache) {
          const etagVal = this.__getResponseHeader(response.headers, "etag");
          if (etagVal) {
            this.__etagCache.set(url, {
              etag: String(etagVal),
              response: data,
              model: newModel,
              pageMeta: this.__lastPageMeta
            });
          }
        }

        if (
          oldModel &&
          oldModel !== newModel &&
          !this.__isModelInEtagCache(oldModel) &&
          typeof oldModel.dispose === "function" &&
          !oldModel.isDisposed()
        ) {
          oldModel.dispose();
        }

        this.__abortController = null;
        this.setLoading(false);
        this.setState("completed");
        this.fireDataEvent("loaded", newModel);
        this.fireDataEvent("success", newModel);
        return newModel;
      } catch (err) {
        if (this.isDisposed()) {
          return null;
        }
        this.setLoading(false);
        if (err && err.name === "TimeoutError") {
          this.setState("timeout");
        } else if (err && err.name === "AbortError") {
          this.setState("aborted");
        } else {
          this.setState("failed");
        }
        this.fireDataEvent("error", err);
        return null;
      }
    }
  },

  defer(statics) {
    if (globalThis.qx) {
      globalThis.qx.data = globalThis.qx.data || {};
      globalThis.qx.data.store = globalThis.qx.data.store || {};
      globalThis.qx.data.store.Json = statics;
      globalThis.qx.data.store.Fetch = statics;
      globalThis.qx.io = globalThis.qx.io || {};
      globalThis.qx.io.request = globalThis.qx.io.request || {};
      globalThis.qx.io.request.Xhr = statics;
    }
  },

  destruct() {
    if (this.__abortController) {
      this.__abortController.abort();
      this.__abortController = null;
    }
    this._disposeObjects("_marshaler");
    this._delegate = null;
    this.__requestInit = null;
    this.__customHeaders = null;
    this.__fetchImpl = null;
    if (this.__etagCache) {
      this.__etagCache.clear();
      this.__etagCache = null;
    }
    this.__lastPageMeta = null;
  }
});

  }
  return globalThis.ville?.data?.store?.Fetch;
})();
export default Fetch;
