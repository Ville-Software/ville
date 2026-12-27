import { ville, qx } from "../../kernel.js";
import __dep_0 from "../../html/Element.js";
import __dep_1 from "../core/IMultiSelection.js";
import __dep_2 from "../core/ISingleSelection.js";
import __dep_3 from "../core/MDataView.js";
import __dep_4 from "../core/Widget.js";
import __dep_5 from "../icon/Default.js";
import __dep_6 from "../theme/manager/Meta.js";
import __dep_7 from "./TreeFile.js";
import __dep_8 from "./TreeFolder.js";

export const Tree = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0, __dep_1, __dep_2, __dep_3, __dep_4, __dep_5, __dep_6, __dep_7, __dep_8);
  if (!globalThis.ville?.ui?.tree?.Tree) {
/**
 * Ville UI's `QxLayout`-Style Take on `qx.ui.tree.Tree` (`ville.ui.tree.Tree` — `STRAT-WIDGET-08`, `STRAT-CORE-09`).
 *
 * Combines pure semantic HTML5 `<ul role="tree">` / `<li role="treeitem">` / `<ul role="group">`
 * markup (mapped 1:1 to Mantine's `Tree.css` `.m_f698e191`, `.m_f6970eb1`, `.m_dc283425`, `.m_75f3ecf`
 * and Layer 1 mechanics for Obsidian & shadcn) with **both** API styles:
 *  1. **Modern Data-Driven Tree API**:
 *     `tree.setItems([{ label: "source", open: true, children: [{ label: "Application.js", value: "app" }] }])`
 *  2. **Classic Qooxdoo `QxTree` API**:
 *     `const root = new ville.ui.tree.TreeFolder("Root"); root.setOpen(true); root.add(new ville.ui.tree.TreeFile("App.js")); tree.setRoot(root);`
 *
 * Zero child `Widget` instances are allocated per tree node: icons use deduplicated
 * `<svg><use href="#..."></use></svg>` sprites, and all expand/collapse + selection
 * interactions run through a single delegated root `"click"` and `"keydown"` listener!
 */
ville.Class.define("ville.ui.tree.Tree", {
  extend: ville.ui.core.Widget,
  implement: [ville.ui.core.ISingleSelection, ville.ui.core.IMultiSelection],

  /**
   * @param {ville.ui.tree.TreeFolder|Array<Object>|null} [rootOrItems=null] Optional initial root folder or items array.
   */
  construct(rootOrItems = null) {
    // @ts-ignore
    this.base(arguments);

    this.__nodeByHash = new Map();
    this.__selectedNodes = [];
    this.__anchorNode = null;

    const el = this.getContentElement();
    el.setAttributes({
      role: "tree",
      "data-tree-root": "true",
      tabindex: "0"
    });
    el.addListener("click", this._onTreeClick, this);
    el.addListener("keydown", this._onKeyDown, this);

    if (rootOrItems instanceof ville.ui.tree.TreeFolder) {
      this.setRoot(rootOrItems);
    } else if (Array.isArray(rootOrItems)) {
      this.setItems(rootOrItems);
    }
  },

  events: {
    /** Fired when the selected tree node changes. Data: `{ville.ui.tree.TreeFolder[]}` */
    changeSelection: "ville.event.type.Data",

    /** Fired when a node is clicked or toggled. Data: `{ node, value, open }` */
    nodeClick: "ville.event.type.Data"
  },

  properties: {
    appearance: {
      refine: true,
      init: "tree"
    },

    /** Root `ville.ui.tree.TreeFolder` node (`qx.ui.tree.Tree` contract). */
    root: {
      check: "ville.ui.tree.TreeFolder",
      nullable: true,
      init: null,
      apply: "_applyRoot",
      event: "changeRoot"
    },

    /** Whether the root folder node itself is hidden (showing its top-level children directly). */
    hideRoot: {
      check: "Boolean",
      init: false,
      apply: "_scheduleTreeRender"
    },

    /** Whether vertical/horizontal indentation guide lines are drawn (`data-with-lines`). */
    withLines: {
      check: "Boolean",
      init: true,
      apply: "_scheduleTreeRender"
    },

    /** Currently selected node's effective value string. */
    value: {
      nullable: true,
      init: null,
      event: "changeValue"
    },

    /** Selection mode (`"single"`, `"multi"`, `"additive"`, `"one"`). */
    selectionMode: {
      check: ["single", "multi", "additive", "one"],
      init: "single",
      apply: "_applySelectionMode",
      event: "changeSelectionMode"
    },

    /** Live search substring highlighted across visible tree labels via `CSS.highlights`. */
    highlightQuery: {
      check: "String",
      nullable: true,
      init: null,
      apply: "_applyHighlightQuery"
    }
  },

  members: {
    /** @type {Map<string, ville.ui.tree.TreeFolder>} @private */
    __nodeByHash: null,

    /** @type {ville.ui.tree.TreeFolder[]} @private */
    __selectedNodes: null,

    /** @type {ville.ui.tree.TreeFolder|null} @private */
    __anchorNode: null,

    /** @type {boolean} @private */
    __renderScheduled: false,

    /** @type {*} @private */
    __rootListenerId: null,

    /**
     * @override
     * @returns {ville.html.Element}
     * @protected
     */
    _createContentElement() {
      return new ville.html.Element("ul");
    },

    /**
     * Populates the tree from a plain nested array of `{ label, value, icon, open, children: [...] }` objects.
     *
     * @param {Array<Object>} items
     * @returns {this}
     */
    setItems(items) {
      const virtualRoot = new ville.ui.tree.TreeFolder("Root");
      virtualRoot.setOpen(true);

      const buildNode = (raw) => {
        const hasChildren = Array.isArray(raw.children) && raw.children.length > 0;
        const isFolder = raw.isFolder !== undefined ? Boolean(raw.isFolder) : hasChildren;
        const node = isFolder
          ? new ville.ui.tree.TreeFolder(
              raw.label || raw.text || "",
              raw.icon || "FOLDER",
              raw.model !== undefined ? raw.model : raw.value
            )
          : new ville.ui.tree.TreeFile(
              raw.label || raw.text || "",
              raw.icon || "FILE",
              raw.model !== undefined ? raw.model : raw.value
            );
        if (raw.value !== undefined && raw.value !== null) {
          node.setValue(String(raw.value));
        }
        if (raw.open || raw.opened) {
          node.setOpen(true);
        }
        if (hasChildren) {
          for (const childRaw of raw.children) {
            node.add(buildNode(childRaw));
          }
        }
        return node;
      };

      if (Array.isArray(items)) {
        for (const item of items) {
          virtualRoot.add(buildNode(item));
        }
      }

      this.setHideRoot(true);
      this.setRoot(virtualRoot);
      return this;
    },

    /**
     * Expands all folder nodes in the tree.
     */
    expandAll() {
      this._walkNodes(this.getRoot(), (n) => {
        if (n.isFolder()) n.setOpen(true);
      });
    },

    /**
     * Collapses all folder nodes in the tree (except a hidden root).
     */
    collapseAll() {
      const root = this.getRoot();
      this._walkNodes(root, (n) => {
        if (n === root && this.getHideRoot()) return;
        if (n.isFolder()) n.setOpen(false);
      });
    },

    _walkNodes(node, cb) {
      if (!node) return;
      cb(node);
      for (const child of node.getChildren()) {
        this._walkNodes(child, cb);
      }
    },

    _applyRoot(value, old) {
      if (old && this.__rootListenerId) {
        old.removeListenerById(this.__rootListenerId);
        this.__rootListenerId = null;
      }
      if (value) {
        this.__rootListenerId = value.addListener(
          "changeNode",
          this._scheduleTreeRender,
          this
        );
      }
      this._scheduleTreeRender();
    },

    _scheduleTreeRender() {
      if (this.__renderScheduled) return;
      this.__renderScheduled = true;
      queueMicrotask(() => {
        this.__renderScheduled = false;
        if (!this.isDisposed()) {
          this._renderTreeDom();
        }
      });
    },

    _renderTreeDom() {
      const root = this.getRoot();
      this.__nodeByHash.clear();
      this._setAttribute("data-with-lines", this.getWithLines() ? "true" : null);

      if (!root) {
        this.getContentElement().setAttribute("html", "");
        ville.ui.core.Widget.scheduleFlush();
        return;
      }

      const escape = (str) =>
        String(str ?? "")
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;")
          .replace(/"/g, "&quot;");

      const activeVendor =
        ville.ui.theme.manager.Meta.getInstance().getVendorTheme() ||
        ville.core.Environment.get("ville.cssEngine") ||
        "ville";
      const isMantine = activeVendor === "mantine";
      const subtreeCls = isMantine
        ? "m_75f3ecf mantine-Tree-subtree ville-tree-subtree"
        : "ville-tree-subtree";
      const nodeCls = isMantine
        ? "m_f6970eb1 mantine-Tree-node ville-tree-node"
        : "ville-tree-node";
      const labelCls = isMantine
        ? "m_dc283425 mantine-Tree-label ville-tree-label"
        : "ville-tree-label";

      const renderNodeHtml = (node, level) => {
        const hash = node.toHashCode();
        this.__nodeByHash.set(hash, node);

        const isFolder = node.isFolder();
        const isOpen = isFolder && node.getOpen();
        const isSelected = this.__selectedNodes.includes(node);
        const children = node.getChildren();

        const chevronGlyphKey = isFolder
          ? children.length > 0
            ? isOpen
              ? "CHEVRON_DOWN"
              : "CHEVRON_RIGHT"
            : null
          : null;
        const chevronGlyph =
          chevronGlyphKey && ville.ui.icon.Default.GLYPHS
            ? ville.ui.icon.Default.GLYPHS[chevronGlyphKey]
            : null;
        const chevronHtml = chevronGlyph
          ? `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="${
              chevronGlyph.viewBox || "0 0 15 15"
            }" fill="${chevronGlyph.fill || "none"}" stroke="${
              chevronGlyph.stroke || "none"
            }" aria-hidden="true">${chevronGlyph.markup || ""}</svg>`
          : "";

        const iconGlyph = isFolder
          ? isOpen
            ? node.getIconOpened() || "FOLDER_OPEN"
            : node.getIcon() || "FOLDER"
          : node.getIcon() || "FILE";
        const glyphObj =
          ville.ui.icon.Default.GLYPHS && ville.ui.icon.Default.GLYPHS[iconGlyph];
        const iconSvgHtml = glyphObj
          ? `<svg xmlns="http://www.w3.org/2000/svg" class="ville-tree-icon" width="15" height="15" viewBox="${
              glyphObj.viewBox || "0 0 24 24"
            }" fill="${glyphObj.fill || "none"}" stroke="${
              glyphObj.stroke || "currentColor"
            }" stroke-width="${glyphObj.strokeWidth || "2"}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex-shrink:0;">${
              glyphObj.markup || glyphObj.inner || ""
            }</svg>`
          : "";

        const ariaExpanded = isFolder
          ? ` aria-expanded="${isOpen ? "true" : "false"}"`
          : "";
        const selAttr = isSelected ? ' data-selected="true"' : "";

        let subtreeHtml = "";
        if (isFolder && isOpen && children.length > 0) {
          const childParts = [];
          for (let i = 0; i < children.length; i++) {
            childParts.push(renderNodeHtml(children[i], level + 1));
          }
          subtreeHtml = `<ul role="group" class="${subtreeCls}">${childParts.join(
            ""
          )}</ul>`;
        }

        return (
          `<li role="treeitem" class="${nodeCls}" data-node-hash="${hash}" data-level="${level}" aria-selected="${
            isSelected ? "true" : "false"
          }"${ariaExpanded} style="--label-offset:calc(${level - 1} * 1.25rem);">` +
            `<div class="${labelCls}"${selAttr}>` +
              `<span class="ville-tree-chevron" aria-hidden="true">${chevronHtml}</span>` +
              iconSvgHtml +
              `<span class="ville-tree-text">${escape(node.getLabel())}</span>` +
            `</div>` +
            subtreeHtml +
          `</li>`
        );
      };

      const topNodes = this.getHideRoot() ? root.getChildren() : [root];
      const htmlParts = [];
      for (let i = 0; i < topNodes.length; i++) {
        htmlParts.push(renderNodeHtml(topNodes[i], 1));
      }

      this.getContentElement().setAttribute("html", htmlParts.join(""));
      ville.ui.core.Widget.scheduleFlush();

      if (this.getHighlightQuery()) {
        queueMicrotask(() => {
          if (!this.isDisposed()) {
            const domEl = this.getContentElement().getDomElement();
            ville.ui.core.MDataView.applyCssHighlight(
              domEl,
              this.getHighlightQuery()
            );
          }
        });
      }
    },

    _applyHighlightQuery(value) {
      const domEl = this.getContentElement().getDomElement();
      ville.ui.core.MDataView.applyCssHighlight(domEl, value);
    },

    _applySelectionMode(value) {
      const isMulti = value === "multi" || value === "additive";
      this.getContentElement().setAttribute(
        "aria-multiselectable",
        isMulti ? "true" : null
      );
      if (!isMulti && this.__selectedNodes && this.__selectedNodes.length > 1) {
        this.setSelection([this.__selectedNodes[0]]);
      }
      ville.ui.core.Widget.scheduleFlush();
    },

    _onTreeClick(e) {
      if (!this.getEnabled()) return;
      const nativeEvt = e && typeof e.getNativeEvent === "function" ? e.getNativeEvent() : e;
      const target = /** @type {HTMLElement|null} */ (nativeEvt ? nativeEvt.target : null);
      if (!target || typeof target.closest !== "function") return;

      const labelEl = target.closest(".ville-tree-label");
      const liEl = labelEl ? labelEl.closest("li[data-node-hash]") : target.closest("li[data-node-hash]");
      if (!liEl) return;

      const hash = liEl.getAttribute("data-node-hash");
      const node = this.__nodeByHash.get(hash);
      if (!node) return;

      const mode = this.getSelectionMode();
      const isMulti = mode === "multi" || mode === "additive";

      if (node.isFolder() && node.hasChildren() && !nativeEvt.shiftKey && !nativeEvt.ctrlKey && !nativeEvt.metaKey) {
        node.setOpen(!node.getOpen());
      }

      if (isMulti && nativeEvt.shiftKey && this.__anchorNode) {
        const visibleNodes = Array.from(this.__nodeByHash.values());
        const startIdx = visibleNodes.indexOf(this.__anchorNode);
        const endIdx = visibleNodes.indexOf(node);
        if (startIdx !== -1 && endIdx !== -1) {
          const lo = Math.min(startIdx, endIdx);
          const hi = Math.max(startIdx, endIdx);
          this.setSelection(visibleNodes.slice(lo, hi + 1));
        } else {
          this.__anchorNode = node;
          this.setSelection([node]);
        }
      } else if (mode === "additive" || (mode === "multi" && (nativeEvt.metaKey || nativeEvt.ctrlKey))) {
        this.__anchorNode = node;
        if (this.isSelected(node)) {
          this.removeFromSelection(node);
        } else {
          this.addToSelection(node);
        }
      } else {
        this.__anchorNode = node;
        this.setSelection([node]);
      }

      this.fireDataEvent("nodeClick", {
        node,
        value: node.getEffectiveValue(),
        open: node.getOpen()
      });
    },

    _onKeyDown(e) {
      if (!this.getEnabled()) return;
      const nativeEvt = e && typeof e.getNativeEvent === "function" ? e.getNativeEvent() : e;
      if (nativeEvt && (nativeEvt.isComposing || nativeEvt.keyCode === 229)) return;

      const key = typeof e.getKey === "function" ? e.getKey() : e.key;
      const visibleNodes = Array.from(this.__nodeByHash.values());
      if (visibleNodes.length === 0) return;

      const node =
        (this.__anchorNode && visibleNodes.includes(this.__anchorNode)
          ? this.__anchorNode
          : null) ||
        this.__selectedNodes[0] ||
        visibleNodes[0];

      if (key === "ArrowRight" && node.isFolder()) {
        if (typeof e.preventDefault === "function") e.preventDefault();
        if (!node.getOpen()) {
          node.setOpen(true);
        } else if (node.hasChildren()) {
          const firstChild = node.getChildren()[0];
          this.__anchorNode = firstChild;
          this.setSelection([firstChild]);
        }
      } else if (key === "ArrowLeft" && node.isFolder() && node.getOpen()) {
        if (typeof e.preventDefault === "function") e.preventDefault();
        node.setOpen(false);
      } else if (key === "ArrowDown" || key === "ArrowUp") {
        if (typeof e.preventDefault === "function") e.preventDefault();
        const idx = visibleNodes.indexOf(node);
        const nextIdx =
          key === "ArrowDown"
            ? Math.min(visibleNodes.length - 1, idx + 1)
            : Math.max(0, idx - 1);
        if (visibleNodes[nextIdx]) {
          this.__anchorNode = visibleNodes[nextIdx];
          this.setSelection([visibleNodes[nextIdx]]);
        }
      } else if (key === "Home") {
        if (typeof e.preventDefault === "function") e.preventDefault();
        this.__anchorNode = visibleNodes[0];
        this.setSelection([visibleNodes[0]]);
      } else if (key === "End") {
        if (typeof e.preventDefault === "function") e.preventDefault();
        const last = visibleNodes[visibleNodes.length - 1];
        this.__anchorNode = last;
        this.setSelection([last]);
      } else if (key === "Enter") {
        if (typeof e.preventDefault === "function") e.preventDefault();
        if (node.isFolder() && node.hasChildren()) {
          node.setOpen(!node.getOpen());
        }
        this.fireDataEvent("nodeClick", {
          node,
          value: node.getEffectiveValue(),
          open: node.getOpen()
        });
      } else if (key === " " || key === "Spacebar") {
        if (typeof e.preventDefault === "function") e.preventDefault();
        const mode = this.getSelectionMode();
        if (mode === "multi" || mode === "additive") {
          if (this.isSelected(node)) {
            this.removeFromSelection(node);
          } else {
            this.addToSelection(node);
          }
        } else {
          this.__anchorNode = node;
          this.setSelection([node]);
        }
        this.fireDataEvent("nodeClick", {
          node,
          value: node.getEffectiveValue(),
          open: node.getOpen()
        });
      }
    },

    // ------------------------------------------------------------------------
    // ISingleSelection & IMultiSelection Implementation
    // ------------------------------------------------------------------------

    getSelection() {
      return this.__selectedNodes ? this.__selectedNodes.slice() : [];
    },

    setSelection(items) {
      const resolved = [];
      if (Array.isArray(items)) {
        for (const item of items) {
          if (item && !resolved.includes(item)) {
            resolved.push(item);
          }
        }
      }

      const mode = this.getSelectionMode();
      const finalList =
        mode === "multi" || mode === "additive" ? resolved : resolved.slice(0, 1);

      const old = this.__selectedNodes ? this.__selectedNodes.slice() : [];
      if (ville.lang.Array.equals(old, finalList)) return;

      this.__selectedNodes = finalList;
      const first = finalList[0] || null;
      this.setValue(first ? first.getEffectiveValue() : null);
      this._scheduleTreeRender();
      this.fireDataEvent("changeSelection", finalList.slice(), old);
    },

    resetSelection() {
      this.setSelection([]);
    },

    isSelected(item) {
      return Boolean(this.__selectedNodes && this.__selectedNodes.includes(item));
    },

    isSelectionEmpty() {
      return !this.__selectedNodes || this.__selectedNodes.length === 0;
    },

    getSelectables() {
      return Array.from(this.__nodeByHash.values());
    },

    selectAll() {
      const mode = this.getSelectionMode();
      if (mode === "multi" || mode === "additive") {
        this.setSelection(this.getSelectables());
      }
    },

    addToSelection(item) {
      if (!item) return;
      const mode = this.getSelectionMode();
      if (mode === "multi" || mode === "additive") {
        const current = this.getSelection();
        if (!current.includes(item)) {
          current.push(item);
          this.setSelection(current);
        }
      } else {
        this.setSelection([item]);
      }
    },

    removeFromSelection(item) {
      if (!item) return;
      const current = this.getSelection();
      const idx = current.indexOf(item);
      if (idx !== -1) {
        current.splice(idx, 1);
        this.setSelection(current);
      }
    }
  },

  destruct() {
    const root = this.getRoot();
    if (root && this.__rootListenerId) {
      root.removeListenerById(this.__rootListenerId);
    }
    this.__nodeByHash = null;
    this.__selectedNodes = null;
    this.__anchorNode = null;
  }
});

  }
  return globalThis.ville?.ui?.tree?.Tree;
})();
export default Tree;
