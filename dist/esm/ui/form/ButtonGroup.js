import { ville, qx } from "../../kernel.js";
import __dep_0 from "../core/Box.js";

export const ButtonGroup = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0);
  if (!globalThis.ville?.ui?.form?.ButtonGroup) {
/**
 * Path B Semantic Button Group (`ville.ui.form.ButtonGroup` — v1.0 Core Gap Batch).
 *
 * Semantic `role="group"` container that visually joins buttons horizontally or vertically
 * with collapsed interior borders and shared corner radii (`attached: true` by default).
 */
ville.Class.define("ville.ui.form.ButtonGroup", {
  extend: ville.ui.core.Box,

  /**
   * @param {"horizontal"|"vertical"} [orientation="horizontal"] Group layout axis.
   * @param {boolean} [attached=true] Whether adjacent buttons share borders and joined radii.
   */
  construct(orientation = "horizontal", attached = true) {
    // @ts-ignore
    this.base(arguments, "div");
    this.addClass("ville-button-group");
    this._setAttribute("role", "group");

    this.setOrientation(orientation || "horizontal");
    this.setAttached(attached !== false);
  },

  properties: {
    appearance: {
      refine: true,
      init: "buttongroup"
    },

    /** Group layout axis (`"horizontal"` or `"vertical"`). */
    orientation: {
      check: ["horizontal", "vertical"],
      init: "horizontal",
      themeable: true,
      apply: "_applyOrientation",
      event: "changeOrientation"
    },

    /** Whether child buttons are visually joined with shared borders. */
    attached: {
      check: "Boolean",
      init: true,
      apply: "_applyAttached",
      event: "changeAttached"
    },

    /** Optional accessible label for the button group (`aria-label`). */
    ariaLabel: {
      check: "String",
      nullable: true,
      init: null,
      apply: "_applyAriaLabel"
    }
  },

  members: {
    _applyOrientation(value, old) {
      this._setAttribute("data-orientation", value || "horizontal");
      this._syncModifierState("orientation", value, old);
    },

    _applyAttached(value) {
      this._setAttribute("data-attached", value ? "true" : "false");
    },

    _applyAriaLabel(value) {
      this._setAttribute("aria-label", value || null);
    }
  }
});

  }
  return globalThis.ville?.ui?.form?.ButtonGroup;
})();
export default ButtonGroup;
