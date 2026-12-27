import { ville, qx } from "../../kernel.js";

export const ITableModel = /*#__PURE__*/ (() => {
  if (!globalThis.ville?.ui?.table?.ITableModel) {
/**
 * Table Model Interface (`ville.ui.table.ITableModel` — `STRAT-CORE-09`, `STRAT-WIDGET-08`).
 *
 * Preserves Qooxdoo's timeless `qx.ui.table.ITableModel` contract while decoupling
 * from classic `TableScroller` / `TableClipper` DOM internals.
 */
ville.Interface.define("ville.ui.table.ITableModel", {
  events: {
    /** Fired when the table data changes (`firstRow`, `lastRow`, `firstColumn`, `lastColumn`). */
    dataChanged: "ville.event.type.Data",

    /** Fired when column metadata (sort state, editable flags, column headers) changes. */
    metaDataChanged: "ville.event.type.Event",

    /** Fired when the model is sorted (`columnIndex`, `ascending`). */
    sorted: "ville.event.type.Data"
  },

  members: {
    getRowCount() {},
    getRowData(rowIndex) {},
    getColumnCount() {},
    getColumnId(columnIndex) {},
    getColumnIndexById(columnId) {},
    getColumnName(columnIndex) {},
    isColumnEditable(columnIndex) {},
    isColumnSortable(columnIndex) {},
    sortByColumn(columnIndex, ascending) {},
    getSortColumnIndex() {},
    isSortAscending() {},
    getValue(columnIndex, rowIndex) {},
    getValueById(columnId, rowIndex) {},
    setValue(columnIndex, rowIndex, value) {},
    setValueById(columnId, rowIndex, value) {}
  }
});

  }
  return globalThis.ville?.ui?.table?.ITableModel;
})();
export default ITableModel;
