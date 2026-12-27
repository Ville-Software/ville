import { ville, qx } from "../../kernel.js";
import __dep_0 from "../core/Box.js";

export const Center = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0);
  if (!globalThis.ville?.ui?.layout?.Center) {
/**
 * Center
 * 
 */
ville.Class.define("ville.ui.layout.Center", {    
    extend: ville.ui.core.Box,

    construct(component) {

        this.base(arguments, component);

    },

    properties: {

        appearance: {
            refine: true,
            init: "layout-center"
        },

        inline: {
            check: "Boolean",
            nullable: true,
            themeable: true,
            apply: "_applyInline"
        }

    },

    members: {
        /**
         * Property apply handler for `inline`.
         *
         * @param {string|null} value New inline token.
         * @param {string|null} old Previous inline token.
         * @protected
         */
        _applyInline(value, old) {
            value ? this.addState("inline") : this.removeState("inline");
        }

    }

  });

  }
  return globalThis.ville?.ui?.layout?.Center;
})();
export default Center;
