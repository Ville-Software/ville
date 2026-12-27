import { ville, qx } from "../../kernel.js";
import __dep_0 from "../form/Button.js";

export const Button = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0);
  if (!globalThis.ville?.ui?.toolbar?.Button) {
/**
 * Toolbar buttons are specialized `{ville.ui.form.Button}` instances styled for `{ville.ui.toolbar.ToolBar}`.
 */
ville.Class.define("ville.ui.toolbar.Button", {
  extend: ville.ui.form.Button,

  construct(label, icon, command) {
    this.base(arguments, label, icon, command);
  },

  properties: {
    appearance: {
      refine: true,
      init: "toolbar-button"
    },

    show: {
      refine: true,
      init: "both"
    },

    focusable: {
      refine: true,
      init: false
    }
  }
});

  }
  return globalThis.ville?.ui?.toolbar?.Button;
})();
export default Button;
