import { ville, qx } from "../../../kernel.js";
import __dep_0 from "../ICellRenderer.js";

export const Abstract = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0);
  if (!globalThis.ville?.ui?.table?.cellrenderer?.Abstract) {
/**
 * Abstract Table Data Cell Renderer (`ville.ui.table.cellrenderer.Abstract` / `qx.ui.table.cellrenderer.Abstract`).
 *
 * Bridges Qooxdoo's `ICellRenderer` contract (`createDataCellHtml(cellInfo, htmlArr)`,
 * `_getCellClass(cellInfo)`, `_getCellStyle(cellInfo)`, `_getCellAttributes(cellInfo)`,
 * `_getContentHtml(cellInfo)`) directly into Ville UI's semantic `<td>` table pipeline.
 */
ville.Class.define("ville.ui.table.cellrenderer.Abstract", {
  extend: ville.core.Object,
  implement: [ville.ui.table.ICellRenderer],

  properties: {
    defaultCellStyle: {
      check: "String",
      init: null,
      nullable: true
    }
  },

  members: {
    _escapeHtml(str) {
      return String(str ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
    },

    _getCellClass(cellInfo) {
      return "qooxdoo-table-cell";
    },

    _getCellStyle(cellInfo) {
      return cellInfo?.style || this.getDefaultCellStyle() || "";
    },

    _getCellAttributes(cellInfo) {
      return "";
    },

    _getContentHtml(cellInfo) {
      return this._escapeHtml(cellInfo?.value);
    },

    /**
     * Standard Qooxdoo `ICellRenderer.createDataCellHtml(cellInfo, htmlArr)` contract.
     * Pushes the cell markup onto `htmlArr` (if provided) and returns the inner content HTML.
     *
     * @param {Object} cellInfo
     * @param {string[]} [htmlArr]
     * @returns {string}
     */
    createDataCellHtml(cellInfo, htmlArr) {
      const content = this._getContentHtml(cellInfo);
      if (Array.isArray(htmlArr)) {
        const cls = this._getCellClass(cellInfo);
        const style = this._getCellStyle(cellInfo);
        const attrs = this._getCellAttributes(cellInfo);
        htmlArr.push(
          `<div class="${cls}"${attrs}${style ? ` style="${style}"` : ""}>${content}</div>`
        );
      }
      return content;
    }
  }
});

  }
  return globalThis.ville?.ui?.table?.cellrenderer?.Abstract;
})();
export default Abstract;
