import { ville, qx } from "../../kernel.js";
import __dep_0 from "./ToolBar.js";

export const MenuBar = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0);
  if (!globalThis.ville?.ui?.toolbar?.MenuBar) {
/**
 * A MenuBar is a specialized `{ville.ui.toolbar.ToolBar}` with `role="menubar"`.
 */
ville.Class.define("ville.ui.toolbar.MenuBar", {
  extend: ville.ui.toolbar.ToolBar,

  construct() {
    this.base(arguments);
    this.setAttribute("role", "menubar");
  },

  properties: {
    appearance: {
      refine: true,
      init: "menubar"
    }
  }
});

  }
  return globalThis.ville?.ui?.toolbar?.MenuBar;
})();
export default MenuBar;
