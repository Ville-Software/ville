import { ville, qx } from "../../../kernel.js";
import __dep_0 from "./Abstract.js";

export const Boolean = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0);
  if (!globalThis.ville?.ui?.table?.cellrenderer?.Boolean) {
/**
 * Boolean Table Data Cell Renderer (`ville.ui.table.cellrenderer.Boolean` / `qx.ui.table.cellrenderer.Boolean`).
 *
 * Renders boolean values as a centered semantic `<input type="checkbox" disabled>` indicator
 * inside `<td>` with no image sprites required.
 */
ville.Class.define("ville.ui.table.cellrenderer.Boolean", {
  extend: ville.ui.table.cellrenderer.Abstract,

  properties: {
     iconTrue: {
      check: "String",
      nullable: true,
      init: "CHECK"
    },
    iconFalse: {
      check: "String",
      nullable: true,
      init: null
    }
  },

  members: {
    _getCellStyle(cellInfo) {
      const base = this.base(arguments, cellInfo) || "";
      return (base && !base.endsWith(";") ? base + ";" : base) + "text-align:center;";
    },

    _getContentHtml(cellInfo) {
      const val = cellInfo?.value;
      if (val === null || val === undefined) {
        return "";
      }
      const checkedAttr = val ? " checked" : "";
      return `<input type="checkbox" class="ville-table-bool-cell" disabled${checkedAttr} aria-label="${
        val ? "true" : "false"
      }" style="pointer-events:none;margin:0;vertical-align:middle;" />`;
    }
  }
});

  }
  return globalThis.ville?.ui?.table?.cellrenderer?.Boolean;
})();
export default Boolean;
