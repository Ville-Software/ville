import { ville, qx } from "../../../kernel.js";
import __dep_0 from "./Basic.js";
import __dep_1 from "./resizebehavior/Default.js";

export const Resize = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0, __dep_1);
  if (!globalThis.ville?.ui?.table?.columnmodel?.Resize) {
/**
 * Resize Table Column Model (`ville.ui.table.columnmodel.Resize` / `qx.ui.table.columnmodel.Resize`).
 *
 * Extends `ville.ui.table.columnmodel.Basic` with a pluggable `behavior`
 * (`ville.ui.table.columnmodel.resizebehavior.Default`) supporting proportional
 * `"1*"`, percentage `"25%"`, and min/max pixel column width constraints.
 */
ville.Class.define("ville.ui.table.columnmodel.Resize", {
  extend: ville.ui.table.columnmodel.Basic,

  construct() {
    // @ts-ignore
    this.base(arguments);
    const defaultBehavior = new ville.ui.table.columnmodel.resizebehavior.Default();
    this.setBehavior(defaultBehavior);
  },

  properties: {
    behavior: {
      nullable: true,
      init: null,
      apply: "_applyBehavior"
    }
  },

  members: {
    _applyBehavior(value) {
      if (value && typeof value.setTableColumnModel === "function") {
        value.setTableColumnModel(this);
      }
    },

    init(colCount, table) {
      this.base(arguments, colCount, table);
      const behavior = this.getBehavior();
      if (behavior && typeof behavior.setTableColumnModel === "function") {
        behavior.setTableColumnModel(this);
      }
    }
  },

  destruct() {
    const behavior = this.getBehavior();
    if (behavior && !behavior.isDisposed?.()) {
      behavior.dispose();
    }
  }
});

  }
  return globalThis.ville?.ui?.table?.columnmodel?.Resize;
})();
export default Resize;
