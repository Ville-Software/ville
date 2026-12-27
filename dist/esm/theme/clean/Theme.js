import { ville, qx } from "../../kernel.js";
import __dep_0 from "./Appearance.js";

export const Theme = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0);
  if (!globalThis.ville?.theme?.clean?.Theme) {
/**
 * ville.Clean Meta Theme — Default Variant (`ville.theme.clean.Theme`).
 *
 * Semantic UI-inspired clean, flat, bordered design system honoring Chris Eskew's
 * classic Qooxdoo `ville.Clean` theme with full Light & Dark mode support.
 */
ville.Theme.define("ville.theme.clean.Theme", {
  title: "Clean - Default (ville.Clean)",

  meta: {
    appearance: ville.theme.clean.Appearance
  }
});

  }
  return globalThis.ville?.theme?.clean?.Theme;
})();
export default Theme;
