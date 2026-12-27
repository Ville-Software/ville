import { ville, qx } from "../../kernel.js";
import __dep_0 from "../core/Box.js";

export const SimpleGrid = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0);
  if (!globalThis.ville?.ui?.layout?.SimpleGrid) {
/**
 * Mode 3 SimpleGrid layout (`ville.ui.layout.SimpleGrid`).
 */
ville.Class.define("ville.ui.layout.SimpleGrid", {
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
      init: "simplegrid"
    }
  }
});

  }
  return globalThis.ville?.ui?.layout?.SimpleGrid;
})();
export default SimpleGrid;
