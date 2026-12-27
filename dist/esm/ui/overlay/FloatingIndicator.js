import { ville, qx } from "../../kernel.js";
import __dep_0 from "../core/Box.js";

export const FloatingIndicator = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0);
  if (!globalThis.ville?.ui?.overlay?.FloatingIndicator) {
/**
 * 
 */
ville.Class.define("ville.ui.overlay.FloatingIndicator", {
    
    extend: ville.ui.core.Box,

    construct(component) {

        this.base(arguments, component);

    },

    properties: {

        // overridden
        appearance: {
            refine: true,
            init: "floatingindicator"
        }

    }

  });

  }
  return globalThis.ville?.ui?.overlay?.FloatingIndicator;
})();
export default FloatingIndicator;
