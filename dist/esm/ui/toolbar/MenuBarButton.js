import { ville, qx } from "../../kernel.js";
import __dep_0 from "./MenuButton.js";

export const MenuBarButton = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0);
  if (!globalThis.ville?.ui?.toolbar?.MenuBarButton) {
/**
 * A MenuBar button inside a `{ville.ui.toolbar.MenuBar}`.
 */
ville.Class.define("ville.ui.toolbar.MenuBarButton", {
  extend: ville.ui.toolbar.MenuButton,

  properties: {
    appearance: {
      refine: true,
      init: "menubar-button"
    },

    showArrow: {
      refine: true,
      init: false
    }
  }
});

  }
  return globalThis.ville?.ui?.toolbar?.MenuBarButton;
})();
export default MenuBarButton;
