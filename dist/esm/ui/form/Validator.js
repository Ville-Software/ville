import { ville, qx } from "../../kernel.js";

export const Validator = /*#__PURE__*/ (() => {
  if (!globalThis.ville?.ui?.form?.Validator) {
/**
 * Path B Composable Sync/Async Schema Validator (`STRAT-FORM-01`).
 *
 * Bridges native HTML5 Constraint Validation (`checkValidity()`,
 * `setCustomValidity()`, `:user-invalid`) with composable, Zod-inspired
 * synchronous and asynchronous field and form schemas (`Validator.string()`,
 * `Validator.number()`, `Validator.boolean()`, `Validator.object()`, or
 * external Standard Schema / Zod `.safeParseAsync()` schemas).
 */
ville.Class.define("ville.ui.form.Validator", {
  extend: ville.core.Object,

  construct(rules = []) {
    this.base(arguments);
    this.__rules = Array.isArray(rules) ? rules.slice() : [];
  },

  statics: {
    /**
     * Creates a string field validator chain.
     *
     * @return {ville.ui.form.Validator}
     */
    string() {
      return new ville.ui.form.Validator([
        (val) =>
          val == null || typeof val === "string"
            ? null
            : "Expected a text string"
      ]);
    },

    /**
     * Creates a numeric field validator chain.
     *
     * @return {ville.ui.form.Validator}
     */
    number() {
      return new ville.ui.form.Validator([
        (val) => {
          if (val == null || val === "") return null;
          const n = Number(val);
          return Number.isNaN(n) ? "Expected a valid number" : null;
        }
      ]);
    },

    /**
     * Creates a boolean field validator chain.
     *
     * @return {ville.ui.form.Validator}
     */
    boolean() {
      return new ville.ui.form.Validator([
        (val) =>
          typeof val === "boolean" ? null : "Expected a boolean selection"
      ]);
    },

    /**
     * Wraps a map of `{ fieldName: validatorOrFn }` into a form-level schema.
     *
     * @param {Object<string, ville.ui.form.Validator|Function|Object>} shape
     * @return {{validate: Function, validateAsync: Function}}
     */
    object(shape = {}) {
      return {
        shape,
        validate(data) {
          const errors = {};
          let valid = true;
          for (const [key, rule] of Object.entries(shape)) {
            const msg = ville.ui.form.Validator.runSync(rule, data?.[key], data);
            if (msg) {
              errors[key] = msg;
              valid = false;
            }
          }
          return { valid, errors };
        },
        async validateAsync(data) {
          const errors = {};
          let valid = true;
          for (const [key, rule] of Object.entries(shape)) {
            const msg = await ville.ui.form.Validator.runAsync(
              rule,
              data?.[key],
              data
            );
            if (msg) {
              errors[key] = msg;
              valid = false;
            }
          }
          return { valid, errors };
        }
      };
    },

    /**
     * Evaluates a validator instance, Standard Schema / Zod schema, or function
     * synchronously and returns `null` when valid or an error string when invalid.
     */
    runSync(validator, value, context) {
      if (!validator) return null;
      if (validator instanceof ville.ui.form.Validator) {
        return validator.validate(value, context);
      }
      if (typeof validator.safeParse === "function") {
        const res = validator.safeParse(value);
        if (res && !res.success) {
          return res.error?.issues?.[0]?.message || "Invalid value";
        }
        return null;
      }
      if (typeof validator === "function") {
        const out = validator.call(context || null, value);
        if (out === false) return "Invalid value";
        if (typeof out === "string" && out.length > 0) return out;
      }
      return null;
    },

    /**
     * Evaluates a validator instance, Standard Schema / Zod schema, or async
     * function and returns `null` when valid or an error string when invalid.
     */
    async runAsync(validator, value, context) {
      if (!validator) return null;
      if (validator instanceof ville.ui.form.Validator) {
        return await validator.validateAsync(value, context);
      }
      if (typeof validator.safeParseAsync === "function") {
        const res = await validator.safeParseAsync(value);
        if (res && !res.success) {
          return res.error?.issues?.[0]?.message || "Invalid value";
        }
        return null;
      }
      if (typeof validator === "function") {
        const out = await validator.call(context || null, value);
        if (out === false) return "Invalid value";
        if (typeof out === "string" && out.length > 0) return out;
      }
      return null;
    },

    /**
     * Binds a form control to a `Validator` (or Standard Schema / function) and an
     * optional `ville.ui.form.FieldError` widget (`STRAT-FORM-01`).
     *
     * Automatically validates on `changeValue` and syncs `FieldError.setMessage()`,
     * `field.setValid()`, `field.setInvalidMessage()`, and `aria-invalid`.
     *
     * @param {Object} field Form widget with `getValue()` and `addListener()`.
     * @param {ville.ui.form.Validator|Function|Object} validator Validator schema or function.
     * @param {ville.ui.form.FieldError|null} [errorWidget=null] Optional inline error widget.
     * @param {{validateOnChange?: boolean, context?: Object}} [options={}]
     * @returns {{validate: Function, validateAsync: Function, dispose: Function}}
     */
    bindField(field, validator, errorWidget = null, options = {}) {
      if (errorWidget && typeof errorWidget.linkTo === "function") {
        errorWidget.linkTo(field);
      }

      const applyResult = (msg) => {
        const invalid = Boolean(msg);
        if (errorWidget && typeof errorWidget.setMessage === "function") {
          errorWidget.setMessage(msg || null);
        }
        if (field) {
          if (typeof field.setValid === "function") {
            field.setValid(!invalid);
          }
          if (typeof field.setInvalidMessage === "function") {
            field.setInvalidMessage(msg || "");
          }
          if (typeof field.setAttribute === "function") {
            field.setAttribute("aria-invalid", invalid ? "true" : null);
          }
        }
        return !invalid;
      };

      const readValue = () =>
        field && typeof field.getValue === "function" ? field.getValue() : null;

      const validate = () => {
        const msg = ville.ui.form.Validator.runSync(
          validator,
          readValue(),
          options.context
        );
        return applyResult(msg);
      };

      const validateAsync = async () => {
        const msg = await ville.ui.form.Validator.runAsync(
          validator,
          readValue(),
          options.context
        );
        return applyResult(msg);
      };

      let listenerId = null;
      if (
        options.validateOnChange !== false &&
        field &&
        typeof field.addListener === "function"
      ) {
        listenerId = field.addListener("changeValue", () => validate());
      }

      return {
        validate,
        validateAsync,
        dispose() {
          if (
            listenerId &&
            field &&
            typeof field.removeListenerById === "function"
          ) {
            field.removeListenerById(listenerId);
            listenerId = null;
          }
        }
      };
    },

    /**
     * Resolves a local JSON Pointer `$ref` (e.g. `#/$defs/Role` or `#/definitions/Role`)
     * within a root JSON Schema object.
     *
     * @param {Object} node
     * @param {Object} rootSchema
     * @returns {Object}
     * @private
     */
    __resolveJsonSchemaRef(node, rootSchema) {
      if (!node || typeof node !== "object" || typeof node.$ref !== "string") {
        return node;
      }
      if (!node.$ref.startsWith("#/")) {
        return node;
      }
      const segments = node.$ref.slice(2).split("/");
      let curr = rootSchema;
      for (let i = 0; i < segments.length; i++) {
        if (curr == null || typeof curr !== "object") {
          return node;
        }
        curr = curr[segments[i]];
      }
      if (curr && typeof curr === "object") {
        return Object.assign({}, curr, node, { $ref: undefined });
      }
      return node;
    },

    /**
     * Compiles a single JSON Schema property definition into a `ville.ui.form.Validator`.
     *
     * @param {Object} rawPropSchema
     * @param {boolean} isRequired
     * @param {Object} rootSchema
     * @returns {ville.ui.form.Validator}
     * @private
     */
    __compileJsonSchemaProp(rawPropSchema, isRequired, rootSchema) {
      const resolved = ville.ui.form.Validator.__resolveJsonSchemaRef(
        rawPropSchema || {},
        rootSchema
      );
      let effective = resolved;
      let isNullable = Boolean(resolved && resolved.nullable === true);
      let unionBranches = null;

      // Handle `anyOf` / `oneOf` (including Pydantic v2 `Optional[T]` -> `anyOf: [{ type: "string" }, { type: "null" }]`)
      const branches = Array.isArray(resolved.anyOf)
        ? resolved.anyOf
        : Array.isArray(resolved.oneOf)
        ? resolved.oneOf
        : null;

      if (branches && branches.length > 0) {
        const nonNull = [];
        for (let i = 0; i < branches.length; i++) {
          const br = ville.ui.form.Validator.__resolveJsonSchemaRef(
            branches[i],
            rootSchema
          );
          if (br && br.type === "null") {
            isNullable = true;
          } else if (br) {
            nonNull.push(br);
          }
        }
        if (nonNull.length === 1) {
          effective = Object.assign({}, resolved, nonNull[0]);
          delete effective.anyOf;
          delete effective.oneOf;
        } else if (nonNull.length > 1) {
          unionBranches = nonNull.map((br) =>
            ville.ui.form.Validator.__compileJsonSchemaProp(br, false, rootSchema)
          );
        }
      }

      // Normalize `type` (handles OpenAPI 3.1 / JSON Schema 2020-12 `type: ["string", "null"]`)
      let allowedTypes = [];
      if (Array.isArray(effective.type)) {
        for (let i = 0; i < effective.type.length; i++) {
          if (effective.type[i] === "null") {
            isNullable = true;
          } else {
            allowedTypes.push(effective.type[i]);
          }
        }
      } else if (typeof effective.type === "string") {
        if (effective.type === "null") {
          isNullable = true;
        } else {
          allowedTypes.push(effective.type);
        }
      }

      const rules = [];
      const primaryType = allowedTypes.length === 1 ? allowedTypes[0] : null;

      // 1. Required check
      if (isRequired) {
        rules.push((val) => {
          if (val === undefined) return "This field is required";
          if (val === null) {
            return isNullable ? null : "This field is required";
          }
          if (primaryType === "boolean") {
            return null;
          }
          if (val === "") {
            return "This field is required";
          }
          return null;
        });
      }

      const isEmpty = (val) => val === undefined || val === null || val === "";

      // 2. Multi-branch `anyOf` / `oneOf` union validation
      if (unionBranches) {
        rules.push((val, ctx) => {
          if (val === undefined || val === null || (!isRequired && val === "")) {
            return null;
          }
          let firstErr = "Invalid value";
          for (let i = 0; i < unionBranches.length; i++) {
            const err = unionBranches[i].validate(val, ctx);
            if (!err) return null;
            if (i === 0) firstErr = err;
          }
          return firstErr;
        });
      }

      // 3. Type checks
      if (allowedTypes.length > 0) {
        rules.push((val) => {
          if (primaryType === "boolean") {
            if (val === undefined || val === null || (!isRequired && val === "")) {
              return null;
            }
          } else if (isEmpty(val)) {
            return null;
          }

          for (let i = 0; i < allowedTypes.length; i++) {
            const t = allowedTypes[i];
            if (t === "string" && typeof val === "string") return null;
            if (t === "boolean" && typeof val === "boolean") return null;
            if (t === "number" && typeof val !== "boolean") {
              const n = typeof val === "number" ? val : Number(val);
              if (!Number.isNaN(n) && Number.isFinite(n)) return null;
            }
            if (t === "integer" && typeof val !== "boolean") {
              const n = typeof val === "number" ? val : Number(val);
              if (!Number.isNaN(n) && Number.isInteger(n)) return null;
            }
            if (t === "array" && Array.isArray(val)) return null;
            if (
              t === "object" &&
              val !== null &&
              typeof val === "object" &&
              !Array.isArray(val)
            ) {
              return null;
            }
          }

          if (primaryType === "string") return "Expected a text string";
          if (primaryType === "integer") return "Expected a whole integer";
          if (primaryType === "number") return "Expected a valid number";
          if (primaryType === "boolean") return "Expected a boolean selection";
          if (primaryType === "array") return "Expected a list";
          if (primaryType === "object") return "Expected an object";
          return `Expected type ${allowedTypes.join(" or ")}`;
        });
      }

      // 4. String length constraints
      if (typeof effective.minLength === "number") {
        const minLen = effective.minLength;
        rules.push((val) => {
          if (isEmpty(val)) return null;
          return String(val).length < minLen
            ? `Must be at least ${minLen} characters`
            : null;
        });
      }
      if (typeof effective.maxLength === "number") {
        const maxLen = effective.maxLength;
        rules.push((val) => {
          if (isEmpty(val)) return null;
          return String(val).length > maxLen
            ? `Must be at most ${maxLen} characters`
            : null;
        });
      }

      // 5. Numeric range constraints
      if (typeof effective.minimum === "number") {
        const minVal = effective.minimum;
        rules.push((val) => {
          if (isEmpty(val) || typeof val === "boolean") return null;
          return Number(val) < minVal ? `Must be at least ${minVal}` : null;
        });
      }
      if (typeof effective.maximum === "number") {
        const maxVal = effective.maximum;
        rules.push((val) => {
          if (isEmpty(val) || typeof val === "boolean") return null;
          return Number(val) > maxVal ? `Must be at most ${maxVal}` : null;
        });
      }
      if (typeof effective.exclusiveMinimum === "number") {
        const exMin = effective.exclusiveMinimum;
        rules.push((val) => {
          if (isEmpty(val) || typeof val === "boolean") return null;
          return Number(val) <= exMin ? `Must be greater than ${exMin}` : null;
        });
      }
      if (typeof effective.exclusiveMaximum === "number") {
        const exMax = effective.exclusiveMaximum;
        rules.push((val) => {
          if (isEmpty(val) || typeof val === "boolean") return null;
          return Number(val) >= exMax ? `Must be less than ${exMax}` : null;
        });
      }

      // 6. Pattern constraint
      if (typeof effective.pattern === "string" && effective.pattern.length > 0) {
        let re = null;
        try {
          re = new RegExp(effective.pattern);
        } catch (_) {}
        if (re) {
          rules.push((val) => {
            if (isEmpty(val)) return null;
            return re.test(String(val)) ? null : "Format is invalid";
          });
        }
      }

      // 7. Standard string formats (`email`, `uri`, `url`, `uuid`, `date`, `date-time`)
      if (typeof effective.format === "string") {
        const fmt = effective.format.toLowerCase();
        if (fmt === "email") {
          const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          rules.push((val) =>
            isEmpty(val) || emailRe.test(String(val))
              ? null
              : "Please enter a valid email address"
          );
        } else if (fmt === "uri" || fmt === "url") {
          rules.push((val) => {
            if (isEmpty(val)) return null;
            try {
              const parsed = new URL(String(val));
              return parsed.protocol ? null : "Please enter a valid URL";
            } catch (_) {
              return "Please enter a valid URL";
            }
          });
        } else if (fmt === "uuid") {
          const uuidRe =
            /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
          rules.push((val) =>
            isEmpty(val) || uuidRe.test(String(val))
              ? null
              : "Please enter a valid UUID"
          );
        } else if (fmt === "date") {
          const dateRe = /^(\d{4})-(\d{2})-(\d{2})$/;
          rules.push((val) => {
            if (isEmpty(val)) return null;
            const m = String(val).match(dateRe);
            if (!m) return "Please enter a valid date (YYYY-MM-DD)";
            const y = Number(m[1]);
            const mo = Number(m[2]);
            const d = Number(m[3]);
            const dt = new Date(Date.UTC(y, mo - 1, d));
            const ok =
              dt.getUTCFullYear() === y &&
              dt.getUTCMonth() === mo - 1 &&
              dt.getUTCDate() === d;
            return ok ? null : "Please enter a valid date (YYYY-MM-DD)";
          });
        } else if (fmt === "date-time") {
          rules.push((val) => {
            if (isEmpty(val)) return null;
            const str = String(val);
            const hasIso = /^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}/.test(str);
            return hasIso && !Number.isNaN(Date.parse(str))
              ? null
              : "Please enter a valid date-time";
          });
        }
      }

      // 8. Enum / const constraints
      if (Array.isArray(effective.enum)) {
        const allowed = effective.enum;
        rules.push((val) => {
          if (isEmpty(val)) return null;
          return allowed.includes(val)
            ? null
            : `Must be one of: ${allowed.join(", ")}`;
        });
      }
      if ("const" in effective) {
        const expected = effective.const;
        rules.push((val) => {
          if (isEmpty(val)) return null;
          return val === expected ? null : `Must equal ${expected}`;
        });
      }

      return new ville.ui.form.Validator(rules);
    },

    /**
     * Compiles an OpenAPI 3.1 / Pydantic v2 / JSON Schema Draft 2020-12 object schema
     * into a `ville.ui.form.Validator.object(shape)` compatible with `form.setSchema(...)`
     * (`STRAT-CORE-15`).
     *
     * Supports `properties`, `required[]`, `type` (`"string"`, `"number"`, `"integer"`,
     * `"boolean"`, nullable `["string", "null"]`), `minLength`, `maxLength`, `minimum`,
     * `maximum`, `exclusiveMinimum`, `exclusiveMaximum`, `pattern`, `format` (`"email"`,
     * `"uri"`, `"url"`, `"uuid"`, `"date"`, `"date-time"`), `enum`, `const`, `$defs`/`$ref`,
     * and `anyOf` (including Pydantic v2 `Optional[T]`).
     *
     * @param {Object} schema JSON Schema Draft 2020-12 / OpenAPI 3.1 object schema.
     * @returns {{ shape: Object<string, ville.ui.form.Validator>, validate: Function, validateAsync: Function }}
     */
    fromJsonSchema(schema) {
      if (!schema || typeof schema !== "object") {
        return ville.ui.form.Validator.object({});
      }
      const rootSchema = schema;
      const props =
        schema.properties && typeof schema.properties === "object"
          ? schema.properties
          : {};
      const requiredSet = new Set(
        Array.isArray(schema.required) ? schema.required : []
      );
      const shape = {};

      for (const [propName, propSchema] of Object.entries(props)) {
        shape[propName] = ville.ui.form.Validator.__compileJsonSchemaProp(
          propSchema,
          requiredSet.has(propName),
          rootSchema
        );
      }

      return ville.ui.form.Validator.object(shape);
    }
  },

  members: {
    __rules: null,

    required(message = "This field is required") {
      this.__rules.push((val) =>
        val == null || val === "" || val === false ? message : null
      );
      return this;
    },

    min(minLenOrVal, message) {
      this.__rules.push((val) => {
        if (val == null || val === "") return null;
        if (typeof val === "string") {
          return val.length < minLenOrVal
            ? message || `Must be at least ${minLenOrVal} characters`
            : null;
        }
        return Number(val) < minLenOrVal
          ? message || `Must be at least ${minLenOrVal}`
          : null;
      });
      return this;
    },

    max(maxLenOrVal, message) {
      this.__rules.push((val) => {
        if (val == null || val === "") return null;
        if (typeof val === "string") {
          return val.length > maxLenOrVal
            ? message || `Must be at most ${maxLenOrVal} characters`
            : null;
        }
        return Number(val) > maxLenOrVal
          ? message || `Must be at most ${maxLenOrVal}`
          : null;
      });
      return this;
    },

    email(message = "Please enter a valid email address") {
      const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      this.__rules.push((val) =>
        val == null || val === "" || re.test(String(val)) ? null : message
      );
      return this;
    },

    pattern(regex, message = "Format is invalid") {
      this.__rules.push((val) =>
        val == null || val === "" || regex.test(String(val)) ? null : message
      );
      return this;
    },

    refine(predicateFn, message = "Invalid value") {
      this.__rules.push(async (val, ctx) => {
        const ok = await predicateFn(val, ctx);
        if (ok === true || ok == null) return null;
        return typeof ok === "string" ? ok : message;
      });
      return this;
    },

    validate(value, context) {
      for (const rule of this.__rules) {
        const res = rule(value, context);
        if (typeof res === "string" && res.length > 0) {
          return res;
        }
      }
      return null;
    },

    async validateAsync(value, context) {
      for (const rule of this.__rules) {
        const res = await rule(value, context);
        if (typeof res === "string" && res.length > 0) {
          return res;
        }
      }
      return null;
    }
  }
});

  }
  return globalThis.ville?.ui?.form?.Validator;
})();
export default Validator;
