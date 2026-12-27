import { ville, qx } from "../../kernel.js";
import __dep_0 from "../form/ToggleButton.js";

export const CheckBox = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0);
  if (!globalThis.ville?.ui?.toolbar?.CheckBox) {
/**
 * A toggle button inside a `{ville.ui.toolbar.ToolBar}`.
 */
ville.Class.define("ville.ui.toolbar.CheckBox", {
  extend: ville.ui.form.ToggleButton,

  construct(label, icon) {
    this.base(arguments, label, icon);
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
  return globalThis.ville?.ui?.toolbar?.CheckBox;
})();
export default CheckBox;
