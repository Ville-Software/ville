import { ville, qx } from "../../kernel.js";
import __dep_0 from "../core/Divider.js";

export const Separator = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0);
  if (!globalThis.ville?.ui?.menu?.Separator) {
/**
 * Path B Menu Separator (`STRAT-WIDGET-03`).
 *
 * Lightweight semantic `<hr role="separator">` menu divider extending
 * `ville.ui.core.Divider`.
 */
ville.Class.define("ville.ui.menu.Separator", {
  extend: ville.ui.core.Divider,

  properties: {
    appearance: {
      refine: true,
      init: "menu-separator"
    }
  }
});

  }
  return globalThis.ville?.ui?.menu?.Separator;
})();
export default Separator;
