import { ville, qx } from "../../kernel.js";
import __dep_0 from "../../html/Element.js";
import __dep_1 from "../../html/Text.js";
import __dep_2 from "../core/Box.js";
import __dep_3 from "../core/Widget.js";

export const Avatar = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0, __dep_1, __dep_2, __dep_3);
  if (!globalThis.ville?.ui?.basic?.Avatar) {
/**
 * Path B Semantic Avatar Primitive (`ville.ui.basic.Avatar` — v1.0 Core Gap Batch).
 *
 * Lightweight `<span>` avatar supporting lazy-loaded `<img>`, automatic 2-letter initials
 * fallback from `name` (including automatic fallback if the image fails to load), size/radius
 * scales, and an optional presence status indicator dot.
 */
ville.Class.define("ville.ui.basic.Avatar", {
  extend: ville.ui.core.Box,

  statics: {
    /**
     * Derive up to 2 uppercase initials from a display name.
     *
     * @param {string|null|undefined} name Full display name.
     * @returns {string}
     */
    computeInitials(name) {
      if (!name || typeof name !== "string") return "";
      const parts = name.trim().split(/\s+/).filter(Boolean);
      if (parts.length === 0) return "";
      if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
  },

  /**
   * @param {string|null} [name=null] Person or entity name (used for `aria-label` and fallback initials).
   * @param {string|null} [src=null] Optional image URL.
   * @param {"xs"|"sm"|"md"|"lg"|"xl"} [size="md"] Avatar size scale.
   */
  construct(name = null, src = null, size = "md") {
    // @ts-ignore
    this.base(arguments, "span");
    this.addClass("ville-avatar");
    this._setAttribute("role", "img");

    const el = this.getContentElement();

    const imgEl = new ville.html.Element("img", null, {
      class: "ville-avatar-img",
      loading: "lazy",
      decoding: "async",
      alt: ""
    });
    imgEl.setStyle("display", "none");
    imgEl.addListener("error", () => {
      this.__imageFailed = true;
      this._syncVisual();
    });
    imgEl.addListener("load", () => {
      this.__imageFailed = false;
      this._syncVisual();
    });

    const fallbackEl = new ville.html.Element("span", null, {
      class: "ville-avatar-initials",
      "aria-hidden": "true"
    });
    const fallbackText = new ville.html.Text("");
    fallbackEl.add(fallbackText);

    const statusEl = new ville.html.Element("span", null, {
      class: "ville-avatar-status",
      "aria-hidden": "true"
    });
    statusEl.setStyle("display", "none");

    el.add(imgEl);
    el.add(fallbackEl);
    el.add(statusEl);

    this.__imgEl = imgEl;
    this.__fallbackEl = fallbackEl;
    this.__fallbackText = fallbackText;
    this.__statusEl = statusEl;

    this.initRadius();
    this.setSize(size || "md");

    if (name != null) {
      this.setName(String(name));
    }
    if (src != null) {
      this.setSrc(String(src));
    } else {
      this._syncVisual();
    }
  },

  properties: {
    appearance: {
      refine: true,
      init: "avatar"
    },

    /** Image URL for the avatar. Falls back to initials if omitted or on load error. */
    src: {
      check: "String",
      nullable: true,
      init: null,
      apply: "_applySrc",
      event: "changeSrc"
    },

    /** Accessible alt text (falls back to `name`). */
    alt: {
      check: "String",
      nullable: true,
      init: null,
      apply: "_applyAccessibleLabel",
      event: "changeAlt"
    },

    /** Entity/person name used to compute fallback initials and default accessible label. */
    name: {
      check: "String",
      nullable: true,
      init: null,
      apply: "_applyName",
      event: "changeName"
    },

    /** Explicit initials override (e.g. `"VS"`). */
    initials: {
      check: "String",
      nullable: true,
      init: null,
      apply: "_applyInitials",
      event: "changeInitials"
    },

    /** Avatar size scale (`"xs"`, `"sm"`, `"md"`, `"lg"`, `"xl"`). */
    size: {
      check: ["xs", "sm", "md", "lg", "xl"],
      init: "md",
      themeable: true,
      apply: "_applySize",
      event: "changeSize"
    },

    /** Corner radius (`"xs"`, `"sm"`, `"md"`, `"lg"`, `"full"`). */
    radius: {
      check: ["xs", "sm", "md", "lg", "full"],
      init: "full",
      themeable: true,
      apply: "_applyRadius",
      event: "changeRadius"
    },

    /** Optional presence indicator dot (`"online"`, `"offline"`, `"away"`, `"busy"`). */
    status: {
      check: ["online", "offline", "away", "busy"],
      nullable: true,
      init: null,
      apply: "_applyStatus",
      event: "changeStatus"
    }
  },

  members: {
    /** @type {ville.html.Element|null} @private */
    __imgEl: null,
    /** @type {ville.html.Element|null} @private */
    __fallbackEl: null,
    /** @type {ville.html.Text|null} @private */
    __fallbackText: null,
    /** @type {ville.html.Element|null} @private */
    __statusEl: null,
    /** @type {boolean} @private */
    __imageFailed: false,

    /** @protected */
    _syncVisual() {
      if (!this.__imgEl || !this.__fallbackEl || !this.__fallbackText) return;
      const src = this.getSrc();
      const showImg = Boolean(src && !this.__imageFailed);

      if (showImg) {
        this.__imgEl.setAttribute("src", src);
        this.__imgEl.setStyle("display", "block");
        this.__fallbackEl.setStyle("display", "none");
      } else {
        this.__imgEl.setAttribute("src", null);
        this.__imgEl.setStyle("display", "none");
        const explicit = this.getInitials();
        const computed =
          explicit != null && explicit !== ""
            ? explicit.slice(0, 2).toUpperCase()
            : ville.ui.basic.Avatar.computeInitials(this.getName());
        this.__fallbackText.setText(computed || "?");
        this.__fallbackEl.setStyle("display", "inline-flex");
      }
      ville.ui.core.Widget.scheduleFlush();
    },

    _applySrc() {
      this.__imageFailed = false;
      this._syncVisual();
    },

    _applyName() {
      this._applyAccessibleLabel();
      this._syncVisual();
    },

    _applyInitials() {
      this._syncVisual();
    },

    _applyAccessibleLabel() {
      const label = this.getAlt() || this.getName() || "Avatar";
      this._setAttribute("aria-label", label);
      if (this.__imgEl) {
        this.__imgEl.setAttribute("alt", label);
      }
    },

    _applySize(value, old) {
      this._setAttribute("data-size", value || "md");
      this._syncModifierState("size", value, old);
    },

    _applyRadius(value, old) {
      this._setAttribute("data-radius", value || "full");
      this._syncModifierState("radius", value, old);
    },

    _applyStatus(value) {
      if (!this.__statusEl) return;
      if (value) {
        this.__statusEl.setAttribute("data-status", value);
        this.__statusEl.setStyle("display", "block");
      } else {
        this.__statusEl.setAttribute("data-status", null);
        this.__statusEl.setStyle("display", "none");
      }
      ville.ui.core.Widget.scheduleFlush();
    }
  },

  destruct() {
    this.__imgEl = null;
    this.__fallbackEl = null;
    this.__fallbackText = null;
    this.__statusEl = null;
  }
});

  }
  return globalThis.ville?.ui?.basic?.Avatar;
})();
export default Avatar;
