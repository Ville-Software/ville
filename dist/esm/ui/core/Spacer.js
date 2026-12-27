import { ville, qx } from "../../kernel.js";
import __dep_0 from "./Widget.js";

export const Spacer = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0);
  if (!globalThis.ville?.ui?.core?.Spacer) {
/**
 * A Spacer is a lightweight empty widget used inside layouts (`HBox`, `VBox`, `Grid`, `ToolBar`)
 * to occupy flexible or fixed empty space.
 */
ville.Class.define("ville.ui.core.Spacer", {
  extend: ville.ui.core.Widget,

  /**
   * @param {number|string|null} [width=null] Optional explicit width
   * @param {number|string|null} [height=null] Optional explicit height
   */
  construct(width = null, height = null) {
    // @ts-ignore
    this.base(arguments);

    this._setAttribute("aria-hidden", "true");
    if (width !== null) {
      this.setWidth(width);
    }
    if (height !== null) {
      this.setHeight(height);
    }
  }
});

  }
  return globalThis.ville?.ui?.core?.Spacer;
})();
export default Spacer;
