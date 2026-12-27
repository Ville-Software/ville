import { ville, qx } from "../../../kernel.js";
import __dep_0 from "./Default.js";

export const Replace = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0);
  if (!globalThis.ville?.ui?.table?.cellrenderer?.Replace) {
/**
 * Value-Replacing Table Data Cell Renderer (`ville.ui.table.cellrenderer.Replace` / `qx.ui.table.cellrenderer.Replace`).
 */
ville.Class.define("ville.ui.table.cellrenderer.Replace", {
  extend: ville.ui.table.cellrenderer.Default,

  properties: {
    replaceMap: {
      check: "Object",
      nullable: true,
      init: null
    },
    replaceFunction: {
      check: "Function",
      nullable: true,
      init: null
    }
  },

  members: {
    addReversedReplaceMap() {
      const map = this.getReplaceMap();
      if (!map) return;
      for (const [k, v] of Object.entries(map)) {
        map[v] = k;
      }
    },

    _getContentHtml(cellInfo) {
      let value = cellInfo?.value;
      const replaceMap = this.getReplaceMap();
      const replaceFunc = this.getReplaceFunction();
      if (replaceMap && value in replaceMap) {
        value = replaceMap[value];
      } else if (typeof replaceFunc === "function") {
        value = replaceFunc(value);
      }
      return this._escapeHtml(value);
    }
  }
});

  }
  return globalThis.ville?.ui?.table?.cellrenderer?.Replace;
})();
export default Replace;
