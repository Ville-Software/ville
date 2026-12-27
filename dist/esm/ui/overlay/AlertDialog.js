import { ville, qx } from "../../kernel.js";
import __dep_0 from "../basic/Label.js";
import __dep_1 from "../core/Box.js";
import __dep_2 from "../form/Button.js";
import __dep_3 from "../layout/HBox.js";
import __dep_4 from "./Modal.js";

export const AlertDialog = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0, __dep_1, __dep_2, __dep_3, __dep_4);
  if (!globalThis.ville?.ui?.overlay?.AlertDialog) {
/**
 * Path B Semantic Confirmation Dialog (`ville.ui.overlay.AlertDialog` — v1.0 Core Gap Batch).
 *
 * Extends `ville.ui.overlay.Modal` on native `<dialog role="alertdialog" aria-modal="true">`
 * with non-dismissible backdrop by default, structured message body, severity semantics,
 * and dedicated Cancel / Confirm actions emitting `"confirm"` and `"cancel"` events.
 */
ville.Class.define("ville.ui.overlay.AlertDialog", {
  extend: ville.ui.overlay.Modal,

  /**
   * @param {string|null} [caption="Confirm action"] Dialog heading.
   * @param {string|null} [message=null] Confirmation body message.
   * @param {"info"|"warning"|"danger"} [severity="warning"] Action severity tone.
   */
  construct(caption = "Confirm action", message = null, severity = "warning") {
    // @ts-ignore
    this.base(arguments, caption);

    const el = this.getContentElement();
    el.addClass("ville-alert-dialog");
    el.setAttribute("role", "alertdialog");
    el.setAttribute("aria-modal", "true");

    this.setCloseOnClickOutside(false);
    this.setShowCloseButton(false);
    this.setSize("sm");

    const msgLabel = new ville.ui.basic.Label(message != null ? String(message) : "");
    msgLabel.addClass("ville-alert-dialog-message");
    this.add(msgLabel);

    const footer = new ville.ui.core.Box(new ville.ui.layout.HBox(8));
    footer.addClass("ville-alert-dialog-actions");

    const cancelBtn = new ville.ui.form.Button("Cancel");
    cancelBtn.addListener("execute", () => this.cancel());

    const confirmBtn = new ville.ui.form.Button("Confirm");
    confirmBtn.addClass("ville-alert-dialog-confirm");
    confirmBtn.addListener("execute", () => this.confirm());

    footer.add(cancelBtn);
    footer.add(confirmBtn);
    this.add(footer);

    this.__messageLabel = msgLabel;
    this.__cancelBtn = cancelBtn;
    this.__confirmBtn = confirmBtn;

    this.initCancelLabel();
    this.initConfirmLabel();
    this.setSeverity(severity || "warning");
    if (message != null) {
      this.setMessage(String(message));
    }
  },

  events: {
    /** Fired when the user confirms the dialog action. */
    confirm: "ville.event.type.Event",

    /** Fired when the user cancels the dialog action. */
    cancel: "ville.event.type.Event"
  },

  properties: {
    appearance: {
      refine: true,
      init: "alertdialog"
    },

    /** Confirmation prompt body text. */
    message: {
      check: "String",
      nullable: true,
      init: null,
      apply: "_applyMessage",
      event: "changeMessage"
    },

    /** Text for the primary confirm button. */
    confirmLabel: {
      check: "String",
      init: "Confirm",
      apply: "_applyConfirmLabel"
    },

    /** Text for the secondary cancel button. */
    cancelLabel: {
      check: "String",
      init: "Cancel",
      apply: "_applyCancelLabel"
    },

    /** Visual severity tone (`"info"`, `"warning"`, `"danger"`). */
    severity: {
      check: ["info", "warning", "danger"],
      init: "warning",
      themeable: true,
      apply: "_applySeverity",
      event: "changeSeverity"
    }
  },

  members: {
    /** @type {ville.ui.basic.Label|null} @private */
    __messageLabel: null,
    /** @type {ville.ui.form.Button|null} @private */
    __cancelBtn: null,
    /** @type {ville.ui.form.Button|null} @private */
    __confirmBtn: null,

    /** Confirm the action, close the dialog with `"confirm"`, and emit `"confirm"`. */
    confirm() {
      this.close("confirm");
      this.fireEvent("confirm");
    },

    /** Cancel the action, close the dialog with `"cancel"`, and emit `"cancel"`. */
    cancel() {
      this.close("cancel");
      this.fireEvent("cancel");
    },

    _applyMessage(value) {
      if (this.__messageLabel) {
        this.__messageLabel.setValue(value != null ? String(value) : "");
      }
    },

    _applyConfirmLabel(value) {
      if (this.__confirmBtn) {
        this.__confirmBtn.setLabel(value || "Confirm");
      }
    },

    _applyCancelLabel(value) {
      if (this.__cancelBtn) {
        this.__cancelBtn.setLabel(value || "Cancel");
      }
    },

    _applySeverity(value, old) {
      this._setAttribute("data-severity", value || "warning");
      this._syncModifierState("severity", value, old);
    }
  },

  destruct() {
    this.__messageLabel = null;
    this.__cancelBtn = null;
    this.__confirmBtn = null;
  }
});

  }
  return globalThis.ville?.ui?.overlay?.AlertDialog;
})();
export default AlertDialog;
