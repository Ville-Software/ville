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
