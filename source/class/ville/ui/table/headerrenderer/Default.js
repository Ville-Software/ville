/**
 * Default Table Header Cell Renderer (`ville.ui.table.headerrenderer.Default` / `qx.ui.table.headerrenderer.Default`).
 */
ville.Class.define("ville.ui.table.headerrenderer.Default", {
  extend: ville.core.Object,
  implement: [ville.ui.table.IHeaderRenderer],

  properties: {
    toolTip: {
      check: "String",
      nullable: true,
      init: null
    }
  },

  members: {
    createHeaderCell(cellInfo) {
      const lbl = new ville.ui.basic.Label(cellInfo?.name || "");
      if (this.getToolTip()) {
        lbl.setToolTipText(this.getToolTip());
      }
      return lbl;
    },

    createHeaderCellHtml(cellInfo) {
      const escape = (s) =>
        String(s ?? "")
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;")
          .replace(/"/g, "&quot;");
      return `<span>${escape(cellInfo?.name || "")}</span>`;
    }
  }
});
