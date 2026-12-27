import { ville, qx } from "../../kernel.js";
import __dep_0 from "../../html/Element.js";
import __dep_1 from "../basic/Label.js";
import __dep_2 from "../core/Box.js";
import __dep_3 from "../core/MRemoteChildrenHandling.js";
import __dep_4 from "../core/MRemoteLayoutHandling.js";
import __dep_5 from "../core/Widget.js";

export const Card = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0, __dep_1, __dep_2, __dep_3, __dep_4, __dep_5);
  if (!globalThis.ville?.ui?.container?.Card) {
/**
 * Path B Semantic Card Container (`ville.ui.container.Card` — v1.0 Core Gap Batch).
 *
 * Semantic `<article>` surface container with structured `header`, `body`, and `footer` slots,
 * CSS `@container` responsiveness, and 4-Tier `data-*` styling (distinct from bare `core.Paper`).
 * Calling `card.add(child)` populates the inner `body` container cleanly.
 */
ville.Class.define("ville.ui.container.Card", {
  extend: ville.ui.core.Widget,
  include: [
    ville.ui.core.MRemoteChildrenHandling,
    ville.ui.core.MRemoteLayoutHandling
  ],

  /**
   * @param {string|null} [title=null] Optional card header title.
   * @param {string|null} [subtitle=null] Optional card header subtitle.
   * @param {"elevated"|"outlined"|"filled"} [variant="outlined"] Card surface variant.
   */
  construct(title = null, subtitle = null, variant = "outlined") {
    // @ts-ignore
    this.base(arguments);
    this.addClass("ville-card");

    this.getChildControl("header");
    this.getChildControl("body");
    this.getChildControl("footer");

    this.initPadding();
    this.initRadius();
    this.initInteractive();
    this.setVariant(variant || "outlined");

    if (title != null) {
      this.setTitle(String(title));
    }
    if (subtitle != null) {
      this.setSubtitle(String(subtitle));
    }
    this._syncHeaderVisibility();
    this._syncFooterVisibility();
  },

  properties: {
    appearance: {
      refine: true,
      init: "card"
    },

    /** Optional card title displayed in the header slot. */
    title: {
      check: "String",
      nullable: true,
      init: null,
      apply: "_applyTitle",
      event: "changeTitle"
    },

    /** Optional card subtitle displayed below the title. */
    subtitle: {
      check: "String",
      nullable: true,
      init: null,
      apply: "_applySubtitle",
      event: "changeSubtitle"
    },

    /** Surface visual style (`"elevated"`, `"outlined"`, `"filled"`). */
    variant: {
      check: ["elevated", "outlined", "filled"],
      init: "outlined",
      themeable: true,
      apply: "_applyVariant",
      event: "changeVariant"
    },

    /** Internal slot padding scale (`"none"`, `"sm"`, `"md"`, `"lg"`). */
    padding: {
      check: ["none", "sm", "md", "lg"],
      init: "md",
      themeable: true,
      apply: "_applyPadding",
      event: "changePadding"
    },

    /** Corner radius scale (`"xs"`, `"sm"`, `"md"`, `"lg"`, `"xl"`). */
    radius: {
      check: ["xs", "sm", "md", "lg", "xl"],
      init: "md",
      themeable: true,
      apply: "_applyRadius",
      event: "changeRadius"
    },

    /** Enables hover elevation/border feedback for clickable cards. */
    interactive: {
      check: "Boolean",
      init: false,
      apply: "_applyInteractive",
      event: "changeInteractive"
    }
  },

  members: {
    /** @type {ville.ui.basic.Label|null} @private */
    __titleLabel: null,
    /** @type {ville.ui.basic.Label|null} @private */
    __subtitleLabel: null,
    /** @type {boolean} @private */
    __hasCustomHeader: false,
    /** @type {boolean} @private */
    __hasFooterContent: false,

    /** @override */
    _createContentElement() {
      return new ville.html.Element("article");
    },

    /** @override */
    getChildrenContainer() {
      return this.getChildControl("body");
    },

    /** @override */
    _createChildControlImpl(id) {
      let control;
      switch (id) {
        case "header":
          control = new ville.ui.core.Box("header");
          control.addClass("ville-card-header");
          this._add(control);
          break;

        case "body":
          control = new ville.ui.core.Box("div");
          control.addClass("ville-card-body");
          this._add(control);
          break;

        case "footer":
          control = new ville.ui.core.Box("footer");
          control.addClass("ville-card-footer");
          this._add(control);
          break;
      }
      return control || this.base(arguments, id);
    },

    /**
     * Add a widget to the card's header slot.
     *
     * @param {ville.ui.core.Widget} widget Child widget.
     * @returns {this}
     */
    addToHeader(widget) {
      this.__hasCustomHeader = true;
      this.getChildControl("header").add(widget);
      this._syncHeaderVisibility();
      return this;
    },

    /**
     * Add a widget to the card's body slot (alias for `add()`).
     *
     * @param {ville.ui.core.Widget} widget Child widget.
     * @returns {this}
     */
    addToBody(widget) {
      this.getChildControl("body").add(widget);
      return this;
    },

    /**
     * Add a widget to the card's footer slot.
     *
     * @param {ville.ui.core.Widget} widget Child widget.
     * @returns {this}
     */
    addToFooter(widget) {
      this.__hasFooterContent = true;
      this.getChildControl("footer").add(widget);
      this._syncFooterVisibility();
      return this;
    },

    /** @protected */
    _syncHeaderVisibility() {
      const header = this.getChildControl("header", true);
      if (!header) return;
      const has =
        this.__hasCustomHeader ||
        Boolean(this.getTitle()) ||
        Boolean(this.getSubtitle());
      header.setStyle("display", has ? null : "none");
    },

    /** @protected */
    _syncFooterVisibility() {
      const footer = this.getChildControl("footer", true);
      if (!footer) return;
      footer.setStyle("display", this.__hasFooterContent ? null : "none");
    },

    _applyTitle(value) {
      const header = this.getChildControl("header");
      if (value != null && String(value).length > 0) {
        if (!this.__titleLabel) {
          this.__titleLabel = new ville.ui.basic.Label(String(value));
          this.__titleLabel.addClass("ville-card-title");
          header.add(this.__titleLabel);
        } else {
          this.__titleLabel.setValue(String(value));
          this.__titleLabel.setStyle("display", null);
        }
      } else if (this.__titleLabel) {
        this.__titleLabel.setValue("");
        this.__titleLabel.setStyle("display", "none");
      }
      this._syncHeaderVisibility();
    },

    _applySubtitle(value) {
      const header = this.getChildControl("header");
      if (value != null && String(value).length > 0) {
        if (!this.__subtitleLabel) {
          this.__subtitleLabel = new ville.ui.basic.Label(String(value));
          this.__subtitleLabel.addClass("ville-card-subtitle");
          header.add(this.__subtitleLabel);
        } else {
          this.__subtitleLabel.setValue(String(value));
          this.__subtitleLabel.setStyle("display", null);
        }
      } else if (this.__subtitleLabel) {
        this.__subtitleLabel.setValue("");
        this.__subtitleLabel.setStyle("display", "none");
      }
      this._syncHeaderVisibility();
    },

    _applyVariant(value, old) {
      this._setAttribute("data-variant", value || "outlined");
      this._syncModifierState("variant", value, old);
    },

    _applyPadding(value, old) {
      this._setAttribute("data-padding", value || "md");
      this._syncModifierState("padding", value, old);
    },

    _applyRadius(value, old) {
      this._setAttribute("data-radius", value || "md");
      this._syncModifierState("radius", value, old);
    },

    _applyInteractive(value) {
      this._setAttribute("data-interactive", value ? "true" : null);
    }
  },

  destruct() {
    this.__titleLabel = null;
    this.__subtitleLabel = null;
  }
});

  }
  return globalThis.ville?.ui?.container?.Card;
})();
export default Card;
