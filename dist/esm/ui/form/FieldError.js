import { ville, qx } from "../../kernel.js";
import __dep_0 from "../../html/Text.js";
import __dep_1 from "../core/Box.js";
import __dep_2 from "../core/Widget.js";

export const FieldError = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0, __dep_1, __dep_2);
  if (!globalThis.ville?.ui?.form?.FieldError) {
/**
 * Path B Semantic Field Error (`ville.ui.form.FieldError` — `STRAT-FORM-01`, v1.0 Core Gap Batch).
 *
 * Accessible inline validation message (`<span role="alert" aria-live="polite">`) that
 * automatically hides when empty and pairs cleanly with `ville.ui.form.Validator.bindField()`.
 */
ville.Class.define("ville.ui.form.FieldError", {
  extend: ville.ui.core.Box,

  statics: {
    __nextId: 1
  },

  /**
   * @param {string|null} [message=null] Initial validation error message.
   */
  construct(message = null) {
    // @ts-ignore
    this.base(arguments, "span");
    this.addClass("ville-field-error");
    const uid = `ville-field-error-${ville.ui.form.FieldError.__nextId++}`;
    this.__errorId = uid;
    this._setAttribute("id", uid);
    this._setAttribute("role", "alert");
    this._setAttribute("aria-live", "polite");

    const textNode = new ville.html.Text("");
    this.getContentElement().add(textNode);
    this.__textNode = textNode;

    this.setMessage(message != null ? String(message) : null);
  },

  properties: {
    appearance: {
      refine: true,
      init: "fielderror"
    },

    /** Validation error text; `null` or `""` hides the alert cleanly. */
    message: {
      check: "String",
      nullable: true,
      init: null,
      apply: "_applyMessage",
      event: "changeMessage"
    }
  },

  members: {
    /** @type {string|null} @private */
    __errorId: null,
    /** @type {ville.html.Text|null} @private */
    __textNode: null,
    /** @type {ville.ui.core.Widget|null} @private */
    __linkedField: null,

    /** Returns the DOM `id` of this error element for `aria-describedby` linking. */
    getErrorId() {
      return this.__errorId;
    },

    /** Clears the current error message. */
    clear() {
      this.setMessage(null);
    },

    /**
     * Associates this `FieldError` with a form control via `aria-describedby` and syncs
     * `aria-invalid` whenever `message` changes.
     *
     * @param {ville.ui.core.Widget} field Form field widget.
     * @returns {this}
     */
    linkTo(field) {
      this.__linkedField = field || null;
      if (field && typeof field.setAttribute === "function") {
        field.setAttribute("aria-describedby", this.__errorId);
        this._syncLinkedFieldInvalid(Boolean(this.getMessage()));
      }
      return this;
    },

    /** @protected */
    _syncLinkedFieldInvalid(isInvalid) {
      const field = this.__linkedField;
      if (!field) return;
      if (typeof field.setAttribute === "function") {
        field.setAttribute("aria-invalid", isInvalid ? "true" : null);
      }
    },

    _applyMessage(value) {
      const text = value != null ? String(value).trim() : "";
      const hasMsg = text.length > 0;
      if (this.__textNode) {
        this.__textNode.setText(text);
      }
      this._setAttribute("data-empty", hasMsg ? "false" : "true");
      this.setStyle("display", hasMsg ? "inline-flex" : "none");
      this._syncLinkedFieldInvalid(hasMsg);
      ville.ui.core.Widget.scheduleFlush();
    }
  },

  destruct() {
    this.__textNode = null;
    this.__linkedField = null;
  }
});

  }
  return globalThis.ville?.ui?.form?.FieldError;
})();
export default FieldError;
