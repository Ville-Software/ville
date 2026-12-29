import { ville, qx } from "../../kernel.js";
import __dep_0 from "../../html/Element.js";
import __dep_1 from "../../html/Text.js";
import __dep_2 from "../core/Widget.js";
import __dep_3 from "../icon/Default.js";
import __dep_4 from "./Popup.js";

export const Popconfirm = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0, __dep_1, __dep_2, __dep_3, __dep_4);
  if (!globalThis.ville?.ui?.overlay?.Popconfirm) {
/**
 * Path B Anchored Inline Confirmation Popover (`ville.ui.overlay.Popconfirm` — v1.1 Sprint 4, `WAP-01`).
 *
 * Lightweight inline confirmation popover extending `ville.ui.overlay.Popup` (`popover="auto"`,
 * `MPlacement`) with `role="alertdialog"`, semantic icon, title, optional description, and
 * explicit Cancel / Confirm `<button type="button">` controls (including async `onConfirm`
 * support). Ideal for quick destructive confirmations without a full-screen modal dialog.
 *
 * @example
 * const pop = new ville.ui.overlay.Popconfirm("Delete this record?", "This cannot be undone.", {
 *   confirmLabel: "Delete",
 *   tone: "danger"
 * });
 * pop.attachTo(deleteBtn);
 * pop.addListener("confirm", () => deleteRecord());
 */
ville.Class.define("ville.ui.overlay.Popconfirm", {
  extend: ville.ui.overlay.Popup,

  statics: {
    /** @type {number} @private */
    __nextId: 1
  },

  /**
   * @param {string} [title="Are you sure?"] Confirmation prompt title.
   * @param {string|null} [description=null] Optional supporting explanation.
   * @param {Object|null} [options=null] Optional `{ confirmLabel, cancelLabel, tone, icon, position, onConfirm }`.
   */
  construct(title = "Are you sure?", description = null, options = null) {
    // @ts-ignore
    this.base(arguments);

    const uid = ville.ui.overlay.Popconfirm.__nextId++;
    this.__titleId = `ville-popconfirm-title-${uid}`;
    this.__descId = `ville-popconfirm-desc-${uid}`;
    this.__onConfirm = null;

    const rootEl = this.getContentElement();
    rootEl.addClass("ville-popconfirm");
    rootEl.setAttributes({
      role: "alertdialog",
      "aria-labelledby": this.__titleId
    });

    const bodyRow = new ville.html.Element("div", null, {
      class: "ville-popconfirm-body"
    });

    const iconEl = new ville.html.Element("span", null, {
      class: "ville-popconfirm-icon",
      "aria-hidden": "true"
    });

    const textCol = new ville.html.Element("div", null, {
      class: "ville-popconfirm-text"
    });

    const titleEl = new ville.html.Element("div", null, {
      id: this.__titleId,
      class: "ville-popconfirm-title"
    });
    const titleText = new ville.html.Text("");
    titleEl.add(titleText);

    const descEl = new ville.html.Element("p", null, {
      id: this.__descId,
      class: "ville-popconfirm-description"
    });
    const descText = new ville.html.Text("");
    descEl.add(descText);
    descEl.setStyle("display", "none");

    textCol.add(titleEl);
    textCol.add(descEl);
    bodyRow.add(iconEl);
    bodyRow.add(textCol);

    const footerEl = new ville.html.Element("div", null, {
      class: "ville-popconfirm-actions"
    });

    const cancelBtn = new ville.html.Element("button", null, {
      type: "button",
      class: "ville-popconfirm-cancel"
    });
    const cancelText = new ville.html.Text("Cancel");
    cancelBtn.add(cancelText);
    cancelBtn.addListener("click", () => {
      this.cancel();
    });

    const confirmBtn = new ville.html.Element("button", null, {
      type: "button",
      class: "ville-popconfirm-confirm"
    });
    const confirmText = new ville.html.Text("Confirm");
    confirmBtn.add(confirmText);
    confirmBtn.addListener("click", () => {
      this.confirm();
    });

    footerEl.add(cancelBtn);
    footerEl.add(confirmBtn);

    rootEl.add(bodyRow);
    rootEl.add(footerEl);

    this.__iconEl = iconEl;
    this.__titleText = titleText;
    this.__descEl = descEl;
    this.__descText = descText;
    this.__cancelBtn = cancelBtn;
    this.__cancelText = cancelText;
    this.__confirmBtn = confirmBtn;
    this.__confirmText = confirmText;

    this.initTone();
    this.initConfirmLabel();
    this.initCancelLabel();
    this.initIcon();

    const opts = options && typeof options === "object" ? options : {};
    if (opts.tone) this.setTone(opts.tone);
    if (opts.confirmLabel != null) this.setConfirmLabel(String(opts.confirmLabel));
    if (opts.cancelLabel != null) this.setCancelLabel(String(opts.cancelLabel));
    if (opts.icon != null) this.setIcon(String(opts.icon));
    if (opts.position) this.setPosition(opts.position);
    if (typeof opts.onConfirm === "function") this.__onConfirm = opts.onConfirm;

    if (title != null) this.setTitle(String(title));
    if (description != null) this.setDescription(String(description));
    this._syncIcon();
  },

  events: {
    /** Fired when the user confirms the action. */
    confirm: "ville.event.type.Event",

    /** Fired when the user cancels the prompt. */
    cancel: "ville.event.type.Event"
  },

  properties: {
    appearance: {
      refine: true,
      init: "popconfirm"
    },

    position: {
      refine: true,
      init: "top-center"
    },

    /** Primary confirmation prompt heading. */
    title: {
      check: "String",
      init: "Are you sure?",
      apply: "_applyTitle",
      event: "changeTitle"
    },

    /** Optional supporting detail text. */
    description: {
      check: "String",
      nullable: true,
      init: null,
      apply: "_applyDescription",
      event: "changeDescription"
    },

    /** Semantic confirm accent (`"warning"`, `"danger"`, `"primary"`). */
    tone: {
      check: ["warning", "danger", "primary"],
      init: "warning",
      apply: "_applyTone",
      event: "changeTone"
    },

    /** Confirm button label. */
    confirmLabel: {
      check: "String",
      init: "Confirm",
      apply: "_applyConfirmLabel"
    },

    /** Cancel button label. */
    cancelLabel: {
      check: "String",
      init: "Cancel",
      apply: "_applyCancelLabel"
    },

    /** Icon glyph key (`ville.ui.icon.Default`). */
    icon: {
      check: "String",
      nullable: true,
      init: "ALERT_TRIANGLE",
      apply: "_syncIcon"
    },

    /** Busy/loading state while an async `onConfirm` promise resolves. */
    loading: {
      check: "Boolean",
      init: false,
      apply: "_applyLoading",
      event: "changeLoading"
    }
  },

  members: {
    /** @type {string} @private */
    __titleId: "",
    /** @type {string} @private */
    __descId: "",
    /** @type {Function|null} @private */
    __onConfirm: null,
    /** @type {ville.html.Element|null} @private */
    __iconEl: null,
    /** @type {ville.html.Text|null} @private */
    __titleText: null,
    /** @type {ville.html.Element|null} @private */
    __descEl: null,
    /** @type {ville.html.Text|null} @private */
    __descText: null,
    /** @type {ville.html.Element|null} @private */
    __cancelBtn: null,
    /** @type {ville.html.Text|null} @private */
    __cancelText: null,
    /** @type {ville.html.Element|null} @private */
    __confirmBtn: null,
    /** @type {ville.html.Text|null} @private */
    __confirmText: null,

    /**
     * Attach a trigger button/widget so clicking it anchors and opens this Popconfirm.
     *
     * @param {ville.ui.core.Widget} triggerWidget
     * @returns {this}
     */
    attachTo(triggerWidget) {
      if (!triggerWidget || typeof triggerWidget.getContentElement !== "function") return this;
      const openAnchored = () => {
        if (typeof this.placeToWidget === "function") {
          this.placeToWidget(triggerWidget);
        }
        this.open();
      };
      if (typeof triggerWidget.addListener === "function") {
        // Prefer `execute` for Buttons; fall back to DOM click for plain elements
        try {
          triggerWidget.addListener("execute", openAnchored);
        } catch (_) {
          triggerWidget.getContentElement().addListener("click", openAnchored);
        }
      }
      return this;
    },

    /**
     * Confirm the prompt (awaits optional async `onConfirm` handler, fires `confirm`, and closes).
     *
     * @returns {Promise<void>}
     */
    async confirm() {
      if (this.getLoading()) return;
      if (typeof this.__onConfirm === "function") {
        this.setLoading(true);
        try {
          await this.__onConfirm();
        } finally {
          if (!this.isDisposed()) {
            this.setLoading(false);
          }
        }
      }
      if (!this.isDisposed()) {
        this.fireEvent("confirm");
        this.close();
      }
    },

    /** Cancel the prompt, fire `cancel`, and close. */
    cancel() {
      this.fireEvent("cancel");
      this.close();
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
      this._setAttribute("aria-describedby", has ? this.__descId : null);
      ville.ui.core.Widget.scheduleFlush();
    },

    _applyTone(value) {
      this._setAttribute("data-tone", value || "warning");
    },

    _applyConfirmLabel(value) {
      if (this.__confirmText) this.__confirmText.setText(value || "Confirm");
    },

    _applyCancelLabel(value) {
      if (this.__cancelText) this.__cancelText.setText(value || "Cancel");
    },

    _applyLoading(isLoading) {
      this._setAttribute("aria-busy", isLoading ? "true" : null);
      if (this.__confirmBtn) this.__confirmBtn.setAttribute("disabled", isLoading ? true : null);
      if (this.__cancelBtn) this.__cancelBtn.setAttribute("disabled", isLoading ? true : null);
    },

    _syncIcon() {
      if (!this.__iconEl) return;
      this.__iconEl.removeAll();
      const key = this.getIcon();
      if (key && ville.ui.icon && ville.ui.icon.Default) {
        const iconNode = ville.ui.icon.Default.createElement(key, { size: 18, useSprite: true });
        if (iconNode) {
          this.__iconEl.add(iconNode);
          this.__iconEl.setStyle("display", "inline-flex");
          return;
        }
      }
      this.__iconEl.setStyle("display", "none");
    }
  },

  destruct() {
    this.__onConfirm = null;
    this.__iconEl = null;
    this.__titleText = null;
    this.__descEl = null;
    this.__descText = null;
    this.__cancelBtn = null;
    this.__cancelText = null;
    this.__confirmBtn = null;
    this.__confirmText = null;
  }
});

  }
  return globalThis.ville?.ui?.overlay?.Popconfirm;
})();
export default Popconfirm;
