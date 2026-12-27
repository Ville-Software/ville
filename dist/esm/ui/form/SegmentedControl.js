import { ville, qx } from "../../kernel.js";
import __dep_0 from "../../html/Element.js";
import __dep_1 from "../../html/Text.js";
import __dep_2 from "../core/Box.js";
import __dep_3 from "../core/Widget.js";

export const SegmentedControl = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0, __dep_1, __dep_2, __dep_3);
  if (!globalThis.ville?.ui?.form?.SegmentedControl) {
/**
 * Path B Semantic Segmented Control (`ville.ui.form.SegmentedControl` — v1.0 Core Gap Batch).
 *
 * Accessible `role="radiogroup"` pill switcher with roving ArrowLeft/ArrowRight keyboard
 * navigation and `role="radio"` / `aria-checked` state attributes.
 */
ville.Class.define("ville.ui.form.SegmentedControl", {
  extend: ville.ui.core.Box,

  /**
   * @param {Array<string|{label: string, value: string, disabled?: boolean}>} [items=[]] Segment options.
   * @param {string|null} [value=null] Initial selected value (defaults to first enabled item).
   */
  construct(items = [], value = null) {
    // @ts-ignore
    this.base(arguments, "div");
    this.addClass("ville-segmented-control");
    this._setAttribute("role", "radiogroup");
    this._setAttribute("aria-label", "Options");

    this.initSize();
    this.initFullWidth();
    this.setItems(Array.isArray(items) ? items : []);

    if (value != null) {
      this.setValue(String(value));
    } else {
      const normalized = this._normalizeItems(this.getItems());
      const first = normalized.find((it) => !it.disabled);
      if (first) {
        this.setValue(first.value);
      }
    }
    this._rebuild();
  },

  properties: {
    appearance: {
      refine: true,
      init: "segmentedcontrol"
    },

    /** Array of segment strings or `{ label, value, disabled? }` descriptors. */
    items: {
      check: "Array",
      init: [],
      apply: "_rebuild",
      event: "changeItems"
    },

    /** Currently selected segment value. */
    value: {
      check: "String",
      nullable: true,
      init: null,
      apply: "_rebuild",
      event: "changeValue"
    },

    /** Control size scale (`"xs"`, `"sm"`, `"md"`, `"lg"`). */
    size: {
      check: ["xs", "sm", "md", "lg"],
      init: "md",
      themeable: true,
      apply: "_applySize",
      event: "changeSize"
    },

    /** Expands segments equally to fill container width. */
    fullWidth: {
      check: "Boolean",
      init: false,
      apply: "_applyFullWidth"
    },

    /** Accessible label (`aria-label`) for the radiogroup. */
    ariaLabel: {
      check: "String",
      init: "Options",
      apply: "_applyAriaLabel"
    }
  },

  members: {
    /** @protected */
    _normalizeItems(items) {
      return (items || []).map((item) =>
        typeof item === "string"
          ? { label: item, value: item, disabled: false }
          : {
              label: String(item.label ?? item.value ?? ""),
              value: String(item.value ?? item.label ?? ""),
              disabled: Boolean(item.disabled)
            }
      );
    },

    _applySize(value, old) {
      this._setAttribute("data-size", value || "md");
      this._syncModifierState("size", value, old);
    },

    _applyFullWidth(value) {
      this._setAttribute("data-full-width", value ? "true" : null);
    },

    _applyAriaLabel(value) {
      this._setAttribute("aria-label", value || "Options");
    },

    /** @protected */
    _rebuild() {
      const el = this.getContentElement();
      el.removeAll();

      const items = this._normalizeItems(this.getItems());
      const current = this.getValue();
      const enabledIndices = items
        .map((it, i) => (it.disabled ? -1 : i))
        .filter((i) => i >= 0);

      items.forEach((item, idx) => {
        const active = item.value === current;
        const attrs = {
          type: "button",
          role: "radio",
          class: "ville-segmented-item",
          "aria-checked": active ? "true" : "false",
          tabindex: active ? "0" : "-1"
        };
        if (active) attrs["data-active"] = "true";
        if (item.disabled) attrs.disabled = "";

        const btn = new ville.html.Element("button", null, attrs);
        btn.add(new ville.html.Text(item.label));

        if (!item.disabled) {
          btn.addListener("click", () => {
            if (this.isEnabled() && this.getValue() !== item.value) {
              this.setValue(item.value);
            }
          });
          btn.addListener("keydown", (e) => {
            const nativeEvt = e?.getNativeEvent ? e.getNativeEvent() : e;
            const key = nativeEvt?.key;
            if (key !== "ArrowRight" && key !== "ArrowLeft") return;
            if (nativeEvt && typeof nativeEvt.preventDefault === "function") {
              nativeEvt.preventDefault();
            }
            const pos = enabledIndices.indexOf(idx);
            if (pos < 0 || enabledIndices.length < 2) return;
            const delta = key === "ArrowRight" ? 1 : -1;
            const nextPos = (pos + delta + enabledIndices.length) % enabledIndices.length;
            const nextItem = items[enabledIndices[nextPos]];
            if (nextItem) {
              this.setValue(nextItem.value);
            }
          });
        }

        el.add(btn);
      });

      ville.ui.core.Widget.scheduleFlush();
    }
  }
});

  }
  return globalThis.ville?.ui?.form?.SegmentedControl;
})();
export default SegmentedControl;
