import { ville, qx } from "../../../kernel.js";
import __dep_0 from "../../../html/Input.js";
import __dep_1 from "../../core/Widget.js";
import __dep_2 from "../IField.js";
import __dep_3 from "../MInputMask.js";

export const Input = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0, __dep_1, __dep_2, __dep_3);
  if (!globalThis.ville?.ui?.form?.core?.Input) {
/**
 * Mode 3 semantic base form input widget (`ville.ui.form.core.Input`).
 *
 * Wraps `ville.html.Input` to render a single semantic `<input type="...">`,
 * `<textarea>`, or `<select>` element with native Constraint Validation,
 * declarative pattern masking (`ville.ui.form.MInputMask`),
 * provider-independent modifier states (`variant-*`, `size-*`, `radius-*`, `invalid`),
 * `qx.data` `changeValue` binding support, and bubbling `CustomEvent` dispatch.
 */
ville.Class.define("ville.ui.form.core.Input", {
  extend: ville.ui.core.Widget,
  implement: [ville.ui.form.IField],
  include: [ville.ui.form.MInputMask],

  /**
   * Creates a new form input widget.
   *
   * @param {string} [type="text"] Any of the 22 HTML `<input>` types, `"textarea"`, or `"select"`.
   * @param {string|number|string[]|null} [value] Optional initial value.
   * @param {string|null} [placeholder] Optional placeholder text.
   */
  construct(type = "text", value, placeholder) {
    this.__initialType = type;

    this.base(arguments);

    this.initVariant();
    this.initSize();

    if (type !== "text") {
      this.setType(type);
    }

    if (placeholder != null) {
      this.setPlaceholder(placeholder);
    }

    if (value !== undefined) {
      this.setValue(value);
    }

    const contentEl = this.getContentElement();
    contentEl.addListener("input", this._onNativeInput, this);
    contentEl.addListener("change", this._onNativeChange, this);
    contentEl.addListener("invalid", this._onNativeInvalid, this);
  },

  properties: {
    /**
     * Appearance selector ID resolved against the active theme (defaults to `"input"`).
     */
    appearance: {
      refine: true,
      init: "input"
    },

    /**
     * HTML `<input>` type (`"text"`, `"email"`, `"password"`, `"number"`, `"date"`,
     * `"checkbox"`, `"radio"`, `"file"`, etc.) or `"textarea"` / `"select"`.
     */
    type: {
      check: Object.keys(ville.html.Input.SUPPORTED_TYPES),
      init: "text",
      apply: "_applyType",
      event: "changeType"
    },

    /**
     * Visual input variant (`"default"`, `"filled"`, or `"unstyled"`).
     */
    variant: {
      init: "default",
      check: ["default", "filled", "unstyled"],
      apply: "_applyVariant",
      themeable: true,
      event: "changeVariant"
    },

    /**
     * Input height and typography size scale (`"xs"`–`"xl"`).
     */
    size: {
      init: "sm",
      check: ["xs", "sm", "md", "lg", "xl"],
      nullable: true,
      themeable: true,
      apply: "_applySize",
      event: "changeSize"
    },

    /**
     * Border radius scale (`"xs"`–`"xl"`).
     */
    radius: {
      check: ["xs", "sm", "md", "lg", "xl"],
      nullable: true,
      themeable: true,
      apply: "_applyRadius",
      event: "changeRadius"
    },

    /**
     * Current control value. Fires `changeValue` for `qx.data` single-value bindings.
     * Automatically formatted when `mask` (`ville.ui.form.MInputMask`) is set.
     */
    value: {
      nullable: true,
      init: "",
      transform: "_transformMaskedValue",
      apply: "_applyValue",
      event: "changeValue"
    },

    /**
     * Native HTML `name` attribute for form submission and radio button grouping.
     */
    name: {
      check: "String",
      nullable: true,
      apply: "_applyName"
    },

    /**
     * Native HTML `placeholder` text shown when empty.
     */
    placeholder: {
      check: "String",
      nullable: true,
      apply: "_applyPlaceholder"
    },

    /**
     * Whether the input is read-only (`readonly` attribute and `"readOnly"` state).
     */
    readOnly: {
      check: "Boolean",
      init: false,
      apply: "_applyReadOnly",
      event: "changeReadOnly"
    },

    /**
     * Whether a value is required for native Constraint Validation (`required` attribute).
     */
    required: {
      check: "Boolean",
      init: false,
      apply: "_applyRequired",
      event: "changeRequired"
    },

    /**
     * Native HTML `autocomplete` hint (e.g., `"email"`, `"current-password"`, `"off"`).
     */
    autoComplete: {
      check: "String",
      nullable: true,
      apply: "_applyAutoComplete"
    },

    /**
     * Maximum allowed character length (`maxlength` HTML attribute).
     */
    maxLength: {
      check: "Integer",
      nullable: true,
      init: null,
      apply: "_applyMaxLength",
      event: "changeMaxLength"
    },

    /**
     * Whether `value` updates live on every keystroke (`input` event) or only on commit (`change` event).
     */
    liveUpdate: {
      check: "Boolean",
      init: true,
      event: "changeLiveUpdate"
    },

    /**
     * Custom validation message synced with native Constraint Validation (`setCustomValidity`).
     */
    invalidMessage: {
      check: "String",
      nullable: true,
      init: "",
      apply: "_applyInvalidMessage",
      event: "changeInvalidMessage"
    }
  },

  members: {
    /** @type {string} @private */
    __initialType: "text",

    /** @type {boolean} @private */
    __syncingFromDom: false,

    /**
     * Creates the underlying `ville.html.Input` wrapper for the configured initial type.
     *
     * @override
     * @returns {ville.html.Input} Root input virtual DOM element.
     * @protected
     */
    _createContentElement() {
      return new ville.html.Input(this.__initialType || "text");
    },

    /**
     * Typed helper returning the root `ville.html.Input` instance.
     *
     * @returns {ville.html.Input} Root input element wrapper.
     */
    getInputElement() {
      return /** @type {ville.html.Input} */ (this.getContentElement());
    },

    /**
     * Focuses the underlying native form control synchronously.
     *
     * @param {FocusOptions} [options] Optional browser focus options (e.g., `{ preventScroll: true }`).
     */
    focus(options) {
      const domEl = this._ensureDomElement();
      if (domEl && typeof domEl.focus === "function") {
        domEl.focus(options);
      }
    },

    /**
     * Selects the text inside `<input>` or `<textarea>` controls.
     */
    selectAll() {
      const domEl = /** @type {HTMLInputElement|HTMLTextAreaElement|null} */ (
        this._ensureDomElement()
      );
      if (domEl && typeof domEl.select === "function") {
        domEl.select();
      }
    },

    /**
     * Validates the control against native HTML constraints and updates the `"invalid"` state.
     *
     * @returns {boolean} `true` if valid.
     */
    checkValidity() {
      const domEl = /** @type {HTMLInputElement|HTMLTextAreaElement|HTMLSelectElement|null} */ (
        this.getInputElement().getDomElement()
      );
      if (domEl && typeof domEl.setCustomValidity === "function") {
        domEl.setCustomValidity(this.getInvalidMessage() || "");
      }
      const valid = this.getInputElement().checkValidity();
      valid ? this.removeState("invalid") : this.addState("invalid");
      return valid;
    },

    /**
     * Validates the control and triggers the browser's native validation tooltip if invalid.
     *
     * @returns {boolean} `true` if valid.
     */
    reportValidity() {
      const domEl = /** @type {HTMLInputElement|HTMLTextAreaElement|HTMLSelectElement|null} */ (
        this.getInputElement().getDomElement()
      );
      if (domEl && typeof domEl.setCustomValidity === "function") {
        domEl.setCustomValidity(this.getInvalidMessage() || "");
      }
      const valid = this.getInputElement().reportValidity();
      valid ? this.removeState("invalid") : this.addState("invalid");
      return valid;
    },

    /*
    ---------------------------------------------------------------------------
      PROPERTY APPLIERS & MASK TRANSFORM
    ---------------------------------------------------------------------------
    */

    /**
     * Transforms incoming values through `MInputMask` when an active `mask` is configured.
     *
     * @param {any} value Incoming value.
     * @returns {any} Formatted value (or original value when unmasked).
     * @protected
     */
    _transformMaskedValue(value) {
      if (typeof this._formatValueWithMask === "function") {
        const res = this._formatValueWithMask(value);
        if (res.masked) {
          return res.formatted;
        }
      }
      return value;
    },

    /**
     * @override
     * @param {boolean} value New enabled state.
     * @protected
     */
    _applyEnabled(value) {
      this.base(arguments, value);
      this._setAttribute("disabled", value ? null : "disabled");
    },

    /**
     * @param {string} value New input type.
     * @param {string} old Previous input type.
     * @protected
     */
    _applyType(value, old) {
      const inputEl = this.getInputElement();
      if (inputEl.getType() !== value) {
        inputEl.setType(value);
        ville.ui.core.Widget.scheduleFlush();
      }
      this._syncModifierState("type", value, old);
    },

    /**
     * @param {"default"|"filled"|"unstyled"|null} value New variant.
     * @param {"default"|"filled"|"unstyled"|null} old Previous variant.
     * @protected
     */
    _applyVariant(value, old) {
      this._syncModifierState("variant", value, old);
    },

    /**
     * @param {"xs"|"sm"|"md"|"lg"|"xl"|null} value New size token.
     * @param {"xs"|"sm"|"md"|"lg"|"xl"|null} old Previous size token.
     * @protected
     */
    _applySize(value, old) {
      this._syncModifierState("size", value, old);
    },

    /**
     * @param {"xs"|"sm"|"md"|"lg"|"xl"|null} value New radius token.
     * @param {"xs"|"sm"|"md"|"lg"|"xl"|null} old Previous radius token.
     * @protected
     */
    _applyRadius(value, old) {
      this._syncModifierState("radius", value, old);
    },

    /**
     * @param {string|number|string[]|null} value New value.
     * @protected
     */
    _applyValue(value) {
      if (this.__syncingFromDom) {
        return;
      }
      this.getInputElement().setValue(value);
      ville.ui.core.Widget.scheduleFlush();
    },

    /**
     * @param {string|null} value New `name` attribute.
     * @protected
     */
    _applyName(value) {
      this._setAttribute("name", value);
    },

    /**
     * @param {string|null} value New `placeholder` attribute.
     * @protected
     */
    _applyPlaceholder(value) {
      this._setAttribute("placeholder", value);
    },

    /**
     * @param {boolean} value Whether the input is read-only.
     * @protected
     */
    _applyReadOnly(value) {
      this._setAttribute("readonly", value ? true : null);
      value ? this.addState("readOnly") : this.removeState("readOnly");
    },

    /**
     * @param {boolean} value Whether the input is required.
     * @protected
     */
    _applyRequired(value) {
      this._setAttribute("required", value ? true : null);
      value ? this.addState("required") : this.removeState("required");
    },

    /**
     * @param {string|null} value New `autocomplete` hint.
     * @protected
     */
    _applyAutoComplete(value) {
      this._setAttribute("autocomplete", value);
    },

    /**
     * @param {number|null} value New `maxlength` attribute value.
     * @protected
     */
    _applyMaxLength(value) {
      this._setAttribute("maxlength", value != null ? String(value) : null);
    },

    /**
     * Syncs `invalidMessage` to native `setCustomValidity` and updates the `"invalid"` state.
     *
     * @param {string|null} value New custom validation message.
     * @protected
     */
    _applyInvalidMessage(value) {
      const msg = value ? String(value) : "";
      const domEl = /** @type {HTMLInputElement|HTMLTextAreaElement|HTMLSelectElement|null} */ (
        this.getInputElement().getDomElement()
      );
      if (domEl && typeof domEl.setCustomValidity === "function") {
        domEl.setCustomValidity(msg);
      }
      if (msg) {
        this.addState("invalid");
      } else if (!domEl || this.getInputElement().checkValidity()) {
        this.removeState("invalid");
      }
    },

    /*
    ---------------------------------------------------------------------------
      NATIVE DOM EVENT HANDLERS
    ---------------------------------------------------------------------------
    */

    /**
     * Syncs live keystroke/input mutations to `value` (applying `MInputMask` with
     * caret preservation when active, firing `changeValue` for `qx.data` bindings,
     * and emitting a bubbling `"ville:input"` `CustomEvent`).
     *
     * @param {Object} e Native `input` event wrapper.
     * @protected
     */
    _onNativeInput(e) {
      const inputEl = this.getInputElement();
      const domEl = /** @type {HTMLInputElement|null} */ (inputEl.getDomElement());
      let nextVal = domEl && typeof domEl.value === "string" ? domEl.value : inputEl.getValue();

      if (typeof this._formatValueWithMask === "function" && this.getMask()) {
        const caret =
          domEl && typeof domEl.selectionStart === "number"
            ? domEl.selectionStart
            : null;
        const maskRes = this._formatValueWithMask(nextVal, caret);
        if (maskRes.masked) {
          nextVal = maskRes.formatted;
          if (domEl && domEl.value !== nextVal) {
            domEl.value = nextVal;
            inputEl.setValue(nextVal);
            if (
              maskRes.nextCaret != null &&
              typeof domEl.setSelectionRange === "function"
            ) {
              try {
                domEl.setSelectionRange(maskRes.nextCaret, maskRes.nextCaret);
              } catch (_) {}
            }
          }
        }
      }

      if (this.getLiveUpdate()) {
        this.__syncingFromDom = true;
        try {
          this.setValue(nextVal);
        } finally {
          this.__syncingFromDom = false;
        }
      }

      if (this.hasState("invalid") && inputEl.checkValidity()) {
        this.removeState("invalid");
      }

      this._dispatchNativeEvent("ville:input", {
        value: nextVal,
        rawValue: typeof this.getRawValue === "function" ? this.getRawValue() : nextVal,
        nativeEvent: e.getNativeEvent()
      });
    },

    /**
     * Syncs committed change events (blur/Enter on text inputs, selection on
     * `<select>`, `date`, `color`, `file`, `checkbox`, `radio`) and emits a
     * bubbling `"ville:change"` `CustomEvent`.
     *
     * @param {Object} e Native `change` event wrapper.
     * @protected
     */
    _onNativeChange(e) {
      let nextVal = this.getInputElement().getValue();
      if (typeof this._formatValueWithMask === "function" && this.getMask()) {
        const maskRes = this._formatValueWithMask(nextVal);
        if (maskRes.masked) {
          nextVal = maskRes.formatted;
          this.getInputElement().setValue(nextVal);
        }
      }

      this.__syncingFromDom = true;
      try {
        this.setValue(nextVal);
      } finally {
        this.__syncingFromDom = false;
      }

      this._dispatchNativeEvent("ville:change", {
        value: nextVal,
        rawValue: typeof this.getRawValue === "function" ? this.getRawValue() : nextVal,
        nativeEvent: e.getNativeEvent()
      });
    },

    /**
     * Marks the widget `"invalid"` when native Constraint Validation fails.
     *
     * @protected
     */
    _onNativeInvalid() {
      this.addState("invalid");
    }
  },

  destruct() {
    const contentEl = this.getContentElement();
    if (contentEl) {
      contentEl.removeListener("input", this._onNativeInput, this);
      contentEl.removeListener("change", this._onNativeChange, this);
      contentEl.removeListener("invalid", this._onNativeInvalid, this);
    }
  }
});

  }
  return globalThis.ville?.ui?.form?.core?.Input;
})();
export default Input;
