import { ville, qx } from "../../kernel.js";
import __dep_0 from "../../html/Element.js";
import __dep_1 from "../../html/Text.js";
import __dep_2 from "../core/Widget.js";
import __dep_3 from "./IField.js";
import __dep_4 from "./IForm.js";
import __dep_5 from "./MForm.js";
import __dep_6 from "../icon/Default.js";

export const ToggleButtonGroup = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0, __dep_1, __dep_2, __dep_3, __dep_4, __dep_5, __dep_6);
  if (!globalThis.ville?.ui?.form?.ToggleButtonGroup) {
/**
 * Path B Exclusive or Multi-Select Toggle Button Group (`ville.ui.form.ToggleButtonGroup` — v1.1 Sprint 3, `WAP-01`).
 *
 * Joined toolbar/button group of native `<button type="button">` toggles supporting both
 * single-select (`multiple: false`, optional `allowDeselect`) and multi-select (`multiple: true`,
 * e.g., Bold / Italic / Underline text formatting), horizontal or vertical orientation,
 * keyboard arrow navigation, and `Form`/`IForm` integration.
 *
 * @example
 * const fmt = new ville.ui.form.ToggleButtonGroup([
 *   { value: "bold", label: "B" },
 *   { value: "italic", label: "I" },
 *   { value: "underline", label: "U" }
 * ], { multiple: true, value: ["bold"] });
 */
ville.Class.define("ville.ui.form.ToggleButtonGroup", {
  extend: ville.ui.core.Widget,
  include: [ville.ui.form.MForm],
  implement: [ville.ui.form.IField, ville.ui.form.IForm],

  /**
   * @param {Array<{value:string, label:string, icon?:string, disabled?:boolean}>|null} [items=null]
   * @param {Object|null} [options=null] Optional `{ value, multiple, allowDeselect, orientation, size, variant, accessibleLabel }`.
   */
  construct(items = null, options = null) {
    // @ts-ignore
    this.base(arguments);

    this.__buttons = [];

    this.initMultiple();
    this.initAllowDeselect();
    this.initOrientation();
    this.initSize();
    this.initVariant();

    const opts = options && typeof options === "object" ? options : {};
    if (typeof opts.multiple === "boolean") this.setMultiple(opts.multiple);
    if (typeof opts.allowDeselect === "boolean") this.setAllowDeselect(opts.allowDeselect);
    if (opts.orientation) this.setOrientation(opts.orientation);
    if (opts.size) this.setSize(opts.size);
    if (opts.variant) this.setVariant(opts.variant);
    if (opts.accessibleLabel) this.setAccessibleLabel(String(opts.accessibleLabel));
    if (opts.value !== undefined) this.setValue(opts.value);

    if (Array.isArray(items)) {
      this.setItems(items);
    }
  },

  properties: {
    appearance: {
      refine: true,
      init: "togglebuttongroup"
    },

    /** Array of `{ value, label, icon?, disabled? }` toggle item descriptors. */
    items: {
      check: "Array",
      nullable: true,
      init: null,
      apply: "_rebuildButtons",
      event: "changeItems"
    },

    /** Active selection: `string | null` when `multiple` is `false`, or `string[]` when `multiple` is `true`. */
    value: {
      nullable: true,
      init: null,
      apply: "_syncButtonStates",
      event: "changeValue"
    },

    /** Allow multiple buttons to remain pressed simultaneously (`value` becomes `string[]`). */
    multiple: {
      check: "Boolean",
      init: false,
      apply: "_applyMultiple",
      event: "changeMultiple"
    },

    /** In single-select mode, allow clicking the active button to deselect to `null`. */
    allowDeselect: {
      check: "Boolean",
      init: true,
      event: "changeAllowDeselect"
    },

    /** Layout axis (`"horizontal"` or `"vertical"`). */
    orientation: {
      check: ["horizontal", "vertical"],
      init: "horizontal",
      themeable: true,
      apply: "_applyOrientation",
      event: "changeOrientation"
    },

    /** Size scale (`"xs"`, `"sm"`, `"md"`, `"lg"`, `"xl"`). */
    size: {
      check: ["xs", "sm", "md", "lg", "xl"],
      init: "sm",
      themeable: true,
      apply: "_applySize",
      event: "changeSize"
    },

    /** Visual variant (`"default"`, `"outline"`, `"filled"`). */
    variant: {
      check: ["default", "outline", "filled"],
      init: "default",
      themeable: true,
      apply: "_applyVariant",
      event: "changeVariant"
    },

    /** Optional form field `name`. */
    name: {
      check: "String",
      nullable: true,
      init: null
    },

    /** Accessible label (`aria-label`). */
    accessibleLabel: {
      check: "String",
      nullable: true,
      init: null,
      apply: "_applyAccessibleLabel"
    }
  },

  members: {
    /** @type {Array<{item:Object, el:ville.html.Element}>} @private */
    __buttons: null,

    /**
     * Returns `<div class="ville-toggle-group" role="group">`.
     *
     * @returns {ville.html.Element}
     * @override
     */
    _createContentElement() {
      return new ville.html.Element("div", null, {
        class: "ville-toggle-group",
        role: "group"
      });
    },

    /**
     * Returns `true` if `val` is currently pressed/selected.
     *
     * @param {string} val
     * @returns {boolean}
     */
    isValueSelected(val) {
      const current = this.getValue();
      if (this.getMultiple()) {
        return Array.isArray(current) && current.includes(val);
      }
      return current === val;
    },

    /**
     * Programmatically toggle a given option `val`.
     *
     * @param {string} val
     */
    toggleValue(val) {
      if (this.getMultiple()) {
        const current = Array.isArray(this.getValue()) ? this.getValue().slice() : [];
        const idx = current.indexOf(val);
        if (idx !== -1) {
          current.splice(idx, 1);
        } else {
          current.push(val);
        }
        this.setValue(current);
      } else {
        const current = this.getValue();
        if (current === val) {
          if (this.getAllowDeselect()) {
            this.setValue(null);
          }
        } else {
          this.setValue(val);
        }
      }
    },

    _applyMultiple(value) {
      this._setAttribute("data-multiple", value ? "true" : "false");
      if (value && !Array.isArray(this.getValue())) {
        const cur = this.getValue();
        this.setValue(cur != null ? [cur] : []);
      }
      this._syncButtonStates();
    },

    _applyOrientation(value) {
      this._setAttribute("data-orientation", value || "horizontal");
    },

    _applySize(value, old) {
      this._setAttribute("data-size", value || "sm");
      this._syncModifierState("size", value, old);
    },

    _applyVariant(value, old) {
      this._setAttribute("data-variant", value || "default");
      this._syncModifierState("variant", value, old);
    },

    _applyAccessibleLabel(value) {
      this._setAttribute("aria-label", value || null);
    },

    _rebuildButtons(items) {
      const rootEl = this.getContentElement();
      rootEl.removeAll();
      this.__buttons = [];

      if (!Array.isArray(items)) return;

      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        if (!item || typeof item !== "object") continue;

        const btnAttrs = {
          type: "button",
          class: "ville-toggle-group-item",
          "aria-pressed": "false",
          "data-value": String(item.value)
        };
        if (item.disabled) btnAttrs.disabled = true;

        const btn = new ville.html.Element("button", null, btnAttrs);
        if (item.icon && ville.ui.icon && ville.ui.icon.Default) {
          const iconEl = ville.ui.icon.Default.createElement(item.icon, {
            size: 14,
            useSprite: true
          });
          if (iconEl) btn.add(iconEl);
        }
        if (item.label != null && item.label !== "") {
          btn.add(new ville.html.Text(String(item.label)));
        }

        const itemIdx = i;
        btn.addListener("click", () => {
          if (!item.disabled && this.isEnabled()) {
            this.toggleValue(item.value);
          }
        });

        btn.addListener("keydown", (e) => {
          const key = typeof e.getKey === "function" ? e.getKey() : e.key;
          const horiz = this.getOrientation() !== "vertical";
          const nextKey = horiz ? "ArrowRight" : "ArrowDown";
          const prevKey = horiz ? "ArrowLeft" : "ArrowUp";
          if (key === nextKey || key === prevKey) {
            if (typeof e.preventDefault === "function") e.preventDefault();
            const dir = key === nextKey ? 1 : -1;
            const total = this.__buttons.length;
            for (let step = 1; step <= total; step++) {
              const cand = this.__buttons[(itemIdx + dir * step + total) % total];
              if (cand && !cand.item.disabled) {
                const dom = cand.el.getDomElement();
                if (dom && typeof dom.focus === "function") dom.focus();
                break;
              }
            }
          }
        });

        this.__buttons.push({ item, el: btn });
        rootEl.add(btn);
      }

      this._syncButtonStates();
    },

    _syncButtonStates() {
      if (!this.__buttons) return;
      for (const entry of this.__buttons) {
        const pressed = this.isValueSelected(entry.item.value);
        entry.el.setAttribute("aria-pressed", pressed ? "true" : "false");
        entry.el.setAttribute("data-pressed", pressed ? "true" : null);
      }
      ville.ui.core.Widget.scheduleFlush();
    }
  },

  destruct() {
    this.__buttons = null;
  }
});

  }
  return globalThis.ville?.ui?.form?.ToggleButtonGroup;
})();
export default ToggleButtonGroup;
