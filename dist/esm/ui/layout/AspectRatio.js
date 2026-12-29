import { ville, qx } from "../../kernel.js";
import __dep_0 from "../core/Box.js";

export const AspectRatio = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0);
  if (!globalThis.ville?.ui?.layout?.AspectRatio) {
/**
 * Path B Browser-Native Aspect Ratio Container (`ville.ui.layout.AspectRatio` — v1.1 Sprint 1, `WAP-01`).
 *
 * Enforces an explicit aspect ratio on child media (`<img>`, `<video>`, `<iframe>`, `<canvas>`, `<svg>`)
 * or arbitrary widgets using native CSS `aspect-ratio` (`T1` Browser-Native First — zero legacy
 * padding-bottom wrapper hacks).
 *
 * @example
 * const frame = new ville.ui.layout.AspectRatio(16 / 9);
 * frame.setRadius("md");
 * frame.add(new ville.ui.basic.Image("/hero.jpg"));
 */
ville.Class.define("ville.ui.layout.AspectRatio", {
  extend: ville.ui.core.Box,

  /**
   * @param {number|string} [ratio="16 / 9"] Aspect ratio as a number (`16 / 9`, `1`, `4 / 3`) or CSS ratio string (`"16 / 9"`).
   * @param {"cover"|"contain"|"fill"|"none"|"scale-down"} [objectFit="cover"] Child media `object-fit` mode.
   */
  construct(ratio = "16 / 9", objectFit = "cover") {
    // @ts-ignore
    this.base(arguments, "div");
    this.addClass("ville-aspect-ratio");

    this.initObjectFit();
    if (objectFit) {
      this.setObjectFit(objectFit);
    }
    this.initRatio();
    if (ratio != null) {
      this.setRatio(ratio);
    }
  },

  properties: {
    appearance: {
      refine: true,
      init: "aspectratio"
    },

    /** CSS aspect ratio (positive number or `"W / H"` ratio string). */
    ratio: {
      init: "16 / 9",
      apply: "_applyRatio",
      event: "changeRatio"
    },

    /** How direct media children fit the aspect frame (`object-fit`). */
    objectFit: {
      check: ["cover", "contain", "fill", "none", "scale-down"],
      init: "cover",
      apply: "_applyObjectFit",
      event: "changeObjectFit"
    },

    /** Optional corner radius token (`"none"`, `"xs"`, `"sm"`, `"md"`, `"lg"`, `"xl"`, `"full"`). */
    radius: {
      check: ["none", "xs", "sm", "md", "lg", "xl", "full"],
      nullable: true,
      init: null,
      apply: "_applyRadius",
      event: "changeRadius"
    }
  },

  members: {
    _applyRatio(value) {
      if (value == null || value === "") {
        this.getContentElement().removeStyle("aspect-ratio");
        return;
      }
      const cssRatio = typeof value === "number" && Number.isFinite(value) && value > 0
        ? String(Number(value.toFixed(6)))
        : String(value).trim();
      this.getContentElement().setStyle("aspect-ratio", cssRatio);
    },

    _applyObjectFit(value) {
      this._setAttribute("data-fit", value || "cover");
      this.getContentElement().setStyle("--ville-aspect-fit", value || "cover");
    },

    _applyRadius(value) {
      this._setAttribute("data-radius", value && value !== "none" ? value : null);
    }
  }
});

  }
  return globalThis.ville?.ui?.layout?.AspectRatio;
})();
export default AspectRatio;
