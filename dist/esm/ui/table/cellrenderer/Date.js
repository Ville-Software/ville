import { ville, qx } from "../../../kernel.js";
import __dep_0 from "./Conditional.js";

export const Date = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0);
  if (!globalThis.ville?.ui?.table?.cellrenderer?.Date) {
/**
 * Date Table Data Cell Renderer (`ville.ui.table.cellrenderer.Date` / `qx.ui.table.cellrenderer.Date`).
 *
 * Supports both Qooxdoo `DateFormat` instances (`format(date)`) and standard `Intl.DateTimeFormat` options.
 */
ville.Class.define("ville.ui.table.cellrenderer.Date", {
  extend: ville.ui.table.cellrenderer.Conditional,

  properties: {
    dateFormat: {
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
      const dateObj = val instanceof Date ? val : new Date(val);
      if (Number.isNaN(dateObj.getTime())) {
        return this._escapeHtml(val);
      }
      const df = this.getDateFormat();
      if (df) {
        if (typeof df.format === "function") {
          return this._escapeHtml(df.format(dateObj));
        }
        if (typeof df === "object" && typeof Intl !== "undefined") {
          const loc = ville.locale?.MTranslation?.getLocale?.() || "en-US";
          return this._escapeHtml(new Intl.DateTimeFormat(loc, df).format(dateObj));
        }
      }
      return this._escapeHtml(dateObj.toISOString().slice(0, 10));
    }
  }
});

  }
  return globalThis.ville?.ui?.table?.cellrenderer?.Date;
})();
export default Date;
