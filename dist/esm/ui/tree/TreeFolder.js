import { ville, qx } from "../../kernel.js";
import __dep_0 from "../form/MModelProperty.js";

export const TreeFolder = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0);
  if (!globalThis.ville?.ui?.tree?.TreeFolder) {
/**
 * Lightweight, non-DOM tree folder descriptor (`ville.ui.tree.TreeFolder` — `STRAT-WIDGET-08`, `STRAT-CORE-09`).
 *
 * Preserves Qooxdoo's `new TreeFolder(label)` + `folder.add(child)` + `folder.setOpen(true)`
 * API contract without allocating heavy nested `Widget` layout trees per node.
 * Rendered as semantic `<li role="treeitem">` + `<ul role="group">` inside `ville.ui.tree.Tree`.
 */
ville.Class.define("ville.ui.tree.TreeFolder", {
  extend: ville.core.Object,
  include: [ville.ui.form.MModelProperty],

  /**
   * @param {string} [label=""] Folder display label.
   * @param {string|null} [icon="FOLDER"] Optional icon glyph key.
   * @param {*} [model=null] Optional attached data model.
   */
  construct(label = "", icon = "FOLDER", model = null) {
    // @ts-ignore
    this.base(arguments);

    this.__children = [];
    if (label != null) {
      this.setLabel(String(label));
    }
    if (icon != null) {
      this.setIcon(icon);
    }
    if (model !== null && model !== undefined) {
      this.setModel(model);
    }
  },

  events: {
    /** Fired whenever this node or any descendant node mutates (`label`, `open`, `children`). */
    changeNode: "ville.event.type.Event"
  },

  properties: {
    /** Node label text. */
    label: {
      check: "String",
      init: "",
      apply: "_notifyTree",
      event: "changeLabel"
    },

    /** Icon glyph key when closed (defaults to `"FOLDER"`). */
    icon: {
      check: "String",
      nullable: true,
      init: "FOLDER",
      apply: "_notifyTree",
      event: "changeIcon"
    },

    /** Icon glyph key when opened (defaults to `"FOLDER_OPEN"`). */
    iconOpened: {
      check: "String",
      nullable: true,
      init: "FOLDER_OPEN",
      apply: "_notifyTree"
    },

    /** Whether the folder is expanded (`aria-expanded="true"`). */
    open: {
      check: "Boolean",
      init: false,
      apply: "_notifyTree",
      event: "changeOpen"
    },

    /** Programmatic value identifier for selection. */
    value: {
      check: "String",
      nullable: true,
      init: null
    },

    /** Whether this folder defers loading its children asynchronously (`v1.1` Sprint 5). */
    lazy: {
      check: "Boolean",
      init: false,
      apply: "_notifyTree",
      event: "changeLazy"
    },

    /** Whether async child loading is currently in progress (`aria-busy="true"`). */
    loading: {
      check: "Boolean",
      init: false,
      apply: "_notifyTree",
      event: "changeLoading"
    },

    /** Whether lazy children have already been fetched once. */
    loaded: {
      check: "Boolean",
      init: false
    }
  },

  members: {
    /** @type {Array<ville.ui.tree.TreeFolder|ville.ui.tree.TreeFile>} @private */
    __children: null,

    /** @type {ville.ui.tree.TreeFolder|null} @private */
    __parentNode: null,

    /**
     * Returns `true` if this node is a folder (or has children).
     *
     * @returns {boolean}
     */
    isFolder() {
      return true;
    },

    /**
     * Appends one or more child `TreeFolder` / `TreeFile` nodes.
     *
     * @param {...(ville.ui.tree.TreeFolder|ville.ui.tree.TreeFile)} nodes
     * @returns {this}
     */
    add(...nodes) {
      for (const node of nodes) {
        if (!node || this.__children.includes(node)) continue;
        node.__parentNode = this;
        this.__children.push(node);
        node.addListener("changeNode", this._notifyTree, this);
      }
      this._notifyTree();
      return this;
    },

    /**
     * Inserts a child node at the specified zero-based `index` (`v1.1` Sprint 5 DnD).
     *
     * @param {ville.ui.tree.TreeFolder|ville.ui.tree.TreeFile} node
     * @param {number} index
     * @returns {this}
     */
    insertAt(node, index) {
      if (!node) return this;
      const existing = this.__children.indexOf(node);
      if (existing !== -1) {
        this.__children.splice(existing, 1);
      }
      const pos = Math.max(0, Math.min(this.__children.length, Math.floor(Number(index) || 0)));
      node.__parentNode = this;
      this.__children.splice(pos, 0, node);
      if (existing === -1) {
        node.addListener("changeNode", this._notifyTree, this);
      }
      this._notifyTree();
      return this;
    },

    /**
     * Returns `true` if `ancestor` appears anywhere in this node's parent chain.
     *
     * @param {ville.ui.tree.TreeFolder} ancestor
     * @returns {boolean}
     */
    isDescendantOf(ancestor) {
      let cur = this.__parentNode;
      while (cur) {
        if (cur === ancestor) return true;
        cur = cur.getParent ? cur.getParent() : null;
      }
      return false;
    },

    /**
     * Removes a child node from this folder.
     *
     * @param {ville.ui.tree.TreeFolder|ville.ui.tree.TreeFile} node
     */
    remove(node) {
      const idx = this.__children ? this.__children.indexOf(node) : -1;
      if (idx !== -1) {
        this.__children.splice(idx, 1);
        node.__parentNode = null;
        node.removeListener("changeNode", this._notifyTree, this);
        this._notifyTree();
      }
    },

    /**
     * Removes all child nodes from this folder.
     */
    removeAll() {
      if (!this.__children) return;
      for (const child of this.__children) {
        child.__parentNode = null;
        child.removeListener("changeNode", this._notifyTree, this);
      }
      this.__children.length = 0;
      this._notifyTree();
    },

    /**
     * Returns all child nodes of this folder.
     *
     * @returns {Array<ville.ui.tree.TreeFolder|ville.ui.tree.TreeFile>}
     */
    getChildren() {
      return this.__children ? this.__children.slice() : [];
    },

    /**
     * Checks whether this folder has any child nodes.
     *
     * @returns {boolean}
     */
    hasChildren() {
      return Boolean(this.__children && this.__children.length > 0);
    },

    /**
     * Returns the parent `TreeFolder` node, or `null`.
     *
     * @returns {ville.ui.tree.TreeFolder|null}
     */
    getParent() {
      return this.__parentNode;
    },

    /**
     * Returns the effective value identifier (`value` -> `model` -> `label`).
     *
     * @returns {*}
     */
    getEffectiveValue() {
      return this.getValue() ?? this.getModel() ?? this.getLabel();
    },

    _notifyTree() {
      this.fireEvent("changeNode");
    }
  },

  destruct() {
    this.__children = null;
    this.__parentNode = null;
  }
});

  }
  return globalThis.ville?.ui?.tree?.TreeFolder;
})();
export default TreeFolder;
