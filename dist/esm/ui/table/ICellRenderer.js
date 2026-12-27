import { ville, qx } from "../../kernel.js";

export const ICellRenderer = /*#__PURE__*/ (() => {
  if (!globalThis.ville?.ui?.table?.ICellRenderer) {
/**
 * Cell Renderer Interface (`ville.ui.table.ICellRenderer` / `qx.ui.table.ICellRenderer`).
 *
 * Defines the contract for pluggable table data cell renderers. Supports both
 * classic Qooxdoo `createDataCellHtml(cellInfo, htmlArr)` and Ville UI semantic
 * `<td>` hooks (`_getContentHtml`, `_getCellClass`, `_getCellStyle`, `_getCellAttributes`).
 */
ville.Interface.define("ville.ui.table.ICellRenderer", {
  members: {
    createDataCellHtml(cellInfo, htmlArr) {}
  }
});

  }
  return globalThis.ville?.ui?.table?.ICellRenderer;
})();
export default ICellRenderer;
