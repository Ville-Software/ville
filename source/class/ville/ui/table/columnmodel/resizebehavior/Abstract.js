/**
 * Abstract Column Resize Behavior (`ville.ui.table.columnmodel.resizebehavior.Abstract`).
 */
qx.Class.define("ville.ui.table.columnmodel.resizebehavior.Abstract", {
  extend: qx.core.Object,
  members: {
    _setNumColumns(numColumns) {},
    onAppear(event, forceRefresh) {},
    onTableWidthChanged(event) {},
    onVerticalScrollBarChanged(event) {},
    onColumnWidthChanged(event) {},
    onVisibilityChanged(event) {}
  }
});
