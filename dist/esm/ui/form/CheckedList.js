import { ville, qx } from "../../kernel.js";
import __dep_0 from "../core/IMultiSelection.js";
import __dep_1 from "./IField.js";
import __dep_2 from "./IForm.js";
import __dep_3 from "./IModelSelection.js";
import __dep_4 from "../icon/Default.js";
import __dep_5 from "../list/List.js";

export const CheckedList = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0, __dep_1, __dep_2, __dep_3, __dep_4, __dep_5);
  if (!globalThis.ville?.ui?.form?.CheckedList) {
/**
 * Mode 3 / Path B Checkable Multi-Select List (`ville.ui.form.CheckedList` — `STRAT-WIDGET-08`, `STRAT-CORE-09`).
 *
 * Replaces Qooxdoo v7.9's `qx.ui.form.CheckedList` (which instantiated a heavyweight
 * child `qx.ui.form.CheckBox` widget per row) with a zero-leak `MDataView` listbox:
 *  - Renders pre-compiled `<template>` rows with a crisp leading checkbox indicator
 *    (`[data-slot="checkbox"]`), `aria-multiselectable="true"`, and `aria-checked="true|false"`.
 *  - Preserves 100% of Qooxdoo's `CheckedList` & `IMultiSelection` developer contract:
 *    `getChecked()`, `setChecked(itemsOrValues)`, `resetChecked()`, `changeChecked`,
 *    `selectAll()`, `addToSelection(item)`, `removeFromSelection(item)`, `getSelection()`,
 *    `setSelection(items)`, `getModelSelection()`, `setModelSelection()`, plus modern
 *    `setItems([...])`, `setModel(new ville.data.Array([...]))`, and `filterText` (`CSS.highlights`).
 */
ville.Class.define("ville.ui.form.CheckedList", {
  extend: ville.ui.list.List,
  implement: [
    ville.ui.core.IMultiSelection,
    ville.ui.form.IModelSelection,
    ville.ui.form.IField,
    ville.ui.form.IForm
  ],

  /**
   * @param {ville.data.Array|Array<Object|string|ville.ui.form.ListItem>|null} [modelOrItems=null] Optional initial observable `ville.data.Array` or items array.
   */
  construct(modelOrItems = null) {
    this._checkedItems = [];
    this._activeRowIndex = -1;
    this._syncingChecked = false;

    // @ts-ignore
    this.base(arguments, null);

    this.addClass("ville-checkedlist");
    this.setSelectionMode("additive");

    const el = this.getContentElement();
    el.setAttributes({
      role: "listbox",
      "aria-multiselectable": "true",
      tabindex: "0"
    });

    if (modelOrItems instanceof ville.data.Array) {
      this.setModel(modelOrItems);
    } else if (Array.isArray(modelOrItems)) {
      this.setItems(modelOrItems);
    }
  },

  events: {
    /** Fired whenever the checked item set changes (`CheckedList` contract). */
    changeChecked: "ville.event.type.Data"
  },

  properties: {
    /** Display a tri-state "Select all" parent checkbox header with `indeterminate` / `aria-checked="mixed"` support. */
    showSelectAll: {
      check: "Boolean",
      init: false,
      apply: "_syncSelectAllMeta",
      event: "changeShowSelectAll"
    },

    /** Label displayed on the tri-state select-all header toggle. */
    selectAllLabel: {
      check: "String",
      init: "Select all",
      apply: "_syncSelectAllMeta",
      event: "changeSelectAllLabel"
    },

    /** Accessible group heading / `aria-label` describing the checklist choices. */
    legend: {
      check: "String",
      nullable: true,
      init: null,
      apply: "_applyLegend",
      event: "changeLegend"
    }
  },

  members: {
    /** @type {ville.ui.form.ListItem[]} @protected */
    _checkedItems: null,

    /** @type {number} @protected */
    _activeRowIndex: -1,

    /** @type {boolean} @protected */
    _syncingChecked: false,

    /**
     * Renders `MDataView` rows and decorates each row with a leading `.ville-checkedlist-box`
     * checkbox indicator and `aria-checked` state.
     *
     * @override
     * @protected
     */
    _syncDataViewDom() {
      const domEl = this._ensureDomElement();
      if (!domEl) return;

      const checkedItems = this.getSelection();
      this._renderDataViewRows(domEl, {
        filterText: this.getFilterText() || "",
        selectedItems: checkedItems,
        activeIndex: this._activeRowIndex,
        showCheckmark: false,
        highlightQuery: this.getHighlightQuery() || this.getFilterText() || null
      });

      // Stamp leading visual checkbox box onto rendered option rows in the active slice
      const rows = domEl.querySelectorAll("[data-ville-index]");
      for (let i = 0; i < rows.length; i++) {
        const rowEl = /** @type {HTMLElement} */ (rows[i]);
        const isChecked = rowEl.getAttribute("data-selected") === "true";
        rowEl.setAttribute("aria-checked", isChecked ? "true" : "false");

        let box = /** @type {HTMLElement|null} */ (
          rowEl.querySelector('[data-slot="checkbox"]')
        );
        if (!box) {
          box = document.createElement("span");
          box.className = "ville-checkedlist-box";
          box.setAttribute("data-slot", "checkbox");
          box.setAttribute("aria-hidden", "true");
          rowEl.insertBefore(box, rowEl.firstChild);
        }
        box.setAttribute("data-checked", isChecked ? "true" : "false");
        box.replaceChildren();
        if (isChecked) {
          const svg = ville.ui.icon.Default.createDomElement("CHECK", {
            size: 12,
            useSprite: true
          });
          if (svg) {
            box.appendChild(svg);
          }
        }
      }

      // Render optional tri-state Select All parent header row (`aria-checked="true|mixed|false"`)
      const existingHeader = domEl.querySelector(".ville-checkedlist-selectall");
      if (this.getShowSelectAll()) {
        const state = this.getSelectAllState();
        const ariaVal = state === "checked" ? "true" : state === "indeterminate" ? "mixed" : "false";
        let hdr = /** @type {HTMLButtonElement|null} */ (existingHeader);
        if (!hdr) {
          hdr = document.createElement("button");
          hdr.type = "button";
          hdr.className = "ville-checkedlist-selectall";
          hdr.setAttribute("role", "checkbox");
          hdr.addEventListener("click", (ev) => {
            ev.stopPropagation();
            if (this.getEnabled()) this.toggleSelectAll();
          });
          domEl.insertBefore(hdr, domEl.firstChild);
        }
        hdr.setAttribute("aria-checked", ariaVal);
        hdr.setAttribute("data-state", state);
        hdr.replaceChildren();

        const hdrBox = document.createElement("span");
        hdrBox.className = "ville-checkedlist-box";
        hdrBox.setAttribute("data-checked", state === "unchecked" ? "false" : "true");
        hdrBox.setAttribute("data-indeterminate", state === "indeterminate" ? "true" : "false");
        hdrBox.setAttribute("aria-hidden", "true");
        if (state !== "unchecked") {
          const glyph = state === "indeterminate" ? "INDETERMINATE" : "CHECK";
          const svg = ville.ui.icon.Default.createDomElement(glyph, {
            size: 12,
            useSprite: true
          });
          if (svg) hdrBox.appendChild(svg);
        }
        const hdrLbl = document.createElement("span");
        hdrLbl.textContent = this.getSelectAllLabel() || "Select all";
        hdr.appendChild(hdrBox);
        hdr.appendChild(hdrLbl);
      } else if (existingHeader) {
        existingHeader.remove();
      }
    },

    /**
     * Toggles the clicked row's checked state on single click (no Ctrl/Cmd required).
     *
     * @override
     * @param {Object} e
     * @protected
     */
    _onListClick(e) {
      if (!this.getEnabled() || this.getSelectionMode() === "none") return;
      const nativeEvt =
        e && typeof e.getNativeEvent === "function" ? e.getNativeEvent() : e;
      const target = /** @type {HTMLElement|null} */ (
        nativeEvt ? nativeEvt.target : null
      );
      if (!target || typeof target.closest !== "function") return;

      const rowEl = target.closest("[data-ville-index]");
      if (!rowEl) return;

      const idx = Number(rowEl.getAttribute("data-ville-index"));
      const item = this.getItems()[idx];
      if (!item || !item.getEnabled()) return;

      this._activeRowIndex = idx;
      if (this.isSelected(item)) {
        this.removeFromSelection(item);
      } else {
        this.addToSelection(item);
      }

      this.fireDataEvent("itemClick", {
        index: idx,
        item,
        checked: this.isSelected(item),
        value: item.getEffectiveValue()
      });
    },

    /**
     * Keyboard navigation (`ArrowDown`/`ArrowUp` moves focus highlight; `Space`/`Enter` toggles check).
     *
     * @override
     * @param {Object} e
     * @protected
     */
    _onKeyDown(e) {
      if (!this.getEnabled() || this.getSelectionMode() === "none") return;
      const nativeEvt =
        e && typeof e.getNativeEvent === "function" ? e.getNativeEvent() : e;
      if (nativeEvt && (nativeEvt.isComposing || nativeEvt.keyCode === 229)) return;
      const key = typeof e.getKey === "function" ? e.getKey() : e.key;
      const items = this.getItems();
      if (items.length === 0) return;

      if (key === "ArrowDown" || key === "ArrowUp") {
        if (typeof e.preventDefault === "function") e.preventDefault();
        const dir = key === "ArrowDown" ? 1 : -1;
        let nextIdx =
          this._activeRowIndex >= 0 ? this._activeRowIndex : dir > 0 ? -1 : items.length;
        for (let step = 0; step < items.length; step++) {
          nextIdx = (nextIdx + dir + items.length) % items.length;
          if (items[nextIdx].getEnabled()) {
            this._activeRowIndex = nextIdx;
            this._syncDataViewDom();
            break;
          }
        }
      } else if (key === " " || key === "Spacebar" || key === "Enter") {
        if (typeof e.preventDefault === "function") e.preventDefault();
        const idx = this._activeRowIndex >= 0 ? this._activeRowIndex : 0;
        const item = items[idx];
        if (item && item.getEnabled()) {
          this._activeRowIndex = idx;
          if (this.isSelected(item)) {
            this.removeFromSelection(item);
          } else {
            this.addToSelection(item);
          }
        }
      }
    },

    /*
    ---------------------------------------------------------------------------
      IMultiSelection & QOOXDOO v7.9 CheckedList CONTRACT
    ---------------------------------------------------------------------------
    */

    /**
     * Returns a shallow copy of currently checked `ListItem` descriptors.
     *
     * @override
     * @returns {ville.ui.form.ListItem[]}
     */
    getSelection() {
      return this._checkedItems ? this._checkedItems.slice() : [];
    },

    /**
     * Updates the checked items, synchronizes `value` as an array of checked effective values,
     * and fires both `changeSelection` and `changeChecked`.
     *
     * @override
     * @param {Array<ville.ui.form.ListItem|string|*>} items
     */
    setSelection(items) {
      const resolved = [];
      if (Array.isArray(items)) {
        for (const candidate of items) {
          const match = this.findItem(candidate);
          if (match && !resolved.includes(match)) {
            resolved.push(match);
          }
        }
      }

      const old = this.getSelection();
      if (ville.lang.Array.equals(old, resolved)) return;

      this._checkedItems = resolved;
      if (!this._syncingChecked) {
        this._syncingChecked = true;
        try {
          this.setValue(resolved.map((it) => it.getEffectiveValue()));
        } finally {
          this._syncingChecked = false;
        }
      }

      this._syncSelectAllMeta();
      this._scheduleDataViewRender();
      this.fireDataEvent("changeSelection", resolved.slice(), old);
      this.fireDataEvent("changeChecked", resolved.slice(), old);
    },

    /**
     * Clears all checked items.
     *
     * @override
     */
    resetSelection() {
      this.setSelection([]);
    },

    /**
     * Returns `true` if `item` is currently checked.
     *
     * @override
     * @param {ville.ui.form.ListItem} item
     * @returns {boolean}
     */
    isSelected(item) {
      return Boolean(this._checkedItems && this._checkedItems.includes(item));
    },

    /**
     * Returns `true` if zero items are checked.
     *
     * @override
     * @returns {boolean}
     */
    isSelectionEmpty() {
      return !this._checkedItems || this._checkedItems.length === 0;
    },

    /**
     * Selects/checks all enabled items (`IMultiSelection` contract).
     */
    selectAll() {
      const enabledItems = this.getSelectables(false);
      this.setSelection(enabledItems);
    },

    /**
     * Computes tri-state parent selection status (`"checked"`, `"indeterminate"`, or `"unchecked"`).
     *
     * @returns {"checked"|"indeterminate"|"unchecked"}
     */
    getSelectAllState() {
      const selectables = this.getSelectables(false);
      if (selectables.length === 0) return "unchecked";
      let checkedCount = 0;
      for (const item of selectables) {
        if (this.isSelected(item)) checkedCount++;
      }
      if (checkedCount === 0) return "unchecked";
      if (checkedCount >= selectables.length) return "checked";
      return "indeterminate";
    },

    /**
     * Returns `true` when some — but not all — enabled items are checked.
     *
     * @returns {boolean}
     */
    isIndeterminate() {
      return this.getSelectAllState() === "indeterminate";
    },

    /**
     * Toggles between checking all enabled items and clearing all checked items.
     */
    toggleSelectAll() {
      if (this.getSelectAllState() === "checked") {
        this.resetSelection();
      } else {
        this.selectAll();
      }
    },

    _applyLegend(value) {
      this._setAttribute("aria-label", value || null);
      this._setAttribute("data-legend", value || null);
    },

    _syncSelectAllMeta() {
      const state = this.getSelectAllState();
      this._setAttribute("data-select-all-state", state);
      this._setAttribute("data-show-select-all", this.getShowSelectAll() ? "true" : null);
      this._scheduleDataViewRender();
    },

    /**
     * Adds `item` to the checked selection (`IMultiSelection` contract).
     *
     * @param {ville.ui.form.ListItem|string|*} item
     */
    addToSelection(item) {
      const match = this.findItem(item);
      if (!match || !match.getEnabled()) return;
      const current = this.getSelection();
      if (!current.includes(match)) {
        current.push(match);
        this.setSelection(current);
      }
    },

    /**
     * Removes `item` from the checked selection (`IMultiSelection` contract).
     *
     * @param {ville.ui.form.ListItem|string|*} item
     */
    removeFromSelection(item) {
      const match = this.findItem(item);
      if (!match) return;
      const current = this.getSelection();
      const idx = current.indexOf(match);
      if (idx !== -1) {
        current.splice(idx, 1);
        this.setSelection(current);
      }
    },

    /**
     * Returns all currently checked `ListItem` descriptors (`CheckedList` contract).
     *
     * @returns {ville.ui.form.ListItem[]}
     */
    getChecked() {
      return this.getSelection();
    },

    /**
     * Sets the checked items from an array of `ListItem`s, values, or labels (`CheckedList` contract).
     *
     * @param {Array<ville.ui.form.ListItem|string|*>} checkedItems
     */
    setChecked(checkedItems) {
      this.setSelection(Array.isArray(checkedItems) ? checkedItems : []);
    },

    /**
     * Unchecks all items (`CheckedList` contract).
     */
    resetChecked() {
      this.resetSelection();
    },

    /**
     * Returns the array of checked effective values.
     *
     * @returns {Array<*>}
     */
    getCheckedValues() {
      return this.getSelection().map((it) => it.getEffectiveValue());
    },

    /**
     * Synchronizes `value` (`Array` of values or single value) to checked items.
     *
     * @override
     * @param {*} value
     * @protected
     */
    _applyValue(value) {
      if (this._syncingChecked) return;
      this._syncingChecked = true;
      try {
        if (value === null || value === undefined) {
          this.setSelection([]);
        } else if (Array.isArray(value)) {
          this.setSelection(value);
        } else {
          this.setSelection([value]);
        }
      } finally {
        this._syncingChecked = false;
      }
    }
  },

  destruct() {
    this._checkedItems = null;
  }
});

  }
  return globalThis.ville?.ui?.form?.CheckedList;
})();
export default CheckedList;
