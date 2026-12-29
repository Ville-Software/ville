import { ville, qx } from "../../kernel.js";
import __dep_0 from "../../html/Element.js";
import __dep_1 from "../../html/Input.js";
import __dep_2 from "../../html/Text.js";
import __dep_3 from "../core/Widget.js";
import __dep_4 from "./IField.js";
import __dep_5 from "./IForm.js";
import __dep_6 from "./MForm.js";
import __dep_7 from "../icon/Default.js";

export const TagsInput = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0, __dep_1, __dep_2, __dep_3, __dep_4, __dep_5, __dep_6, __dep_7);
  if (!globalThis.ville?.ui?.form?.TagsInput) {
/**
 * Path B Multi-Token Tags Input (`ville.ui.form.TagsInput` — v1.1 Sprint 3, `WAP-01`).
 *
 * Interactive token/chip input combining removable tag pills with an inline `<input type="text">`
 * and optional native `<datalist>` suggestions (`T1`). Honors IME-safe `Enter` handling
 * (`isComposing || keyCode === 229`), configurable `splitChars` (e.g. `","`), `Backspace`
 * removal when empty, `maxTags`, and `allowDuplicates`.
 *
 * @example
 * const tags = new ville.ui.form.TagsInput(["javascript", "css"], {
 *   suggestions: ["html", "svg", "aria", "wasm"],
 *   maxTags: 8
 * });
 */
ville.Class.define("ville.ui.form.TagsInput", {
  extend: ville.ui.core.Widget,
  include: [ville.ui.form.MForm],
  implement: [ville.ui.form.IField, ville.ui.form.IForm],

  statics: {
    /** @type {number} @private */
    __nextId: 1
  },

  /**
   * @param {string[]|null} [value=null] Initial array of tag strings.
   * @param {Object|null} [options=null] Optional `{ placeholder, maxTags, allowDuplicates, splitChars, suggestions, readOnly, size, name }`.
   */
  construct(value = null, options = null) {
    // @ts-ignore
    this.base(arguments);

    this.__datalistId = `ville-tags-list-${ville.ui.form.TagsInput.__nextId++}`;

    const rootEl = this.getContentElement();

    const chipsEl = new ville.html.Element("div", null, {
      class: "ville-tags-chips"
    });

    const inputEl = new ville.html.Input("text");
    inputEl.addClass("ville-tags-field");
    inputEl.setAttribute("placeholder", "Add tag...");
    inputEl.setAttribute("autocomplete", "off");
    inputEl.setAttribute("enterkeyhint", "done");

    const datalistEl = new ville.html.Element("datalist", null, {
      id: this.__datalistId
    });

    inputEl.addListener("keydown", this._onInputKeyDown, this);
    inputEl.addListener("blur", () => {
      const pending = String(this._getInputText() || "").trim();
      if (pending) {
        this._commitDraftText(pending);
      }
    });

    rootEl.add(chipsEl);
    rootEl.add(inputEl);
    rootEl.add(datalistEl);

    this.__chipsEl = chipsEl;
    this.__inputEl = inputEl;
    this.__datalistEl = datalistEl;

    this.initPlaceholder();
    this.initAllowDuplicates();
    this.initSplitChars();
    this.initReadOnly();
    this.initSize();

    const opts = options && typeof options === "object" ? options : {};
    if (opts.placeholder != null) this.setPlaceholder(String(opts.placeholder));
    if (typeof opts.maxTags === "number") this.setMaxTags(opts.maxTags);
    if (typeof opts.allowDuplicates === "boolean") this.setAllowDuplicates(opts.allowDuplicates);
    if (Array.isArray(opts.splitChars)) this.setSplitChars(opts.splitChars);
    if (Array.isArray(opts.suggestions)) this.setSuggestions(opts.suggestions);
    if (typeof opts.readOnly === "boolean") this.setReadOnly(opts.readOnly);
    if (opts.size) this.setSize(opts.size);
    if (opts.name) this.setName(String(opts.name));

    if (Array.isArray(value)) {
      this.setValue(value);
    } else {
      this._renderChips();
    }
  },

  events: {
    /** Fired when a new tag is added. Data: added tag string. */
    tagAdd: "ville.event.type.Data",

    /** Fired when an existing tag is removed. Data: removed tag string. */
    tagRemove: "ville.event.type.Data"
  },

  properties: {
    appearance: {
      refine: true,
      init: "tagsinput"
    },

    /** Array of active tag strings. */
    value: {
      check: "Array",
      init: [],
      transform: "_transformTags",
      apply: "_renderChips",
      event: "changeValue"
    },

    /** Input placeholder text shown when empty or accepting additional tags. */
    placeholder: {
      check: "String",
      nullable: true,
      init: "Add tag...",
      apply: "_applyPlaceholder"
    },

    /** Optional maximum tag count (`null` = unlimited). */
    maxTags: {
      check: "Integer",
      nullable: true,
      init: null,
      apply: "_renderChips",
      event: "changeMaxTags"
    },

    /** Whether duplicate tag strings are permitted. */
    allowDuplicates: {
      check: "Boolean",
      init: false,
      event: "changeAllowDuplicates"
    },

    /** Characters that split pasted/typed drafts into multiple tags (default `[","]`). */
    splitChars: {
      check: "Array",
      init: [","],
      event: "changeSplitChars"
    },

    /** Optional autocomplete suggestion strings rendered into a native `<datalist>`. */
    suggestions: {
      check: "Array",
      nullable: true,
      init: null,
      apply: "_applySuggestions",
      event: "changeSuggestions"
    },

    /** Prevents adding or removing tags. */
    readOnly: {
      check: "Boolean",
      init: false,
      apply: "_applyReadOnly",
      event: "changeReadOnly"
    },

    /** Size scale (`"xs"`, `"sm"`, `"md"`, `"lg"`, `"xl"`). */
    size: {
      check: ["xs", "sm", "md", "lg", "xl"],
      init: "sm",
      themeable: true,
      apply: "_applySize",
      event: "changeSize"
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
    /** @type {string} @private */
    __datalistId: "",
    /** @type {ville.html.Element|null} @private */
    __chipsEl: null,
    /** @type {ville.html.Input|null} @private */
    __inputEl: null,
    /** @type {ville.html.Element|null} @private */
    __datalistEl: null,

    /**
     * Returns `<div class="ville-tags-input">`.
     *
     * @returns {ville.html.Element}
     * @override
     */
    _createContentElement() {
      return new ville.html.Element("div", null, {
        class: "ville-tags-input"
      });
    },

    /**
     * Returns a shallow copy of the current tag array.
     *
     * @returns {string[]}
     */
    getTags() {
      const val = this.getValue();
      return Array.isArray(val) ? val.slice() : [];
    },

    /**
     * Add one tag string (respecting `allowDuplicates` and `maxTags`).
     *
     * @param {string} rawTag
     * @returns {boolean} `true` if added.
     */
    addTag(rawTag) {
      if (this.getReadOnly()) return false;
      const tag = String(rawTag == null ? "" : rawTag).trim();
      if (!tag) return false;

      const current = this.getTags();
      const max = this.getMaxTags();
      if (typeof max === "number" && max >= 0 && current.length >= max) return false;
      if (!this.getAllowDuplicates() && current.includes(tag)) return false;

      const next = current.concat([tag]);
      this.setValue(next);
      this.fireDataEvent("tagAdd", tag);
      return true;
    },

    /**
     * Remove a tag by exact string value or zero-based index.
     *
     * @param {string|number} tagOrIndex
     * @returns {boolean} `true` if removed.
     */
    removeTag(tagOrIndex) {
      if (this.getReadOnly()) return false;
      const current = this.getTags();
      const idx = typeof tagOrIndex === "number" ? tagOrIndex : current.indexOf(String(tagOrIndex));
      if (idx < 0 || idx >= current.length) return false;

      const removed = current[idx];
      current.splice(idx, 1);
      this.setValue(current);
      this.fireDataEvent("tagRemove", removed);
      return true;
    },

    /** Remove all tags. */
    clearTags() {
      if (this.getReadOnly()) return;
      this.setValue([]);
    },

    _transformTags(raw) {
      if (!Array.isArray(raw)) return [];
      const allowDup = this.getAllowDuplicates();
      const max = this.getMaxTags();
      const out = [];
      for (const item of raw) {
        const s = String(item == null ? "" : item).trim();
        if (!s) continue;
        if (!allowDup && out.includes(s)) continue;
        out.push(s);
        if (typeof max === "number" && max >= 0 && out.length >= max) break;
      }
      return out;
    },

    _getInputText() {
      if (!this.__inputEl) return "";
      const dom = this.__inputEl.getDomElement();
      if (dom && "value" in dom) return String(dom.value || "");
      return String(this.__inputEl.getValue() || "");
    },

    _clearInputText() {
      if (!this.__inputEl) return;
      this.__inputEl.setValue("");
      const dom = this.__inputEl.getDomElement();
      if (dom && "value" in dom) dom.value = "";
    },

    _commitDraftText(rawText) {
      const splitChars = Array.isArray(this.getSplitChars()) ? this.getSplitChars() : [","];
      const parts = splitChars.length > 0
        ? String(rawText).split(new RegExp(`[${splitChars.map((c) => c.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("")}]`))
        : [String(rawText)];
      for (const p of parts) {
        this.addTag(p);
      }
      this._clearInputText();
    },

    _onInputKeyDown(e) {
      if (this.getReadOnly() || !this.isEnabled()) return;
      const nativeEv = typeof e.getNativeEvent === "function" ? e.getNativeEvent() : e;
      const key = typeof e.getKey === "function" ? e.getKey() : e.key;
      const splitChars = Array.isArray(this.getSplitChars()) ? this.getSplitChars() : [","];

      if (key === "Enter" || splitChars.includes(key)) {
        if (typeof e.preventDefault === "function") e.preventDefault();
        // IME-safe enter handling (Modern Web Guidance)
        if (nativeEv && (nativeEv.isComposing || nativeEv.keyCode === 229)) return;
        const text = this._getInputText().trim();
        if (text) this._commitDraftText(text);
        return;
      }

      if (key === "Backspace" && !this._getInputText()) {
        const tags = this.getTags();
        if (tags.length > 0) {
          this.removeTag(tags.length - 1);
        }
      }
    },

    _applyPlaceholder(value) {
      if (this.__inputEl) {
        this.__inputEl.setAttribute("placeholder", value || null);
      }
    },

    _applySuggestions(list) {
      if (!this.__datalistEl || !this.__inputEl) return;
      this.__datalistEl.removeAll();
      if (Array.isArray(list) && list.length > 0) {
        for (const item of list) {
          const opt = new ville.html.Element("option", null, {
            value: String(item)
          });
          this.__datalistEl.add(opt);
        }
        this.__inputEl.setAttribute("list", this.__datalistId);
      } else {
        this.__inputEl.setAttribute("list", null);
      }
    },

    _applyReadOnly(value) {
      this._setAttribute("data-readonly", value ? "true" : null);
      if (this.__inputEl) {
        this.__inputEl.setAttribute("readonly", value ? true : null);
      }
      this._renderChips();
    },

    _applySize(value, old) {
      this._setAttribute("data-size", value || "sm");
      this._syncModifierState("size", value, old);
    },

    _applyName(value) {
      if (this.__inputEl) {
        this.__inputEl.setAttribute("name", value || null);
      }
    },

    _renderChips() {
      if (!this.__chipsEl) return;
      this.__chipsEl.removeAll();

      const tags = this.getTags();
      const ro = this.getReadOnly();
      for (let i = 0; i < tags.length; i++) {
        const tagText = tags[i];
        const chip = new ville.html.Element("span", null, {
          class: "ville-tags-chip"
        });
        chip.add(new ville.html.Text(tagText));

        if (!ro) {
          const rmBtn = new ville.html.Element("button", null, {
            type: "button",
            class: "ville-tags-chip-remove",
            "aria-label": `Remove ${tagText}`
          });
          if (ville.ui.icon && ville.ui.icon.Default) {
            const xIcon = ville.ui.icon.Default.createElement("CLOSE", {
              size: 11,
              useSprite: true
            });
            rmBtn.add(xIcon || new ville.html.Text("×"));
          } else {
            rmBtn.add(new ville.html.Text("×"));
          }
          const idx = i;
          rmBtn.addListener("click", () => {
            this.removeTag(idx);
          });
          chip.add(rmBtn);
        }

        this.__chipsEl.add(chip);
      }

      const max = this.getMaxTags();
      const atMax = typeof max === "number" && max >= 0 && tags.length >= max;
      if (this.__inputEl) {
        this.__inputEl.setStyle("display", ro || atMax ? "none" : "");
      }
      ville.ui.core.Widget.scheduleFlush();
    }
  },

  destruct() {
    this.__chipsEl = null;
    this.__inputEl = null;
    this.__datalistEl = null;
  }
});

  }
  return globalThis.ville?.ui?.form?.TagsInput;
})();
export default TagsInput;
