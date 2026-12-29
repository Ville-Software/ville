import { ville, qx } from "../../kernel.js";
import __dep_0 from "../../html/Element.js";
import __dep_1 from "../../html/Input.js";
import __dep_2 from "../../html/Text.js";
import __dep_3 from "../core/Widget.js";
import __dep_4 from "./IField.js";
import __dep_5 from "./IForm.js";
import __dep_6 from "./IStringForm.js";
import __dep_7 from "./MForm.js";
import __dep_8 from "../icon/Default.js";

export const Editable = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0, __dep_1, __dep_2, __dep_3, __dep_4, __dep_5, __dep_6, __dep_7, __dep_8);
  if (!globalThis.ville?.ui?.form?.Editable) {
/**
 * Path B Inline Click-to-Edit Widget (`ville.ui.form.Editable` — v1.1 Sprint 3, `WAP-01`).
 *
 * Displays text cleanly in view mode and switches to an inline `<input type="text">` (or
 * `<textarea>` when `multiline: true`) on activation. Implements IME-safe `Enter`-to-commit
 * (`isComposing || keyCode === 229`), `Escape`-to-cancel, optional explicit Save/Cancel
 * action buttons, and `Form`/`IForm` integration.
 *
 * @example
 * const title = new ville.ui.form.Editable("Release v1.1", { placeholder: "Untitled" });
 * title.addListener("submit", (e) => console.log("Saved:", e.getData()));
 */
ville.Class.define("ville.ui.form.Editable", {
  extend: ville.ui.core.Widget,
  include: [ville.ui.form.MForm],
  implement: [ville.ui.form.IField, ville.ui.form.IStringForm, ville.ui.form.IForm],

  /**
   * @param {string} [value=""] Initial committed text value.
   * @param {Object|null} [options=null] Optional `{ placeholder, multiline, showControls, submitOnBlur, readOnly, accessibleLabel }`.
   */
  construct(value = "", options = null) {
    // @ts-ignore
    this.base(arguments);

    this.__draft = value != null ? String(value) : "";

    const opts = options && typeof options === "object" ? options : {};
    this.__isMultiline = Boolean(opts.multiline);

    const rootEl = this.getContentElement();

    // View mode preview button
    const previewBtn = new ville.html.Element("button", null, {
      type: "button",
      class: "ville-editable-preview"
    });
    const previewText = new ville.html.Text("");
    const previewSpan = new ville.html.Element("span", null, {
      class: "ville-editable-text"
    });
    previewSpan.add(previewText);
    previewBtn.add(previewSpan);

    const editCue = new ville.html.Element("span", null, {
      class: "ville-editable-cue",
      "aria-hidden": "true"
    });
    if (ville.ui.icon && ville.ui.icon.Default) {
      const pencil = ville.ui.icon.Default.createElement("EDIT", { size: 13, useSprite: true });
      if (pencil) editCue.add(pencil);
    }
    previewBtn.add(editCue);
    previewBtn.addListener("click", () => {
      this.startEdit();
    });

    // Edit mode container
    const editorWrap = new ville.html.Element("div", null, {
      class: "ville-editable-editor"
    });
    editorWrap.setStyle("display", "none");

    const inputEl = new ville.html.Input(this.__isMultiline ? "textarea" : "text");
    inputEl.addClass("ville-editable-input");
    inputEl.setAttribute("enterkeyhint", "done");
    inputEl.addListener("input", () => {
      const dom = inputEl.getDomElement();
      if (dom && "value" in dom) {
        this.__draft = String(dom.value);
      }
    });
    inputEl.addListener("keydown", this._onEditorKeyDown, this);
    inputEl.addListener("blur", () => {
      if (this.getEditing() && this.getSubmitOnBlur() && !this.getShowControls()) {
        this.commit();
      }
    });

    const controlsEl = new ville.html.Element("div", null, {
      class: "ville-editable-controls"
    });

    const confirmBtn = new ville.html.Element("button", null, {
      type: "button",
      class: "ville-editable-confirm",
      "aria-label": "Save"
    });
    if (ville.ui.icon && ville.ui.icon.Default) {
      confirmBtn.add(
        ville.ui.icon.Default.createElement("CHECK", { size: 13, useSprite: true }) ||
          new ville.html.Text("✓")
      );
    } else {
      confirmBtn.add(new ville.html.Text("✓"));
    }
    confirmBtn.addListener("click", () => {
      this.commit();
    });

    const cancelBtn = new ville.html.Element("button", null, {
      type: "button",
      class: "ville-editable-cancel",
      "aria-label": "Cancel"
    });
    if (ville.ui.icon && ville.ui.icon.Default) {
      cancelBtn.add(
        ville.ui.icon.Default.createElement("CLOSE", { size: 13, useSprite: true }) ||
          new ville.html.Text("×")
      );
    } else {
      cancelBtn.add(new ville.html.Text("×"));
    }
    cancelBtn.addListener("click", () => {
      this.cancel();
    });

    controlsEl.add(confirmBtn);
    controlsEl.add(cancelBtn);
    editorWrap.add(inputEl);
    editorWrap.add(controlsEl);

    rootEl.add(previewBtn);
    rootEl.add(editorWrap);

    this.__previewBtn = previewBtn;
    this.__previewText = previewText;
    this.__editorWrap = editorWrap;
    this.__inputEl = inputEl;
    this.__controlsEl = controlsEl;

    this.initPlaceholder();
    this.initShowControls();
    this.initSubmitOnBlur();
    this.initReadOnly();

    if (opts.placeholder != null) this.setPlaceholder(String(opts.placeholder));
    if (typeof opts.showControls === "boolean") this.setShowControls(opts.showControls);
    if (typeof opts.submitOnBlur === "boolean") this.setSubmitOnBlur(opts.submitOnBlur);
    if (typeof opts.readOnly === "boolean") this.setReadOnly(opts.readOnly);
    if (opts.accessibleLabel) {
      this.__inputEl.setAttribute("aria-label", String(opts.accessibleLabel));
    }

    if (value != null && value !== "") {
      this.setValue(String(value));
    }
    this._syncDisplay();
  },

  events: {
    /** Fired when the user commits an edited value. Data: committed string. */
    submit: "ville.event.type.Data",

    /** Fired when the user cancels editing and reverts to the prior value. */
    cancel: "ville.event.type.Event"
  },

  properties: {
    appearance: {
      refine: true,
      init: "editable"
    },

    /** Committed text value. */
    value: {
      check: "String",
      nullable: true,
      init: "",
      apply: "_applyValue",
      event: "changeValue"
    },

    /** Placeholder displayed when `value` is empty. */
    placeholder: {
      check: "String",
      nullable: true,
      init: "Click to edit...",
      apply: "_syncDisplay"
    },

    /** Whether the inline editor is currently active. */
    editing: {
      check: "Boolean",
      init: false,
      apply: "_applyEditing",
      event: "changeEditing"
    },

    /** Render explicit Save / Cancel action buttons next to the input. */
    showControls: {
      check: "Boolean",
      init: true,
      apply: "_applyShowControls",
      event: "changeShowControls"
    },

    /** Automatically commit when focus leaves the editor (when `showControls` is `false`). */
    submitOnBlur: {
      check: "Boolean",
      init: true,
      event: "changeSubmitOnBlur"
    },

    /** Prevent entering edit mode. */
    readOnly: {
      check: "Boolean",
      init: false,
      apply: "_applyReadOnly",
      event: "changeReadOnly"
    },

    /** Optional form field `name`. */
    name: {
      check: "String",
      nullable: true,
      init: null,
      apply: "_applyName"
    }
  },

  members: {
    /** @type {boolean} @private */
    __isMultiline: false,
    /** @type {string} @private */
    __draft: "",
    /** @type {ville.html.Element|null} @private */
    __previewBtn: null,
    /** @type {ville.html.Text|null} @private */
    __previewText: null,
    /** @type {ville.html.Element|null} @private */
    __editorWrap: null,
    /** @type {ville.html.Input|null} @private */
    __inputEl: null,
    /** @type {ville.html.Element|null} @private */
    __controlsEl: null,

    /**
     * Returns `<div class="ville-editable">`.
     *
     * @returns {ville.html.Element}
     * @override
     */
    _createContentElement() {
      return new ville.html.Element("div", null, {
        class: "ville-editable"
      });
    },

    /** Enter edit mode if enabled and not `readOnly`. */
    startEdit() {
      if (this.getReadOnly() || !this.isEnabled()) return this;
      this.__draft = String(this.getValue() || "");
      this._syncInputDraft();
      this.setEditing(true);
      return this;
    },

    /**
     * Commit the current draft (or an explicit `nextValue`), exit edit mode, and fire `submit`.
     *
     * @param {string} [nextValue]
     * @returns {string}
     */
    commit(nextValue) {
      let finalVal = nextValue !== undefined ? String(nextValue) : this.__draft;
      if (nextValue === undefined && this.__inputEl) {
        const dom = this.__inputEl.getDomElement();
        if (dom && "value" in dom) {
          finalVal = String(dom.value);
        }
      }
      this.__draft = finalVal;
      this.setValue(finalVal);
      this.setEditing(false);
      this.fireDataEvent("submit", finalVal);
      return finalVal;
    },

    /** Discard draft changes, exit edit mode, and fire `cancel`. */
    cancel() {
      this.__draft = String(this.getValue() || "");
      this._syncInputDraft();
      this.setEditing(false);
      this.fireEvent("cancel");
      return this;
    },

    /** @returns {string} Current uncommitted draft text. */
    getDraft() {
      return this.__draft;
    },

    _onEditorKeyDown(e) {
      const nativeEv = typeof e.getNativeEvent === "function" ? e.getNativeEvent() : e;
      const key = typeof e.getKey === "function" ? e.getKey() : e.key;
      const shift = Boolean(nativeEv && nativeEv.shiftKey);

      if (key === "Escape") {
        if (typeof e.preventDefault === "function") e.preventDefault();
        this.cancel();
        return;
      }

      if (key === "Enter" && (!this.__isMultiline || !shift)) {
        if (typeof e.preventDefault === "function") e.preventDefault();
        // IME-safe Enter handling (Modern Web Guidance)
        if (nativeEv && (nativeEv.isComposing || nativeEv.keyCode === 229)) return;
        this.commit();
      }
    },

    _applyValue(value) {
      this.__draft = value == null ? "" : String(value);
      this._syncInputDraft();
      this._syncDisplay();
    },

    _applyEditing(isEditing) {
      this._setAttribute("data-editing", isEditing ? "true" : null);
      if (this.__previewBtn) {
        this.__previewBtn.setStyle("display", isEditing ? "none" : "");
      }
      if (this.__editorWrap) {
        this.__editorWrap.setStyle("display", isEditing ? "flex" : "none");
      }
      if (isEditing && this.__inputEl) {
        this._syncInputDraft();
        const dom = this.__inputEl.getDomElement();
        if (dom && typeof dom.focus === "function") {
          dom.focus();
          if (typeof dom.select === "function") dom.select();
        }
      }
      ville.ui.core.Widget.scheduleFlush();
    },

    _applyShowControls(value) {
      if (this.__controlsEl) {
        this.__controlsEl.setStyle("display", value ? "inline-flex" : "none");
      }
    },

    _applyReadOnly(value) {
      this._setAttribute("data-readonly", value ? "true" : null);
      if (this.__previewBtn) {
        this.__previewBtn.setAttribute("disabled", value ? true : null);
      }
      if (value && this.getEditing()) {
        this.cancel();
      }
    },

    _applyName(value) {
      if (this.__inputEl) {
        this.__inputEl.setAttribute("name", value || null);
      }
    },

    _syncInputDraft() {
      if (!this.__inputEl) return;
      this.__inputEl.setValue(this.__draft);
      const dom = this.__inputEl.getDomElement();
      if (dom && "value" in dom) dom.value = this.__draft;
    },

    _syncDisplay() {
      const val = String(this.getValue() || "");
      const placeholder = String(this.getPlaceholder() || "");
      const isEmpty = val.length === 0;
      if (this.__previewText) {
        this.__previewText.setText(isEmpty ? placeholder : val);
      }
      if (this.__previewBtn) {
        this.__previewBtn.setAttribute("data-empty", isEmpty ? "true" : null);
      }
      if (this.__inputEl) {
        this.__inputEl.setAttribute("placeholder", placeholder || null);
      }
      ville.ui.core.Widget.scheduleFlush();
    }
  },

  destruct() {
    this.__previewBtn = null;
    this.__previewText = null;
    this.__editorWrap = null;
    this.__inputEl = null;
    this.__controlsEl = null;
  }
});

  }
  return globalThis.ville?.ui?.form?.Editable;
})();
export default Editable;
