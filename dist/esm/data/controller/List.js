import { ville, qx } from "../../kernel.js";
import __dep_0 from "../../ui/form/ListItem.js";

export const List = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0);
  if (!globalThis.ville?.data?.controller?.List) {
/**
 * Observable Array-to-List/SelectBox/ComboBox data controller (`ville.data.controller.List` — `STRAT-CORE-09`).
 *
 * Preserves 100% of Qooxdoo's `qx.data.controller.List` contract:
 *  - `new ville.data.controller.List(model, target, labelPath)`
 *  - Properties: `model` (`ville.data.Array`), `target` (`List`, `SelectBox`, `ComboBox`, `CheckedSelectBox`, `CheckedList`),
 *    `selection` (`ville.data.Array` of selected model items, two-way synchronized with `target`),
 *    `labelPath`, `iconPath`, `labelOptions`, `iconOptions`, and `delegate` (`createItem`, `bindItem`,
 *    `configureItem`, `filter`, `sorter`).
 *  - Helper methods: `bindProperty()`, `bindPropertyReverse()`, `bindDefaultProperties()`, `update()`.
 */
ville.Class.define("ville.data.controller.List", {
  extend: ville.core.Object,

  /**
   * @param {ville.data.Array|null} [model=null] Observable data array.
   * @param {ville.ui.core.Widget|null} [target=null] Target list or select widget (`List`, `SelectBox`, `ComboBox`, `CheckedSelectBox`).
   * @param {string|null} [labelPath=null] Property path on model items for the item label.
   */
  construct(model = null, target = null, labelPath = null) {
    // @ts-ignore
    this.base(arguments);

    this.__itemBindings = [];
    this.__createdItems = [];
    this.__syncingSelection = false;

    this.setSelection(new ville.data.Array());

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
     * Observable `ville.data.Array` (`qx.data.Array`) containing the model items.
     */
    model: {
      check: "ville.data.Array",
      nullable: true,
      init: null,
      apply: "_applyModel",
      event: "changeModel"
    },

    /**
     * Target widget (`List`, `SelectBox`, `ComboBox`, `CheckedSelectBox`, `CheckedList`) receiving the generated `ListItem`s.
     */
    target: {
      nullable: true,
      init: null,
      apply: "_applyTarget",
      event: "changeTarget"
    },

    /**
     * Observable `ville.data.Array` of currently selected model items (two-way synced with `target`).
     */
    selection: {
      check: "ville.data.Array",
      nullable: true,
      init: null,
      apply: "_applySelection",
      event: "changeSelection"
    },

    /**
     * Property path on each model item used for the `ListItem`'s `label`.
     */
    labelPath: {
      check: "String",
      nullable: true,
      init: null,
      apply: "_applyLabelPath"
    },

    /**
     * Property path on each model item used for the `ListItem`'s `icon`.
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
     * Optional Qooxdoo list controller delegate (`{ createItem, bindItem, configureItem, filter, sorter }`).
     */
    delegate: {
      nullable: true,
      init: null,
      apply: "_applyDelegate"
    }
  },

  members: {
    /** @type {Array<{ source: any, id: any }>|null} @private */
    __itemBindings: null,

    /** @type {ville.ui.form.ListItem[]|null} @private */
    __createdItems: null,

    /** @type {*} @private */
    __modelChangeId: null,

    /** @type {*} @private */
    __targetSelId: null,

    /** @type {*} @private */
    __selectionChangeId: null,

    /** @type {boolean} @private */
    __syncingSelection: false,

    _applyModel(value, old) {
      if (old && this.__modelChangeId) {
        old.removeListenerById(this.__modelChangeId);
        this.__modelChangeId = null;
      }
      if (value) {
        this.__modelChangeId = value.addListener(
          "change",
          this._onModelChange,
          this
        );
      }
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

    _onModelChange() {
      this.update();
    },

    /**
     * Binds a property path on the model item at `index` to `targetProperty` on `targetWidget`.
     * Called automatically by `bindDefaultProperties()` or from custom `delegate.bindItem(controller, item, index)`.
     *
     * @param {string|null} sourcePath Property path on the model item (`null` binds the item itself).
     * @param {string} targetProperty Property name on `targetWidget` (e.g. `"label"`, `"icon"`, `"model"`).
     * @param {Object|null} [options=null] Optional binding options (`{ converter, onUpdate }`).
     * @param {qx.core.Object} targetWidget The `ListItem` instance.
     * @param {number} index Index in the filtered/sorted model array (or direct model reference).
     */
    bindProperty(sourcePath, targetProperty, options, targetWidget, index) {
      if (!targetWidget) return;
      const modelItem =
        typeof index === "number"
          ? this.__activeModelSlice?.[index] ?? this.getModel()?.getItem(index)
          : index;

      if (modelItem === undefined) return;

      const writeTarget = (rawVal) => {
        let finalVal = rawVal;
        if (options && typeof options.converter === "function") {
          finalVal = options.converter(
            rawVal,
            modelItem,
            modelItem,
            targetWidget
          );
        }
        const up =
          targetProperty.charAt(0).toUpperCase() + targetProperty.slice(1);
        if (typeof targetWidget[`set${up}`] === "function") {
          targetWidget[`set${up}`](finalVal);
        } else {
          targetWidget[targetProperty] = finalVal;
        }
      };

      if (!sourcePath) {
        writeTarget(modelItem);
        return;
      }

      if (modelItem && typeof modelItem === "object" && typeof modelItem.bind === "function") {
        const controller = this;
        const wrappedOptions = Object.assign({}, options || {}, {
          onUpdate(src, tgt, val) {
            if (options && typeof options.onUpdate === "function") {
              options.onUpdate(src, tgt, val);
            }
            const target = controller.getTarget();
            if (target && typeof target.refresh === "function") {
              target.refresh();
            } else if (target && typeof target._scheduleDataViewRender === "function") {
              target._scheduleDataViewRender();
            }
          }
        });
        const id = modelItem.bind(
          sourcePath,
          targetWidget,
          targetProperty,
          wrappedOptions
        );
        this.__itemBindings.push({ source: modelItem, id });
      } else if (modelItem && typeof modelItem === "object") {
        const parts = sourcePath.split(".");
        let curr = modelItem;
        for (const p of parts) {
          if (curr == null) break;
          const getter = `get${p.charAt(0).toUpperCase() + p.slice(1)}`;
          curr = typeof curr[getter] === "function" ? curr[getter]() : curr[p];
        }
        writeTarget(curr);
      } else {
        writeTarget(modelItem);
      }
    },

    /**
     * Binds a property on `sourceWidget` (`ListItem`) back to `sourceProperty` on the model item at `index`.
     *
     * @param {string} targetPath Property path on the model item.
     * @param {string} sourceProperty Property path on `sourceWidget`.
     * @param {Object|null} [options=null] Optional binding options (`{ converter }`).
     * @param {qx.core.Object} sourceWidget The `ListItem` instance.
     * @param {number} index Index in the active model slice.
     */
    bindPropertyReverse(targetPath, sourceProperty, options, sourceWidget, index) {
      if (!sourceWidget || !targetPath || !sourceProperty) return;
      const modelItem =
        typeof index === "number"
          ? this.__activeModelSlice?.[index] ?? this.getModel()?.getItem(index)
          : index;
      if (
        modelItem &&
        typeof modelItem === "object" &&
        typeof sourceWidget.bind === "function"
      ) {
        const id = sourceWidget.bind(
          sourceProperty,
          modelItem,
          targetPath,
          options || undefined
        );
        this.__itemBindings.push({ source: sourceWidget, id });
      }
    },

    /**
     * Performs default bindings (`model`, `labelPath -> label`, `iconPath -> icon`) on a `ListItem`.
     *
     * @param {ville.ui.form.ListItem} item Target list item.
     * @param {number} index Index in the active model slice.
     */
    bindDefaultProperties(item, index) {
      this.bindProperty(null, "model", null, item, index);
      const lPath = this.getLabelPath();
      this.bindProperty(
        lPath,
        "label",
        this.getLabelOptions(),
        item,
        index
      );
      const iPath = this.getIconPath();
      if (iPath) {
        this.bindProperty(
          iPath,
          "icon",
          this.getIconOptions(),
          item,
          index
        );
      }
    },

    /**
     * Rebuilds and synchronizes the target widget's `ListItem`s from `this.getModel()`,
     * applying `delegate.filter`, `delegate.sorter`, `delegate.createItem`, `delegate.configureItem`,
     * and `delegate.bindItem` (or `bindDefaultProperties`), and preserving active `selection`.
     */
    update() {
      this.__tearDownItemBindings();

      const target = this.getTarget();
      if (!target) return;

      const model = this.getModel();
      if (!model) {
        if (typeof target.setItems === "function") {
          target.setItems([]);
        } else if (typeof target.removeAll === "function") {
          target.removeAll();
        }
        return;
      }

      const delegate = this.getDelegate();
      let slice = model.toArray().slice();
      if (delegate && typeof delegate.filter === "function") {
        slice = slice.filter((item) => delegate.filter(item));
      }
      if (delegate && typeof delegate.sorter === "function") {
        slice.sort(delegate.sorter);
      }
      this.__activeModelSlice = slice;

      const listItems = [];
      for (let i = 0; i < slice.length; i++) {
        const item =
          delegate && typeof delegate.createItem === "function"
            ? delegate.createItem()
            : new ville.ui.form.ListItem("");

        if (delegate && typeof delegate.configureItem === "function") {
          delegate.configureItem(item);
        }

        if (delegate && typeof delegate.bindItem === "function") {
          this.bindProperty(null, "model", null, item, i);
          delegate.bindItem(this, item, i);
        } else {
          this.bindDefaultProperties(item, i);
        }

        listItems.push(item);
      }

      this.__createdItems = listItems;
      if (typeof target.setItems === "function") {
        target.setItems(listItems);
      } else if (typeof target.removeAll === "function" && typeof target.add === "function") {
        target.removeAll();
        for (const li of listItems) {
          target.add(li);
        }
      }

      this._syncTargetSelectionFromController();
    },

    _onTargetSelectionChange() {
      if (this.__syncingSelection) return;
      const target = this.getTarget();
      const selArray = this.getSelection();
      if (!target || !selArray) return;

      this.__syncingSelection = true;
      try {
        const selectedWidgets =
          typeof target.getSelection === "function" ? target.getSelection() : [];
        const selectedModels = selectedWidgets.map((w) =>
          w && typeof w.getModel === "function" && w.getModel() !== null
            ? w.getModel()
            : w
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
        const items =
          typeof target.getItems === "function"
            ? target.getItems()
            : this.__createdItems || [];
        const matchedItems = items.filter((li) => {
          const m = typeof li.getModel === "function" ? li.getModel() : li;
          return desiredModels.includes(m) || desiredModels.includes(li);
        });
        target.setSelection(matchedItems);
      } finally {
        this.__syncingSelection = false;
      }
    },

    __tearDownItemBindings() {
      if (this.__itemBindings) {
        for (const b of this.__itemBindings) {
          if (
            b.source &&
            !b.source.isDisposed?.() &&
            typeof b.source.removeBinding === "function"
          ) {
            b.source.removeBinding(b.id);
          }
        }
        this.__itemBindings.length = 0;
      }
      if (this.__createdItems) {
        const delegate = this.getDelegate();
        for (const it of this.__createdItems) {
          if (!it || it.isDisposed?.()) continue;
          if (delegate && typeof delegate.onPool === "function") {
            delegate.onPool(it);
          }
          it.dispose();
        }
        this.__createdItems = [];
      }
      this.__activeModelSlice = null;
    }
  },

  destruct() {
    this.__tearDownItemBindings();
    const model = this.getModel();
    if (model && this.__modelChangeId) {
      model.removeListenerById(this.__modelChangeId);
    }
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
    this.__itemBindings = null;
    this.__createdItems = null;
  }
});

  }
  return globalThis.ville?.data?.controller?.List;
})();
export default List;
