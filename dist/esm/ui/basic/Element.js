import { ville, qx } from "../../kernel.js";
import __dep_0 from "../core/MChildrenHandling.js";
import __dep_1 from "../core/Widget.js";

export const Element = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0, __dep_1);
  if (!globalThis.ville?.ui?.basic?.Element) {
/**
 * Used as a base component or as a replacement for HTML elements
 * 
 */
ville.Class.define("ville.ui.basic.Element", {
    
    extend: ville.ui.core.Widget,

    include: ville.ui.core.MChildrenHandling,

    construct(component) {
        
        //this._contentElementTag = component ?? "div";
        
        this.base(arguments);
    }
  });

  }
  return globalThis.ville?.ui?.basic?.Element;
})();
export default Element;
