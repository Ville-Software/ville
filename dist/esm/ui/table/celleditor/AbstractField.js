import { ville, qx } from "../../../kernel.js";
import __dep_0 from "../../form/TextField.js";
import __dep_1 from "../ICellEditorFactory.js";

export const AbstractField = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0, __dep_1);
  if (!globalThis.ville?.ui?.table?.celleditor?.AbstractField) {
/**
 * Abstract TextField-Based Table Cell Editor Factory (`ville.ui.table.celleditor.AbstractField` / `qx.ui.table.celleditor.AbstractField`).
 */
ville.Class.define("ville.ui.table.celleditor.AbstractField", {
  extend: ville.core.Object,
  implement: [ville.ui.table.ICellEditorFactory],

  properties: {
    validationFunction: {
      check: "Function",
      nullable: true,
      init: null
    }
  },

  members: {
    _createEditor() {
      return new ville.ui.form.TextField();
    },

    createCellEditor(cellInfo) {
      const editor = this._createEditor();
      editor.$$originalCellValue = cellInfo?.value;
      const val = cellInfo?.value;
      editor.setValue(val === null || val === undefined ? "" : String(val));
      return editor;
    },

    getCellEditorValue(cellEditor) {
      let value =
        cellEditor && typeof cellEditor.getValue === "function"
          ? cellEditor.getValue()
          : "";
      const valFn = this.getValidationFunction();
      if (typeof valFn === "function") {
        value = valFn(value, cellEditor.$$originalCellValue);
      }
      if (
        typeof cellEditor.$$originalCellValue === "number" &&
        value !== "" &&
        !Number.isNaN(Number(value))
      ) {
        return Number(value);
      }
      return value;
    }
  }
});

  }
  return globalThis.ville?.ui?.table?.celleditor?.AbstractField;
})();
export default AbstractField;
