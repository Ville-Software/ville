import { ville, qx } from "../../../kernel.js";
import __dep_0 from "../../icon/Default.js";
import __dep_1 from "./Abstract.js";

export const Image = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0, __dep_1);
  if (!globalThis.ville?.ui?.table?.cellrenderer?.Image) {
/**
 * Image / Icon Table Data Cell Renderer (`ville.ui.table.cellrenderer.Image` / `qx.ui.table.cellrenderer.Image`).
 */
ville.Class.define("ville.ui.table.cellrenderer.Image", {
  extend: ville.ui.table.cellrenderer.Abstract,

  construct(width = 16, height = 16) {
    // @ts-ignore
    this.base(arguments);
    this.__imageWidth = width;
    this.__imageHeight = height;
  },

  properties: {
    repeat: {
      check: ["scale", "no-repeat", "repeat", "repeat-x", "repeat-y"],
      init: "no-repeat"
    }
  },

  members: {
    _identifyImage(cellInfo) {
      return {
        url: cellInfo?.value || null,
        imageWidth: this.__imageWidth,
        imageHeight: this.__imageHeight,
        tooltip: cellInfo?.tooltip || null
      };
    },

    _getCellStyle(cellInfo) {
      const base = this.base(arguments, cellInfo) || "";
      return (base && !base.endsWith(";") ? base + ";" : base) + "text-align:center;";
    },

    _getContentHtml(cellInfo) {
      const info = this._identifyImage(cellInfo);
      if (!info || !info.url) return "";
      const rawUrl = String(info.url);
      const glyphKey = rawUrl.toUpperCase().replace(/-/g, "_");
      const glyph =
        ville.ui.icon?.Default?.GLYPHS && ville.ui.icon.Default.GLYPHS[glyphKey];
      if (glyph) {
        const inner = glyph.inner || glyph.markup || `<path d="${glyph.path || ""}"/>`;
        return `<svg xmlns="http://www.w3.org/2000/svg" width="${
          info.imageWidth || 16
        }" height="${info.imageHeight || 16}" viewBox="${
          glyph.viewBox || "0 0 24 24"
        }" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:middle;">${inner}</svg>`;
      }
      const resolved = ville.util?.AliasManager
        ? ville.util.AliasManager.getInstance().resolve(rawUrl)
        : rawUrl;
      const titleAttr = info.tooltip ? ` title="${this._escapeHtml(info.tooltip)}"` : "";
      return `<img src="${this._escapeHtml(resolved)}" alt=""${titleAttr} style="width:${
        info.imageWidth || 16
      }px;height:${info.imageHeight || 16}px;vertical-align:middle;" />`;
    }
  }
});

  }
  return globalThis.ville?.ui?.table?.cellrenderer?.Image;
})();
export default Image;
