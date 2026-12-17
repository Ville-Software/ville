import { ville, qx } from "../../kernel.js";
import __dep_0 from "./Appearance.js";

export const Theme = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0);
  if (!globalThis.ville?.theme?.ville?.Theme) {
/**
 * Ville UI Signature Default Meta Theme (`ville.theme.ville.Theme` — `STRAT-CSS-06`).
 *
 * Hero UI v3-inspired OKLCH surface/field/overlay design system with Ville UI's
 * distinct typography stack, tactile `scale(0.97)` press physics, and full
 * Web + Desktop PWA widget coverage.
 */
qx.Theme.define("ville.theme.ville.Theme", {
  title: "Ville UI Default (Hero-Inspired)",

  meta: {
    appearance: ville.theme.ville.Appearance
  }
});

  }
  return globalThis.ville?.theme?.ville?.Theme;
})();
export default Theme;
