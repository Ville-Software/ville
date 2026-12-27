import { ville, qx } from "../../kernel.js";
import __dep_0 from "../form/SplitButton.js";

export const SplitButton = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0);
  if (!globalThis.ville?.ui?.toolbar?.SplitButton) {
/**
 * A two-part toolbar button consisting of an action button and an arrow dropdown button
 * that opens an attached `{ville.ui.menu.Menu}`.
 */
ville.Class.define("ville.ui.toolbar.SplitButton", {
  extend: ville.ui.form.SplitButton,

  properties: {
    appearance: {
      refine: true,
      init: "toolbar-splitbutton"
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
  return globalThis.ville?.ui?.toolbar?.SplitButton;
})();
export default SplitButton;
