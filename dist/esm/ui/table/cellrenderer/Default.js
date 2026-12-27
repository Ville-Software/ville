import { ville, qx } from "../../../kernel.js";
import __dep_0 from "./Abstract.js";

export const Default = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0);
  if (!globalThis.ville?.ui?.table?.cellrenderer?.Default) {
/**
 * Default Table Data Cell Renderer (`ville.ui.table.cellrenderer.Default` / `qx.ui.table.cellrenderer.Default`).
 */
ville.Class.define("ville.ui.table.cellrenderer.Default", {
  extend: ville.ui.table.cellrenderer.Abstract,

  statics: {
    STYLEFLAG_ALIGN_RIGHT: 1,
    STYLEFLAG_BOLD: 2,
    STYLEFLAG_ITALIC: 4
  },

  properties: {
    useAutoAlign: {
      check: "Boolean",
      init: true
    }
  },

  members: {
    _getStyleFlags(cellInfo) {
      if (this.getUseAutoAlign() && typeof cellInfo?.value === "number") {
        return ville.ui.table.cellrenderer.Default.STYLEFLAG_ALIGN_RIGHT;
      }
      return 0;
    },

    _getCellClass(cellInfo) {
      let cls = this.base(arguments, cellInfo);
      const flags = this._getStyleFlags(cellInfo);
      if (flags & ville.ui.table.cellrenderer.Default.STYLEFLAG_ALIGN_RIGHT) {
        cls += " qooxdoo-table-cell-right";
      }
      if (flags & ville.ui.table.cellrenderer.Default.STYLEFLAG_BOLD) {
        cls += " qooxdoo-table-cell-bold";
      }
      if (flags & ville.ui.table.cellrenderer.Default.STYLEFLAG_ITALIC) {
        cls += " qooxdoo-table-cell-italic";
      }
      return cls;
    },

    _getCellStyle(cellInfo) {
      let style = this.base(arguments, cellInfo) || "";
      const flags = this._getStyleFlags(cellInfo);
      if (
        (flags & ville.ui.table.cellrenderer.Default.STYLEFLAG_ALIGN_RIGHT) &&
        !style.includes("text-align")
      ) {
        style += (style && !style.endsWith(";") ? ";" : "") + "text-align:right;";
      }
      return style;
    },

    _formatValue(cellInfo) {
      const value = cellInfo?.value;
      if (value === null || value === undefined) return "";
      if (typeof value === "number" && typeof Intl !== "undefined") {
        return String(value);
      }
      if (value instanceof Date) {
        return value.toISOString().slice(0, 10);
      }
      return this._escapeHtml(value);
    },

    _getContentHtml(cellInfo) {
      return this._formatValue(cellInfo);
    }
  }
});

  }
  return globalThis.ville?.ui?.table?.cellrenderer?.Default;
})();
export default Default;
