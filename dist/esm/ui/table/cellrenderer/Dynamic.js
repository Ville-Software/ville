import { ville, qx } from "../../../kernel.js";
import __dep_0 from "./Default.js";

export const Dynamic = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0);
  if (!globalThis.ville?.ui?.table?.cellrenderer?.Dynamic) {
/**
 * Dynamic Per-Row/Per-Cell Table Cell Renderer (`ville.ui.table.cellrenderer.Dynamic` / `qx.ui.table.cellrenderer.Dynamic`).
 */
ville.Class.define("ville.ui.table.cellrenderer.Dynamic", {
  extend: ville.ui.table.cellrenderer.Default,

  construct(cellRendererFactoryFunction = null) {
    // @ts-ignore
    this.base(arguments);
    if (cellRendererFactoryFunction) {
      this.setCellRendererFactoryFunction(cellRendererFactoryFunction);
    }
  },

  properties: {
    cellRendererFactoryFunction: {
      check: "Function",
      nullable: true,
      init: null
    }
  },

  members: {
    _resolveDelegateRenderer(cellInfo) {
      const fn = this.getCellRendererFactoryFunction();
      return typeof fn === "function" ? fn(cellInfo) : null;
    },

    _getCellClass(cellInfo) {
      const r = this._resolveDelegateRenderer(cellInfo);
      return r && typeof r._getCellClass === "function"
        ? r._getCellClass(cellInfo)
        : this.base(arguments, cellInfo);
    },

    _getCellStyle(cellInfo) {
      const r = this._resolveDelegateRenderer(cellInfo);
      return r && typeof r._getCellStyle === "function"
        ? r._getCellStyle(cellInfo)
        : this.base(arguments, cellInfo);
    },

    _getContentHtml(cellInfo) {
      const r = this._resolveDelegateRenderer(cellInfo);
      return r && typeof r._getContentHtml === "function"
        ? r._getContentHtml(cellInfo)
        : this.base(arguments, cellInfo);
    },

    createDataCellHtml(cellInfo, htmlArr) {
      const r = this._resolveDelegateRenderer(cellInfo);
      return r && typeof r.createDataCellHtml === "function"
        ? r.createDataCellHtml(cellInfo, htmlArr)
        : this.base(arguments, cellInfo, htmlArr);
    }
  }
});

  }
  return globalThis.ville?.ui?.table?.cellrenderer?.Dynamic;
})();
export default Dynamic;
