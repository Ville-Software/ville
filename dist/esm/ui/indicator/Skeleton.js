import { ville, qx } from "../../kernel.js";
import __dep_0 from "../../html/Element.js";
import __dep_1 from "../core/Box.js";
import __dep_2 from "../core/Widget.js";

export const Skeleton = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0, __dep_1, __dep_2);
  if (!globalThis.ville?.ui?.indicator?.Skeleton) {
/**
 * Path B Semantic Skeleton Placeholder (`ville.ui.indicator.Skeleton` — v1.0 Core Gap Batch).
 *
 * Pure CSS shimmer placeholder (`aria-hidden="true"`, `prefers-reduced-motion: reduce` safe)
 * supporting `"rect"`, `"text"` (single or multi-line stack), and `"circle"` shapes.
 */
ville.Class.define("ville.ui.indicator.Skeleton", {
  extend: ville.ui.core.Box,

  /**
   * @param {"rect"|"text"|"circle"} [shape="rect"] Skeleton silhouette shape.
   * @param {string|null} [width=null] Optional CSS width (e.g. `"100%"`, `"120px"`).
   * @param {string|null} [height=null] Optional CSS height (e.g. `"1rem"`, `"48px"`).
   */
  construct(shape = "rect", width = null, height = null) {
    // @ts-ignore
    this.base(arguments, "div");
    this.addClass("ville-skeleton");
    this._setAttribute("aria-hidden", "true");

    this.initRadius();
    this.initAnimated();
    this.initLines();
    this.setShape(shape || "rect");

    if (width != null) {
      this.setWidth(String(width));
    }
    if (height != null) {
      this.setHeight(String(height));
    }
  },

  properties: {
    appearance: {
      refine: true,
      init: "skeleton"
    },

    /** Placeholder shape (`"rect"`, `"text"`, `"circle"`). */
    shape: {
      check: ["rect", "text", "circle"],
      init: "rect",
      themeable: true,
      apply: "_applyShape",
      event: "changeShape"
    },

    /** Corner radius token (`"none"`, `"xs"`, `"sm"`, `"md"`, `"lg"`, `"full"`). */
    radius: {
      check: ["none", "xs", "sm", "md", "lg", "full"],
      init: "sm",
      themeable: true,
      apply: "_applyRadius",
      event: "changeRadius"
    },

    /** Explicit CSS width override (e.g. `"100%"`, `"200px"`). */
    width: {
      check: "String",
      nullable: true,
      init: null,
      apply: "_applyWidth"
    },

    /** Explicit CSS height override (e.g. `"16px"`, `"120px"`). */
    height: {
      check: "String",
      nullable: true,
      init: null,
      apply: "_applyHeight"
    },

    /** Whether the shimmer animation is active (honors `prefers-reduced-motion`). */
    animated: {
      check: "Boolean",
      init: true,
      apply: "_applyAnimated"
    },

    /** Number of text placeholder lines (effective when `shape === "text"` and `lines > 1`). */
    lines: {
      check: "Number",
      init: 1,
      apply: "_syncLines"
    }
  },

  members: {
    _applyShape(value, old) {
      this._setAttribute("data-shape", value || "rect");
      this._syncModifierState("shape", value, old);
      this._syncLines();
    },

    _applyRadius(value, old) {
      this._setAttribute("data-radius", value || "sm");
      this._syncModifierState("radius", value, old);
    },

    _applyWidth(value) {
      this.setStyle("width", value || null);
    },

    _applyHeight(value) {
      this.setStyle("height", value || null);
    },

    _applyAnimated(value) {
      this._setAttribute("data-animated", value ? "true" : "false");
    },

    /** @protected */
    _syncLines() {
      const el = this.getContentElement();
      el.removeAll();
      const shape = this.getShape();
      const count = Math.max(1, Math.floor(Number(this.getLines()) || 1));
      if (shape === "text" && count > 1) {
        this._setAttribute("data-multiline", "true");
        for (let i = 0; i < count; i++) {
          const lineEl = new ville.html.Element("span", null, {
            class: "ville-skeleton-line"
          });
          if (i === count - 1) {
            lineEl.setStyle("width", "70%");
          }
          el.add(lineEl);
        }
      } else {
        this._setAttribute("data-multiline", null);
      }
      ville.ui.core.Widget.scheduleFlush();
    }
  }
});

  }
  return globalThis.ville?.ui?.indicator?.Skeleton;
})();
export default Skeleton;
