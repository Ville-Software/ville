import { ville, qx } from "../../kernel.js";
import __dep_0 from "./Appearance.js";

export const Theme = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0);
  if (!globalThis.ville?.theme?.fluent?.Theme) {
/**
 * Microsoft Fluent 2 Meta Theme (`ville.theme.fluent.Theme`).
 *
 * Fluent 2 / WinUI 3 token and component architecture (`@fluentui/tokens` +
 * `ville.Fluent` semantic parity) with bottom-accented inputs, `3px` brand pill
 * tab indicators, dual-layer ambient/key shadows, and official Ville UI green brand tokens.
 */
ville.Theme.define("ville.theme.fluent.Theme", {
  title: "Fluent 2 (Microsoft Design)",

  meta: {
    appearance: ville.theme.fluent.Appearance
  }
});

  }
  return globalThis.ville?.theme?.fluent?.Theme;
})();
export default Theme;
