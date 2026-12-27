import { ville, qx } from "../../../kernel.js";
import __dep_0 from "./Conditional.js";

export const Html = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0);
  if (!globalThis.ville?.ui?.table?.cellrenderer?.Html) {
/**
 * Raw HTML Table Data Cell Renderer (`ville.ui.table.cellrenderer.Html` / `qx.ui.table.cellrenderer.Html`).
 */
ville.Class.define("ville.ui.table.cellrenderer.Html", {
  extend: ville.ui.table.cellrenderer.Conditional,

  members: {
    _getContentHtml(cellInfo) {
      return cellInfo?.value != null ? String(cellInfo.value) : "";
    }
  }
});

  }
  return globalThis.ville?.ui?.table?.cellrenderer?.Html;
})();
export default Html;
