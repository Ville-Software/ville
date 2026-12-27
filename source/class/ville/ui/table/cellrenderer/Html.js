/**
 * Raw HTML Table Data Cell Renderer (`ville.ui.table.cellrenderer.Html` / `qx.ui.table.cellrenderer.Html`).
 */
ville.Class.define("ville.ui.table.cellrenderer.Html", {
  extend: ville.ui.table.cellrenderer.Conditional,

  members: {
    _getContentHtml(cellInfo) {
      return cellInfo?.value != null ? String(cellInfo.value) : "";
    }
  }
});
