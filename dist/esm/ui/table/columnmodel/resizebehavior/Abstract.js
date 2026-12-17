import { ville, qx } from "../../../../kernel.js";

export const Abstract = /*#__PURE__*/ (() => {
  if (!globalThis.ville?.ui?.table?.columnmodel?.resizebehavior?.Abstract) {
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

  }
  return globalThis.ville?.ui?.table?.columnmodel?.resizebehavior?.Abstract;
})();
export default Abstract;
