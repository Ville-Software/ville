import { ville, qx } from "../../kernel.js";
import __dep_0 from "../../html/Element.js";
import __dep_1 from "../../html/Text.js";
import __dep_2 from "../core/Box.js";
import __dep_3 from "../core/Widget.js";
import __dep_4 from "../icon/Default.js";

export const EmptyState = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0, __dep_1, __dep_2, __dep_3, __dep_4);
  if (!globalThis.ville?.ui?.feedback?.EmptyState) {
/**
 * Path B Semantic Empty State (`ville.ui.feedback.EmptyState` — v1.0 Core Gap Batch).
 *
 * Standardized zero-data placeholder surface (`<section role="status">`) with optional icon,
 * title, description, and CTA action slot — reusable standalone or inside `Table` & `Tree`.
 */
ville.Class.define("ville.ui.feedback.EmptyState", {
  extend: ville.ui.core.Box,

  /**
   * @param {string} [title="No data"] Primary empty-state heading.
   * @param {string|null} [description=null] Supporting guidance text.
   * @param {string|null} [icon=null] Optional icon glyph key (`ville.ui.icon.Default`).
   */
  construct(title = "No data", description = null, icon = null) {
    // @ts-ignore
    this.base(arguments, "section");
    this.addClass("ville-empty-state");
    this._setAttribute("role", "status");

    const el = this.getContentElement();

    const iconEl = new ville.html.Element("div", null, {
      class: "ville-empty-state-icon",
      "aria-hidden": "true"
    });
    iconEl.setStyle("display", "none");

    const titleEl = new ville.html.Element("h4", null, {
      class: "ville-empty-state-title"
    });
    const titleText = new ville.html.Text("");
    titleEl.add(titleText);

    const descEl = new ville.html.Element("p", null, {
      class: "ville-empty-state-description"
    });
    const descText = new ville.html.Text("");
    descEl.add(descText);
    descEl.setStyle("display", "none");

    const actionsBox = new ville.ui.core.Box("div");
    actionsBox.addClass("ville-empty-state-actions");
    actionsBox.setStyle("display", "none");

    el.add(iconEl);
    el.add(titleEl);
    el.add(descEl);
    this._add(actionsBox);

    this.__iconEl = iconEl;
    this.__titleText = titleText;
    this.__descEl = descEl;
    this.__descText = descText;
    this.__actionsBox = actionsBox;

    this.initSize();
    this.setTitle(title != null ? String(title) : "No data");
    if (description != null) {
      this.setDescription(String(description));
    }
    if (icon != null) {
      this.setIcon(icon);
    }
  },

  properties: {
    appearance: {
      refine: true,
      init: "emptystate"
    },

    /** Primary heading text. */
    title: {
      check: "String",
      init: "No data",
      apply: "_applyTitle",
      event: "changeTitle"
    },

    /** Optional supporting description text. */
    description: {
      check: "String",
      nullable: true,
      init: null,
      apply: "_applyDescription",
      event: "changeDescription"
    },

    /** Optional icon glyph key (`ville.ui.icon.Default`). */
    icon: {
      check: "String",
      nullable: true,
      init: null,
      apply: "_applyIcon",
      event: "changeIcon"
    },

    /** Padding & typography scale (`"sm"`, `"md"`, `"lg"`). */
    size: {
      check: ["sm", "md", "lg"],
      init: "md",
      themeable: true,
      apply: "_applySize",
      event: "changeSize"
    }
  },

  members: {
    /** @type {ville.html.Element|null} @private */
    __iconEl: null,
    /** @type {ville.html.Text|null} @private */
    __titleText: null,
    /** @type {ville.html.Element|null} @private */
    __descEl: null,
    /** @type {ville.html.Text|null} @private */
    __descText: null,
    /** @type {ville.ui.core.Box|null} @private */
    __actionsBox: null,

    /**
     * Append a CTA button or widget to the empty-state action bar.
     *
     * @param {ville.ui.core.Widget} widget Action control.
     * @returns {this}
     */
    addAction(widget) {
      if (this.__actionsBox && widget) {
        this.__actionsBox.add(widget);
        this.__actionsBox.setStyle("display", "flex");
      }
      return this;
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

    _applyIcon(value) {
      if (!this.__iconEl) return;
      this.__iconEl.removeAll();
      if (value && ville.ui.icon && ville.ui.icon.Default) {
        const vdom = ville.ui.icon.Default.createElement(value, {
          size: 32,
          useSprite: true
        });
        if (vdom) {
          this.__iconEl.add(vdom);
          this.__iconEl.setStyle("display", "inline-flex");
          ville.ui.core.Widget.scheduleFlush();
          return;
        }
      }
      this.__iconEl.setStyle("display", "none");
      ville.ui.core.Widget.scheduleFlush();
    },

    _applySize(value, old) {
      this._setAttribute("data-size", value || "md");
      this._syncModifierState("size", value, old);
    }
  },

  destruct() {
    this.__iconEl = null;
    this.__titleText = null;
    this.__descEl = null;
    this.__descText = null;
    this.__actionsBox = null;
  }
});

  }
  return globalThis.ville?.ui?.feedback?.EmptyState;
})();
export default EmptyState;
