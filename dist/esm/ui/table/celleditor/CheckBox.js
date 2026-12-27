import { ville, qx } from "../../../kernel.js";
import __dep_0 from "../../form/CheckBox.js";
import __dep_1 from "../ICellEditorFactory.js";

export const CheckBox = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0, __dep_1);
  if (!globalThis.ville?.ui?.table?.celleditor?.CheckBox) {
/**
 * CheckBox Table Cell Editor Factory (`ville.ui.table.celleditor.CheckBox` / `qx.ui.table.celleditor.CheckBox`).
 */
ville.Class.define("ville.ui.table.celleditor.CheckBox", {
  extend: ville.core.Object,
  implement: [ville.ui.table.ICellEditorFactory],

  members: {
    createCellEditor(cellInfo) {
      const cb = new ville.ui.form.CheckBox();
      cb.setValue(Boolean(cellInfo?.value));
      return cb;
    },

    getCellEditorValue(cellEditor) {
      return Boolean(
        cellEditor && typeof cellEditor.getValue === "function"
          ? cellEditor.getValue()
          : false
      );
    }
  }
});

  }
  return globalThis.ville?.ui?.table?.celleditor?.CheckBox;
})();
export default CheckBox;
