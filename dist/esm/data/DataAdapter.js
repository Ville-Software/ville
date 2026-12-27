import { ville, qx } from "../kernel.js";

export const DataAdapter = /*#__PURE__*/ (() => {
  if (!globalThis.ville?.data?.DataAdapter) {
/**
 * Backend Contract & Shape Normalization Adapter (`ville.data.DataAdapter` — `STRAT-CORE-15`).
 *
 * Bridges Ville UI's canonical frontend list/pagination, key-casing, and form-validation
 * contracts with real-world REST/JSON backend conventions across 5 built-in presets
 * (`"offset"`, `"laravel"`, `"spring"`, `"drf"`, `"cursor"`) plus custom `IDataAdapter`
 * objects and `IErrorNormalizer` functions.
 *
 * Capabilities:
 * - **Query Translation (`buildQuery`)**: Maps canonical `{ page, pageSize, offset, limit,
 *   cursor, sortBy, sortDir, search }` into framework-idiomatic query maps.
 * - **Envelope Normalization (`parseResponse`)**: Auto-detects or explicitly normalizes
 *   Laravel paginators (API Resource `{ data, meta, links }` & Eloquent root-level),
 *   Spring Data `Page` / `Slice`, Django REST Framework (`{ results, count, next, previous }`),
 *   cursor envelopes (`next_cursor` / `nextCursor`, `has_more` / `hasMore`), generic
 *   `{ items, total }`, and plain arrays into `{ items, total, page, pageSize, nextCursor,
 *   prevCursor, hasMore, meta }`.
 * - **Validation Error Normalization (`normalizeErrors`)**: Auto-detects Laravel 422,
 *   RFC 9457 Problem Details, FastAPI / Pydantic v2 `detail[].loc` (stripping leading
 *   `"body"` / `"query"` / `"path"` / `"header"`), Django / DRF (`non_field_errors`,
 *   `detail`, field arrays), and flat Inertia error bags into `{ fieldErrors, formErrors,
 *   status, title }`.
 * - **Key-Casing Utilities**: `toSnakeCase()`, `toCamelCase()`, and deep `convertKeys()`.
 */
ville.Class.define("ville.data.DataAdapter", {
  extend: ville.core.Object,

  /**
   * @param {string|Object|Function} [presetOrAdapter="offset"] Built-in preset name (`"offset"`, `"laravel"`, `"spring"`, `"drf"`, `"cursor"`, `"auto"`), custom `IDataAdapter` object, or `IErrorNormalizer` function.
   * @param {{ searchParam?: string }} [options={}] Optional adapter configuration (e.g., `{ searchParam: "search" }` for Laravel).
   */
  construct(presetOrAdapter = "offset", options = {}) {
    this.base(arguments);
    this.__options = options && typeof options === "object" ? Object.assign({}, options) : {};
    this.__presetName =
      typeof presetOrAdapter === "string"
        ? presetOrAdapter.toLowerCase()
        : presetOrAdapter && typeof presetOrAdapter === "object" && presetOrAdapter.name
        ? String(presetOrAdapter.name)
        : "custom";
    this.__adapter = ville.data.DataAdapter.resolve(presetOrAdapter);
  },

  statics: {
    /**
     * Converts a `camelCase`, `PascalCase`, or `kebab-case` identifier to `snake_case`.
     *
     * @param {string} str Input string.
     * @returns {string}
     */
    toSnakeCase(str) {
      if (typeof str !== "string" || !str) return str;
      return str
        .replace(/([A-Z]+)([A-Z][a-z])/g, "$1_$2")
        .replace(/([a-z0-9])([A-Z])/g, "$1_$2")
        .replace(/-/g, "_")
        .toLowerCase();
    },

    /**
     * Converts a `snake_case` or `kebab-case` identifier to `camelCase`.
     *
     * @param {string} str Input string.
     * @returns {string}
     */
    toCamelCase(str) {
      if (typeof str !== "string" || !str) return str;
      return str.replace(/[_-]+([a-zA-Z0-9])/g, (_, ch) => ch.toUpperCase());
    },

    /**
     * Deeply converts plain object keys according to `mode` (`"snake"`, `"camel"`, or `"raw"`).
     * Non-plain built-ins (`Date`, `Blob`, `File`, `FormData`, `RegExp`, typed arrays) are preserved untouched.
     *
     * @param {*} obj Input value.
     * @param {"snake"|"camel"|"raw"} [mode="raw"] Key conversion mode.
     * @returns {*}
     */
    convertKeys(obj, mode = "raw") {
      if (!mode || mode === "raw" || obj == null || typeof obj !== "object") {
        return obj;
      }
      if (Array.isArray(obj)) {
        return obj.map((item) => ville.data.DataAdapter.convertKeys(item, mode));
      }
      const proto = Object.getPrototypeOf(obj);
      if (proto !== Object.prototype && proto !== null) {
        return obj;
      }
      const transform =
        mode === "snake"
          ? ville.data.DataAdapter.toSnakeCase
          : mode === "camel"
          ? ville.data.DataAdapter.toCamelCase
          : null;
      if (!transform) return obj;

      const out = {};
      for (const [k, v] of Object.entries(obj)) {
        out[transform(k)] = ville.data.DataAdapter.convertKeys(v, mode);
      }
      return out;
    },

    /**
     * Extracts the first human-readable error message from a string, array, or object entry.
     *
     * @param {*} val
     * @returns {string}
     * @private
     */
    __extractFirstMessage(val) {
      if (val == null) return "";
      if (typeof val === "string") return val;
      if (Array.isArray(val)) {
        for (let i = 0; i < val.length; i++) {
          const msg = ville.data.DataAdapter.__extractFirstMessage(val[i]);
          if (msg) return msg;
        }
        return "";
      }
      if (typeof val === "object") {
        if (typeof val.message === "string") return val.message;
        if (typeof val.reason === "string") return val.reason;
        if (typeof val.msg === "string") return val.msg;
        if (typeof val.detail === "string") return val.detail;
      }
      return String(val);
    },

    /**
     * Normalizes a response object into the canonical list envelope shape.
     *
     * @param {*} payload
     * @returns {{ items: Array, total: number|null, page: number|null, pageSize: number|null, nextCursor: string|null, prevCursor: string|null, hasMore: boolean, meta: Object|null }}
     * @private
     */
    __parseLaravelResponse(payload) {
      if (!payload || typeof payload !== "object") {
        return ville.data.DataAdapter.__emptyPage();
      }
      const items = Array.isArray(payload.data)
        ? payload.data
        : Array.isArray(payload.items)
        ? payload.items
        : [];
      const src =
        payload.meta && typeof payload.meta === "object" ? payload.meta : payload;
      const total = src.total != null ? Number(src.total) : null;
      const page = src.current_page != null ? Number(src.current_page) : null;
      const pageSize = src.per_page != null ? Number(src.per_page) : null;
      const lastPage = src.last_page != null ? Number(src.last_page) : null;
      const nextCursor =
        src.next_cursor ??
        payload.next_cursor ??
        payload.links?.next ??
        payload.next_page_url ??
        null;
      const prevCursor =
        src.prev_cursor ??
        payload.prev_cursor ??
        payload.links?.prev ??
        payload.prev_page_url ??
        null;
      const hasMore =
        lastPage != null && page != null
          ? page < lastPage
          : Boolean(nextCursor);
      const meta =
        payload.meta && typeof payload.meta === "object"
          ? Object.assign(
              {},
              payload.meta,
              payload.links ? { links: payload.links } : {}
            )
          : {
              total,
              current_page: page,
              per_page: pageSize,
              last_page: lastPage,
              next_page_url: payload.next_page_url ?? null,
              prev_page_url: payload.prev_page_url ?? null
            };
      return {
        items,
        total,
        page,
        pageSize,
        nextCursor,
        prevCursor,
        hasMore,
        meta
      };
    },

    /**
     * @param {*} payload
     * @returns {{ items: Array, total: number|null, page: number|null, pageSize: number|null, nextCursor: string|null, prevCursor: string|null, hasMore: boolean, meta: Object|null }}
     * @private
     */
    __parseSpringResponse(payload) {
      if (!payload || typeof payload !== "object") {
        return ville.data.DataAdapter.__emptyPage();
      }
      const items = Array.isArray(payload.content)
        ? payload.content
        : Array.isArray(payload.items)
        ? payload.items
        : [];
      const pageObj =
        payload.page && typeof payload.page === "object" ? payload.page : payload;
      const total =
        pageObj.totalElements != null ? Number(pageObj.totalElements) : items.length;
      const zeroBased = pageObj.number != null ? Number(pageObj.number) : 0;
      const page = zeroBased + 1;
      const pageSize =
        pageObj.size != null ? Number(pageObj.size) : items.length || null;
      const totalPages =
        pageObj.totalPages != null ? Number(pageObj.totalPages) : null;
      const hasMore =
        typeof payload.last === "boolean"
          ? !payload.last
          : totalPages != null
          ? page < totalPages
          : false;
      return {
        items,
        total,
        page,
        pageSize,
        nextCursor: null,
        prevCursor: null,
        hasMore,
        meta: {
          totalElements: total,
          number: zeroBased,
          size: pageSize,
          totalPages,
          last: typeof payload.last === "boolean" ? payload.last : !hasMore
        }
      };
    },

    /**
     * @param {*} payload
     * @returns {{ items: Array, total: number|null, page: number|null, pageSize: number|null, nextCursor: string|null, prevCursor: string|null, hasMore: boolean, meta: Object|null }}
     * @private
     */
    __parseDrfResponse(payload) {
      if (!payload || typeof payload !== "object") {
        return ville.data.DataAdapter.__emptyPage();
      }
      const items = Array.isArray(payload.results)
        ? payload.results
        : Array.isArray(payload.items)
        ? payload.items
        : [];
      const total = payload.count != null ? Number(payload.count) : items.length;
      const nextCursor = payload.next ?? null;
      const prevCursor = payload.previous ?? null;
      let page = payload.page != null ? Number(payload.page) : null;
      if (page == null) {
        if (typeof nextCursor === "string") {
          const nextMatch = nextCursor.match(/[?&]page=(\d+)/);
          if (nextMatch) {
            page = Math.max(1, Number(nextMatch[1]) - 1);
          }
        }
        if (page == null && prevCursor == null && nextCursor != null) {
          page = 1;
        }
      }
      const pageSize =
        payload.page_size != null
          ? Number(payload.page_size)
          : items.length || null;
      return {
        items,
        total,
        page,
        pageSize,
        nextCursor,
        prevCursor,
        hasMore: Boolean(nextCursor),
        meta: {
          count: total,
          next: nextCursor,
          previous: prevCursor
        }
      };
    },

    /**
     * @param {*} payload
     * @returns {{ items: Array, total: number|null, page: number|null, pageSize: number|null, nextCursor: string|null, prevCursor: string|null, hasMore: boolean, meta: Object|null }}
     * @private
     */
    __parseCursorResponse(payload) {
      if (!payload || typeof payload !== "object") {
        return ville.data.DataAdapter.__emptyPage();
      }
      const items = Array.isArray(payload.items)
        ? payload.items
        : Array.isArray(payload.data)
        ? payload.data
        : [];
      const nextCursor = payload.nextCursor ?? payload.next_cursor ?? null;
      const prevCursor = payload.prevCursor ?? payload.prev_cursor ?? null;
      const hasMore =
        typeof payload.hasMore === "boolean"
          ? payload.hasMore
          : typeof payload.has_more === "boolean"
          ? payload.has_more
          : Boolean(nextCursor);
      const total = payload.total != null ? Number(payload.total) : null;
      const page = payload.page != null ? Number(payload.page) : null;
      const pageSize =
        payload.pageSize != null
          ? Number(payload.pageSize)
          : payload.limit != null
          ? Number(payload.limit)
          : null;
      return {
        items,
        total,
        page,
        pageSize,
        nextCursor,
        prevCursor,
        hasMore,
        meta:
          payload.meta && typeof payload.meta === "object"
            ? payload.meta
            : { nextCursor, prevCursor, hasMore }
      };
    },

    /**
     * @param {*} payload
     * @returns {{ items: Array, total: number|null, page: number|null, pageSize: number|null, nextCursor: string|null, prevCursor: string|null, hasMore: boolean, meta: Object|null }}
     * @private
     */
    __parseOffsetResponse(payload) {
      if (Array.isArray(payload)) {
        return {
          items: payload,
          total: payload.length,
          page: 1,
          pageSize: payload.length,
          nextCursor: null,
          prevCursor: null,
          hasMore: false,
          meta: null
        };
      }
      if (!payload || typeof payload !== "object") {
        return ville.data.DataAdapter.__emptyPage();
      }
      const items = Array.isArray(payload.items)
        ? payload.items
        : Array.isArray(payload.data)
        ? payload.data
        : [];
      const total =
        payload.total != null
          ? Number(payload.total)
          : payload.count != null
          ? Number(payload.count)
          : items.length;
      const pageSize =
        payload.pageSize != null
          ? Number(payload.pageSize)
          : payload.limit != null
          ? Number(payload.limit)
          : null;
      let page = payload.page != null ? Number(payload.page) : null;
      if (page == null && payload.offset != null && pageSize) {
        page = Math.floor(Number(payload.offset) / pageSize) + 1;
      }
      const nextCursor = payload.nextCursor ?? payload.next_cursor ?? null;
      const prevCursor = payload.prevCursor ?? payload.prev_cursor ?? null;
      let hasMore = false;
      if (typeof payload.hasMore === "boolean") {
        hasMore = payload.hasMore;
      } else if (typeof payload.has_more === "boolean") {
        hasMore = payload.has_more;
      } else if (payload.offset != null && total != null) {
        hasMore = Number(payload.offset) + items.length < total;
      } else if (page != null && pageSize != null && total != null) {
        hasMore = page * pageSize < total;
      } else {
        hasMore = Boolean(nextCursor);
      }
      return {
        items,
        total,
        page,
        pageSize,
        nextCursor,
        prevCursor,
        hasMore,
        meta: payload.meta && typeof payload.meta === "object" ? payload.meta : null
      };
    },

    /**
     * @returns {{ items: Array, total: number, page: null, pageSize: null, nextCursor: null, prevCursor: null, hasMore: false, meta: null }}
     * @private
     */
    __emptyPage() {
      return {
        items: [],
        total: 0,
        page: null,
        pageSize: null,
        nextCursor: null,
        prevCursor: null,
        hasMore: false,
        meta: null
      };
    },

    /**
     * Auto-detects the backend envelope format and parses it into the canonical list shape.
     *
     * @param {*} payload
     * @returns {{ items: Array, total: number|null, page: number|null, pageSize: number|null, nextCursor: string|null, prevCursor: string|null, hasMore: boolean, meta: Object|null }}
     * @private
     */
    __autoParseResponse(payload) {
      if (payload == null) {
        return ville.data.DataAdapter.__emptyPage();
      }
      if (Array.isArray(payload)) {
        return {
          items: payload,
          total: payload.length,
          page: 1,
          pageSize: payload.length,
          nextCursor: null,
          prevCursor: null,
          hasMore: false,
          meta: null
        };
      }
      if (typeof payload !== "object") {
        return ville.data.DataAdapter.__emptyPage();
      }

      // Spring Data Page / Slice
      if (Array.isArray(payload.content)) {
        return ville.data.DataAdapter.__parseSpringResponse(payload);
      }

      // Django REST Framework
      if (Array.isArray(payload.results)) {
        return ville.data.DataAdapter.__parseDrfResponse(payload);
      }

      // Laravel paginator (Resource meta/links or root-level Eloquent paginator)
      if (
        Array.isArray(payload.data) &&
        (payload.current_page != null ||
          payload.per_page != null ||
          payload.next_page_url !== undefined ||
          payload.links != null ||
          (payload.meta &&
            typeof payload.meta === "object" &&
            (payload.meta.current_page != null ||
              payload.meta.per_page != null ||
              payload.meta.last_page != null)))
      ) {
        return ville.data.DataAdapter.__parseLaravelResponse(payload);
      }

      // Cursor envelope
      if (
        (Array.isArray(payload.items) || Array.isArray(payload.data)) &&
        ("next_cursor" in payload ||
          "nextCursor" in payload ||
          "prev_cursor" in payload ||
          "prevCursor" in payload ||
          "has_more" in payload ||
          "hasMore" in payload)
      ) {
        return ville.data.DataAdapter.__parseCursorResponse(payload);
      }

      // Generic { items, total } / { data, total }
      return ville.data.DataAdapter.__parseOffsetResponse(payload);
    },

    /**
     * Auto-detects Laravel 422, RFC 9457 Problem Details, FastAPI/Pydantic v2,
     * Django/DRF, and flat Inertia validation error payloads.
     *
     * @param {*} payload
     * @returns {{ fieldErrors: Object<string, string>, formErrors: string[], status: number|null, title: string|null }}
     * @private
     */
    __autoNormalizeErrors(payload) {
      const result = {
        fieldErrors: {},
        formErrors: [],
        status: null,
        title: null
      };

      if (payload == null) {
        return result;
      }
      if (typeof payload === "string") {
        if (payload) result.formErrors.push(payload);
        return result;
      }
      if (payload instanceof Error) {
        result.formErrors.push(payload.message || String(payload));
        if (typeof payload.status === "number") result.status = payload.status;
        if (payload.name) result.title = payload.name;
        return result;
      }
      if (typeof payload !== "object") {
        result.formErrors.push(String(payload));
        return result;
      }

      const extractMsg = ville.data.DataAdapter.__extractFirstMessage;
      result.status =
        typeof payload.status === "number"
          ? payload.status
          : typeof payload.statusCode === "number"
          ? payload.statusCode
          : null;
      result.title = typeof payload.title === "string" ? payload.title : null;

      // 1. FastAPI / Pydantic v2: { detail: [{ loc: ["body", "email"], msg, type }] }
      if (Array.isArray(payload.detail)) {
        const LOC_PREFIXES = new Set(["body", "query", "path", "header", "cookie"]);
        for (let i = 0; i < payload.detail.length; i++) {
          const item = payload.detail[i];
          if (!item) continue;
          if (typeof item === "string") {
            result.formErrors.push(item);
            continue;
          }
          const msg = String(
            item.msg || item.message || item.reason || "Invalid value"
          );
          let parts = Array.isArray(item.loc)
            ? item.loc.map((p) => String(p))
            : [];
          if (parts.length > 0 && LOC_PREFIXES.has(parts[0])) {
            parts = parts.slice(1);
          }
          const fieldKey = parts.join(".");
          if (!fieldKey || fieldKey === "__root__") {
            result.formErrors.push(msg);
          } else if (!(fieldKey in result.fieldErrors)) {
            result.fieldErrors[fieldKey] = msg;
          }
        }
        if (result.status == null) result.status = 422;
        if (result.title == null) result.title = "Validation Error";
        return result;
      }

      // 2. RFC 9457 Problem Details:
      //    { type, title, status, detail, errors|invalid_params|invalidParams }
      const isProblemDetails =
        typeof payload.type === "string" ||
        typeof payload.title === "string" ||
        typeof payload.instance === "string" ||
        Array.isArray(payload.invalid_params) ||
        Array.isArray(payload.invalidParams) ||
        Array.isArray(payload.errors) ||
        Array.isArray(payload.violations);

      if (isProblemDetails) {
        const paramList =
          (Array.isArray(payload.invalid_params) && payload.invalid_params) ||
          (Array.isArray(payload.invalidParams) && payload.invalidParams) ||
          (Array.isArray(payload.errors) && payload.errors) ||
          (Array.isArray(payload.violations) && payload.violations) ||
          null;

        if (paramList) {
          for (let i = 0; i < paramList.length; i++) {
            const entry = paramList[i];
            if (!entry) continue;
            if (typeof entry === "string") {
              result.formErrors.push(entry);
              continue;
            }
            let rawField =
              entry.name ||
              entry.field ||
              entry.propertyPath ||
              entry.pointer ||
              entry.path ||
              "";
            if (typeof rawField === "string" && rawField.startsWith("/")) {
              rawField = rawField.slice(1).replace(/\//g, ".");
            }
            const msg = String(
              entry.reason ||
                entry.message ||
                entry.detail ||
                entry.msg ||
                "Invalid value"
            );
            if (rawField) {
              if (!(rawField in result.fieldErrors)) {
                result.fieldErrors[rawField] = msg;
              }
            } else {
              result.formErrors.push(msg);
            }
          }
        } else if (
          payload.errors &&
          typeof payload.errors === "object" &&
          !Array.isArray(payload.errors)
        ) {
          for (const [k, v] of Object.entries(payload.errors)) {
            const msg = extractMsg(v);
            if (!msg) continue;
            if (k === "_form" || k === "non_field_errors" || k === "__all__") {
              result.formErrors.push(msg);
            } else {
              result.fieldErrors[k] = msg;
            }
          }
        }

        if (typeof payload.detail === "string" && payload.detail) {
          result.formErrors.push(payload.detail);
        } else if (
          result.formErrors.length === 0 &&
          Object.keys(result.fieldErrors).length === 0 &&
          result.title
        ) {
          result.formErrors.push(result.title);
        }
        return result;
      }

      // 3. Laravel 422: { message, errors: { email: ["..."], "user.name": ["..."] } }
      if (
        payload.errors &&
        typeof payload.errors === "object" &&
        !Array.isArray(payload.errors)
      ) {
        for (const [k, v] of Object.entries(payload.errors)) {
          const msg = extractMsg(v);
          if (!msg) continue;
          if (k === "_form" || k === "non_field_errors" || k === "__all__") {
            result.formErrors.push(msg);
          } else {
            result.fieldErrors[k] = msg;
          }
        }
        if (typeof payload.message === "string" && payload.message) {
          result.formErrors.push(payload.message);
        }
        if (result.status == null) result.status = 422;
        return result;
      }

      // 4. Django / DRF & flat Inertia error maps:
      //    { email: ["Enter a valid email."], non_field_errors: ["..."], detail: "..." }
      const pushFormValues = (val) => {
        if (Array.isArray(val)) {
          for (let i = 0; i < val.length; i++) {
            const msg = extractMsg(val[i]);
            if (msg) result.formErrors.push(msg);
          }
        } else {
          const msg = extractMsg(val);
          if (msg) result.formErrors.push(msg);
        }
      };

      if (payload.non_field_errors != null) {
        pushFormValues(payload.non_field_errors);
      }
      if (payload.__all__ != null) {
        pushFormValues(payload.__all__);
      }
      if (typeof payload.detail === "string" && payload.detail) {
        result.formErrors.push(payload.detail);
      }
      if (typeof payload.message === "string" && payload.message) {
        result.formErrors.push(payload.message);
      }

      const SKIP_KEYS = new Set([
        "status",
        "statusCode",
        "title",
        "type",
        "instance",
        "code",
        "error_code",
        "non_field_errors",
        "__all__",
        "detail",
        "message",
        "errors"
      ]);

      const collectNestedFields = (obj, prefix) => {
        for (const [k, v] of Object.entries(obj)) {
          if (!prefix && SKIP_KEYS.has(k)) continue;
          if (v == null) continue;
          const fullKey = prefix ? `${prefix}.${k}` : k;
          if (typeof v === "string") {
            if (v) result.fieldErrors[fullKey] = v;
          } else if (Array.isArray(v)) {
            const msg = extractMsg(v);
            if (msg) result.fieldErrors[fullKey] = msg;
          } else if (typeof v === "object") {
            collectNestedFields(v, fullKey);
          }
        }
      };

      collectNestedFields(payload, "");
      return result;
    },

    /**
     * Built-in backend preset registry (`"offset"`, `"laravel"`, `"spring"`, `"drf"`, `"cursor"`).
     */
    PRESETS: {
      offset: {
        name: "offset",
        buildQuery(params = {}) {
          const q = {};
          const limit = params.limit ?? params.pageSize;
          if (params.offset != null) {
            q.offset = Number(params.offset);
          } else if (params.page != null && limit != null) {
            q.offset = Math.max(0, (Number(params.page) - 1) * Number(limit));
          }
          if (limit != null) {
            q.limit = Number(limit);
          }
          if (params.sortBy) {
            q.sort = String(params.sortBy);
            q.order = String(params.sortDir || "asc").toLowerCase();
          } else if (params.sortDir) {
            q.order = String(params.sortDir).toLowerCase();
          }
          if (params.search != null && params.search !== "") {
            q.q = String(params.search);
          }
          return q;
        },
        parseResponse(payload) {
          return ville.data.DataAdapter.__parseOffsetResponse(payload);
        },
        normalizeErrors(payload) {
          return ville.data.DataAdapter.__autoNormalizeErrors(payload);
        }
      },

      laravel: {
        name: "laravel",
        buildQuery(params = {}, options = {}) {
          const q = {};
          const perPage = params.pageSize ?? params.limit;
          if (params.page != null) {
            q.page = Number(params.page);
          } else if (params.offset != null && perPage) {
            q.page = Math.floor(Number(params.offset) / Number(perPage)) + 1;
          }
          if (perPage != null) {
            q.per_page = Number(perPage);
          }
          if (params.sortBy) {
            const isDesc =
              String(params.sortDir || "asc").toLowerCase() === "desc";
            q.sort = isDesc ? `-${params.sortBy}` : String(params.sortBy);
          }
          if (params.search != null && params.search !== "") {
            const searchKey =
              params.searchParam || options?.searchParam || "filter[search]";
            q[searchKey] = String(params.search);
          }
          if (params.filters && typeof params.filters === "object") {
            for (const [k, v] of Object.entries(params.filters)) {
              if (v !== undefined && v !== null && v !== "") {
                q[`filter[${k}]`] = String(v);
              }
            }
          }
          return q;
        },
        parseResponse(payload) {
          return ville.data.DataAdapter.__parseLaravelResponse(payload);
        },
        normalizeErrors(payload) {
          return ville.data.DataAdapter.__autoNormalizeErrors(payload);
        }
      },

      spring: {
        name: "spring",
        buildQuery(params = {}) {
          const q = {};
          const size = params.pageSize ?? params.limit;
          if (params.page != null) {
            q.page = Math.max(0, (Number(params.page) || 1) - 1);
          } else if (params.offset != null && size) {
            q.page = Math.max(0, Math.floor(Number(params.offset) / Number(size)));
          }
          if (size != null) {
            q.size = Number(size);
          }
          if (params.sortBy) {
            const dir =
              String(params.sortDir || "asc").toLowerCase() === "desc"
                ? "desc"
                : "asc";
            q.sort = `${params.sortBy},${dir}`;
          }
          if (params.search != null && params.search !== "") {
            q.q = String(params.search);
          }
          return q;
        },
        parseResponse(payload) {
          return ville.data.DataAdapter.__parseSpringResponse(payload);
        },
        normalizeErrors(payload) {
          return ville.data.DataAdapter.__autoNormalizeErrors(payload);
        }
      },

      drf: {
        name: "drf",
        buildQuery(params = {}) {
          const q = {};
          const pageSize = params.pageSize ?? params.limit;
          if (params.page != null) {
            q.page = Number(params.page);
          } else if (params.offset != null && pageSize) {
            q.page = Math.floor(Number(params.offset) / Number(pageSize)) + 1;
          }
          if (pageSize != null) {
            q.page_size = Number(pageSize);
          }
          if (params.sortBy) {
            const isDesc =
              String(params.sortDir || "asc").toLowerCase() === "desc";
            q.ordering = isDesc ? `-${params.sortBy}` : String(params.sortBy);
          }
          if (params.search != null && params.search !== "") {
            q.search = String(params.search);
          }
          return q;
        },
        parseResponse(payload) {
          return ville.data.DataAdapter.__parseDrfResponse(payload);
        },
        normalizeErrors(payload) {
          return ville.data.DataAdapter.__autoNormalizeErrors(payload);
        }
      },

      cursor: {
        name: "cursor",
        buildQuery(params = {}) {
          const q = {};
          if (params.cursor != null && params.cursor !== "") {
            q.cursor = String(params.cursor);
          }
          const limit = params.limit ?? params.pageSize;
          if (limit != null) {
            q.limit = Number(limit);
          }
          if (params.sortBy) {
            q.sort = String(params.sortBy);
            q.dir = String(params.sortDir || "asc").toLowerCase();
          } else if (params.sortDir) {
            q.dir = String(params.sortDir).toLowerCase();
          }
          if (params.search != null && params.search !== "") {
            q.q = String(params.search);
          }
          return q;
        },
        parseResponse(payload) {
          return ville.data.DataAdapter.__parseCursorResponse(payload);
        },
        normalizeErrors(payload) {
          return ville.data.DataAdapter.__autoNormalizeErrors(payload);
        }
      }
    },

    /**
     * Resolves a preset name (`"offset"`, `"laravel"`, `"spring"`, `"drf"`, `"cursor"`,
     * `"auto"`), `DataAdapter` instance, custom `IDataAdapter` object, or `IErrorNormalizer`
     * function into a complete adapter descriptor `{ name, buildQuery, parseResponse, normalizeErrors }`.
     *
     * @param {string|ville.data.DataAdapter|Object|Function|null} [presetOrAdapter="offset"]
     * @returns {{ name: string, buildQuery: Function, parseResponse: Function, normalizeErrors: Function }}
     */
    resolve(presetOrAdapter = "offset") {
      if (presetOrAdapter == null) {
        return ville.data.DataAdapter.PRESETS.offset;
      }
      if (presetOrAdapter instanceof ville.data.DataAdapter) {
        return presetOrAdapter.getAdapter();
      }
      if (typeof presetOrAdapter === "string") {
        const key = presetOrAdapter.toLowerCase();
        if (key === "auto") {
          return {
            name: "auto",
            buildQuery: ville.data.DataAdapter.PRESETS.offset.buildQuery,
            parseResponse: ville.data.DataAdapter.__autoParseResponse,
            normalizeErrors: ville.data.DataAdapter.__autoNormalizeErrors
          };
        }
        const preset = ville.data.DataAdapter.PRESETS[key];
        if (!preset) {
          throw new Error(
            `ville.data.DataAdapter: Unknown preset '${presetOrAdapter}'.`
          );
        }
        return preset;
      }
      if (typeof presetOrAdapter === "function") {
        return {
          name: "custom",
          buildQuery: ville.data.DataAdapter.PRESETS.offset.buildQuery,
          parseResponse: ville.data.DataAdapter.__autoParseResponse,
          normalizeErrors(payload) {
            const raw = presetOrAdapter(payload) || {};
            return {
              fieldErrors:
                raw.fieldErrors && typeof raw.fieldErrors === "object"
                  ? raw.fieldErrors
                  : {},
              formErrors: Array.isArray(raw.formErrors) ? raw.formErrors : [],
              status: typeof raw.status === "number" ? raw.status : null,
              title: typeof raw.title === "string" ? raw.title : null
            };
          }
        };
      }
      if (typeof presetOrAdapter === "object") {
        return {
          name: presetOrAdapter.name || "custom",
          buildQuery:
            typeof presetOrAdapter.buildQuery === "function"
              ? presetOrAdapter.buildQuery.bind(presetOrAdapter)
              : ville.data.DataAdapter.PRESETS.offset.buildQuery,
          parseResponse:
            typeof presetOrAdapter.parseResponse === "function"
              ? presetOrAdapter.parseResponse.bind(presetOrAdapter)
              : ville.data.DataAdapter.__autoParseResponse,
          normalizeErrors:
            typeof presetOrAdapter.normalizeErrors === "function"
              ? (payload) => {
                  const raw = presetOrAdapter.normalizeErrors(payload) || {};
                  return {
                    fieldErrors:
                      raw.fieldErrors && typeof raw.fieldErrors === "object"
                        ? raw.fieldErrors
                        : {},
                    formErrors: Array.isArray(raw.formErrors)
                      ? raw.formErrors
                      : [],
                    status: typeof raw.status === "number" ? raw.status : null,
                    title: typeof raw.title === "string" ? raw.title : null
                  };
                }
              : ville.data.DataAdapter.__autoNormalizeErrors
        };
      }
      return ville.data.DataAdapter.PRESETS.offset;
    },

    /**
     * Translates canonical `{ page, pageSize, offset, limit, cursor, sortBy, sortDir, search }`
     * parameters into backend-specific query parameter maps.
     *
     * @param {Object} [params={}] Canonical query parameters.
     * @param {string|ville.data.DataAdapter|Object} [presetOrAdapter="offset"] Preset or custom adapter.
     * @param {Object} [options={}] Optional adapter options.
     * @returns {Object<string, string|number>}
     */
    buildQuery(params = {}, presetOrAdapter = "offset", options = {}) {
      const adapter = ville.data.DataAdapter.resolve(presetOrAdapter);
      return adapter.buildQuery(params || {}, options || {});
    },

    /**
     * Normalizes a backend list response envelope into `{ items, total, page, pageSize,
     * nextCursor, prevCursor, hasMore, meta }`.
     *
     * @param {*} payload Raw JSON response payload.
     * @param {string|ville.data.DataAdapter|Object} [presetOrAdapter="auto"] Preset or custom adapter.
     * @returns {{ items: Array, total: number|null, page: number|null, pageSize: number|null, nextCursor: string|null, prevCursor: string|null, hasMore: boolean, meta: Object|null }}
     */
    parseResponse(payload, presetOrAdapter = "auto") {
      const adapter = ville.data.DataAdapter.resolve(presetOrAdapter);
      return adapter.parseResponse(payload);
    },

    /**
     * Normalizes backend validation error payloads (Laravel 422, RFC 9457 Problem Details,
     * FastAPI / Pydantic v2, Django / DRF, Inertia error bags, or custom normalizers) into
     * `{ fieldErrors, formErrors, status, title }`.
     *
     * @param {*} payload Raw error payload.
     * @param {string|ville.data.DataAdapter|Object|Function} [presetOrAdapter="auto"] Preset, adapter, or custom `IErrorNormalizer` function.
     * @returns {{ fieldErrors: Object<string, string>, formErrors: string[], status: number|null, title: string|null }}
     */
    normalizeErrors(payload, presetOrAdapter = "auto") {
      const adapter = ville.data.DataAdapter.resolve(presetOrAdapter);
      return adapter.normalizeErrors(payload);
    }
  },

  members: {
    /** @type {Object|null} @private */
    __adapter: null,

    /** @type {string} @private */
    __presetName: "offset",

    /** @type {Object|null} @private */
    __options: null,

    /**
     * Returns the configured preset name (`"offset"`, `"laravel"`, `"spring"`, `"drf"`, `"cursor"`, or `"custom"`).
     *
     * @returns {string}
     */
    getPreset() {
      return this.__presetName;
    },

    /**
     * Returns the resolved adapter object `{ name, buildQuery, parseResponse, normalizeErrors }`.
     *
     * @returns {Object}
     */
    getAdapter() {
      return this.__adapter;
    },

    /**
     * Instance wrapper for `DataAdapter.buildQuery()`.
     *
     * @param {Object} [params={}]
     * @returns {Object<string, string|number>}
     */
    buildQuery(params = {}) {
      return this.__adapter.buildQuery(params || {}, this.__options || {});
    },

    /**
     * Instance wrapper for `DataAdapter.parseResponse()`.
     *
     * @param {*} payload
     * @returns {{ items: Array, total: number|null, page: number|null, pageSize: number|null, nextCursor: string|null, prevCursor: string|null, hasMore: boolean, meta: Object|null }}
     */
    parseResponse(payload) {
      return this.__adapter.parseResponse(payload);
    },

    /**
     * Instance wrapper for `DataAdapter.normalizeErrors()`.
     *
     * @param {*} payload
     * @returns {{ fieldErrors: Object<string, string>, formErrors: string[], status: number|null, title: string|null }}
     */
    normalizeErrors(payload) {
      return this.__adapter.normalizeErrors(payload);
    },

    /**
     * Instance convenience wrapper for `DataAdapter.convertKeys()`.
     *
     * @param {*} obj
     * @param {"snake"|"camel"|"raw"} [mode="raw"]
     * @returns {*}
     */
    convertKeys(obj, mode = "raw") {
      return ville.data.DataAdapter.convertKeys(obj, mode);
    }
  },

  destruct() {
    this.__adapter = null;
    this.__options = null;
  }
});

  }
  return globalThis.ville?.data?.DataAdapter;
})();
export default DataAdapter;
