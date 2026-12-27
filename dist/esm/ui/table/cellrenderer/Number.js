import { ville, qx } from "../../../kernel.js";
import __dep_0 from "./Conditional.js";

export const Number = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0);
  if (!globalThis.ville?.ui?.table?.cellrenderer?.Number) {
/**
 * Number Table Data Cell Renderer (`ville.ui.table.cellrenderer.Number` / `qx.ui.table.cellrenderer.Number`).
 *
 * Supports both Qooxdoo `qx.util.format.NumberFormat`-compatible objects (`format(num)`)
 * and standard ECMAScript `Intl.NumberFormat` options.
 */
ville.Class.define("ville.ui.table.cellrenderer.Number", {
  extend: ville.ui.table.cellrenderer.Conditional,

  properties: {
    numberFormat: {
      nullable: true,
      init: null
    }
  },

  members: {
    _getContentHtml(cellInfo) {
      const val = cellInfo?.value;
      if (val === null || val === undefined || val === "") {
        return "";
      }
      const nf = this.getNumberFormat();
      if (nf) {
        if (typeof nf.format === "function") {
          return this._escapeHtml(nf.format(Number(val)));
        }
        if (typeof nf === "object" && typeof Intl !== "undefined") {
          const loc = ville.locale?.MTranslation?.getLocale?.() || "en-US";
          return this._escapeHtml(new Intl.NumberFormat(loc, nf).format(Number(val)));
        }
      }
      return this._escapeHtml(val);
    }
  }
});

  }
  return globalThis.ville?.ui?.table?.cellrenderer?.Number;
})();
export default Number;
