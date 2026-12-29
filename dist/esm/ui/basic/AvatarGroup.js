import { ville, qx } from "../../kernel.js";
import __dep_0 from "../../html/Element.js";
import __dep_1 from "../../html/Text.js";
import __dep_2 from "./Avatar.js";
import __dep_3 from "../core/Box.js";

export const AvatarGroup = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0, __dep_1, __dep_2, __dep_3);
  if (!globalThis.ville?.ui?.basic?.AvatarGroup) {
/**
 * Path B Stacked Avatar Group (`ville.ui.basic.AvatarGroup` — v1.1 Sprint 1, `WAP-01`).
 *
 * Overlapping horizontal avatar stack (`<div role="group" class="ville-avatar-group">`)
 * using RTL-safe CSS logical overlap (`margin-inline-start`), automatic `max` capping, and
 * an accessible `+N` overflow badge.
 *
 * Supports both data-driven `items` (`[{ name, src, status }]`) and imperative child
 * `ville.ui.basic.Avatar` widgets via `.add(...)`.
 *
 * @example
 * const team = new ville.ui.basic.AvatarGroup([
 *   { name: "Ada Lovelace" },
 *   { name: "Grace Hopper" },
 *   { name: "Alan Turing" },
 *   { name: "Margaret Hamilton" }
 * ], 3);
 */
ville.Class.define("ville.ui.basic.AvatarGroup", {
  extend: ville.ui.core.Box,

  /**
   * @param {Array<Object>|null} [items=null] Optional initial avatar descriptor items (`{ name, src, status, radius }`).
   * @param {number|null} [max=null] Maximum visible avatars before displaying a `+N` overflow pill.
   * @param {"xs"|"sm"|"md"|"lg"|"xl"} [size="md"] Shared avatar size scale.
   */
  construct(items = null, max = null, size = "md") {
    // @ts-ignore
    this.base(arguments, "div");
    this.addClass("ville-avatar-group");
    this._setAttribute("role", "group");

    this.__ownedAvatars = [];
    this.__overflowEl = new ville.html.Element("span", null, {
      class: "ville-avatar ville-avatar-overflow",
      "data-overflow": "true"
    });
    this.__overflowText = new ville.html.Text("");
    this.__overflowEl.add(this.__overflowText);
    this.__overflowEl.setStyle("display", "none");
    this.getContentElement().add(this.__overflowEl);

    this.initSpacing();
    this.initSize();
    if (size) {
      this.setSize(size);
    }
    if (typeof max === "number") {
      this.setMax(max);
    }
    if (Array.isArray(items)) {
      this.setItems(items);
    }
  },

  properties: {
    appearance: {
      refine: true,
      init: "avatargroup"
    },

    /** Maximum visible avatars before summarizing the remainder in a `+N` chip (`null` = show all). */
    max: {
      check: "Integer",
      nullable: true,
      init: null,
      apply: "_syncGroupLayout",
      event: "changeMax"
    },

    /** Overlap tightness (`"xs"`, `"sm"`, `"md"`). */
    spacing: {
      check: ["xs", "sm", "md"],
      init: "sm",
      apply: "_applySpacing",
      event: "changeSpacing"
    },

    /** Shared size scale applied to child avatars and the `+N` overflow pill. */
    size: {
      check: ["xs", "sm", "md", "lg", "xl"],
      init: "md",
      themeable: true,
      apply: "_applySize",
      event: "changeSize"
    },

    /** Optional data-driven array of `{ name, src, status, radius }` descriptors. */
    items: {
      check: "Array",
      nullable: true,
      init: null,
      apply: "_applyItems",
      event: "changeItems"
    }
  },

  members: {
    /** @type {ville.ui.basic.Avatar[]} @private */
    __ownedAvatars: null,
    /** @type {ville.html.Element|null} @private */
    __overflowEl: null,
    /** @type {ville.html.Text|null} @private */
    __overflowText: null,

    /**
     * Add one or more `Avatar` widgets imperatively and re-evaluate `max` overflow.
     *
     * @param {...ville.ui.core.Widget} children
     * @override
     */
    add(...children) {
      // @ts-ignore
      const res = this.base(arguments, ...children);
      this._syncGroupLayout();
      return res;
    },

    /**
     * Remove a child widget and re-evaluate `max` overflow.
     *
     * @param {ville.ui.core.Widget} child
     * @override
     */
    remove(child) {
      // @ts-ignore
      const res = this.base(arguments, child);
      this._syncGroupLayout();
      return res;
    },

    /**
     * Returns the current count of hidden overflow avatars (`0` if all fit).
     *
     * @returns {number}
     */
    getOverflowCount() {
      const avatars = this.getChildren();
      const max = this.getMax();
      if (max == null || max < 0 || avatars.length <= max) return 0;
      return avatars.length - max;
    },

    _applySpacing(value) {
      this._setAttribute("data-spacing", value || "sm");
    },

    _applySize(value) {
      const sz = value || "md";
      this._setAttribute("data-size", sz);
      if (this.__overflowEl) {
        this.__overflowEl.setAttribute("data-size", sz);
      }
      this._syncGroupLayout();
    },

    _applyItems(items) {
      this._disposeOwnedAvatars();
      if (!Array.isArray(items) || items.length === 0) {
        this._syncGroupLayout();
        return;
      }

      const sz = this.getSize() || "md";
      for (const spec of items) {
        if (!spec || typeof spec !== "object") continue;
        const avatar = new ville.ui.basic.Avatar(spec.name || null, spec.src || null, sz);
        if (spec.status) {
          avatar.setStatus(spec.status);
        }
        if (spec.radius) {
          avatar.setRadius(spec.radius);
        }
        this.__ownedAvatars.push(avatar);
        // @ts-ignore
        this._add(avatar);
      }
      this._syncGroupLayout();
    },

    _syncGroupLayout() {
      const children = this.getChildren();
      const max = this.getMax();
      const sz = this.getSize() || "md";
      const limit = max != null && max >= 0 ? max : children.length;
      let hiddenCount = 0;

      for (let i = 0; i < children.length; i++) {
        const child = children[i];
        if (typeof child.setSize === "function") {
          child.setSize(sz);
        }
        const visible = i < limit;
        child.getContentElement().setStyle("display", visible ? "" : "none");
        if (!visible) hiddenCount++;
      }

      if (this.__overflowEl && this.__overflowText) {
        // Keep overflow chip as the trailing DOM sibling
        const rootEl = this.getContentElement();
        if (rootEl.hasChild(this.__overflowEl)) {
          rootEl.remove(this.__overflowEl);
        }
        rootEl.add(this.__overflowEl);

        if (hiddenCount > 0) {
          this.__overflowText.setText(`+${hiddenCount}`);
          this.__overflowEl.setAttribute("aria-label", `${hiddenCount} more`);
          this.__overflowEl.setAttribute("title", `${hiddenCount} more`);
          this.__overflowEl.setAttribute("data-size", sz);
          this.__overflowEl.setStyle("display", "");
        } else {
          this.__overflowEl.setStyle("display", "none");
        }
      }
    },

    _disposeOwnedAvatars() {
      if (!this.__ownedAvatars) return;
      for (const av of this.__ownedAvatars) {
        if (this.indexOf(av) !== -1) {
          this._remove(av);
        }
        if (!av.isDisposed()) {
          av.dispose();
        }
      }
      this.__ownedAvatars = [];
    }
  },

  destruct() {
    this._disposeOwnedAvatars();
    this.__overflowEl = null;
    this.__overflowText = null;
  }
});

  }
  return globalThis.ville?.ui?.basic?.AvatarGroup;
})();
export default AvatarGroup;
