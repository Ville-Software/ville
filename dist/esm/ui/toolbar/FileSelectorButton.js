import { ville, qx } from "../../kernel.js";
import __dep_0 from "../form/FileSelectorButton.js";

export const FileSelectorButton = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0);
  if (!globalThis.ville?.ui?.toolbar?.FileSelectorButton) {
/**
 * A toolbar-aware file selector button backed by a native `<input type="file">` element.
 */
ville.Class.define("ville.ui.toolbar.FileSelectorButton", {
  extend: ville.ui.form.FileSelectorButton,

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
  return globalThis.ville?.ui?.toolbar?.FileSelectorButton;
})();
export default FileSelectorButton;
