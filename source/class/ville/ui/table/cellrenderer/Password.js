/**
 * Password Table Data Cell Renderer (`ville.ui.table.cellrenderer.Password` / `qx.ui.table.cellrenderer.Password`).
 */
ville.Class.define("ville.ui.table.cellrenderer.Password", {
  extend: ville.ui.table.cellrenderer.Default,

  members: {
    _getContentHtml(cellInfo) {
      const val = cellInfo?.value;
      if (val === null || val === undefined || val === "") return "";
      return "•".repeat(Math.min(12, String(val).length));
    }
  }
});
