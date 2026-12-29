import { ville, qx } from "../../kernel.js";
import __dep_0 from "../../html/Element.js";
import __dep_1 from "../../html/Text.js";
import __dep_2 from "../core/Widget.js";
import __dep_3 from "./Popup.js";

export const HoverCard = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0, __dep_1, __dep_2, __dep_3);
  if (!globalThis.ville?.ui?.overlay?.HoverCard) {
/**
 * Path B Rich Hover Preview Card (`ville.ui.overlay.HoverCard` — v1.1 Sprint 4, `WAP-01`).
 *
 * Extends `ville.ui.overlay.Popup` (`#top-layer` native Popover API + `MPlacement` anchor
 * positioning with viewport fallback) to display rich interactive preview content on pointer
 * hover or keyboard focus, satisfying WCAG 1.4.13 (Dismissible via Escape, Hoverable without
 * collapsing while moving pointer into the card, Persistent until dismissed) and WCAG 3.2.1
 * (never steals focus on hover/focus).
 *
 * @example
 * const card = new ville.ui.overlay.HoverCard({ openDelay: 250, closeDelay: 150 });
 * card.setContent(profileMediaItem);
 * card.attachTo(authorLink);
 */
ville.Class.define("ville.ui.overlay.HoverCard", {
  extend: ville.ui.overlay.Popup,

  /**
   * @param {Object|null} [options=null] Optional `{ openDelay, closeDelay, width, position, content }`.
   */
  construct(options = null) {
    // @ts-ignore
    this.base(arguments);

    this.addClass("ville-hover-card");
    this.__openTimerId = null;
    this.__closeTimerId = null;
    this.__targetWidget = null;
    this.__contentWidget = null;

    const el = this.getContentElement();
    // WCAG 1.4.13 Hoverable: entering the card cancels pending hide; leaving schedules hide
    el.addListener("pointerenter", () => {
      this._clearCloseTimer();
    });
    el.addListener("pointerleave", () => {
      this._scheduleClose();
    });
    el.addListener("focusin", () => {
      this._clearCloseTimer();
    });
    el.addListener("focusout", () => {
      this._scheduleClose();
    });

    this.initOpenDelay();
    this.initCloseDelay();
    this.initCardWidth();

    const opts = options && typeof options === "object" ? options : {};
    if (typeof opts.openDelay === "number") this.setOpenDelay(opts.openDelay);
    if (typeof opts.closeDelay === "number") this.setCloseDelay(opts.closeDelay);
    if (opts.width != null) this.setCardWidth(String(opts.width));
    if (opts.position) this.setPosition(opts.position);
    if (opts.content != null) this.setContent(opts.content);
  },

  properties: {
    appearance: {
      refine: true,
      init: "hovercard"
    },

    position: {
      refine: true,
      init: "bottom-start"
    },

    /** Milliseconds to wait before opening on pointerenter/focusin. */
    openDelay: {
      check: "Integer",
      init: 250,
      event: "changeOpenDelay"
    },

    /** Milliseconds to wait before closing on pointerleave/focusout (allows pointer transit into card). */
    closeDelay: {
      check: "Integer",
      init: 150,
      event: "changeCloseDelay"
    },

    /** Preferred CSS width for the hover card surface. */
    cardWidth: {
      check: "String",
      init: "19rem",
      apply: "_applyCardWidth"
    }
  },

  members: {
    /** @type {ReturnType<typeof setTimeout>|null} @private */
    __openTimerId: null,
    /** @type {ReturnType<typeof setTimeout>|null} @private */
    __closeTimerId: null,
    /** @type {ville.ui.core.Widget|null} @private */
    __targetWidget: null,
    /** @type {ville.ui.core.Widget|string|null} @private */
    __contentWidget: null,

    /**
     * Bind hover and keyboard focus triggers on `targetWidget` to open and anchor this card.
     *
     * @param {ville.ui.core.Widget} targetWidget Trigger widget.
     * @returns {this}
     */
    attachTo(targetWidget) {
      if (!targetWidget || typeof targetWidget.getContentElement !== "function") return this;
      this.__targetWidget = targetWidget;
      const el = targetWidget.getContentElement();

      el.addListener("pointerenter", () => this._scheduleOpen(targetWidget));
      el.addListener("focusin", () => this._scheduleOpen(targetWidget));
      el.addListener("pointerleave", () => this._scheduleClose());
      el.addListener("focusout", () => this._scheduleClose());
      return this;
    },

    /**
     * Alias for `attachTo(targetWidget)` matching `ToolTip#bindToWidget`.
     *
     * @param {ville.ui.core.Widget} targetWidget
     * @returns {this}
     */
    bindToWidget(targetWidget) {
      return this.attachTo(targetWidget);
    },

    /**
     * Set the card body to a Ville UI `Widget`, `ville.html.Element`, or plain string.
     *
     * @param {ville.ui.core.Widget|ville.html.Element|string|null} content
     * @returns {this}
     */
    setContent(content) {
      this.__contentWidget = content || null;
      const rootEl = this.getContentElement();
      rootEl.removeAll();
      if (!content) return this;
      if (typeof content.getContentElement === "function") {
        rootEl.add(content.getContentElement());
      } else if (content instanceof ville.html.Element) {
        rootEl.add(content);
      } else {
        const p = new ville.html.Element("p", null, { class: "ville-hover-card-text" });
        p.add(new ville.html.Text(String(content)));
        rootEl.add(p);
      }
      ville.ui.core.Widget.scheduleFlush();
      return this;
    },

    /** @returns {ville.ui.core.Widget|string|null} */
    getContent() {
      return this.__contentWidget;
    },

    _applyCardWidth(value) {
      this.getContentElement().setStyle("--ville-hover-card-width", value || "19rem");
    },

    _scheduleOpen(targetWidget) {
      this._clearTimers();
      if (targetWidget && typeof this.placeToWidget === "function") {
        this.placeToWidget(targetWidget);
      }
      const delay = this.getOpenDelay();
      if (delay <= 0) {
        this.open();
      } else {
        this.__openTimerId = setTimeout(() => {
          this.__openTimerId = null;
          if (!this.isDisposed()) this.open();
        }, delay);
      }
    },

    _scheduleClose() {
      this._clearOpenTimer();
      this._clearCloseTimer();
      const delay = this.getCloseDelay();
      if (delay <= 0) {
        this.close();
      } else {
        this.__closeTimerId = setTimeout(() => {
          this.__closeTimerId = null;
          if (!this.isDisposed()) this.close();
        }, delay);
      }
    },

    _clearOpenTimer() {
      if (this.__openTimerId !== null) {
        clearTimeout(this.__openTimerId);
        this.__openTimerId = null;
      }
    },

    _clearCloseTimer() {
      if (this.__closeTimerId !== null) {
        clearTimeout(this.__closeTimerId);
        this.__closeTimerId = null;
      }
    },

    _clearTimers() {
      this._clearOpenTimer();
      this._clearCloseTimer();
    }
  },

  destruct() {
    this._clearTimers();
    this.__targetWidget = null;
    this.__contentWidget = null;
  }
});

  }
  return globalThis.ville?.ui?.overlay?.HoverCard;
})();
export default HoverCard;
