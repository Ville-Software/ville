import { ville, qx } from "../../kernel.js";
import __dep_0 from "../../html/Element.js";
import __dep_1 from "../../html/Text.js";
import __dep_2 from "../core/Box.js";
import __dep_3 from "../core/Widget.js";

export const Loader = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0, __dep_1, __dep_2, __dep_3);
  if (!globalThis.ville?.ui?.indicator?.Loader) {
/**
 * Path B Semantic Loading Indicator (`ville.ui.indicator.Loader` — v1.0 Core Gap Batch).
 *
 * Pure CSS loading indicator distinct from numeric `ville.ui.form.Spinner`.
 * Uses semantic `role="status"`, `aria-live="polite"`, `aria-busy="true"`, a visually hidden
 * accessible label, and respects `prefers-reduced-motion: reduce`.
 */
ville.Class.define("ville.ui.indicator.Loader", {
  extend: ville.ui.core.Box,

  /**
   * @param {"xs"|"sm"|"md"|"lg"|"xl"} [size="md"] Loader size scale.
   * @param {"ring"|"dots"|"bars"} [variant="ring"] Visual animation style.
   * @param {string} [label="Loading..."] Accessible status text for screen readers.
   */
  construct(size = "md", variant = "ring", label = "Loading...") {
    // @ts-ignore
    this.base(arguments, "span");
    this.addClass("ville-loader");
    this._setAttribute("role", "status");
    this._setAttribute("aria-live", "polite");
    this._setAttribute("aria-busy", "true");

    const el = this.getContentElement();

    const visualEl = new ville.html.Element("span", null, {
      class: "ville-loader-visual",
      "aria-hidden": "true"
    });
    for (let i = 0; i < 3; i++) {
      visualEl.add(new ville.html.Element("span", null, { class: "ville-loader-part" }));
    }

    const srEl = new ville.html.Element("span", null, {
      class: "ville-sr-only"
    });
    const srText = new ville.html.Text(label || "Loading...");
    srEl.add(srText);

    el.add(visualEl);
    el.add(srEl);

    this.__srText = srText;

    this.setSize(size || "md");
    this.setVariant(variant || "ring");
    this.setLabel(label || "Loading...");
  },

  properties: {
    appearance: {
      refine: true,
      init: "loader"
    },

    /** Loader size scale (`"xs"`, `"sm"`, `"md"`, `"lg"`, `"xl"`). */
    size: {
      check: ["xs", "sm", "md", "lg", "xl"],
      init: "md",
      themeable: true,
      apply: "_applySize",
      event: "changeSize"
    },

    /** Visual animation variant (`"ring"`, `"dots"`, `"bars"`). */
    variant: {
      check: ["ring", "dots", "bars"],
      init: "ring",
      themeable: true,
      apply: "_applyVariant",
      event: "changeVariant"
    },

    /** Accessible status label announced to assistive technologies. */
    label: {
      check: "String",
      init: "Loading...",
      apply: "_applyLabel",
      event: "changeLabel"
    }
  },

  members: {
    /** @type {ville.html.Text|null} @private */
    __srText: null,

    _applySize(value, old) {
      this._setAttribute("data-size", value || "md");
      this._syncModifierState("size", value, old);
    },

    _applyVariant(value, old) {
      this._setAttribute("data-variant", value || "ring");
      this._syncModifierState("variant", value, old);
    },

    _applyLabel(value) {
      const text = value != null && String(value).length > 0 ? String(value) : "Loading...";
      this._setAttribute("aria-label", text);
      if (this.__srText) {
        this.__srText.setText(text);
        ville.ui.core.Widget.scheduleFlush();
      }
    }
  },

  destruct() {
    this.__srText = null;
  }
});

  }
  return globalThis.ville?.ui?.indicator?.Loader;
})();
export default Loader;
