import { ville, qx } from "../../kernel.js";
import __dep_0 from "../core/Box.js";

export const Overlay = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0);
  if (!globalThis.ville?.ui?.overlay?.Overlay) {
/**
 * Overlay
 */
ville.Class.define("ville.ui.overlay.Overlay", {
    
    extend: ville.ui.core.Box,

    construct(component) {

        this.base(arguments, component);

    },

    properties: {

        // overridden
        appearance: {
            refine: true,
            init: "overlay"
        }

    }

  });

  }
  return globalThis.ville?.ui?.overlay?.Overlay;
})();
export default Overlay;
