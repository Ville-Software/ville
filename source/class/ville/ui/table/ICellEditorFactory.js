/**
 * Cell Editor Factory Interface (`ville.ui.table.ICellEditorFactory` / `qx.ui.table.ICellEditorFactory`).
 *
 * Defines the contract for creating inline cell editor widgets (`createCellEditor(cellInfo)`)
 * and extracting their committed value (`getCellEditorValue(cellEditor)`).
 */
ville.Interface.define("ville.ui.table.ICellEditorFactory", {
  members: {
    createCellEditor(cellInfo) {},
    getCellEditorValue(cellEditor) {}
  }
});
