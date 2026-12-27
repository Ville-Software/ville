import { ville, qx } from "../../../kernel.js";
import __dep_0 from "./Abstract.js";

export const AbstractVStackRenderer = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0);
  if (!globalThis.ville?.ui?.form?.renderer?.AbstractVStackRenderer) {
/**
 * Compatibility subclass alias for {@link ville.ui.form.renderer.Abstract}.
 */
ville.Class.define("ville.ui.form.renderer.AbstractVStackRenderer", {
  type: "abstract",
  extend: ville.ui.form.renderer.Abstract
});

  }
  return globalThis.ville?.ui?.form?.renderer?.AbstractVStackRenderer;
})();
export default AbstractVStackRenderer;
