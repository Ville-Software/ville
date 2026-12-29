import { ville, qx } from "../../kernel.js";
import __dep_0 from "./Button.js";

export const CopyButton = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0);
  if (!globalThis.ville?.ui?.form?.CopyButton) {
/**
 * Path B Semantic Clipboard Copy Button (`ville.ui.form.CopyButton` — v1.1 Sprint 1, `WAP-01`).
 *
 * Extends `ville.ui.form.Button` to copy `value` via the Baseline Async Clipboard API
 * (`navigator.clipboard.writeText`), automatically switching icon, label, and
 * `data-copied="true"` feedback state for `timeout` milliseconds before resetting cleanly.
 *
 * Deterministic `dispose()` cancels any pending reset timer. Safe in SSR / headless Node.js.
 *
 * @example
 * const copy = new ville.ui.form.CopyButton("npm install @villeui/core");
 * copy.addListener("copy", (e) => console.log("Copied:", e.getData()));
 */
ville.Class.define("ville.ui.form.CopyButton", {
  extend: ville.ui.form.Button,

  /**
   * @param {string|Function|null} [value=""] Text string (or zero-arg getter function) to copy.
   * @param {Object} [options] Optional configuration (`timeout`, `copyLabel`, `copiedLabel`, `iconOnly`, `variant`, `size`).
   */
  construct(value = "", options = null) {
    const opts = options && typeof options === "object" ? options : {};
    const initialLabel = opts.iconOnly ? null : (opts.copyLabel || "Copy");
    // @ts-ignore
    this.base(arguments, initialLabel, "COPY", null);
    this.addClass("ville-copy-btn");

    this.__resetTimerId = null;
    this.__valueProvider = typeof value === "function" ? value : null;

    if (opts.copyLabel != null) {
      this.setCopyLabel(String(opts.copyLabel));
    }
    if (opts.copiedLabel != null) {
      this.setCopiedLabel(String(opts.copiedLabel));
    }
    if (typeof opts.timeout === "number") {
      this.setTimeout(opts.timeout);
    }
    if (opts.iconOnly) {
      this.setIconOnly(true);
    }
    if (opts.variant) {
      this.setVariant(opts.variant);
    } else {
      this.setVariant("subtle");
    }
    if (opts.size) {
      this.setSize(opts.size);
    } else {
      this.setSize("xs");
    }

    if (typeof value === "string") {
      this.setValue(value);
    }

    this._syncCopyPresentation(false);
    this.addListener("execute", this._onExecuteCopy, this);
  },

  events: {
    /** Fired after text is successfully copied to the clipboard. Data: copied string. */
    copy: "ville.event.type.Data",

    /** Fired when clipboard copy fails or is unavailable. Data: Error instance. */
    copyError: "ville.event.type.Data"
  },

  properties: {
    appearance: {
      refine: true,
      init: "copybutton"
    },

    /** Text string written to the clipboard on activation. */
    value: {
      check: "String",
      init: "",
      event: "changeValue"
    },

    /** Milliseconds to retain the `copied` state before reverting (`0` keeps copied until reset). */
    timeout: {
      check: "Integer",
      init: 2000,
      event: "changeTimeout"
    },

    /** Whether the button is currently showing the post-copy confirmation state. */
    copied: {
      check: "Boolean",
      init: false,
      apply: "_applyCopied",
      event: "changeCopied"
    },

    /** Label shown before copying (ignored visually when `iconOnly` is `true`). */
    copyLabel: {
      check: "String",
      init: "Copy",
      apply: "_applyCopyLabels",
      event: "changeCopyLabel"
    },

    /** Label shown immediately after copying. */
    copiedLabel: {
      check: "String",
      init: "Copied",
      apply: "_applyCopyLabels",
      event: "changeCopiedLabel"
    },

    /** Render icon-only chrome with `aria-label` reflecting copy/copied state. */
    iconOnly: {
      check: "Boolean",
      init: false,
      apply: "_applyIconOnly",
      event: "changeIconOnly"
    }
  },

  members: {
    /** @type {ReturnType<typeof setTimeout>|null} @private */
    __resetTimerId: null,
    /** @type {Function|null} @private */
    __valueProvider: null,

    /**
     * Resolve the text to copy (supports dynamic value getter or `value` property).
     *
     * @returns {string}
     */
    getCopyText() {
      if (typeof this.__valueProvider === "function") {
        const computed = this.__valueProvider();
        return computed == null ? "" : String(computed);
      }
      const val = this.getValue();
      return val == null ? "" : String(val);
    },

    /**
     * Trigger a clipboard copy programmatically.
     *
     * @returns {Promise<boolean>} Resolves `true` on success, `false` on error.
     */
    async copy() {
      const text = this.getCopyText();
      try {
        if (
          typeof navigator !== "undefined" &&
          navigator.clipboard &&
          typeof navigator.clipboard.writeText === "function"
        ) {
          await navigator.clipboard.writeText(text);
        } else {
          throw new Error("Async Clipboard API unavailable in this environment");
        }

        this.setCopied(true);
        this.fireDataEvent("copy", text);
        this._scheduleReset();
        return true;
      } catch (err) {
        this.fireDataEvent("copyError", err instanceof Error ? err : new Error(String(err)));
        return false;
      }
    },

    /**
     * Immediately clear the `copied` confirmation state and any pending timer.
     */
    resetCopied() {
      this._clearResetTimer();
      this.setCopied(false);
    },

    _onExecuteCopy() {
      this.copy();
    },

    _applyCopied(value) {
      this._setAttribute("data-copied", value ? "true" : null);
      this._syncCopyPresentation(Boolean(value));
    },

    _applyCopyLabels() {
      this._syncCopyPresentation(this.getCopied());
    },

    _applyIconOnly(value) {
      this.setShow(value ? "icon" : "both");
      this._syncCopyPresentation(this.getCopied());
    },

    _syncCopyPresentation(isCopied) {
      const activeText = isCopied ? this.getCopiedLabel() : this.getCopyLabel();
      this.setIcon(isCopied ? "CHECK" : "COPY");
      if (this.getIconOnly()) {
        this.setLabel(null);
        this._setAttribute("aria-label", activeText);
      } else {
        this.setLabel(activeText);
        this._setAttribute("aria-label", null);
      }
    },

    _scheduleReset() {
      this._clearResetTimer();
      const ms = this.getTimeout();
      if (ms > 0) {
        this.__resetTimerId = setTimeout(() => {
          this.__resetTimerId = null;
          if (!this.isDisposed()) {
            this.setCopied(false);
          }
        }, ms);
      }
    },

    _clearResetTimer() {
      if (this.__resetTimerId !== null) {
        clearTimeout(this.__resetTimerId);
        this.__resetTimerId = null;
      }
    }
  },

  destruct() {
    this._clearResetTimer();
    this.__valueProvider = null;
  }
});

  }
  return globalThis.ville?.ui?.form?.CopyButton;
})();
export default CopyButton;
