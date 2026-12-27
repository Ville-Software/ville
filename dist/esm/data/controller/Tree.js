import { ville, qx } from "../../kernel.js";
import __dep_0 from "../../ui/tree/TreeFolder.js";

export const Tree = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0);
  if (!globalThis.ville?.data?.controller?.Tree) {
/**
 * Hierarchical Model-to-Tree data controller (`ville.data.controller.Tree` — `STRAT-CORE-09`).
 *
 * Preserves 100% of Qooxdoo's `qx.data.controller.Tree` contract:
 *  - `new ville.data.controller.Tree(model, target, childPath, labelPath)`
 *  - Properties: `model` (root reactive model node), `target` (`ville.ui.tree.Tree`),
 *    `selection` (`ville.data.Array` of selected model nodes, two-way synced with `target`),
 *    `childPath`, `labelPath`, `iconPath`, `labelOptions`, `iconOptions`, and `delegate`
 *    (`createItem`, `bindItem`, `configureItem`, `filter`).
 *  - Helper methods: `bindProperty()`, `bindPropertyReverse()`, `bindDefaultProperties()`, `update()`.
 */
ville.Class.define("ville.data.controller.Tree", {
  extend: ville.core.Object,

  /**
   * @param {qx.core.Object|Object|null} [model=null] Root reactive model object.
   * @param {ville.ui.tree.Tree|null} [target=null] Target tree widget.
   * @param {string|null} [childPath=null] Property name on model nodes holding children array.
   * @param {string|null} [labelPath=null] Property name on model nodes holding label text.
   */
  construct(model = null, target = null, childPath = null, labelPath = null) {
    // @ts-ignore
    this.base(arguments);

    this.__nodeBindings = [];
    this.__childListeners = [];
    this.__modelToTreeNode = new Map();
    this.__syncingSelection = false;

    this.setSelection(new ville.data.Array());

    if (childPath != null) {
      this.setChildPath(childPath);
    }
    if (labelPath != null) {
      this.setLabelPath(labelPath);
    }
    if (target != null) {
      this.setTarget(target);
    }
    if (model != null) {
      this.setModel(model);
    }
  },

  properties: {
    /**
     * Root reactive model node bound to the tree's root folder.
     */
    model: {
      nullable: true,
      init: null,
      apply: "_applyModel",
      event: "changeModel"
    },

    /**
     * Target `ville.ui.tree.Tree` widget instance.
     */
    target: {
      nullable: true,
      init: null,
      apply: "_applyTarget",
      event: "changeTarget"
    },

    /**
     * Observable `ville.data.Array` of currently selected model nodes (two-way synchronized with `target`).
     */
    selection: {
      check: "ville.data.Array",
      nullable: true,
      init: null,
      apply: "_applySelection",
      event: "changeSelection"
    },

    /**
     * Property name on each model node holding its children (`ville.data.Array` or `Array`).
     */
    childPath: {
      check: "String",
      nullable: true,
      init: "children",
      apply: "_applyChildPath"
    },

    /**
     * Property path on each model node used for the tree node's `label`.
     */
    labelPath: {
      check: "String",
      nullable: true,
      init: "label",
      apply: "_applyLabelPath"
    },

    /**
     * Property path on each model node used for the tree node's `icon`.
     */
    iconPath: {
      check: "String",
      nullable: true,
      init: null,
      apply: "_applyIconPath"
    },

    /**
     * Optional binding options (`{ converter, onUpdate }`) for `labelPath`.
     */
    labelOptions: {
      nullable: true,
      init: null,
      apply: "_applyLabelOptions"
    },

    /**
     * Optional binding options (`{ converter, onUpdate }`) for `iconPath`.
     */
    iconOptions: {
      nullable: true,
      init: null,
      apply: "_applyIconOptions"
    },

    /**
     * Optional Qooxdoo tree controller delegate (`{ createItem, bindItem, configureItem, filter }`).
     */
    delegate: {
      nullable: true,
      init: null,
      apply: "_applyDelegate"
    }
  },

  members: {
    /** @type {Array<{ source: any, id: any }>|null} @private */
    __nodeBindings: null,

    /** @type {Array<{ array: any, id: any }>|null} @private */
    __childListeners: null,

    /** @type {Map<any, ville.ui.tree.TreeFolder>|null} @private */
    __modelToTreeNode: null,

    /** @type {*} @private */
    __targetSelId: null,

    /** @type {*} @private */
    __selectionChangeId: null,

    /** @type {boolean} @private */
    __syncingSelection: false,

    _applyModel() {
      this.update();
    },

    _applyTarget(value, old) {
      if (old && this.__targetSelId) {
        old.removeListenerById(this.__targetSelId);
        this.__targetSelId = null;
      }
      if (value && typeof value.addListener === "function") {
        this.__targetSelId = value.addListener(
          "changeSelection",
          this._onTargetSelectionChange,
          this
        );
      }
      this.update();
    },

    _applySelection(value, old) {
      if (old && this.__selectionChangeId) {
        old.removeListenerById(this.__selectionChangeId);
        this.__selectionChangeId = null;
      }
      if (value) {
        this.__selectionChangeId = value.addListener(
          "change",
          this._onControllerSelectionChange,
          this
        );
      }
      this._syncTargetSelectionFromController();
    },

    _applyChildPath() {
      this.update();
    },

    _applyLabelPath() {
      this.update();
    },

    _applyIconPath() {
      this.update();
    },

    _applyLabelOptions() {
      this.update();
    },

    _applyIconOptions() {
      this.update();
    },

    _applyDelegate() {
      this.update();
    },

    /**
     * Binds a property path on `modelNode` to `targetProperty` on `treeWidgetNode`.
     *
     * @param {string|null} sourcePath Property path on `modelNode` (`null` binds `modelNode` itself).
     * @param {string} targetProperty Property name on `treeWidgetNode` (e.g. `"label"`, `"icon"`, `"model"`).
     * @param {Object|null} [options=null] Optional binding options (`{ converter, onUpdate }`).
     * @param {ville.ui.tree.TreeFolder} treeWidgetNode Target tree folder/file node.
     * @param {qx.core.Object|Object} modelNode Source model node.
     */
    bindProperty(sourcePath, targetProperty, options, treeWidgetNode, modelNode) {
      if (!treeWidgetNode || modelNode === undefined) return;

      const writeTarget = (rawVal) => {
        let finalVal = rawVal;
        if (options && typeof options.converter === "function") {
          finalVal = options.converter(
            rawVal,
            modelNode,
            modelNode,
            treeWidgetNode
          );
        }
        const up =
          targetProperty.charAt(0).toUpperCase() + targetProperty.slice(1);
        if (typeof treeWidgetNode[`set${up}`] === "function") {
          treeWidgetNode[`set${up}`](finalVal);
        } else {
          treeWidgetNode[targetProperty] = finalVal;
        }
      };

      if (!sourcePath) {
        writeTarget(modelNode);
        return;
      }

      if (modelNode && typeof modelNode === "object" && typeof modelNode.bind === "function") {
        const controller = this;
        const wrappedOptions = Object.assign({}, options || {}, {
          onUpdate(src, tgt, val) {
            if (options && typeof options.onUpdate === "function") {
              options.onUpdate(src, tgt, val);
            }
            const target = controller.getTarget();
            if (target && typeof target._scheduleTreeRender === "function") {
              target._scheduleTreeRender();
            }
          }
        });
        const id = modelNode.bind(
          sourcePath,
          treeWidgetNode,
          targetProperty,
          wrappedOptions
        );
        this.__nodeBindings.push({ source: modelNode, id });
      } else if (modelNode && typeof modelNode === "object") {
        const getter = `get${sourcePath.charAt(0).toUpperCase() + sourcePath.slice(1)}`;
        const val =
          typeof modelNode[getter] === "function"
            ? modelNode[getter]()
            : modelNode[sourcePath];
        writeTarget(val);
      }
    },

    /**
     * Binds a property on `treeWidgetNode` back to `targetPath` on `modelNode`.
     *
     * @param {string} targetPath Property path on `modelNode`.
     * @param {string} sourceProperty Property name on `treeWidgetNode`.
     * @param {Object|null} [options=null] Optional binding options.
     * @param {ville.ui.tree.TreeFolder} treeWidgetNode Source tree node.
     * @param {qx.core.Object|Object} modelNode Target model node.
     */
    bindPropertyReverse(
      targetPath,
      sourceProperty,
      options,
      treeWidgetNode,
      modelNode
    ) {
      if (
        treeWidgetNode &&
        modelNode &&
        typeof treeWidgetNode.bind === "function"
      ) {
        const id = treeWidgetNode.bind(
          sourceProperty,
          modelNode,
          targetPath,
          options || undefined
        );
        this.__nodeBindings.push({ source: treeWidgetNode, id });
      }
    },

    /**
     * Performs default bindings (`model`, `labelPath -> label`, `iconPath -> icon`) on a tree node.
     *
     * @param {ville.ui.tree.TreeFolder} treeNode
     * @param {qx.core.Object|Object} modelNode
     */
    bindDefaultProperties(treeNode, modelNode) {
      this.bindProperty(null, "model", null, treeNode, modelNode);
      const lPath = this.getLabelPath();
      if (lPath) {
        this.bindProperty(
          lPath,
          "label",
          this.getLabelOptions(),
          treeNode,
          modelNode
        );
      }
      const iPath = this.getIconPath();
      if (iPath) {
        this.bindProperty(
          iPath,
          "icon",
          this.getIconOptions(),
          treeNode,
          modelNode
        );
      }
    },

    /**
     * Rebuilds and binds the `ville.ui.tree.TreeFolder` hierarchy from `this.getModel()`.
     */
    update() {
      this.__tearDownBindings();

      const target = this.getTarget();
      if (!target) return;

      const rootModel = this.getModel();
      if (!rootModel) {
        target.setRoot(null);
        return;
      }

      const delegate = this.getDelegate();
      const childPath = this.getChildPath() || "children";

      const readChildren = (mNode) => {
        if (!mNode || typeof mNode !== "object") return null;
        const getter = `get${childPath.charAt(0).toUpperCase() + childPath.slice(1)}`;
        return typeof mNode[getter] === "function"
          ? mNode[getter]()
          : mNode[childPath];
      };

      const buildTreeNode = (mNode, isRoot = false) => {
        if (
          !isRoot &&
          delegate &&
          typeof delegate.filter === "function" &&
          !delegate.filter(mNode)
        ) {
          return null;
        }

        const rawChildren = readChildren(mNode);
        const childList =
          rawChildren instanceof ville.data.Array
            ? rawChildren.toArray()
            : Array.isArray(rawChildren)
            ? rawChildren
            : null;

        if (
          rawChildren &&
          typeof rawChildren.addListener === "function"
        ) {
          const cid = rawChildren.addListener("change", () => this.update());
          this.__childListeners.push({ array: rawChildren, id: cid });
        }

        const tNode =
          delegate && typeof delegate.createItem === "function"
            ? delegate.createItem()
            : new ville.ui.tree.TreeFolder("");

        if (isRoot || (mNode && (mNode.open === true || (typeof mNode.getOpen === "function" && mNode.getOpen())))) {
          tNode.setOpen(true);
        }

        if (delegate && typeof delegate.configureItem === "function") {
          delegate.configureItem(tNode);
        }

        if (delegate && typeof delegate.bindItem === "function") {
          this.bindProperty(null, "model", null, tNode, mNode);
          delegate.bindItem(this, tNode, mNode);
        } else {
          this.bindDefaultProperties(tNode, mNode);
        }

        this.__modelToTreeNode.set(mNode, tNode);

        if (childList && childList.length > 0) {
          for (const childModel of childList) {
            const childTreeNode = buildTreeNode(childModel, false);
            if (childTreeNode) {
              tNode.add(childTreeNode);
            }
          }
        }

        return tNode;
      };

      const rootTreeNode = buildTreeNode(rootModel, true);
      target.setRoot(rootTreeNode);
      this._syncTargetSelectionFromController();
    },

    _onTargetSelectionChange() {
      if (this.__syncingSelection) return;
      const target = this.getTarget();
      const selArray = this.getSelection();
      if (!target || !selArray) return;

      this.__syncingSelection = true;
      try {
        const selectedNodes =
          typeof target.getSelection === "function" ? target.getSelection() : [];
        const selectedModels = selectedNodes.map((n) =>
          n && typeof n.getModel === "function" && n.getModel() !== null
            ? n.getModel()
            : n
        );
        selArray.removeAll();
        if (selectedModels.length > 0) {
          selArray.append(selectedModels);
        }
      } finally {
        this.__syncingSelection = false;
      }
    },

    _onControllerSelectionChange() {
      if (this.__syncingSelection) return;
      this._syncTargetSelectionFromController();
    },

    _syncTargetSelectionFromController() {
      if (this.__syncingSelection) return;
      const target = this.getTarget();
      const selArray = this.getSelection();
      if (!target || !selArray || typeof target.setSelection !== "function") {
        return;
      }

      this.__syncingSelection = true;
      try {
        const desiredModels = selArray.toArray();
        const matchedNodes = [];
        for (const m of desiredModels) {
          const tNode = this.__modelToTreeNode?.get(m);
          if (tNode) {
            matchedNodes.push(tNode);
          } else if (m instanceof ville.ui.tree.TreeFolder) {
            matchedNodes.push(m);
          }
        }
        target.setSelection(matchedNodes);
      } finally {
        this.__syncingSelection = false;
      }
    },

    __tearDownBindings() {
      if (this.__nodeBindings) {
        for (const b of this.__nodeBindings) {
          if (
            b.source &&
            !b.source.isDisposed?.() &&
            typeof b.source.removeBinding === "function"
          ) {
            b.source.removeBinding(b.id);
          }
        }
        this.__nodeBindings.length = 0;
      }
      if (this.__childListeners) {
        for (const c of this.__childListeners) {
          if (
            c.array &&
            !c.array.isDisposed?.() &&
            typeof c.array.removeListenerById === "function"
          ) {
            c.array.removeListenerById(c.id);
          }
        }
        this.__childListeners.length = 0;
      }
      if (this.__modelToTreeNode) {
        for (const node of this.__modelToTreeNode.values()) {
          if (node && !node.isDisposed?.()) {
            node.dispose();
          }
        }
        this.__modelToTreeNode.clear();
      }
    }
  },

  destruct() {
    this.__tearDownBindings();
    const target = this.getTarget();
    if (target && this.__targetSelId) {
      target.removeListenerById(this.__targetSelId);
    }
    const sel = this.getSelection();
    if (sel) {
      if (this.__selectionChangeId) {
        sel.removeListenerById(this.__selectionChangeId);
      }
      if (!sel.isDisposed?.()) {
        sel.dispose();
      }
    }
    this.__nodeBindings = null;
    this.__childListeners = null;
    this.__modelToTreeNode = null;
  }
});

  }
  return globalThis.ville?.data?.controller?.Tree;
})();
export default Tree;
