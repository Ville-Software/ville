import { ville, qx } from "../../kernel.js";
import __dep_0 from "../core/Box.js";
import __dep_1 from "../core/MResizable.js";

export const Resizer = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0, __dep_1);
  if (!globalThis.ville?.ui?.container?.Resizer) {
/**
 * The Resizer is a resizable container widget built on `ville.ui.core.Box`
 * and `ville.ui.core.MResizable`.
 */
ville.Class.define("ville.ui.container.Resizer", {
  extend: ville.ui.core.Box,
  include: [ville.ui.core.MResizable],

  properties: {
    appearance: {
      refine: true,
      init: "resizer"
    }
  }
});

  }
  return globalThis.ville?.ui?.container?.Resizer;
})();
export default Resizer;
