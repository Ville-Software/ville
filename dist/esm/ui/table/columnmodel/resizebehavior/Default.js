import { ville, qx } from "../../../../kernel.js";
import __dep_0 from "./Abstract.js";

export const Default = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0);
  if (!globalThis.ville?.ui?.table?.columnmodel?.resizebehavior?.Default) {
/**
 * Default Column Resize Behavior (`ville.ui.table.columnmodel.resizebehavior.Default` / `qx.ui.table.columnmodel.resizebehavior.Default`).
 *
 * Supports `setWidth(col, width, flex)`, `setMinWidth(col, width)`, `setMaxWidth(col, width)`,
 * and `set(col, { width, minWidth, maxWidth })`, translating Qooxdoo relative `"1*"` / `"25%"` / pixel
 * column widths into semantic CSS column widths on `ville.ui.table.columnmodel.Resize`.
 */
ville.Class.define("ville.ui.table.columnmodel.resizebehavior.Default", {
  extend: ville.ui.table.columnmodel.resizebehavior.Abstract,

  construct() {
    // @ts-ignore
    this.base(arguments);
    this.__colConfigs = {};
    this.__tableColumnModel = null;
  },

  properties: {
    tableColumnModel: {
      nullable: true,
      init: null,
      apply: "_applyTableColumnModel"
    },
    initializeWidthsOnEveryAppear: {
      check: "Boolean",
      init: false
    }
  },

  members: {
    /** @type {Object<number, { width?: number|string, minWidth?: number, maxWidth?: number, flex?: number }>|null} @private */
    __colConfigs: null,

    _applyTableColumnModel(value) {
      this.__tableColumnModel = value;
      if (value && this.__colConfigs) {
        for (const [colStr, cfg] of Object.entries(this.__colConfigs)) {
          this.__syncToColumnModel(Number(colStr), cfg);
        }
      }
    },

    _ensureConfig(col) {
      if (!this.__colConfigs[col]) {
        this.__colConfigs[col] = {
          width: 115,
          minWidth: 40,
          maxWidth: Infinity,
          flex: 0
        };
      }
      return this.__colConfigs[col];
    },

    setWidth(col, width, flex = 0) {
      const cfg = this._ensureConfig(col);
      cfg.width = width;
      if (typeof width === "string" && width.endsWith("*")) {
        cfg.flex = parseFloat(width) || 1;
      } else if (flex) {
        cfg.flex = flex;
      }
      this.__syncToColumnModel(col, cfg);
    },

    setMinWidth(col, width) {
      const cfg = this._ensureConfig(col);
      cfg.minWidth = width;
      this.__syncToColumnModel(col, cfg);
    },

    setMaxWidth(col, width) {
      const cfg = this._ensureConfig(col);
      cfg.maxWidth = width;
      this.__syncToColumnModel(col, cfg);
    },

    set(col, map) {
      if (!map || typeof map !== "object") return;
      const cfg = this._ensureConfig(col);
      if ("width" in map) cfg.width = map.width;
      if ("minWidth" in map) cfg.minWidth = map.minWidth;
      if ("maxWidth" in map) cfg.maxWidth = map.maxWidth;
      if ("flex" in map) cfg.flex = map.flex;
      this.__syncToColumnModel(col, cfg);
    },

    getColumnConfig(col) {
      return this.__colConfigs?.[col] || null;
    },

    __syncToColumnModel(col, cfg) {
      const tcm = this.__tableColumnModel || this.getTableColumnModel();
      if (!tcm) return;
      let resolvedW = cfg.width;
      if (typeof resolvedW === "string" && resolvedW.endsWith("*")) {
        resolvedW = cfg.minWidth && cfg.minWidth > 40 ? cfg.minWidth : "auto";
      }
      if (resolvedW !== undefined && resolvedW !== null && resolvedW !== "auto") {
        tcm.setColumnWidth(col, resolvedW);
      }
    }
  },

  destruct() {
    this.__colConfigs = null;
    this.__tableColumnModel = null;
  }
});

  }
  return globalThis.ville?.ui?.table?.columnmodel?.resizebehavior?.Default;
})();
export default Default;
