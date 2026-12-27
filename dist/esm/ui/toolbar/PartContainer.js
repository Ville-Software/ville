import { ville, qx } from "../../kernel.js";
import __dep_0 from "../core/Box.js";
import __dep_1 from "../layout/HBox.js";

export const PartContainer = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0, __dep_1);
  if (!globalThis.ville?.ui?.toolbar?.PartContainer) {
/**
 * The container used by `{ville.ui.toolbar.Part}` to store the actual toolbar buttons.
 */
ville.Class.define("ville.ui.toolbar.PartContainer", {
  extend: ville.ui.core.Box,

  construct() {
    this.base(arguments, new ville.ui.layout.HBox());
    this.setAlignY("middle");
  },

  events: {
    /** Fired whenever a child is added or removed */
    changeChildren: "ville.event.type.Event"
  },

  properties: {
    appearance: {
      refine: true,
      init: "toolbar/part/container"
    },

    show: {
      init: "both",
      check: ["both", "label", "icon"],
      inheritable: true,
      event: "changeShow"
    }
  },

  members: {
    _afterAddChild(child) {
      this.fireEvent("changeChildren");
    },

    _afterRemoveChild(child) {
      this.fireEvent("changeChildren");
    }
  }
});

  }
  return globalThis.ville?.ui?.toolbar?.PartContainer;
})();
export default PartContainer;
