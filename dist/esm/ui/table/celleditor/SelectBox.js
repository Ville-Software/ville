import { ville, qx } from "../../../kernel.js";
import __dep_0 from "../../form/ListItem.js";
import __dep_1 from "../../form/SelectBox.js";
import __dep_2 from "../ICellEditorFactory.js";

export const SelectBox = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0, __dep_1, __dep_2);
  if (!globalThis.ville?.ui?.table?.celleditor?.SelectBox) {
/**
 * SelectBox Table Cell Editor Factory (`ville.ui.table.celleditor.SelectBox` / `qx.ui.table.celleditor.SelectBox`).
 */
ville.Class.define("ville.ui.table.celleditor.SelectBox", {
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
      const sb = new ville.ui.form.SelectBox();
      sb.$$originalCellValue = cellInfo?.value;
      const list = this.getListData() || [];
      const items = list.map((row) => {
        if (Array.isArray(row)) {
          const [label, icon, model] = row;
          const li = new ville.ui.form.ListItem(
            String(label ?? ""),
            icon || null,
            model !== undefined ? model : label
          );
          li.setValue(String(model !== undefined ? model : label));
          return li;
        }
        return new ville.ui.form.ListItem(String(row), null, row);
      });
      sb.setItems(items);
      if (cellInfo?.value !== undefined && cellInfo?.value !== null) {
        sb.setValue(String(cellInfo.value));
      }
      return sb;
    },

    getCellEditorValue(cellEditor) {
      let value = null;
      if (cellEditor) {
        const sel =
          typeof cellEditor.getSelection === "function"
            ? cellEditor.getSelection()
            : [];
        if (sel.length > 0 && typeof sel[0].getModel === "function") {
          value = sel[0].getModel();
        } else if (typeof cellEditor.getValue === "function") {
          value = cellEditor.getValue();
        }
      }
      const valFn = this.getValidationFunction();
      if (typeof valFn === "function") {
        value = valFn(value, cellEditor?.$$originalCellValue);
      }
      return value;
    }
  }
});

  }
  return globalThis.ville?.ui?.table?.celleditor?.SelectBox;
})();
export default SelectBox;
