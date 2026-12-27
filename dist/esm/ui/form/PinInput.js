import { ville, qx } from "../../kernel.js";
import __dep_0 from "../core/Box.js";
import __dep_1 from "./IField.js";
import __dep_2 from "./IForm.js";
import __dep_3 from "./IStringForm.js";
import __dep_4 from "./MForm.js";

export const PinInput = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0, __dep_1, __dep_2, __dep_3, __dep_4);
  if (!globalThis.ville?.ui?.form?.PinInput) {
/**
 * Segmented OTP / TOTP PIN Input Widget (`ville.ui.form.PinInput`).
 *
 * A modern form control beyond classic Qooxdoo v7, designed for Two-Factor
 * Authentication (2FA / TOTP), one-time passcodes, and verification PINs:
 *  - Renders `length` (default `6`) single-character `<input>` cells inside a semantic
 *    `role="group"` container (`.ville-pin-input`).
 *  - Supports automatic focus advance on digit entry, `Backspace` retreat and clear,
 *    `ArrowLeft` / `ArrowRight` cell navigation, and full multi-character clipboard
 *    `paste` distribution across cells.
 *  - Fires `changeValue` on every edit and `complete` as soon as all `length` cells
 *    are populated.
 *  - Implements `IField`, `IForm`, and `IStringForm` so `ville.ui.form.Form` validates
 *    and reads `PinInput` like any standard form field.
 */
ville.Class.define("ville.ui.form.PinInput", {
  extend: ville.ui.core.Box,
  implement: [
    ville.ui.form.IField,
    ville.ui.form.IForm,
    ville.ui.form.IStringForm
  ],
  include: [ville.ui.form.MForm],

  /**
   * @param {number} [length=6] Number of PIN digit cells.
   * @param {{ type?: "number"|"alphanumeric", mask?: boolean, placeholder?: string }} [options]
   */
  construct(length = 6, options = {}) {
    this.base(arguments, "div");
    this.addClass("ville-pin-input");
    this.setAttribute("role", "group");
    this.setAttribute("aria-label", "Verification code");

    this.__cellInputs = [];
    const opts = options || {};

    if (opts.type) {
      this.setType(opts.type);
    }
    if (opts.mask !== undefined) {
      this.setMask(Boolean(opts.mask));
    }
    if (opts.placeholder) {
      this.setPlaceholder(opts.placeholder);
    }

    this.setLength(length || 6);
  },

  events: {
    /** Fired whenever the combined PIN value changes. */
    changeValue: "ville.event.type.Data",

    /** Fired when all `length` PIN cells have been filled. Data: `string` (complete PIN). */
    complete: "ville.event.type.Data"
  },

  properties: {
    appearance: {
      refine: true,
      init: "pin-input"
    },

    /** Number of individual character boxes (default `6` for TOTP). */
    length: {
      check: "Integer",
      init: 6,
      apply: "_applyLength"
    },

    /** Allowed character mode (`"number"` for digits `0-9`, `"alphanumeric"` for `A-Z0-9`). */
    type: {
      check: ["number", "alphanumeric"],
      init: "number",
      apply: "_rebuildCells"
    },

    /** Whether entered characters are masked (`type="password"`). */
    mask: {
      check: "Boolean",
      init: false,
      apply: "_rebuildCells"
    },

    /** Placeholder character displayed in empty cells (`"○"` or `"·"`). */
    placeholder: {
      check: "String",
      init: "·",
      apply: "_rebuildCells"
    },

    /** Native HTML base `name` attribute applied to each PIN cell (`<name>-digit-<n>`). */
    name: {
      check: "String",
      nullable: true,
      init: null,
      apply: "_applyName"
    },

    /** Combined string value across all PIN cells. */
    value: {
      check: "String",
      init: "",
      apply: "_applyValue",
      event: "changeValue"
    }
  },

  members: {
    /** @type {ville.ui.core.Box[]} @private */
    __cellInputs: null,

    /** @type {boolean} @private */
    __syncingCells: false,

    _applyLength() {
      this._rebuildCells();
    },

    _getBaseCellId() {
      return this.getDomId() || `ville-pin-${this.toHashCode()}`;
    },

    _getBaseCellName() {
      return this.getName() || `ville-pin-${this.toHashCode()}`;
    },

    /**
     * Returns the first digit cell's `<input>` ID so `<label for="...">` targets
     * a valid labelable form control without duplicating the group container's `id`.
     *
     * @returns {string}
     */
    getLabelTargetId() {
      return `${this._getBaseCellId()}-digit-1`;
    },

    _applyDomId(value) {
      this.base(arguments, value);
      this._syncCellIdentifiers();
    },

    _applyName() {
      this._syncCellIdentifiers();
    },

    _syncCellIdentifiers() {
      if (!this.__cellInputs || this.__cellInputs.length === 0) return;
      const baseId = this._getBaseCellId();
      const baseName = this._getBaseCellName();
      for (let i = 0; i < this.__cellInputs.length; i++) {
        const el = this.__cellInputs[i].getContentElement();
        el.setAttributes({
          id: `${baseId}-digit-${i + 1}`,
          name: `${baseName}-digit-${i + 1}`
        });
      }
    },

    _rebuildCells() {
      this._removeAll();
      this.__cellInputs = [];

      const count = Math.max(1, Math.min(12, this.getLength() || 6));
      const isNum = this.getType() === "number";
      const isMasked = this.getMask();
      const ph = this.getPlaceholder() || "·";
      const currentChars = String(this.getValue() || "").split("");
      const baseId = this._getBaseCellId();
      const baseName = this._getBaseCellName();

      for (let i = 0; i < count; i++) {
        const cell = new ville.ui.core.Box("input");
        cell.addClass("ville-pin-cell");
        const el = cell.getContentElement();
        el.setAttributes({
          id: `${baseId}-digit-${i + 1}`,
          name: `${baseName}-digit-${i + 1}`,
          type: isMasked ? "password" : "text",
          inputmode: isNum ? "numeric" : "text",
          pattern: isNum ? "[0-9]*" : "[A-Za-z0-9]*",
          maxlength: "1",
          placeholder: ph,
          autocomplete: i === 0 ? "one-time-code" : "off",
          "aria-label": `Digit ${i + 1} of ${count}`,
          "data-pin-index": String(i)
        });

        if (currentChars[i]) {
          el.setAttribute("value", currentChars[i]);
        }

        el.addListener("input", (e) => this._onCellInput(i, e));
        el.addListener("keydown", (e) => this._onCellKeyDown(i, e));
        el.addListener("paste", (e) => this._onCellPaste(i, e));
        el.addListener("focus", () => {
          const dom = /** @type {HTMLInputElement|null} */ (el.getDomElement());
          if (dom && typeof dom.select === "function") {
            dom.select();
          }
        });

        this.__cellInputs.push(cell);
        this._add(cell);
      }
    },

    _sanitizeChar(raw) {
      const ch = String(raw || "").trim();
      if (!ch) return "";
      if (this.getType() === "number") {
        return ch.replace(/[^0-9]/g, "").slice(-1);
      }
      return ch.replace(/[^a-zA-Z0-9]/g, "").slice(-1);
    },

    _getCellDom(index) {
      const w = this.__cellInputs && this.__cellInputs[index];
      return w
        ? /** @type {HTMLInputElement|null} */ (
            w.getContentElement().getDomElement()
          )
        : null;
    },

    _focusCell(index) {
      const dom = this._getCellDom(index);
      if (dom && typeof dom.focus === "function") {
        dom.focus();
        if (typeof dom.select === "function") {
          dom.select();
        }
      }
    },

    _onCellInput(index, e) {
      const dom = this._getCellDom(index);
      if (!dom) return;

      const raw = dom.value || "";
      if (raw.length > 1) {
        this._distributeString(index, raw);
        return;
      }

      const clean = this._sanitizeChar(raw);
      dom.value = clean;
      if (clean) {
        dom.setAttribute("data-filled", "true");
        if (index + 1 < this.__cellInputs.length) {
          this._focusCell(index + 1);
        }
      } else {
        dom.removeAttribute("data-filled");
      }

      this._syncValueFromDom();
    },

    _onCellKeyDown(index, e) {
      const nativeEvt =
        e && typeof e.getNativeEvent === "function" ? e.getNativeEvent() : e;
      const key = nativeEvt ? nativeEvt.key : "";
      const dom = this._getCellDom(index);
      if (!dom) return;

      if (key === "Backspace") {
        if (dom.value) {
          dom.value = "";
          dom.removeAttribute("data-filled");
          this._syncValueFromDom();
        } else if (index > 0) {
          if (nativeEvt && typeof nativeEvt.preventDefault === "function") {
            nativeEvt.preventDefault();
          }
          const prevDom = this._getCellDom(index - 1);
          if (prevDom) {
            prevDom.value = "";
            prevDom.removeAttribute("data-filled");
          }
          this._focusCell(index - 1);
          this._syncValueFromDom();
        }
      } else if (key === "ArrowLeft" && index > 0) {
        if (nativeEvt && typeof nativeEvt.preventDefault === "function") {
          nativeEvt.preventDefault();
        }
        this._focusCell(index - 1);
      } else if (
        key === "ArrowRight" &&
        index + 1 < this.__cellInputs.length
      ) {
        if (nativeEvt && typeof nativeEvt.preventDefault === "function") {
          nativeEvt.preventDefault();
        }
        this._focusCell(index + 1);
      }
    },

    _onCellPaste(index, e) {
      const nativeEvt =
        e && typeof e.getNativeEvent === "function" ? e.getNativeEvent() : e;
      if (!nativeEvt || !nativeEvt.clipboardData) return;
      const pasted = nativeEvt.clipboardData.getData("text") || "";
      if (!pasted) return;
      if (typeof nativeEvt.preventDefault === "function") {
        nativeEvt.preventDefault();
      }
      this._distributeString(index, pasted);
    },

    _distributeString(startIndex, rawStr) {
      const pattern =
        this.getType() === "number" ? /[^0-9]/g : /[^a-zA-Z0-9]/g;
      const chars = String(rawStr || "")
        .replace(pattern, "")
        .split("");
      if (chars.length === 0) return;

      let lastIdx = startIndex;
      for (
        let i = 0;
        i < chars.length && startIndex + i < this.__cellInputs.length;
        i++
      ) {
        const targetIdx = startIndex + i;
        const dom = this._getCellDom(targetIdx);
        if (dom) {
          dom.value = chars[i];
          dom.setAttribute("data-filled", "true");
        }
        lastIdx = targetIdx;
      }

      const nextFocus = Math.min(
        this.__cellInputs.length - 1,
        lastIdx + 1
      );
      this._focusCell(nextFocus);
      this._syncValueFromDom();
    },

    _syncValueFromDom() {
      let combined = "";
      let filledCount = 0;
      for (let i = 0; i < this.__cellInputs.length; i++) {
        const dom = this._getCellDom(i);
        const ch = dom && dom.value ? dom.value : "";
        if (ch) filledCount++;
        combined += ch;
      }

      this.__syncingCells = true;
      try {
        this.setValue(combined);
      } finally {
        this.__syncingCells = false;
      }

      if (
        filledCount === this.__cellInputs.length &&
        combined.length === this.__cellInputs.length
      ) {
        this.fireDataEvent("complete", combined);
      }
    },

    _applyValue(value) {
      if (this.__syncingCells) return;
      const str = String(value || "");
      for (let i = 0; i < this.__cellInputs.length; i++) {
        const ch = str[i] || "";
        const cell = this.__cellInputs[i];
        const dom = this._getCellDom(i);
        if (dom) {
          dom.value = ch;
          if (ch) {
            dom.setAttribute("data-filled", "true");
          } else {
            dom.removeAttribute("data-filled");
          }
        } else if (cell) {
          cell.setAttribute("value", ch);
        }
      }
    },

    checkValidity() {
      const val = String(this.getValue() || "");
      const ok = !this.getRequired() || val.length >= (this.getLength() || 6);
      this.setValid(ok);
      this.setAttribute("data-invalid", ok ? null : "true");
      return ok;
    },

    resetValue() {
      this.setValue("");
    },

    focus() {
      this._focusCell(0);
    }
  }
});

  }
  return globalThis.ville?.ui?.form?.PinInput;
})();
export default PinInput;
