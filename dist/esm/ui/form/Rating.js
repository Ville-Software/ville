import { ville, qx } from "../../kernel.js";
import __dep_0 from "../../html/Element.js";
import __dep_1 from "../../html/Text.js";
import __dep_2 from "../core/Widget.js";
import __dep_3 from "./IField.js";
import __dep_4 from "./IForm.js";
import __dep_5 from "./MForm.js";
import __dep_6 from "../icon/Default.js";

export const Rating = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0, __dep_1, __dep_2, __dep_3, __dep_4, __dep_5, __dep_6);
  if (!globalThis.ville?.ui?.form?.Rating) {
/**
 * Path B Semantic Star / Icon Rating Control (`ville.ui.form.Rating` — v1.1 Sprint 3, `WAP-01`).
 *
 * Accessible `role="radiogroup"` rating input supporting whole or fractional (`fractions: 2`
 * for half-stars) values, keyboard arrow navigation (`ArrowRight`/`ArrowLeft`/`Home`/`End`),
 * `clearable` reset-on-reclick, `readOnly` display mode, and `Form`/`IForm` integration.
 *
 * @example
 * const rating = new ville.ui.form.Rating(4, 5);
 * rating.addListener("changeValue", (e) => console.log("Stars:", e.getData()));
 */
ville.Class.define("ville.ui.form.Rating", {
  extend: ville.ui.core.Widget,
  include: [ville.ui.form.MForm],
  implement: [ville.ui.form.IField, ville.ui.form.IForm],

  /**
   * @param {number} [value=0] Initial rating value (`0`..`count`).
   * @param {number} [count=5] Total number of rating symbols.
   * @param {Object|null} [options=null] Optional `{ fractions, clearable, readOnly, size, accessibleLabel }`.
   */
  construct(value = 0, count = 5, options = null) {
    // @ts-ignore
    this.base(arguments);

    this.__buttons = [];

    this.initCount();
    this.initFractions();
    this.initClearable();
    this.initReadOnly();
    this.initSize();
    this.initAccessibleLabel();

    const opts = options && typeof options === "object" ? options : {};
    if (typeof count === "number" && count > 0) this.setCount(count);
    if (typeof opts.fractions === "number") this.setFractions(opts.fractions);
    if (typeof opts.clearable === "boolean") this.setClearable(opts.clearable);
    if (typeof opts.readOnly === "boolean") this.setReadOnly(opts.readOnly);
    if (opts.size) this.setSize(opts.size);
    if (opts.accessibleLabel) this.setAccessibleLabel(String(opts.accessibleLabel));

    if (typeof value === "number") {
      this.setValue(value);
    }

    this._rebuildStars();
  },

  properties: {
    appearance: {
      refine: true,
      init: "rating"
    },

    /** Current rating value (`0`..`count`, snapped to `1 / fractions`). */
    value: {
      check: "Number",
      init: 0,
      transform: "_transformValue",
      apply: "_syncStars",
      event: "changeValue"
    },

    /** Total number of rating symbols (default `5`). */
    count: {
      check: "Integer",
      init: 5,
      apply: "_rebuildStars",
      event: "changeCount"
    },

    /** Sub-divisions per symbol (`1` = whole stars, `2` = half stars). */
    fractions: {
      check: "Integer",
      init: 1,
      apply: "_syncStars",
      event: "changeFractions"
    },

    /** Clicking the active rating resets `value` to `0`. */
    clearable: {
      check: "Boolean",
      init: true,
      event: "changeClearable"
    },

    /** Display-only mode (disables pointer/keyboard mutation). */
    readOnly: {
      check: "Boolean",
      init: false,
      apply: "_applyReadOnly",
      event: "changeReadOnly"
    },

    /** Symbol size scale (`"xs"`, `"sm"`, `"md"`, `"lg"`, `"xl"`). */
    size: {
      check: ["xs", "sm", "md", "lg", "xl"],
      init: "md",
      themeable: true,
      apply: "_applySize",
      event: "changeSize"
    },

    /** Optional form field `name`. */
    name: {
      check: "String",
      nullable: true,
      init: null
    },

    /** Accessible name for `role="radiogroup"`. */
    accessibleLabel: {
      check: "String",
      init: "Rating",
      apply: "_applyAccessibleLabel",
      event: "changeAccessibleLabel"
    }
  },

  members: {
    /** @type {ville.html.Element[]} @private */
    __buttons: null,

    /**
     * Returns `<div class="ville-rating" role="radiogroup">`.
     *
     * @returns {ville.html.Element}
     * @override
     */
    _createContentElement() {
      return new ville.html.Element("div", null, {
        class: "ville-rating",
        role: "radiogroup",
        "aria-label": "Rating"
      });
    },

    _transformValue(val) {
      const max = Math.max(1, Number(this.getCount()) || 5);
      const frac = Math.max(1, Number(this.getFractions()) || 1);
      const num = Number(val);
      if (!Number.isFinite(num) || num <= 0) return 0;
      const clamped = Math.min(max, num);
      return Math.round(clamped * frac) / frac;
    },

    _applyReadOnly(value) {
      this._setAttribute("data-readonly", value ? "true" : null);
      this._setAttribute("aria-readonly", value ? "true" : null);
      this._syncStars();
    },

    _applySize(value, old) {
      this._setAttribute("data-size", value || "md");
      this._syncModifierState("size", value, old);
    },

    _applyAccessibleLabel(value) {
      this._setAttribute("aria-label", value || "Rating");
    },

    /** @protected */
    _rebuildStars() {
      const rootEl = this.getContentElement();
      rootEl.removeAll();
      this.__buttons = [];

      const count = Math.max(1, Number(this.getCount()) || 5);
      for (let i = 1; i <= count; i++) {
        const starIndex = i;
        const btn = new ville.html.Element("button", null, {
          type: "button",
          role: "radio",
          class: "ville-rating-item",
          "aria-label": `${starIndex} of ${count} stars`,
          "aria-checked": "false",
          "data-star": String(starIndex),
          "data-filled": "empty"
        });

        btn.addListener("click", () => {
          if (this.getReadOnly() || !this.isEnabled()) return;
          const current = this.getValue();
          if (this.getClearable() && current === starIndex) {
            this.setValue(0);
          } else {
            this.setValue(starIndex);
          }
        });

        btn.addListener("keydown", (e) => {
          if (this.getReadOnly() || !this.isEnabled()) return;
          const key = typeof e.getKey === "function" ? e.getKey() : e.key;
          const step = 1 / Math.max(1, Number(this.getFractions()) || 1);
          const max = Math.max(1, Number(this.getCount()) || 5);
          if (key === "ArrowRight" || key === "ArrowUp") {
            if (typeof e.preventDefault === "function") e.preventDefault();
            this.setValue(Math.min(max, this.getValue() + step));
          } else if (key === "ArrowLeft" || key === "ArrowDown") {
            if (typeof e.preventDefault === "function") e.preventDefault();
            this.setValue(Math.max(0, this.getValue() - step));
          } else if (key === "Home") {
            if (typeof e.preventDefault === "function") e.preventDefault();
            this.setValue(this.getClearable() ? 0 : step);
          } else if (key === "End") {
            if (typeof e.preventDefault === "function") e.preventDefault();
            this.setValue(max);
          }
        });

        this.__buttons.push(btn);
        rootEl.add(btn);
      }

      this._syncStars();
    },

    /** @protected */
    _syncStars() {
      if (!this.__buttons || this.__buttons.length === 0) return;
      const val = Number(this.getValue()) || 0;
      const ro = this.getReadOnly();
      const disabled = !this.isEnabled();

      for (let i = 0; i < this.__buttons.length; i++) {
        const idx = i + 1;
        const btn = this.__buttons[i];
        const fillState = val >= idx ? "full" : val >= idx - 0.5 ? "half" : "empty";
        const isChecked = val > 0 && Math.ceil(val) === idx;

        btn.setAttribute("data-filled", fillState);
        btn.setAttribute("aria-checked", isChecked ? "true" : "false");
        btn.setAttribute("disabled", ro || disabled ? true : null);
        btn.setAttribute(
          "tabindex",
          ro || disabled ? "-1" : isChecked || (val === 0 && idx === 1) ? "0" : "-1"
        );

        btn.removeAll();
        const glyphKey = fillState === "empty" ? "STAR" : "STAR_FILLED";
        if (ville.ui.icon && ville.ui.icon.Default) {
          const iconEl = ville.ui.icon.Default.createElement(glyphKey, {
            size: 18,
            useSprite: true
          });
          if (iconEl) {
            btn.add(iconEl);
          } else {
            btn.add(new ville.html.Text(fillState === "empty" ? "☆" : "★"));
          }
        } else {
          btn.add(new ville.html.Text(fillState === "empty" ? "☆" : "★"));
        }
      }
      ville.ui.core.Widget.scheduleFlush();
    }
  },

  destruct() {
    this.__buttons = null;
  }
});

  }
  return globalThis.ville?.ui?.form?.Rating;
})();
export default Rating;
