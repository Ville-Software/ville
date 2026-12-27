import { ville, qx } from "../../../kernel.js";
import __dep_0 from "./Default.js";

export const Password = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0);
  if (!globalThis.ville?.ui?.table?.cellrenderer?.Password) {
/**
 * Password Table Data Cell Renderer (`ville.ui.table.cellrenderer.Password` / `qx.ui.table.cellrenderer.Password`).
 */
ville.Class.define("ville.ui.table.cellrenderer.Password", {
  extend: ville.ui.table.cellrenderer.Default,

  members: {
    _getContentHtml(cellInfo) {
      const val = cellInfo?.value;
      if (val === null || val === undefined || val === "") return "";
      return "•".repeat(Math.min(12, String(val).length));
    }
  }
});

  }
  return globalThis.ville?.ui?.table?.cellrenderer?.Password;
})();
export default Password;
