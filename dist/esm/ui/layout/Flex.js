import { ville, qx } from "../../kernel.js";
import __dep_0 from "../core/Box.js";

export const Flex = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0);
  if (!globalThis.ville?.ui?.layout?.Flex) {
/**
 * Mode 3 Flex container (`ville.ui.layout.Flex`).
 */
ville.Class.define("ville.ui.layout.Flex", {
  extend: ville.ui.core.Box,

  /**
   * @param {string} [component="div"] Root HTML tag name.
   */
  construct(component) {
    this.base(arguments, component);
  },

  properties: {
    appearance: {
      refine: true,
      init: "layout-flex"
    }
  }
});

  }
  return globalThis.ville?.ui?.layout?.Flex;
})();
export default Flex;
