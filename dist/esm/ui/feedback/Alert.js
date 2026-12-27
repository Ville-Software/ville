import { ville, qx } from "../../kernel.js";
import __dep_0 from "../../html/Element.js";
import __dep_1 from "../../html/Text.js";
import __dep_2 from "../core/Box.js";
import __dep_3 from "../core/Widget.js";
import __dep_4 from "../icon/Default.js";

export const Alert = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0, __dep_1, __dep_2, __dep_3, __dep_4);
  if (!globalThis.ville?.ui?.feedback?.Alert) {
/**
 * Path B Semantic Inline Alert Banner (`ville.ui.feedback.Alert` — v1.0 Core Gap Batch).
 *
 * Standards-first inline status/feedback banner using native `role="alert"` (for warning/error)
 * or `role="status"` (for info/success), 4-Tier `data-*` state attributes, optional icon glyph,
 * title/message slots, and an accessible dismiss button.
 */
ville.Class.define("ville.ui.feedback.Alert", {
  extend: ville.ui.core.Box,

  /**
   * @param {string|null} [title=null] Optional bold heading text.
   * @param {string|null} [message=null] Optional body message text.
   * @param {"info"|"success"|"warning"|"error"} [severity="info"] Semantic severity level.
   */
  construct(title = null, message = null, severity = "info") {
    // @ts-ignore
    this.base(arguments, "div");
    this.addClass("ville-alert");

    const el = this.getContentElement();

    const iconWrap = new ville.html.Element("span", null, {
      class: "ville-alert-icon",
      "aria-hidden": "true"
    });
    iconWrap.setStyle("display", "none");

    const bodyWrap = new ville.html.Element("div", null, {
      class: "ville-alert-body"
    });

    const titleEl = new ville.html.Element("div", null, {
      class: "ville-alert-title"
    });
    const titleText = new ville.html.Text("");
    titleEl.add(titleText);
    titleEl.setStyle("display", "none");

    const messageEl = new ville.html.Element("div", null, {
      class: "ville-alert-message"
    });
    const messageText = new ville.html.Text("");
    messageEl.add(messageText);
    messageEl.setStyle("display", "none");

    bodyWrap.add(titleEl);
    bodyWrap.add(messageEl);

    const closeBtn = new ville.html.Element("button", null, {
      type: "button",
      class: "ville-alert-close",
      "aria-label": "Dismiss alert"
    });
    closeBtn.add(new ville.html.Text("×"));
    closeBtn.setStyle("display", "none");
    closeBtn.addListener("click", () => {
      if (this.isEnabled()) {
        this.dismiss();
      }
    });

    el.add(iconWrap);
    el.add(bodyWrap);
    el.add(closeBtn);

    this.__iconEl = iconWrap;
    this.__titleEl = titleEl;
    this.__titleText = titleText;
    this.__messageEl = messageEl;
    this.__messageText = messageText;
    this.__closeBtn = closeBtn;

    this.initVariant();
    this.initDismissible();
    this.initDismissed();
    this.setSeverity(severity || "info");

    if (title != null) {
      this.setTitle(String(title));
    }
    if (message != null) {
      this.setMessage(String(message));
    }
  },

  events: {
    /** Fired when the user dismisses the alert via the close button or `dismiss()`. */
    close: "ville.event.type.Event"
  },

  properties: {
    appearance: {
      refine: true,
      init: "alert"
    },

    /** Optional alert heading text. */
    title: {
      check: "String",
      nullable: true,
      init: null,
      apply: "_applyTitle",
      event: "changeTitle"
    },

    /** Optional alert body text. */
    message: {
      check: "String",
      nullable: true,
      init: null,
      apply: "_applyMessage",
      event: "changeMessage"
    },

    /** Semantic severity level controlling color tokens and ARIA live role. */
    severity: {
      check: ["info", "success", "warning", "error"],
      init: "info",
      themeable: true,
      apply: "_applySeverity",
      event: "changeSeverity"
    },

    /** Visual fill style (`"light"`, `"filled"`, `"outline"`). */
    variant: {
      check: ["light", "filled", "outline"],
      init: "light",
      themeable: true,
      apply: "_applyVariant",
      event: "changeVariant"
    },

    /** Optional icon glyph key (`ville.ui.icon.Default`). */
    icon: {
      check: "String",
      nullable: true,
      init: null,
      apply: "_applyIcon",
      event: "changeIcon"
    },

    /** Whether an accessible dismiss button is rendered. */
    dismissible: {
      check: "Boolean",
      init: false,
      apply: "_applyDismissible",
      event: "changeDismissible"
    },

    /** Whether the alert is currently dismissed/hidden. */
    dismissed: {
      check: "Boolean",
      init: false,
      apply: "_applyDismissed",
      event: "changeDismissed"
    }
  },

  members: {
    /** @type {ville.html.Element|null} @private */
    __iconEl: null,
    /** @type {ville.html.Element|null} @private */
    __titleEl: null,
    /** @type {ville.html.Text|null} @private */
    __titleText: null,
    /** @type {ville.html.Element|null} @private */
    __messageEl: null,
    /** @type {ville.html.Text|null} @private */
    __messageText: null,
    /** @type {ville.html.Element|null} @private */
    __closeBtn: null,

    /** Dismiss the alert and fire the `close` event. */
    dismiss() {
      if (!this.getDismissed()) {
        this.setDismissed(true);
        this.fireEvent("close");
      }
    },

    /** Restore a previously dismissed alert. */
    showAlert() {
      if (this.getDismissed()) {
        this.setDismissed(false);
      }
    },

    _applyTitle(value) {
      if (!this.__titleEl || !this.__titleText) return;
      const has = value != null && String(value).length > 0;
      this.__titleText.setText(has ? String(value) : "");
      this.__titleEl.setStyle("display", has ? "block" : "none");
      ville.ui.core.Widget.scheduleFlush();
    },

    _applyMessage(value) {
      if (!this.__messageEl || !this.__messageText) return;
      const has = value != null && String(value).length > 0;
      this.__messageText.setText(has ? String(value) : "");
      this.__messageEl.setStyle("display", has ? "block" : "none");
      ville.ui.core.Widget.scheduleFlush();
    },

    _applySeverity(value, old) {
      const sev = value || "info";
      this._setAttribute("data-severity", sev);
      this._setAttribute("role", sev === "error" || sev === "warning" ? "alert" : "status");
      this._syncModifierState("severity", sev, old);
    },

    _applyVariant(value, old) {
      this._setAttribute("data-variant", value || "light");
      this._syncModifierState("variant", value, old);
    },

    _applyIcon(value) {
      if (!this.__iconEl) return;
      this.__iconEl.removeAll();
      if (value && ville.ui.icon && ville.ui.icon.Default) {
        const vdom = ville.ui.icon.Default.createElement(value, {
          size: 16,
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

    _applyDismissible(value) {
      if (!this.__closeBtn) return;
      this.__closeBtn.setStyle("display", value ? "inline-flex" : "none");
      ville.ui.core.Widget.scheduleFlush();
    },

    _applyDismissed(value) {
      this._setAttribute("hidden", value ? "" : null);
      this.setStyle("display", value ? "none" : null);
    }
  },

  destruct() {
    this.__iconEl = null;
    this.__titleEl = null;
    this.__titleText = null;
    this.__messageEl = null;
    this.__messageText = null;
    this.__closeBtn = null;
  }
});

  }
  return globalThis.ville?.ui?.feedback?.Alert;
})();
export default Alert;
