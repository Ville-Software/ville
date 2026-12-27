import { ville, qx } from "../../kernel.js";
import __dep_0 from "../core/Divider.js";

export const Separator = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0);
  if (!globalThis.ville?.ui?.toolbar?.Separator) {
/**
 * A Separator used as a visual divider between items in a `{ville.ui.toolbar.ToolBar}`.
 */
ville.Class.define("ville.ui.toolbar.Separator", {
  extend: ville.ui.core.Divider,

  construct() {
    this.base(arguments);
    this.setOrientation("vertical");
  },

  properties: {
    appearance: {
      refine: true,
      init: "toolbar-separator"
    }
  }
});

  }
  return globalThis.ville?.ui?.toolbar?.Separator;
})();
export default Separator;
