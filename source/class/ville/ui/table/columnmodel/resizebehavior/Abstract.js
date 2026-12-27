/**
 * Abstract Column Resize Behavior (`ville.ui.table.columnmodel.resizebehavior.Abstract`).
 */
ville.Class.define("ville.ui.table.columnmodel.resizebehavior.Abstract", {
  extend: ville.core.Object,
  members: {
    _setNumColumns(numColumns) {},
    onAppear(event, forceRefresh) {},
    onTableWidthChanged(event) {},
    onVerticalScrollBarChanged(event) {},
    onColumnWidthChanged(event) {},
    onVisibilityChanged(event) {}
  }
});
