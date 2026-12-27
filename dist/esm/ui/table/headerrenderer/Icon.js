import { ville, qx } from "../../../kernel.js";
import __dep_0 from "../../icon/Default.js";
import __dep_1 from "./Default.js";

export const Icon = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0, __dep_1);
  if (!globalThis.ville?.ui?.table?.headerrenderer?.Icon) {
/**
 * Icon Table Header Cell Renderer (`ville.ui.table.headerrenderer.Icon` / `qx.ui.table.headerrenderer.Icon`).
 */
ville.Class.define("ville.ui.table.headerrenderer.Icon", {
  extend: ville.ui.table.headerrenderer.Default,

  /**
   * @param {string} [iconUrl=""] Icon URL or `ville.ui.icon.Default.GLYPHS` key.
   * @param {string} [toolTip=""] Optional header tooltip text.
   */
  construct(iconUrl = "", toolTip = "") {
    // @ts-ignore
    this.base(arguments);
    if (iconUrl) {
      this.setIconUrl(iconUrl);
    }
    if (toolTip) {
      this.setToolTip(toolTip);
    }
  },

  properties: {
    iconUrl: {
      check: "String",
      nullable: true,
      init: ""
    }
  },

  members: {
    createHeaderCellHtml(cellInfo) {
      const escape = (s) =>
        String(s ?? "")
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;")
          .replace(/"/g, "&quot;");
      const rawIcon = this.getIconUrl() || "";
      const glyphKey = rawIcon.toUpperCase().replace(/-/g, "_");
      const glyph =
        ville.ui.icon?.Default?.GLYPHS &&
        (ville.ui.icon.Default.GLYPHS[glyphKey] ||
          (rawIcon.includes("heart") ? ville.ui.icon.Default.GLYPHS.HEART : null));

      let iconHtml = "";
      if (glyph) {
        const inner = glyph.inner || glyph.markup || `<path d="${glyph.path || ""}"/>`;
        iconHtml = `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="${
          glyph.viewBox || "0 0 24 24"
        }" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:middle;margin-right:4px;">${inner}</svg>`;
      } else if (rawIcon) {
        const resolved = ville.util?.AliasManager
          ? ville.util.AliasManager.getInstance().resolve(rawIcon)
          : rawIcon;
        iconHtml = `<img src="${escape(resolved)}" alt="" style="width:14px;height:14px;vertical-align:middle;margin-right:4px;" />`;
      }
      const nameHtml = cellInfo?.name ? `<span>${escape(cellInfo.name)}</span>` : "";
      return `${iconHtml}${nameHtml}`;
    }
  }
});

  }
  return globalThis.ville?.ui?.table?.headerrenderer?.Icon;
})();
export default Icon;
