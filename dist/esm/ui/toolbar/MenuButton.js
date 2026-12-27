import { ville, qx } from "../../kernel.js";
import __dep_0 from "../form/MenuButton.js";

export const MenuButton = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0);
  if (!globalThis.ville?.ui?.toolbar?.MenuButton) {
/**
 * A toolbar button that opens an attached `{ville.ui.menu.Menu}`.
 */
ville.Class.define("ville.ui.toolbar.MenuButton", {
  extend: ville.ui.form.MenuButton,

  properties: {
    appearance: {
      refine: true,
      init: "toolbar-menubutton"
    },

    show: {
      refine: true,
      init: "both"
    },

    focusable: {
      refine: true,
      init: false
    },

    /** Whether a dropdown arrow indicator is displayed */
    showArrow: {
      check: "Boolean",
      init: true,
      themeable: true
    }
  }
});

  }
  return globalThis.ville?.ui?.toolbar?.MenuButton;
})();
export default MenuButton;
