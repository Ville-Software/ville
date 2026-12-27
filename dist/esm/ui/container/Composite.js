import { ville, qx } from "../../kernel.js";
import __dep_0 from "../core/Box.js";

export const Composite = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0);
  if (!globalThis.ville?.ui?.container?.Composite) {
/**
 * Qooxdoo-compatible generic layout container (`ville.ui.container.Composite` — `STRAT-LAYOUT-01`).
 *
 * Extends `ville.ui.core.Box` (`MChildrenHandling` + `MLayoutHandling`) so existing
 * Qooxdoo code and new Ville UI views can instantiate `new Composite(new Grid(12, 8))`
 * or `new Composite(new HBox(10))` and call `comp.add(child, options)` with 0ms
 * JS layout-queue overhead.
 */
ville.Class.define("ville.ui.container.Composite", {
  extend: ville.ui.core.Box,

  /**
   * @param {ville.ui.layout.Abstract|string} [layout] Initial layout manager instance (or semantic tag name).
   * @param {Object<string, *>} [props] Optional initial property bag.
   */
  construct(layout, props) {
    // @ts-ignore
    this.base(arguments, layout, props);
  }
});

  }
  return globalThis.ville?.ui?.container?.Composite;
})();
export default Composite;
