import { ville, qx } from "../../../kernel.js";
import __dep_0 from "./Simple.js";

export const Filtered = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0);
  if (!globalThis.ville?.ui?.table?.model?.Filtered) {
/**
 * Qooxdoo compatibility subclass for `ville.ui.table.model.Filtered`.
 *
 * Since `ville.ui.table.model.Simple` natively includes `filter()`, `setSearchQuery()`,
 * and `resetFilter()`, `Filtered` extends `Simple` directly and adds `addNumericFilter()`
 * and `addBetweenFilter()` helpers for existing Qooxdoo applications.
 */
ville.Class.define("ville.ui.table.model.Filtered", {
  extend: ville.ui.table.model.Simple,

  construct() {
    // @ts-ignore
    this.base(arguments);
    this.__rules = [];
  },

  members: {
    /** @type {Array<Function>} @private */
    __rules: null,

    addNumericFilter(op, targetValue, columnId) {
      this.__rules.push((rowMap) => {
        const v = Number(rowMap[columnId]);
        const t = Number(targetValue);
        if (op === "==" || op === "=") return v === t;
        if (op === "!=") return v !== t;
        if (op === ">") return v > t;
        if (op === ">=") return v >= t;
        if (op === "<") return v < t;
        if (op === "<=") return v <= t;
        return true;
      });
      this.applyFilters();
    },

    addBetweenFilter(op, value1, value2, columnId) {
      const min = Math.min(Number(value1), Number(value2));
      const max = Math.max(Number(value1), Number(value2));
      this.__rules.push((rowMap) => {
        const v = Number(rowMap[columnId]);
        return op === "!between" ? v < min || v > max : v >= min && v <= max;
      });
      this.applyFilters();
    },

    applyFilters() {
      const rules = this.__rules ? this.__rules.slice() : [];
      if (rules.length === 0) {
        this.resetFilter();
      } else {
        this.filter((rowMap) => rules.every((fn) => fn(rowMap)));
      }
    },

    resetHiddenRows() {
      this.__rules = [];
      this.resetFilter();
    }
  },

  destruct() {
    this.__rules = null;
  }
});

  }
  return globalThis.ville?.ui?.table?.model?.Filtered;
})();
export default Filtered;
