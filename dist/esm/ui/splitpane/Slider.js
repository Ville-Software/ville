import { ville, qx } from "../../kernel.js";
import __dep_0 from "../core/Widget.js";

export const Slider = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0);
  if (!globalThis.ville?.ui?.splitpane?.Slider) {
/**
 * Ghost slider indicator used when `{ville.ui.splitpane.Pane}` is dragged in non-live mode.
 */
ville.Class.define("ville.ui.splitpane.Slider", {
  extend: ville.ui.core.Widget,

  properties: {
    appearance: {
      refine: true,
      init: "splitpane/slider"
    },

    allowGrowX: {
      refine: true,
      init: false
    },

    allowGrowY: {
      refine: true,
      init: false
    }
  }
});

  }
  return globalThis.ville?.ui?.splitpane?.Slider;
})();
export default Slider;
