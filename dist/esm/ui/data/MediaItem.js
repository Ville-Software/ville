import { ville, qx } from "../../kernel.js";
import __dep_0 from "../../html/Element.js";
import __dep_1 from "../../html/Text.js";
import __dep_2 from "../core/Box.js";
import __dep_3 from "../core/Widget.js";
import __dep_4 from "../icon/Default.js";

export const MediaItem = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0, __dep_1, __dep_2, __dep_3, __dep_4);
  if (!globalThis.ville?.ui?.data?.MediaItem) {
/**
 * Path B Semantic Media Object / Structured Item Row (`ville.ui.data.MediaItem` — v1.1 Sprint 2, `WAP-01`).
 *
 * Composable horizontal media-object row with a leading visual slot (`Avatar`, `Icon`, `Image`),
 * flexible body (`title`, `description`, `meta`), and trailing action/status slot (`Badge`,
 * `Button`, `CopyButton`, `ActionIcon`). Supports optional keyboard-accessible `interactive`
 * activation (`role="button"`, `tabindex="0"`, `Enter`/`Space` -> `"execute"`).
 *
 * @example
 * const row = new ville.ui.data.MediaItem("Ada Lovelace", "Principal Systems Architect", {
 *   leading: new ville.ui.basic.Avatar("Ada Lovelace", null, "md"),
 *   trailing: new ville.ui.indicator.Badge("Online", "success"),
 *   meta: "Active 2m ago",
 *   interactive: true
 * });
 */
ville.Class.define("ville.ui.data.MediaItem", {
  extend: ville.ui.core.Box,

  /**
   * @param {string} [title=""] Primary item title.
   * @param {string|null} [description=null] Secondary supporting line.
   * @param {Object|null} [options=null] Optional `{ leading, trailing, meta, align, size, interactive, selected }`.
   */
  construct(title = "", description = null, options = null) {
    // @ts-ignore
    this.base(arguments, "div");
    this.addClass("ville-media-item");

    const rootEl = this.getContentElement();

    const leadingEl = new ville.html.Element("div", null, {
      class: "ville-media-item-leading"
    });
    leadingEl.setStyle("display", "none");

    const bodyEl = new ville.html.Element("div", null, {
      class: "ville-media-item-body"
    });

    const titleEl = new ville.html.Element("div", null, {
      class: "ville-media-item-title"
    });
    const titleText = new ville.html.Text("");
    titleEl.add(titleText);

    const descEl = new ville.html.Element("div", null, {
      class: "ville-media-item-description"
    });
    const descText = new ville.html.Text("");
    descEl.add(descText);
    descEl.setStyle("display", "none");

    const metaEl = new ville.html.Element("div", null, {
      class: "ville-media-item-meta"
    });
    const metaText = new ville.html.Text("");
    metaEl.add(metaText);
    metaEl.setStyle("display", "none");

    bodyEl.add(titleEl);
    bodyEl.add(descEl);
    bodyEl.add(metaEl);

    const trailingEl = new ville.html.Element("div", null, {
      class: "ville-media-item-trailing"
    });
    trailingEl.setStyle("display", "none");

    rootEl.add(leadingEl);
    rootEl.add(bodyEl);
    rootEl.add(trailingEl);

    this.__leadingEl = leadingEl;
    this.__titleText = titleText;
    this.__descEl = descEl;
    this.__descText = descText;
    this.__metaEl = metaEl;
    this.__metaText = metaText;
    this.__trailingEl = trailingEl;
    this.__leadingWidget = null;
    this.__trailingWidget = null;

    rootEl.addListener("click", () => {
      if (this.getInteractive() && this.isEnabled()) {
        this.fireEvent("execute");
      }
    });
    rootEl.addListener("keydown", (e) => {
      if (!this.getInteractive() || !this.isEnabled()) return;
      const key = typeof e.getKey === "function" ? e.getKey() : e.key;
      if (key === "Enter" || key === " ") {
        if (typeof e.preventDefault === "function") e.preventDefault();
        this.fireEvent("execute");
      }
    });

    this.initAlign();
    this.initSize();
    this.initInteractive();
    this.initSelected();

    const opts = options && typeof options === "object" ? options : {};
    if (opts.align) this.setAlign(opts.align);
    if (opts.size) this.setSize(opts.size);
    if (typeof opts.interactive === "boolean") this.setInteractive(opts.interactive);
    if (typeof opts.selected === "boolean") this.setSelected(opts.selected);
    if (opts.meta != null) this.setMeta(String(opts.meta));
    if (opts.leading != null) this.setLeading(opts.leading);
    if (opts.trailing != null) this.setTrailing(opts.trailing);

    if (title != null) {
      this.setTitle(String(title));
    }
    if (description != null) {
      this.setDescription(String(description));
    }
  },

  events: {
    /** Fired when an `interactive` `MediaItem` is clicked or activated via Enter/Space. */
    execute: "ville.event.type.Event"
  },

  properties: {
    appearance: {
      refine: true,
      init: "mediaitem"
    },

    /** Primary row heading text. */
    title: {
      check: "String",
      init: "",
      apply: "_applyTitle",
      event: "changeTitle"
    },

    /** Optional secondary description line. */
    description: {
      check: "String",
      nullable: true,
      init: null,
      apply: "_applyDescription",
      event: "changeDescription"
    },

    /** Optional subtle metadata line (timestamp, category, status summary). */
    meta: {
      check: "String",
      nullable: true,
      init: null,
      apply: "_applyMeta",
      event: "changeMeta"
    },

    /** Cross-axis alignment of leading, body, and trailing slots (`"start"`, `"center"`, `"end"`). */
    align: {
      check: ["start", "center", "end"],
      init: "center",
      apply: "_applyAlign",
      event: "changeAlign"
    },

    /** Density scale (`"sm"`, `"md"`, `"lg"`). */
    size: {
      check: ["sm", "md", "lg"],
      init: "md",
      themeable: true,
      apply: "_applySize",
      event: "changeSize"
    },

    /** Enables button semantics, focusability, hover state, and `execute` events. */
    interactive: {
      check: "Boolean",
      init: false,
      apply: "_applyInteractive",
      event: "changeInteractive"
    },

    /** Marks the row as actively selected (`data-selected="true"`). */
    selected: {
      check: "Boolean",
      init: false,
      apply: "_applySelected",
      event: "changeSelected"
    }
  },

  members: {
    /** @type {ville.html.Element|null} @private */
    __leadingEl: null,
    /** @type {ville.html.Text|null} @private */
    __titleText: null,
    /** @type {ville.html.Element|null} @private */
    __descEl: null,
    /** @type {ville.html.Text|null} @private */
    __descText: null,
    /** @type {ville.html.Element|null} @private */
    __metaEl: null,
    /** @type {ville.html.Text|null} @private */
    __metaText: null,
    /** @type {ville.html.Element|null} @private */
    __trailingEl: null,
    /** @type {ville.ui.core.Widget|string|null} @private */
    __leadingWidget: null,
    /** @type {ville.ui.core.Widget|null} @private */
    __trailingWidget: null,

    /**
     * Sets the leading visual slot to a `Widget` (e.g. `Avatar`, `Image`), an icon key string, or `null`.
     *
     * @param {ville.ui.core.Widget|ville.html.Element|string|null} leading
     * @returns {this}
     */
    setLeading(leading) {
      this.__leadingWidget = leading || null;
      if (!this.__leadingEl) return this;
      this.__leadingEl.removeAll();

      if (!leading) {
        this.__leadingEl.setStyle("display", "none");
      } else if (typeof leading === "string" && ville.ui.icon && ville.ui.icon.Default) {
        const iconEl = ville.ui.icon.Default.createElement(leading, {
          size: 20,
          useSprite: true
        });
        if (iconEl) {
          this.__leadingEl.add(iconEl);
          this.__leadingEl.setStyle("display", "inline-flex");
        } else {
          this.__leadingEl.setStyle("display", "none");
        }
      } else if (typeof leading.getContentElement === "function") {
        this.__leadingEl.add(leading.getContentElement());
        this.__leadingEl.setStyle("display", "inline-flex");
      } else if (leading instanceof ville.html.Element) {
        this.__leadingEl.add(leading);
        this.__leadingEl.setStyle("display", "inline-flex");
      }
      ville.ui.core.Widget.scheduleFlush();
      return this;
    },

    /** @returns {ville.ui.core.Widget|string|null} */
    getLeading() {
      return this.__leadingWidget;
    },

    /**
     * Sets the trailing action/badge slot to a `Widget` or `null`.
     *
     * @param {ville.ui.core.Widget|ville.html.Element|null} trailing
     * @returns {this}
     */
    setTrailing(trailing) {
      this.__trailingWidget = trailing || null;
      if (!this.__trailingEl) return this;
      this.__trailingEl.removeAll();

      if (!trailing) {
        this.__trailingEl.setStyle("display", "none");
      } else if (typeof trailing.getContentElement === "function") {
        this.__trailingEl.add(trailing.getContentElement());
        this.__trailingEl.setStyle("display", "inline-flex");
      } else if (trailing instanceof ville.html.Element) {
        this.__trailingEl.add(trailing);
        this.__trailingEl.setStyle("display", "inline-flex");
      }
      ville.ui.core.Widget.scheduleFlush();
      return this;
    },

    /** @returns {ville.ui.core.Widget|null} */
    getTrailing() {
      return this.__trailingWidget;
    },

    _applyTitle(value) {
      if (this.__titleText) {
        this.__titleText.setText(value != null ? String(value) : "");
        ville.ui.core.Widget.scheduleFlush();
      }
    },

    _applyDescription(value) {
      if (!this.__descEl || !this.__descText) return;
      const has = value != null && String(value).length > 0;
      this.__descText.setText(has ? String(value) : "");
      this.__descEl.setStyle("display", has ? "block" : "none");
      ville.ui.core.Widget.scheduleFlush();
    },

    _applyMeta(value) {
      if (!this.__metaEl || !this.__metaText) return;
      const has = value != null && String(value).length > 0;
      this.__metaText.setText(has ? String(value) : "");
      this.__metaEl.setStyle("display", has ? "block" : "none");
      ville.ui.core.Widget.scheduleFlush();
    },

    _applyAlign(value) {
      this._setAttribute("data-align", value || "center");
    },

    _applySize(value, old) {
      this._setAttribute("data-size", value || "md");
      this._syncModifierState("size", value, old);
    },

    _applyInteractive(value) {
      this._setAttribute("data-interactive", value ? "true" : null);
      this._setAttribute("role", value ? "button" : null);
      this._setAttribute("tabindex", value ? "0" : null);
    },

    _applySelected(value) {
      this._setAttribute("data-selected", value ? "true" : null);
      if (this.getInteractive()) {
        this._setAttribute("aria-pressed", value ? "true" : "false");
      }
    }
  },

  destruct() {
    this.__leadingEl = null;
    this.__titleText = null;
    this.__descEl = null;
    this.__descText = null;
    this.__metaEl = null;
    this.__metaText = null;
    this.__trailingEl = null;
    this.__leadingWidget = null;
    this.__trailingWidget = null;
  }
});

  }
  return globalThis.ville?.ui?.data?.MediaItem;
})();
export default MediaItem;
