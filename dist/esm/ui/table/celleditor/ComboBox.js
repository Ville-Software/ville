import { ville, qx } from "../../../kernel.js";
import __dep_0 from "../../form/ComboBox.js";
import __dep_1 from "../../form/ListItem.js";
import __dep_2 from "../ICellEditorFactory.js";

export const ComboBox = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0, __dep_1, __dep_2);
  if (!globalThis.ville?.ui?.table?.celleditor?.ComboBox) {
/**
 * ComboBox Table Cell Editor Factory (`ville.ui.table.celleditor.ComboBox` / `qx.ui.table.celleditor.ComboBox`).
 */
ville.Class.define("ville.ui.table.celleditor.ComboBox", {
  extend: ville.core.Object,
  implement: [ville.ui.table.ICellEditorFactory],

  properties: {
    validationFunction: {
      check: "Function",
      nullable: true,
      init: null
    },
    listData: {
      check: "Array",
      nullable: true,
      init: null
    }
  },

  members: {
    createCellEditor(cellInfo) {
      const cb = new ville.ui.form.ComboBox();
      cb.$$originalCellValue = cellInfo?.value;
      const list = this.getListData() || [];
      const items = list.map((row) => {
        if (Array.isArray(row)) {
          const [label, icon, model] = row;
          return new ville.ui.form.ListItem(
            String(label ?? ""),
            icon || null,
            model !== undefined ? model : label
          );
        }
        return new ville.ui.form.ListItem(String(row), null, row);
      });
      cb.setItems(items);
      cb.setValue(
        cellInfo?.value !== undefined && cellInfo?.value !== null
          ? String(cellInfo.value)
          : ""
      );
      return cb;
    },

    getCellEditorValue(cellEditor) {
      let value =
        cellEditor && typeof cellEditor.getValue === "function"
          ? cellEditor.getValue()
          : "";
      const valFn = this.getValidationFunction();
      if (typeof valFn === "function") {
        value = valFn(value, cellEditor?.$$originalCellValue);
      }
      return value;
    }
  }
});

  }
  return globalThis.ville?.ui?.table?.celleditor?.ComboBox;
})();
export default ComboBox;
