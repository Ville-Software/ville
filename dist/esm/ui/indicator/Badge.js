import { ville, qx } from "../../kernel.js";
import __dep_0 from "../../html/Text.js";
import __dep_1 from "../core/Box.js";
import __dep_2 from "../core/Widget.js";

export const Badge = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0, __dep_1, __dep_2);
  if (!globalThis.ville?.ui?.indicator?.Badge) {
/**
 * Path B Semantic Status / Count Badge (`ville.ui.indicator.Badge` — v1.0 Core Gap Batch).
 *
 * Non-interactive status, count, or dot indicator distinct from interactive `ville.ui.form.Tag`.
 * Supports numeric `count` with `max` overflow formatting (e.g. `99+`), `dot` mode,
 * severity color semantics, and filled/light/outline variants via 4-Tier `data-*` attributes.
 */
ville.Class.define("ville.ui.indicator.Badge", {
  extend: ville.ui.core.Box,

  /**
   * @param {string|number|null} [labelOrCount=null] Badge text label or numeric count.
   * @param {"neutral"|"info"|"success"|"warning"|"error"} [severity="neutral"] Semantic color tone.
   */
  construct(labelOrCount = null, severity = "neutral") {
    // @ts-ignore
    this.base(arguments, "span");
    this.addClass("ville-badge");

    const textNode = new ville.html.Text("");
    this.getContentElement().add(textNode);
    this.__textNode = textNode;

    this.initVariant();
    this.initSize();
    this.initDot();
    this.initMax();
    this.initShowZero();
    this.setSeverity(severity || "neutral");

    if (typeof labelOrCount === "number") {
      this.setCount(labelOrCount);
    } else if (labelOrCount != null) {
      this.setLabel(String(labelOrCount));
    } else {
      this._syncDisplay();
    }
  },

  properties: {
    appearance: {
      refine: true,
      init: "badge"
    },

    /** Text label displayed inside the badge (takes precedence if `count` is `null`). */
    label: {
      check: "String",
      nullable: true,
      init: null,
      apply: "_syncDisplay",
      event: "changeLabel"
    },

    /** Optional numeric counter; formatted with `max` overflow (e.g. `99+`). */
    count: {
      check: "Number",
      nullable: true,
      init: null,
      apply: "_syncDisplay",
      event: "changeCount"
    },

    /** Maximum numeric count before displaying `<max>+`. */
    max: {
      check: "Number",
      init: 99,
      apply: "_syncDisplay"
    },

    /** Whether a `count` of `0` remains visible (default `false` hides zero counts). */
    showZero: {
      check: "Boolean",
      init: false,
      apply: "_syncDisplay"
    },

    /** Compact circular dot mode (renders no text). */
    dot: {
      check: "Boolean",
      init: false,
      apply: "_applyDot",
      event: "changeDot"
    },

    /** Semantic severity tone (`"neutral"`, `"info"`, `"success"`, `"warning"`, `"error"`). */
    severity: {
      check: ["neutral", "info", "success", "warning", "error"],
      init: "neutral",
      themeable: true,
      apply: "_applySeverity",
      event: "changeSeverity"
    },

    /** Visual fill style (`"filled"`, `"light"`, `"outline"`). */
    variant: {
      check: ["filled", "light", "outline"],
      init: "filled",
      themeable: true,
      apply: "_applyVariant",
      event: "changeVariant"
    },

    /** Badge size scale (`"xs"`, `"sm"`, `"md"`, `"lg"`). */
    size: {
      check: ["xs", "sm", "md", "lg"],
      init: "sm",
      themeable: true,
      apply: "_applySize",
      event: "changeSize"
    }
  },

  members: {
    /** @type {ville.html.Text|null} @private */
    __textNode: null,

    /** @protected */
    _syncDisplay() {
      if (!this.__textNode) return;
      if (this.getDot()) {
        this.__textNode.setText("");
        this.setStyle("display", null);
        ville.ui.core.Widget.scheduleFlush();
        return;
      }

      const count = this.getCount();
      if (count !== null && count !== undefined) {
        if (count <= 0 && !this.getShowZero()) {
          this.__textNode.setText("");
          this.setStyle("display", "none");
          ville.ui.core.Widget.scheduleFlush();
          return;
        }
        const max = this.getMax();
        const text = count > max ? `${max}+` : String(count);
        this.__textNode.setText(text);
        this.setStyle("display", null);
        ville.ui.core.Widget.scheduleFlush();
        return;
      }

      const label = this.getLabel();
      this.__textNode.setText(label != null ? String(label) : "");
      this.setStyle("display", null);
      ville.ui.core.Widget.scheduleFlush();
    },

    _applyDot(value) {
      this._setAttribute("data-dot", value ? "true" : null);
      this._syncDisplay();
    },

    _applySeverity(value, old) {
      this._setAttribute("data-severity", value || "neutral");
      this._syncModifierState("severity", value, old);
    },

    _applyVariant(value, old) {
      this._setAttribute("data-variant", value || "filled");
      this._syncModifierState("variant", value, old);
    },

    _applySize(value, old) {
      this._setAttribute("data-size", value || "sm");
      this._syncModifierState("size", value, old);
    }
  },

  destruct() {
    this.__textNode = null;
  }
});

  }
  return globalThis.ville?.ui?.indicator?.Badge;
})();
export default Badge;
