import { ville, qx } from "../../kernel.js";
import __dep_0 from "./Box.js";

export const Paper = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0);
  if (!globalThis.ville?.ui?.core?.Paper) {
/**
 * Paper
 * Paper is the most basic ui component. 
 * Use it to create cards, dropdowns, modals and other components that require background with shadow
 */
ville.Class.define("ville.ui.core.Paper", {
    extend: ville.ui.core.Box,

    construct(component) {

        if (component != null)
            this._contentElementTag = component;
        
        this.base(arguments);

    },

    properties: {

        // overridden
        appearance: {
            refine: true,
            init: "paper"
        }

    }

  });

  }
  return globalThis.ville?.ui?.core?.Paper;
})();
export default Paper;
