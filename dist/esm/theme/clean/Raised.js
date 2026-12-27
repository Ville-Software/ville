import { ville, qx } from "../../kernel.js";
import __dep_0 from "./Appearance.js";

export const Raised = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0);
  if (!globalThis.ville?.theme?.clean?.Raised) {
/**
 * ville.Clean Meta Theme — Raised Variant (`ville.theme.clean.Raised`).
 *
 * Semantic UI-inspired tactile elevated variant with layered soft drop-shadows,
 * subtle button bottom-edge depth, and Light & Dark mode support.
 */
ville.Theme.define("ville.theme.clean.Raised", {
  title: "Clean - Raised (ville.Clean)",

  meta: {
    appearance: ville.theme.clean.Appearance
  }
});

  }
  return globalThis.ville?.theme?.clean?.Raised;
})();
export default Raised;
