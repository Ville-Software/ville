import { ville, qx } from "../../kernel.js";
import __dep_0 from "../../html/Element.js";
import __dep_1 from "../../html/Input.js";
import __dep_2 from "../../html/Text.js";
import __dep_3 from "../core/Widget.js";
import __dep_4 from "./IField.js";
import __dep_5 from "./IForm.js";
import __dep_6 from "./MForm.js";
import __dep_7 from "../icon/Default.js";

export const TreeSelect = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0, __dep_1, __dep_2, __dep_3, __dep_4, __dep_5, __dep_6, __dep_7);
  if (!globalThis.ville?.ui?.form?.TreeSelect) {
/**
 * Path B Hierarchical Dropdown Tree Selector (`ville.ui.form.TreeSelect` — v1.1 Sprint 3, `WAP-01`).
 *
 * Pairs a combobox trigger (`role="combobox"`, `aria-haspopup="tree"`) with a Top-Layer
 * native Popover (`popover="auto"`) hosting an optional search filter and an accessible
 * `<ul role="tree">` with expandable branches, single or `multiple` selection, optional
 * full-path display (`"Engineering / Frontend"`), and `Form`/`IForm` integration.
 *
 * @example
 * const dept = new ville.ui.form.TreeSelect([
 *   { value: "eng", label: "Engineering", children: [
 *     { value: "fe", label: "Frontend" },
 *     { value: "be", label: "Backend" }
 *   ]}
 * ], { showPath: true, searchable: true });
 */
ville.Class.define("ville.ui.form.TreeSelect", {
  extend: ville.ui.core.Widget,
  include: [ville.ui.form.MForm],
  implement: [ville.ui.form.IField, ville.ui.form.IForm],

  statics: {
    /** @type {number} @private */
    __nextId: 1
  },

  /**
   * @param {Array<{value:string, label:string, children?:Array<Object>, disabled?:boolean}>|null} [data=null]
   * @param {Object|null} [options=null] Optional `{ value, multiple, searchable, placeholder, showPath, clearable, expandedValues }`.
   */
  construct(data = null, options = null) {
    // @ts-ignore
    this.base(arguments);

    this.__popId = `ville-treeselect-pop-${ville.ui.form.TreeSelect.__nextId++}`;
    this.__filterQuery = "";
    this.__expandedSet = new Set();

    const rootEl = this.getContentElement();

    const triggerBtn = new ville.html.Element("button", null, {
      type: "button",
      role: "combobox",
      class: "ville-treeselect-trigger",
      popovertarget: this.__popId,
      "aria-haspopup": "tree",
      "aria-expanded": "false",
      "aria-controls": this.__popId
    });
    const triggerTextWrap = new ville.html.Element("span", null, {
      class: "ville-treeselect-value"
    });
    const triggerText = new ville.html.Text("Select...");
    triggerTextWrap.add(triggerText);

    const chevronWrap = new ville.html.Element("span", null, {
      class: "ville-treeselect-chevron",
      "aria-hidden": "true"
    });
    if (ville.ui.icon && ville.ui.icon.Default) {
      chevronWrap.add(
        ville.ui.icon.Default.createElement("CHEVRON_DOWN", { size: 14, useSprite: true }) ||
          new ville.html.Text("▾")
      );
    } else {
      chevronWrap.add(new ville.html.Text("▾"));
    }

    triggerBtn.add(triggerTextWrap);
    triggerBtn.add(chevronWrap);

    const popEl = new ville.html.Element("div", null, {
      id: this.__popId,
      class: "ville-treeselect-popover",
      popover: "auto"
    });
    popEl.addListener("toggle", (e) => {
      const nativeEv = typeof e.getNativeEvent === "function" ? e.getNativeEvent() : e;
      const open = Boolean(nativeEv && nativeEv.newState === "open");
      triggerBtn.setAttribute("aria-expanded", open ? "true" : "false");
    });

    const searchWrap = new ville.html.Element("div", null, {
      class: "ville-treeselect-search"
    });
    const searchInput = new ville.html.Input("search");
    searchInput.addClass("ville-treeselect-search-input");
    searchInput.setAttribute("placeholder", "Filter nodes...");
    searchInput.setAttribute("aria-label", "Filter tree options");
    searchInput.addListener("input", () => {
      const dom = searchInput.getDomElement();
      const q = dom && "value" in dom ? String(dom.value || "") : String(searchInput.getValue() || "");
      this.filterTree(q);
    });
    searchWrap.add(searchInput);

    const treeEl = new ville.html.Element("ul", null, {
      class: "ville-treeselect-tree",
      role: "tree"
    });

    popEl.add(searchWrap);
    popEl.add(treeEl);

    rootEl.add(triggerBtn);
    rootEl.add(popEl);

    this.__triggerBtn = triggerBtn;
    this.__triggerText = triggerText;
    this.__popEl = popEl;
    this.__searchWrap = searchWrap;
    this.__searchInput = searchInput;
    this.__treeEl = treeEl;

    this.initMultiple();
    this.initSearchable();
    this.initPlaceholder();
    this.initShowPath();
    this.initClearable();

    const opts = options && typeof options === "object" ? options : {};
    if (typeof opts.multiple === "boolean") this.setMultiple(opts.multiple);
    if (typeof opts.searchable === "boolean") this.setSearchable(opts.searchable);
    if (opts.placeholder != null) this.setPlaceholder(String(opts.placeholder));
    if (typeof opts.showPath === "boolean") this.setShowPath(opts.showPath);
    if (typeof opts.clearable === "boolean") this.setClearable(opts.clearable);
    if (Array.isArray(opts.expandedValues)) {
      for (const v of opts.expandedValues) this.__expandedSet.add(String(v));
    }
    if (opts.value !== undefined) this.setValue(opts.value);

    if (Array.isArray(data)) {
      this.setData(data);
    } else {
      this._syncTriggerText();
    }
  },

  properties: {
    appearance: {
      refine: true,
      init: "treeselect"
    },

    /** Hierarchical tree nodes (`[{ value, label, children?, disabled? }]`). */
    data: {
      check: "Array",
      nullable: true,
      init: null,
      apply: "_rebuildTree",
      event: "changeData"
    },

    /** Selected node value (`string | null` in single mode, `string[]` in `multiple: true` mode). */
    value: {
      nullable: true,
      init: null,
      apply: "_onValueChanged",
      event: "changeValue"
    },

    /** Allow selecting multiple tree nodes (`aria-multiselectable="true"`). */
    multiple: {
      check: "Boolean",
      init: false,
      apply: "_applyMultiple",
      event: "changeMultiple"
    },

    /** Show built-in search filter inside the tree popover. */
    searchable: {
      check: "Boolean",
      init: true,
      apply: "_applySearchable",
      event: "changeSearchable"
    },

    /** Placeholder displayed in trigger when nothing is selected. */
    placeholder: {
      check: "String",
      init: "Select...",
      apply: "_syncTriggerText"
    },

    /** Display full ancestor breadcrumb path (e.g. `"Engineering / Frontend"`) in trigger. */
    showPath: {
      check: "Boolean",
      init: false,
      apply: "_syncTriggerText",
      event: "changeShowPath"
    },

    /** Allow clearing selection via `clear()`. */
    clearable: {
      check: "Boolean",
      init: true
    },

    /** Optional form field `name`. */
    name: {
      check: "String",
      nullable: true,
      init: null
    }
  },

  members: {
    /** @type {string} @private */
    __popId: "",
    /** @type {string} @private */
    __filterQuery: "",
    /** @type {Set<string>} @private */
    __expandedSet: null,
    /** @type {ville.html.Element|null} @private */
    __triggerBtn: null,
    /** @type {ville.html.Text|null} @private */
    __triggerText: null,
    /** @type {ville.html.Element|null} @private */
    __popEl: null,
    /** @type {ville.html.Element|null} @private */
    __searchWrap: null,
    /** @type {ville.html.Input|null} @private */
    __searchInput: null,
    /** @type {ville.html.Element|null} @private */
    __treeEl: null,

    /**
     * Returns `<div class="ville-treeselect">`.
     *
     * @returns {ville.html.Element}
     * @override
     */
    _createContentElement() {
      return new ville.html.Element("div", null, {
        class: "ville-treeselect"
      });
    },

    /** Toggle expand/collapse state for a branch node by `value`. */
    toggleExpand(val) {
      const key = String(val);
      if (this.__expandedSet.has(key)) this.__expandedSet.delete(key);
      else this.__expandedSet.add(key);
      this._rebuildTree();
      return this;
    },

    /** Expand every branch node in the tree. */
    expandAll() {
      const walk = (nodes) => {
        if (!Array.isArray(nodes)) return;
        for (const n of nodes) {
          if (n && Array.isArray(n.children) && n.children.length > 0) {
            this.__expandedSet.add(String(n.value));
            walk(n.children);
          }
        }
      };
      walk(this.getData());
      this._rebuildTree();
      return this;
    },

    /** Collapse all branch nodes. */
    collapseAll() {
      this.__expandedSet.clear();
      this._rebuildTree();
      return this;
    },

    /** Filter visible tree branches by substring query (retaining matching ancestor paths). */
    filterTree(query) {
      this.__filterQuery = String(query == null ? "" : query).trim().toLowerCase();
      this._rebuildTree();
      return this;
    },

    /** Select or toggle a node by its `value`. */
    selectValue(val) {
      if (this.getMultiple()) {
        const cur = Array.isArray(this.getValue()) ? this.getValue().slice() : [];
        const idx = cur.indexOf(val);
        if (idx !== -1) cur.splice(idx, 1);
        else cur.push(val);
        this.setValue(cur);
      } else {
        this.setValue(val);
        const popDom = this.__popEl ? this.__popEl.getDomElement() : null;
        if (popDom && typeof popDom.hidePopover === "function") {
          try {
            popDom.hidePopover();
          } catch (_) {}
        }
      }
      return this;
    },

    /** Clear selection. */
    clear() {
      this.setValue(this.getMultiple() ? [] : null);
      return this;
    },

    /**
     * Returns matched `{ node, path }` objects for all selected values.
     *
     * @returns {Array<{node:Object, path:string[]}>}
     */
    getSelectedNodes() {
      const rawVal = this.getValue();
      const targetSet = new Set(
        this.getMultiple()
          ? Array.isArray(rawVal) ? rawVal.map(String) : []
          : rawVal != null ? [String(rawVal)] : []
      );
      if (targetSet.size === 0) return [];
      const found = [];
      const walk = (nodes, ancestors) => {
        if (!Array.isArray(nodes)) return;
        for (const n of nodes) {
          if (!n) continue;
          const nextPath = ancestors.concat([String(n.label != null ? n.label : n.value)]);
          if (targetSet.has(String(n.value))) {
            found.push({ node: n, path: nextPath });
          }
          if (Array.isArray(n.children)) {
            walk(n.children, nextPath);
          }
        }
      };
      walk(this.getData(), []);
      return found;
    },

    /** @returns {string} Display label shown in the trigger button. */
    getDisplayText() {
      const selected = this.getSelectedNodes();
      if (selected.length === 0) return this.getPlaceholder() || "Select...";
      const usePath = this.getShowPath();
      const labels = selected.map((s) => (usePath ? s.path.join(" / ") : String(s.node.label || s.node.value)));
      return labels.join(", ");
    },

    _isSelected(val) {
      const cur = this.getValue();
      if (this.getMultiple()) {
        return Array.isArray(cur) && cur.map(String).includes(String(val));
      }
      return cur != null && String(cur) === String(val);
    },

    _applyMultiple(value) {
      if (this.__treeEl) {
        this.__treeEl.setAttribute("aria-multiselectable", value ? "true" : null);
      }
      this._rebuildTree();
    },

    _applySearchable(value) {
      if (this.__searchWrap) {
        this.__searchWrap.setStyle("display", value ? "" : "none");
      }
    },

    _onValueChanged() {
      this._syncTriggerText();
      this._rebuildTree();
    },

    _syncTriggerText() {
      if (!this.__triggerText || !this.__triggerBtn) return;
      const selected = this.getSelectedNodes();
      const text = this.getDisplayText();
      this.__triggerText.setText(text);
      this.__triggerBtn.setAttribute("data-empty", selected.length === 0 ? "true" : null);
      ville.ui.core.Widget.scheduleFlush();
    },

    _filterNodes(nodes, query) {
      if (!Array.isArray(nodes)) return [];
      if (!query) return nodes;
      const out = [];
      for (const n of nodes) {
        if (!n) continue;
        const label = String(n.label != null ? n.label : n.value).toLowerCase();
        const filteredChildren = this._filterNodes(n.children || [], query);
        if (label.includes(query) || filteredChildren.length > 0) {
          out.push(
            filteredChildren.length > 0
              ? Object.assign({}, n, { children: filteredChildren })
              : n
          );
        }
      }
      return out;
    },

    _rebuildTree() {
      if (!this.__treeEl) return;
      this.__treeEl.removeAll();

      const data = this._filterNodes(this.getData() || [], this.__filterQuery);
      const buildBranch = (nodes, containerEl, depth) => {
        for (const node of nodes) {
          if (!node) continue;
          const hasChildren = Array.isArray(node.children) && node.children.length > 0;
          const isExpanded =
            hasChildren && (Boolean(this.__filterQuery) || this.__expandedSet.has(String(node.value)));
          const isSelected = this._isSelected(node.value);

          const liAttrs = {
            class: "ville-treeselect-node",
            role: "treeitem",
            "aria-selected": isSelected ? "true" : "false",
            "data-depth": String(depth)
          };
          if (hasChildren) {
            liAttrs["aria-expanded"] = isExpanded ? "true" : "false";
          }
          const li = new ville.html.Element("li", null, liAttrs);

          const rowEl = new ville.html.Element("div", null, {
            class: "ville-treeselect-row",
            "data-selected": isSelected ? "true" : null
          });
          rowEl.setStyle("--ville-tree-depth", String(depth));

          if (hasChildren) {
            const toggleBtn = new ville.html.Element("button", null, {
              type: "button",
              class: "ville-treeselect-toggle",
              "aria-label": `${isExpanded ? "Collapse" : "Expand"} ${node.label || node.value}`
            });
            if (ville.ui.icon && ville.ui.icon.Default) {
              toggleBtn.add(
                ville.ui.icon.Default.createElement(
                  isExpanded ? "CHEVRON_DOWN" : "CHEVRON_RIGHT",
                  { size: 12, useSprite: true }
                ) || new ville.html.Text(isExpanded ? "▾" : "▸")
              );
            } else {
              toggleBtn.add(new ville.html.Text(isExpanded ? "▾" : "▸"));
            }
            toggleBtn.addListener("click", (e) => {
              if (typeof e.stopPropagation === "function") e.stopPropagation();
              this.toggleExpand(node.value);
            });
            rowEl.add(toggleBtn);
          } else {
            const spacer = new ville.html.Element("span", null, {
              class: "ville-treeselect-leaf-spacer",
              "aria-hidden": "true"
            });
            rowEl.add(spacer);
          }

          const optBtnAttrs = {
            type: "button",
            class: "ville-treeselect-option"
          };
          if (node.disabled) optBtnAttrs.disabled = true;

          const optBtn = new ville.html.Element("button", null, optBtnAttrs);
          optBtn.add(new ville.html.Text(String(node.label != null ? node.label : node.value)));
          if (isSelected) {
            const checkMark = new ville.html.Element("span", null, {
              class: "ville-treeselect-check",
              "aria-hidden": "true"
            });
            checkMark.add(new ville.html.Text("✓"));
            optBtn.add(checkMark);
          }
          optBtn.addListener("click", () => {
            if (!node.disabled && this.isEnabled()) {
              this.selectValue(node.value);
            }
          });
          rowEl.add(optBtn);
          li.add(rowEl);

          if (hasChildren && isExpanded) {
            const subUl = new ville.html.Element("ul", null, {
              class: "ville-treeselect-group",
              role: "group"
            });
            buildBranch(node.children, subUl, depth + 1);
            li.add(subUl);
          }

          containerEl.add(li);
        }
      };

      buildBranch(data, this.__treeEl, 0);
      this._syncTriggerText();
      ville.ui.core.Widget.scheduleFlush();
    }
  },

  destruct() {
    this.__expandedSet = null;
    this.__triggerBtn = null;
    this.__triggerText = null;
    this.__popEl = null;
    this.__searchWrap = null;
    this.__searchInput = null;
    this.__treeEl = null;
  }
});

  }
  return globalThis.ville?.ui?.form?.TreeSelect;
})();
export default TreeSelect;
