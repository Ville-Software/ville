import { ville, qx } from "../../kernel.js";
import __dep_0 from "../../html/Element.js";
import __dep_1 from "../../html/Text.js";
import __dep_2 from "../core/Widget.js";
import __dep_3 from "../form/CopyButton.js";

export const DataList = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0, __dep_1, __dep_2, __dep_3);
  if (!globalThis.ville?.ui?.data?.DataList) {
/**
 * Path B Semantic Key-Value Description List (`ville.ui.data.DataList` — v1.1 Sprint 1, `WAP-01`).
 *
 * Renders a native HTML5 `<dl class="ville-datalist">` with standard grouped
 * `<div class="ville-datalist-item"><dt>...</dt><dd>...</dd></div>` entries for record
 * summaries, metadata panels, and inspector drawers (comparable to AntD `Descriptions` /
 * Radix `DataList`).
 *
 * Supports plain text values, nested Ville UI `Widget` values (e.g. `Badge`, `Anchor`, `Code`),
 * optional per-item inline `CopyButton`, horizontal/vertical orientation, and 1–4 CSS Grid columns.
 *
 * @example
 * const dl = new ville.ui.data.DataList([
 *   { label: "Package", value: "@villeui/core", copyable: true },
 *   { label: "License", value: "MIT" },
 *   { label: "Status", value: new ville.ui.indicator.Badge("Active", "success") }
 * ]);
 */
ville.Class.define("ville.ui.data.DataList", {
  extend: ville.ui.core.Widget,

  /**
   * @param {Array<{label:string, value:string|number|ville.ui.core.Widget|null, hint?:string, copyable?:boolean}>|null} [items=null]
   * @param {Object|null} [options=null] Optional `{ orientation, columns, bordered, striped, size, labelWidth }`.
   */
  construct(items = null, options = null) {
    // @ts-ignore
    this.base(arguments);

    this.__ownedCopyButtons = [];

    this.initOrientation();
    this.initColumns();
    this.initBordered();
    this.initStriped();
    this.initSize();

    if (options && typeof options === "object") {
      if (options.orientation) this.setOrientation(options.orientation);
      if (typeof options.columns === "number") this.setColumns(options.columns);
      if (typeof options.bordered === "boolean") this.setBordered(options.bordered);
      if (typeof options.striped === "boolean") this.setStriped(options.striped);
      if (options.size) this.setSize(options.size);
      if (options.labelWidth) this.setLabelWidth(options.labelWidth);
    }

    if (Array.isArray(items)) {
      this.setItems(items);
    }
  },

  properties: {
    appearance: {
      refine: true,
      init: "datalist"
    },

    /** Array of `{ label, value, hint?, copyable? }` key-value descriptors. */
    items: {
      check: "Array",
      init: null,
      nullable: true,
      apply: "_renderItems",
      event: "changeItems"
    },

    /** Layout of `<dt>` vs. `<dd>` within each entry (`"horizontal"` or `"vertical"`). */
    orientation: {
      check: ["horizontal", "vertical"],
      init: "horizontal",
      apply: "_applyOrientation",
      event: "changeOrientation"
    },

    /** Number of responsive CSS Grid columns (`1`–`4`). */
    columns: {
      check: "Integer",
      init: 1,
      apply: "_applyColumns",
      event: "changeColumns"
    },

    /** Render subtle horizontal dividers and outer border (`data-bordered`). */
    bordered: {
      check: "Boolean",
      init: true,
      apply: "_applyBordered",
      event: "changeBordered"
    },

    /** Alternate row tinting (`data-striped`). */
    striped: {
      check: "Boolean",
      init: false,
      apply: "_applyStriped",
      event: "changeStriped"
    },

    /** Density scale (`"sm"`, `"md"`, `"lg"`). */
    size: {
      check: ["sm", "md", "lg"],
      init: "md",
      themeable: true,
      apply: "_applySize",
      event: "changeSize"
    },

    /** Optional CSS length for `<dt>` label column width in horizontal mode (e.g. `"11rem"`). */
    labelWidth: {
      check: "String",
      nullable: true,
      init: null,
      apply: "_applyLabelWidth",
      event: "changeLabelWidth"
    }
  },

  members: {
    /** @type {ville.ui.form.CopyButton[]} @private */
    __ownedCopyButtons: null,

    /**
     * Returns a native HTML5 `<dl>` root element (`T2`).
     *
     * @returns {ville.html.Element}
     * @override
     */
    _createContentElement() {
      return new ville.html.Element("dl", null, {
        class: "ville-datalist"
      });
    },

    _applyOrientation(value) {
      this._setAttribute("data-orientation", value || "horizontal");
    },

    _applyColumns(value) {
      const cols = Math.max(1, Math.min(4, Number(value) || 1));
      this._setAttribute("data-columns", String(cols));
      this.getContentElement().setStyle("--ville-datalist-cols", String(cols));
    },

    _applyBordered(value) {
      this._setAttribute("data-bordered", value ? "true" : "false");
    },

    _applyStriped(value) {
      this._setAttribute("data-striped", value ? "true" : null);
    },

    _applySize(value, old) {
      this._setAttribute("data-size", value || "md");
      this._syncModifierState("size", value, old);
    },

    _applyLabelWidth(value) {
      if (value) {
        this.getContentElement().setStyle("--ville-datalist-label-width", value);
      } else {
        this.getContentElement().removeStyle("--ville-datalist-label-width");
      }
    },

    _renderItems(items) {
      this._disposeCopyButtons();
      const rootEl = this.getContentElement();
      rootEl.removeAll();

      if (!Array.isArray(items) || items.length === 0) return;

      for (const entry of items) {
        if (!entry || typeof entry !== "object") continue;

        const row = new ville.html.Element("div", null, {
          class: "ville-datalist-item"
        });

        const dt = new ville.html.Element("dt", null, {
          class: "ville-datalist-term"
        });
        dt.add(new ville.html.Text(entry.label != null ? String(entry.label) : ""));

        const dd = new ville.html.Element("dd", null, {
          class: "ville-datalist-detail"
        });

        const valueWrap = new ville.html.Element("span", null, {
          class: "ville-datalist-value"
        });
        const val = entry.value;
        let copyText = "";
        if (val && typeof val.getContentElement === "function") {
          valueWrap.add(val.getContentElement());
          if (typeof val.getText === "function") copyText = String(val.getText() || "");
          else if (typeof val.getLabel === "function") copyText = String(val.getLabel() || "");
          else if (typeof val.getValue === "function") copyText = String(val.getValue() || "");
        } else if (val instanceof ville.html.Element) {
          valueWrap.add(val);
        } else {
          copyText = val != null ? String(val) : "—";
          valueWrap.add(new ville.html.Text(copyText));
        }
        dd.add(valueWrap);

        if (entry.copyable && copyText) {
          const copyBtn = new ville.ui.form.CopyButton(copyText, {
            iconOnly: true,
            variant: "subtle",
            size: "xs"
          });
          this.__ownedCopyButtons.push(copyBtn);
          dd.add(copyBtn.getContentElement());
        }

        if (entry.hint) {
          const hintEl = new ville.html.Element("span", null, {
            class: "ville-datalist-hint"
          });
          hintEl.add(new ville.html.Text(String(entry.hint)));
          dd.add(hintEl);
        }

        row.add(dt);
        row.add(dd);
        rootEl.add(row);
      }
    },

    _disposeCopyButtons() {
      if (!this.__ownedCopyButtons) return;
      for (const btn of this.__ownedCopyButtons) {
        if (!btn.isDisposed()) btn.dispose();
      }
      this.__ownedCopyButtons = [];
    }
  },

  destruct() {
    this._disposeCopyButtons();
  }
});

  }
  return globalThis.ville?.ui?.data?.DataList;
})();
export default DataList;
