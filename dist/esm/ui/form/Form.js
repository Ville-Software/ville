import { ville, qx } from "../../kernel.js";
import __dep_0 from "../../data/DataAdapter.js";
import __dep_1 from "./Validator.js";

export const Form = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0, __dep_1);
  if (!globalThis.ville?.ui?.form?.Form) {
/**
 * Path B Form Manager (`STRAT-FORM-01`, `STRAT-FORM-02`, `STRAT-FORM-03`).
 *
 * Manages form items, group headers, action buttons, initial reset snapshots,
 * native HTML5 Constraint Validation + composable `ville.ui.form.Validator`
 * sync/async schema validation, and `toJSON()` / `toFormData()` serialization.
 */
ville.Class.define("ville.ui.form.Form", {
  extend: ville.core.Object,

  construct() {
    this.base(arguments);

    this.__groups = [];
    this._buttons = [];
    this._buttonOptions = [];
    this.__validators = {};
    this.__initialValues = {};
    this._validationManager = this._createValidationManager();
    this._resetter = this._createResetter();
  },

  events: {
    /** Fired as soon as something changes in the form. */
    change: "ville.event.type.Event",

    /** Fired when form validation completes (`true` or `false`). */
    complete: "ville.event.type.Data",

    /** Fired when the form is validated and submitted, passing `toJSON()` data. */
    submit: "ville.event.type.Data"
  },

  properties: {
    /**
     * Optional form-level schema validator (`ville.ui.form.Validator.object({...})`
     * or a Standard Schema / Zod schema).
     */
    schema: {
      nullable: true,
      init: null
    }
  },

  members: {
    __groups: null,
    __validators: null,
    __initialValues: null,
    _validationManager: null,
    _groupCounter: 0,
    _buttons: null,
    _buttonOptions: null,
    _resetter: null,

    /*
    ---------------------------------------------------------------------------
       ADD
    ---------------------------------------------------------------------------
    */

    /**
     * Adds a form item to the form.
     *
     * @param {ville.ui.core.Widget} item A supported form item.
     * @param {string} label The string which should be used as label.
     * @param {Function|ville.ui.form.Validator|Object|null} [validator=null] Optional validator function or `Validator` instance.
     * @param {string|null} [name=null] The name used by data binding / form extraction.
     * @param {any} [validatorContext=null] The context of the validator.
     * @param {Object|null} [options=null] Additional custom data available to the form renderer.
     */
    add(item, label, validator, name, validatorContext, options) {
      if (this.__isFirstAdd()) {
        this.__groups.push({
          title: null,
          items: [],
          labels: [],
          names: [],
          options: [],
          headerOptions: {}
        });
      }

      if (name == null) {
        name = label.replace(
          /\s+|&|-|\+|\*|\/|\||!|\.|,|:|\?|;|~|%|\{|\}|\(|\)|\[|\]|<|>|=|\^|@|\\/g,
          ""
        );
      }

      this.__groups[this._groupCounter].items.push(item);
      this.__groups[this._groupCounter].labels.push(label);
      this.__groups[this._groupCounter].names.push(name);
      this.__groups[this._groupCounter].options.push(options);

      if (typeof item.setName === "function" && !item.getName?.()) {
        item.setName(name);
      }

      if (typeof item.setDomId === "function" && !item.getDomId?.()) {
        const safeId = String(name || "field")
          .toLowerCase()
          .replace(/[^a-z0-9_-]/g, "-");
        item.setDomId(`ville-field-${safeId}-${item.toHashCode()}`);
      }

      if (
        typeof item.setAutoComplete === "function" &&
        !item.getAutoComplete?.()
      ) {
        const lowerName = String(name || "").toLowerCase();
        const complexity =
          options && options.complexity
            ? String(options.complexity).toLowerCase()
            : "";
        if (lowerName.includes("email") || complexity === "email") {
          item.setAutoComplete("email");
        } else if (lowerName.includes("password") || complexity === "password") {
          item.setAutoComplete("current-password");
        } else if (lowerName === "username" || lowerName === "user") {
          item.setAutoComplete("username");
        } else if (lowerName === "name" || lowerName === "fullname") {
          item.setAutoComplete("name");
        } else {
          item.setAutoComplete("off");
        }
      }

      if (validator != null) {
        this.__validators[name] = {
          validator,
          context: validatorContext || this
        };
      }

      if (typeof item.getValue === "function") {
        this.__initialValues[name] = item.getValue();
      }

      this.fireEvent("change");
    },

    /**
     * Adds a group header to the form.
     *
     * @param {string} title The title of the group header.
     * @param {Object|null} [options=null] Custom options given to the renderer.
     */
    addGroupHeader(title, options) {
      if (!this.__isFirstAdd()) {
        this._groupCounter++;
      }
      this.__groups.push({
        title: title,
        items: [],
        labels: [],
        names: [],
        options: [],
        headerOptions: options
      });

      this.fireEvent("change");
    },

    /**
     * Adds a button to the form.
     *
     * @param {ville.ui.form.Button} button The button to add.
     * @param {Object|null} [options=null] Additional custom data available to the form renderer.
     */
    addButton(button, options) {
      this._buttons.push(button);
      this._buttonOptions.push(options || null);
      this.fireEvent("change");
    },

    __isFirstAdd() {
      return this.__groups.length === 0;
    },

    /*
    ---------------------------------------------------------------------------
       REMOVE & LOOKUP
    ---------------------------------------------------------------------------
    */

    remove(item) {
      for (let i = 0; i < this.__groups.length; i++) {
        const group = this.__groups[i];
        for (let j = 0; j < group.items.length; j++) {
          if (group.items[j] === item) {
            const removedName = group.names[j];
            delete this.__validators[removedName];
            delete this.__initialValues[removedName];
            group.items.splice(j, 1);
            group.labels.splice(j, 1);
            group.names.splice(j, 1);
            group.options.splice(j, 1);
            this.fireEvent("change");
            return true;
          }
        }
      }
      return false;
    },

    removeGroupHeader(title) {
      for (let i = 0; i < this.__groups.length; i++) {
        const group = this.__groups[i];
        if (group.title === title) {
          let targetGroup;
          if (i === 0) {
            if (this.__groups.length === 1) {
              group.title = null;
              group.headerOptions = {};
              this.fireEvent("change");
              return true;
            }
            targetGroup = this.__groups[i + 1];
          } else {
            targetGroup = this.__groups[i - 1];
          }

          targetGroup.items = targetGroup.items.concat(group.items);
          targetGroup.labels = targetGroup.labels.concat(group.labels);
          targetGroup.names = targetGroup.names.concat(group.names);
          targetGroup.options = targetGroup.options.concat(group.options);

          this.__groups.splice(i, 1);
          this._groupCounter--;
          this.fireEvent("change");
          return true;
        }
      }
      return false;
    },

    removeButton(button) {
      for (let i = 0; i < this._buttons.length; i++) {
        if (this._buttons[i] === button) {
          this._buttons.splice(i, 1);
          this._buttonOptions.splice(i, 1);
          this.fireEvent("change");
          return true;
        }
      }
      return false;
    },

    getItems() {
      const items = {};
      for (let i = 0; i < this.__groups.length; i++) {
        const group = this.__groups[i];
        for (let j = 0; j < group.names.length; j++) {
          items[group.names[j]] = group.items[j];
        }
      }
      return items;
    },

    getItem(name) {
      for (let i = 0; i < this.__groups.length; i++) {
        const group = this.__groups[i];
        for (let j = 0; j < group.names.length; j++) {
          if (group.names[j] === name) {
            return group.items[j];
          }
        }
      }
      return null;
    },

    /*
    ---------------------------------------------------------------------------
       SERIALIZATION (`toJSON()`, `toFormData()`, `hydrate()`, `toPatch()`) &
       SERVER ERROR MAPPING (`STRAT-FORM-01`, `STRAT-CORE-15`)
    ---------------------------------------------------------------------------
    */

    /**
     * Compares two form field values for dirty-tracking equality (`toPatch()`).
     *
     * @param {*} a
     * @param {*} b
     * @returns {boolean}
     * @private
     */
    __valuesEqual(a, b) {
      if (Object.is(a, b)) return true;
      if (a == null || b == null) return false;
      if (typeof a === "object" && typeof b === "object") {
        try {
          return JSON.stringify(a) === JSON.stringify(b);
        } catch (_) {
          return false;
        }
      }
      return false;
    },

    /**
     * Extracts a plain JavaScript object `{ [fieldName]: value }` from all
     * registered form items.
     *
     * @param {{ keyCase?: "raw"|"snake"|"camel" }|null} [options=null] Optional serialization options.
     * @returns {Object<string, any>}
     */
    toJSON(options = null) {
      const data = {};
      const items = this.getItems();
      for (const [name, item] of Object.entries(items)) {
        if (item && typeof item.getValue === "function") {
          data[name] = item.getValue();
        }
      }
      const keyCase = options && options.keyCase ? options.keyCase : "raw";
      if (keyCase === "snake" || keyCase === "camel") {
        return ville.data.DataAdapter.convertKeys(data, keyCase);
      }
      return data;
    },

    /**
     * Populates and returns a browser `FormData` instance from all registered
     * form items (`STRAT-FORM-01`).
     *
     * @param {{ keyCase?: "raw"|"snake"|"camel" }|null} [options=null] Optional serialization options.
     * @returns {FormData}
     */
    toFormData(options = null) {
      const fd = new FormData();
      const data = this.toJSON(options);
      for (const [key, val] of Object.entries(data)) {
        if (val !== undefined && val !== null) {
          fd.append(key, String(val));
        }
      }
      return fd;
    },

    /**
     * Populates registered form items from a backend payload, matching exact,
     * `snake_case`, or `camelCase` field keys, and updates the dirty/reset baseline
     * unless `options.resetBaseline === false` (`STRAT-CORE-15`).
     *
     * @param {Object<string, any>} data Backend payload object.
     * @param {{ resetBaseline?: boolean }} [options={}]
     * @returns {this}
     */
    hydrate(data, options = {}) {
      if (!data || typeof data !== "object") {
        return this;
      }
      const opts = options || {};
      const items = this.getItems();
      const hasOwn = Object.prototype.hasOwnProperty;

      for (const [name, item] of Object.entries(items)) {
        if (!item || typeof item.setValue !== "function") continue;

        let matched = false;
        let incomingVal;

        if (hasOwn.call(data, name)) {
          matched = true;
          incomingVal = data[name];
        } else {
          const snake = ville.data.DataAdapter.toSnakeCase(name);
          if (hasOwn.call(data, snake)) {
            matched = true;
            incomingVal = data[snake];
          } else {
            const camel = ville.data.DataAdapter.toCamelCase(name);
            if (hasOwn.call(data, camel)) {
              matched = true;
              incomingVal = data[camel];
            }
          }
        }

        if (matched) {
          item.setValue(incomingVal);
          if (opts.resetBaseline !== false) {
            this.__initialValues[name] =
              typeof item.getValue === "function"
                ? item.getValue()
                : incomingVal;
          }
        }
      }

      return this;
    },

    /**
     * Returns an RFC 7396 dirty-fields-only plain object containing only fields
     * whose current value differs from the initial/hydrated baseline (`STRAT-CORE-15`).
     *
     * @param {{ keyCase?: "raw"|"snake"|"camel" }} [options={}]
     * @returns {Object<string, any>}
     */
    toPatch(options = {}) {
      const opts = options || {};
      const patch = {};
      const items = this.getItems();

      for (const [name, item] of Object.entries(items)) {
        if (!item || typeof item.getValue !== "function") continue;
        const current = item.getValue();
        const initial = this.__initialValues[name];
        if (!this.__valuesEqual(current, initial)) {
          patch[name] = current;
        }
      }

      const keyCase = opts.keyCase || "raw";
      if (keyCase === "snake" || keyCase === "camel") {
        return ville.data.DataAdapter.convertKeys(patch, keyCase);
      }
      return patch;
    },

    /**
     * Normalizes a backend validation error response via `ville.data.DataAdapter.normalizeErrors()`
     * (supporting Laravel 422, RFC 9457 Problem Details, FastAPI/Pydantic v2, Django/DRF,
     * Inertia error maps, or custom normalizers) and applies each field error to the
     * matching registered form control (exact, `snake_case`, or `camelCase` lookup).
     *
     * @param {*} payload Backend error payload.
     * @param {string|ville.data.DataAdapter|Object|Function} [adapterOrPreset="auto"] Adapter preset, object, or custom `IErrorNormalizer`.
     * @param {{ clearPrevious?: boolean }} [options={}] Optional behavior overrides.
     * @returns {{ fieldErrors: Object<string, string>, formErrors: string[], unmatched: Object<string, string> }}
     */
    applyServerErrors(payload, adapterOrPreset = "auto", options = {}) {
      let effectiveAdapter = adapterOrPreset;
      let opts = options || {};
      if (
        adapterOrPreset &&
        typeof adapterOrPreset === "object" &&
        !(adapterOrPreset instanceof ville.data.DataAdapter) &&
        typeof adapterOrPreset.normalizeErrors !== "function" &&
        typeof adapterOrPreset.buildQuery !== "function" &&
        typeof adapterOrPreset.parseResponse !== "function" &&
        "clearPrevious" in adapterOrPreset
      ) {
        opts = adapterOrPreset;
        effectiveAdapter = "auto";
      }

      const normalized = ville.data.DataAdapter.normalizeErrors(
        payload,
        effectiveAdapter
      );
      const items = this.getItems();

      if (opts.clearPrevious !== false) {
        for (const item of Object.values(items)) {
          if (item) {
            this.__applyItemValidity(item, "");
          }
        }
      }

      // Build case-normalized lookup index for exact, snake_case, and camelCase matches
      const aliasMap = new Map();
      for (const [itemName, item] of Object.entries(items)) {
        if (!item) continue;
        aliasMap.set(itemName, item);
        const snakeName = ville.data.DataAdapter.toSnakeCase(itemName);
        if (!aliasMap.has(snakeName)) aliasMap.set(snakeName, item);
        const camelName = ville.data.DataAdapter.toCamelCase(itemName);
        if (!aliasMap.has(camelName)) aliasMap.set(camelName, item);
      }

      const unmatched = {};
      let appliedCount = 0;

      for (const [fieldKey, msg] of Object.entries(normalized.fieldErrors || {})) {
        const targetItem =
          aliasMap.get(fieldKey) ||
          aliasMap.get(ville.data.DataAdapter.toCamelCase(fieldKey)) ||
          aliasMap.get(ville.data.DataAdapter.toSnakeCase(fieldKey)) ||
          null;

        if (targetItem) {
          this.__applyItemValidity(targetItem, msg);
          appliedCount++;
        } else {
          unmatched[fieldKey] = msg;
        }
      }

      const hasErrors =
        appliedCount > 0 ||
        (normalized.formErrors && normalized.formErrors.length > 0) ||
        Object.keys(unmatched).length > 0;

      if (hasErrors) {
        this.fireDataEvent("complete", false);
      }

      return {
        fieldErrors: normalized.fieldErrors || {},
        formErrors: normalized.formErrors || [],
        unmatched
      };
    },

    /**
     * Resets all form items to their initial values and clears invalid states.
     */
    reset() {
      const items = this.getItems();
      for (const [name, item] of Object.entries(items)) {
        if (!item) continue;
        if (name in this.__initialValues && typeof item.setValue === "function") {
          item.setValue(this.__initialValues[name]);
        } else if (typeof item.resetValue === "function") {
          item.resetValue();
        }
        if (typeof item.setValid === "function") {
          item.setValid(true);
        }
        if (typeof item.setInvalidMessage === "function") {
          item.setInvalidMessage("");
        }
      }
    },

    /**
     * Snapshots current values of all form items as the new reset baseline.
     */
    redefineResetter() {
      const items = this.getItems();
      for (const [name, item] of Object.entries(items)) {
        if (item && typeof item.getValue === "function") {
          this.__initialValues[name] = item.getValue();
        }
      }
    },

    /**
     * Snapshots the current value of a single item as its new reset baseline.
     *
     * @param {ville.ui.core.Widget} targetItem
     */
    redefineResetterItem(targetItem) {
      const items = this.getItems();
      for (const [name, item] of Object.entries(items)) {
        if (item === targetItem && typeof item.getValue === "function") {
          this.__initialValues[name] = item.getValue();
        }
      }
    },

    /*
    ---------------------------------------------------------------------------
       SYNC & ASYNC VALIDATION (`STRAT-FORM-01`)
    ---------------------------------------------------------------------------
    */

    __applyItemValidity(item, errorMessage) {
      const isValid = !errorMessage;
      if (typeof item.setInvalidMessage === "function") {
        item.setInvalidMessage(errorMessage || "");
      }
      if (typeof item.setValid === "function") {
        item.setValid(isValid);
      }
      const domEl =
        item.getInputElement?.()?.getDomElement?.() ||
        item.getContentElement?.()?.getDomElement?.();
      if (domEl && typeof domEl.setCustomValidity === "function") {
        domEl.setCustomValidity(errorMessage || "");
      }
    },

    /**
     * Synchronously validates all registered items in the form using both native
     * HTML5 `checkValidity()` and any attached `ville.ui.form.Validator` or
     * form-level `schema`.
     *
     * @returns {boolean} `true` if every item and schema rule is valid.
     */
    validate() {
      let allValid = true;
      const items = this.getItems();
      const values = this.toJSON();

      for (const [name, item] of Object.entries(items)) {
        if (!item) continue;
        this.__applyItemValidity(item, "");

        let itemValid = true;
        if (typeof item.checkValidity === "function") {
          itemValid = item.checkValidity();
        }
        if (itemValid && this.__validators[name]) {
          const { validator, context } = this.__validators[name];
          const err = ville.ui.form.Validator.runSync(
            validator,
            values[name],
            context
          );
          if (err) {
            this.__applyItemValidity(item, err);
            itemValid = false;
          }
        }
        if (!itemValid) {
          allValid = false;
        }
      }

      const schema = this.getSchema();
      if (schema && typeof schema.validate === "function") {
        const res = schema.validate(values);
        if (res && !res.valid && res.errors) {
          allValid = false;
          for (const [field, msg] of Object.entries(res.errors)) {
            if (items[field]) {
              this.__applyItemValidity(items[field], msg);
            }
          }
        }
      }

      this.fireDataEvent("complete", allValid);
      return allValid;
    },

    /**
     * Asynchronously validates all registered items in the form using both native
     * HTML5 `checkValidity()` and async `ville.ui.form.Validator` / Standard Schema rules.
     *
     * @returns {Promise<boolean>}
     */
    async validateAsync() {
      let allValid = true;
      const items = this.getItems();
      const values = this.toJSON();

      for (const [name, item] of Object.entries(items)) {
        if (!item) continue;
        this.__applyItemValidity(item, "");

        let itemValid = true;
        if (typeof item.checkValidity === "function") {
          itemValid = item.checkValidity();
        }
        if (itemValid && this.__validators[name]) {
          const { validator, context } = this.__validators[name];
          const err = await ville.ui.form.Validator.runAsync(
            validator,
            values[name],
            context
          );
          if (err) {
            this.__applyItemValidity(item, err);
            itemValid = false;
          }
        }
        if (!itemValid) {
          allValid = false;
        }
      }

      const schema = this.getSchema();
      if (schema && typeof schema.validateAsync === "function") {
        const res = await schema.validateAsync(values);
        if (res && !res.valid && res.errors) {
          allValid = false;
          for (const [field, msg] of Object.entries(res.errors)) {
            if (items[field]) {
              this.__applyItemValidity(items[field], msg);
            }
          }
        }
      }

      this.fireDataEvent("complete", allValid);
      return allValid;
    },

    /**
     * Validates the form and, if valid, fires the `"submit"` data event with
     * `this.toJSON()`.
     *
     * @returns {boolean}
     */
    submit() {
      if (this.validate()) {
        this.fireDataEvent("submit", this.toJSON());
        return true;
      }
      return false;
    },

    getValidationManager() {
      return this._validationManager;
    },

    getGroups() {
      return this.__groups;
    },

    getButtons() {
      return this._buttons;
    },

    getButtonOptions() {
      return this._buttonOptions;
    },

    _createValidationManager() {
      return this;
    },

    _createResetter() {
      return this;
    }
  },

  destruct() {
    this.__groups =
      this._buttons =
      this._buttonOptions =
      this.__validators =
      this.__initialValues =
        null;
  }
});

  }
  return globalThis.ville?.ui?.form?.Form;
})();
export default Form;
