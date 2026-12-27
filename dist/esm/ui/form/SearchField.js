import { ville, qx } from "../../kernel.js";
import __dep_0 from "../../html/Element.js";
import __dep_1 from "../../html/Text.js";
import __dep_2 from "../core/Box.js";
import __dep_3 from "../core/Widget.js";

export const SearchField = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0, __dep_1, __dep_2, __dep_3);
  if (!globalThis.ville?.ui?.form?.SearchField) {
/**
 * Path B Semantic Search Field (`ville.ui.form.SearchField` — v1.0 Core Gap Batch).
 *
 * Native `<input type="search">` wrapped with a leading search indicator, accessible clear
 * button (`Escape`-to-clear), IME composition guard, and optional debounced `"search"` event.
 */
ville.Class.define("ville.ui.form.SearchField", {
  extend: ville.ui.core.Box,

  /**
   * @param {string} [placeholder="Search..."] Placeholder text.
   * @param {string} [value=""] Initial query value.
   */
  construct(placeholder = "Search...", value = "") {
    // @ts-ignore
    this.base(arguments, "div");
    this.addClass("ville-search-field");

    const el = this.getContentElement();

    const iconEl = new ville.html.Element("span", null, {
      class: "ville-search-icon",
      "aria-hidden": "true"
    });
    iconEl.add(new ville.html.Text("⌕"));

    const inputEl = new ville.html.Element("input", null, {
      type: "search",
      class: "ville-search-input",
      "aria-label": "Search",
      placeholder: placeholder || "Search..."
    });

    const clearBtn = new ville.html.Element("button", null, {
      type: "button",
      class: "ville-search-clear",
      "aria-label": "Clear search"
    });
    clearBtn.add(new ville.html.Text("×"));
    clearBtn.setStyle("display", "none");

    inputEl.addListener("input", (e) => {
      const nativeEvt = e?.getNativeEvent ? e.getNativeEvent() : e;
      if (nativeEvt && nativeEvt.isComposing) return;
      const dom = inputEl.getDomElement();
      const nextVal = dom ? dom.value : "";
      this.setValue(nextVal);
      this._scheduleSearch(nextVal);
    });

    inputEl.addListener("keydown", (e) => {
      const nativeEvt = e?.getNativeEvent ? e.getNativeEvent() : e;
      const key = nativeEvt?.key;
      if (key === "Escape" && this.getClearable() && this.getValue()) {
        this.clear();
      } else if (key === "Enter") {
        this._cancelDebounce();
        this.fireDataEvent("search", this.getValue() || "");
      }
    });

    clearBtn.addListener("click", () => {
      if (this.isEnabled()) {
        this.clear();
        this.focus();
      }
    });

    el.add(iconEl);
    el.add(inputEl);
    el.add(clearBtn);

    this.__inputEl = inputEl;
    this.__clearBtn = clearBtn;

    this.initSize();
    this.initClearable();
    this.initDebounceMs();
    this.setPlaceholder(placeholder || "Search...");
    this.setValue(value != null ? String(value) : "");
  },

  events: {
    /** Fired on Enter or after `debounceMs` following input changes. */
    search: "ville.event.type.Data",

    /** Fired when the user clears the search query. */
    clear: "ville.event.type.Event"
  },

  properties: {
    appearance: {
      refine: true,
      init: "searchfield"
    },

    /** Current search query text. */
    value: {
      check: "String",
      init: "",
      apply: "_applyValue",
      event: "changeValue"
    },

    /** Placeholder text displayed when empty. */
    placeholder: {
      check: "String",
      init: "Search...",
      apply: "_applyPlaceholder"
    },

    /** Whether the clear (`×`) button and Escape-to-clear are active. */
    clearable: {
      check: "Boolean",
      init: true,
      apply: "_syncClearButton"
    },

    /** Optional debounce interval in ms for `"search"` event (0 = immediate). */
    debounceMs: {
      check: "Number",
      init: 0
    },

    /** Control size scale (`"xs"`, `"sm"`, `"md"`, `"lg"`). */
    size: {
      check: ["xs", "sm", "md", "lg"],
      init: "md",
      themeable: true,
      apply: "_applySize",
      event: "changeSize"
    },

    /** Accessible `aria-label` on the native `<input type="search">`. */
    ariaLabel: {
      check: "String",
      init: "Search",
      apply: "_applyAriaLabel"
    }
  },

  members: {
    /** @type {ville.html.Element|null} @private */
    __inputEl: null,
    /** @type {ville.html.Element|null} @private */
    __clearBtn: null,
    /** @type {ReturnType<typeof setTimeout>|null} @private */
    __debounceTimer: null,

    /** Clear the search input and emit `"clear"` and `"search"("")`. */
    clear() {
      this._cancelDebounce();
      if (this.getValue() !== "") {
        this.setValue("");
      }
      this.fireEvent("clear");
      this.fireDataEvent("search", "");
    },

    /** Focus the underlying `<input type="search">` element. */
    focus() {
      const dom = this.__inputEl?.getDomElement?.();
      if (dom && typeof dom.focus === "function") {
        dom.focus();
      }
    },

    /** @protected */
    _cancelDebounce() {
      if (this.__debounceTimer) {
        clearTimeout(this.__debounceTimer);
        this.__debounceTimer = null;
      }
    },

    /** @protected */
    _scheduleSearch(query) {
      this._cancelDebounce();
      const delay = Math.max(0, Number(this.getDebounceMs()) || 0);
      if (delay === 0) {
        this.fireDataEvent("search", query);
      } else {
        this.__debounceTimer = setTimeout(() => {
          this.__debounceTimer = null;
          this.fireDataEvent("search", query);
        }, delay);
      }
    },

    /** @protected */
    _syncClearButton() {
      if (!this.__clearBtn) return;
      const show = Boolean(this.getClearable() && this.getValue());
      this.__clearBtn.setStyle("display", show ? "inline-flex" : "none");
      ville.ui.core.Widget.scheduleFlush();
    },

    _applyValue(value) {
      const str = value != null ? String(value) : "";
      if (this.__inputEl) {
        this.__inputEl.setAttribute("value", str);
        const dom = this.__inputEl.getDomElement();
        if (dom && dom.value !== str) {
          dom.value = str;
        }
      }
      this._syncClearButton();
    },

    _applyPlaceholder(value) {
      if (this.__inputEl) {
        this.__inputEl.setAttribute("placeholder", value || "");
        ville.ui.core.Widget.scheduleFlush();
      }
    },

    _applyAriaLabel(value) {
      if (this.__inputEl) {
        this.__inputEl.setAttribute("aria-label", value || "Search");
        ville.ui.core.Widget.scheduleFlush();
      }
    },

    _applySize(value, old) {
      this._setAttribute("data-size", value || "md");
      this._syncModifierState("size", value, old);
    }
  },

  destruct() {
    this._cancelDebounce();
    this.__inputEl = null;
    this.__clearBtn = null;
  }
});

  }
  return globalThis.ville?.ui?.form?.SearchField;
})();
export default SearchField;
