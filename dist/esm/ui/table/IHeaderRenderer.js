import { ville, qx } from "../../kernel.js";

export const IHeaderRenderer = /*#__PURE__*/ (() => {
  if (!globalThis.ville?.ui?.table?.IHeaderRenderer) {
/**
 * Header Cell Renderer Interface (`ville.ui.table.IHeaderRenderer` / `qx.ui.table.IHeaderRenderer`).
 */
ville.Interface.define("ville.ui.table.IHeaderRenderer", {
  members: {
    createHeaderCell(cellInfo) {}
  }
});

  }
  return globalThis.ville?.ui?.table?.IHeaderRenderer;
})();
export default IHeaderRenderer;
