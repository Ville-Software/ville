import { ville, qx } from "../../kernel.js";
import __dep_0 from "./ActionIcon.js";

export const CloseButton = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0);
  if (!globalThis.ville?.ui?.form?.CloseButton) {
/**
 * Path B Standardized Dismiss Button (`ville.ui.form.CloseButton` — v1.1 Sprint 1, `WAP-01`).
 *
 * Extends `ville.ui.form.ActionIcon` with the built-in `CLOSE` SVG glyph, a sensible
 * default accessible label (`aria-label="Close"`), and `"subtle"` variant styling—reusable
 * across `Alert`, `Modal`, `Drawer`, `Tag`, `Notification`, and custom panels.
 *
 * @example
 * const close = new ville.ui.form.CloseButton("Dismiss banner", "sm");
 * close.addListener("execute", () => banner.exclude());
 */
ville.Class.define("ville.ui.form.CloseButton", {
  extend: ville.ui.form.ActionIcon,

  /**
   * @param {string} [ariaLabel="Close"] Accessible button name.
   * @param {"xs"|"sm"|"md"|"lg"|"xl"} [size="md"] Button size scale.
   * @param {"default"|"filled"|"light"|"outline"|"subtle"|"transparent"|"white"} [variant="subtle"] Visual variant.
   */
  construct(ariaLabel = "Close", size = "md", variant = "subtle") {
    // @ts-ignore
    this.base(arguments, "CLOSE", variant || "subtle", null);
    this.addClass("ville-close-btn");

    this.setAriaLabel(ariaLabel != null && ariaLabel !== "" ? String(ariaLabel) : "Close");
    if (size) {
      this.setSize(size);
    }
  },

  properties: {
    appearance: {
      refine: true,
      init: "closebutton"
    },

    ariaLabel: {
      refine: true,
      init: "Close"
    }
  }
});

  }
  return globalThis.ville?.ui?.form?.CloseButton;
})();
export default CloseButton;
