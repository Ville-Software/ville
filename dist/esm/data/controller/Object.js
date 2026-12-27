import { ville, qx } from "../../kernel.js";

export const Object = /*#__PURE__*/ (() => {
  if (!globalThis.ville?.data?.controller?.Object) {
/**
 * Reactive single-object multi-target data controller (`ville.data.controller.Object` — `STRAT-CORE-09`).
 *
 * Preserves 100% of Qooxdoo's `qx.data.controller.Object` contract (`new ObjectController(model)`,
 * `addTarget(targetObject, targetProperty, sourceProperty, bidirectional, options, reverseOptions)`,
 * `removeTarget(targetObject, targetProperty, sourceProperty)`) while seamlessly binding both
 * classic `qx.Class.define` models and ES2025 `Proxy`-backed `ville.data.marshal.Json` models.
 */
ville.Class.define("ville.data.controller.Object", {
  extend: ville.core.Object,

  /**
   * @param {qx.core.Object|null} [model=null] Optional initial reactive model instance.
   */
  construct(model = null) {
    // @ts-ignore
    this.base(arguments);

    this.__targets = [];
    if (model != null) {
      this.setModel(model);
    }
  },

  properties: {
    /**
     * Reactive model whose properties are synchronized with all registered targets.
     */
    model: {
      nullable: true,
      init: null,
      apply: "_applyModel",
      event: "changeModel"
    }
  },

  members: {
    /**
     * @type {Array<{
     *   targetObject: qx.core.Object,
     *   targetProperty: string,
     *   sourceProperty: string,
     *   bidirectional: boolean,
     *   options: Object|null,
     *   reverseOptions: Object|null,
     *   forwardId: any,
     *   reverseId: any
     * }>|null}
     * @private
     */
    __targets: null,

    /**
     * Adds a target widget or object property to be bound to `sourceProperty` on `this.getModel()`.
     *
     * @param {qx.core.Object} targetObject Target widget or object.
     * @param {string} targetProperty Property name/chain on `targetObject` (e.g., `"value"`, `"label"`).
     * @param {string} sourceProperty Property name/chain on `model` (e.g., `"name"`, `"profile.email"`).
     * @param {boolean} [bidirectional=false] If `true`, also binds `targetObject` changes back to `model`.
     * @param {Object|null} [options=null] Forward binding options (`{ converter, onUpdate }`).
     * @param {Object|null} [reverseOptions=null] Reverse binding options (`{ converter, onUpdate }`).
     */
    addTarget(
      targetObject,
      targetProperty,
      sourceProperty,
      bidirectional = false,
      options = null,
      reverseOptions = null
    ) {
      if (!targetObject || !targetProperty || !sourceProperty) {
        throw new Error(
          "ville.data.controller.Object.addTarget() requires targetObject, targetProperty, and sourceProperty."
        );
      }

      const entry = {
        targetObject,
        targetProperty,
        sourceProperty,
        bidirectional: Boolean(bidirectional),
        options: options || null,
        reverseOptions: reverseOptions || null,
        forwardId: null,
        reverseId: null
      };

      this.__targets.push(entry);
      const model = this.getModel();
      if (model) {
        this.__bindEntry(model, entry);
      }
    },

    /**
     * Removes a previously registered target property binding.
     *
     * @param {qx.core.Object} targetObject Target widget or object.
     * @param {string} targetProperty Property name on `targetObject`.
     * @param {string} sourceProperty Property name on `model`.
     */
    removeTarget(targetObject, targetProperty, sourceProperty) {
      if (!this.__targets) return;
      const model = this.getModel();
      for (let i = this.__targets.length - 1; i >= 0; i--) {
        const entry = this.__targets[i];
        if (
          entry.targetObject === targetObject &&
          entry.targetProperty === targetProperty &&
          entry.sourceProperty === sourceProperty
        ) {
          this.__unbindEntry(model, entry);
          this.__targets.splice(i, 1);
        }
      }
    },

    /**
     * Property apply handler for `model`.
     *
     * @param {qx.core.Object|null} value New model.
     * @param {qx.core.Object|null} old Previous model.
     * @protected
     */
    _applyModel(value, old) {
      if (!this.__targets) return;
      for (const entry of this.__targets) {
        this.__unbindEntry(old, entry);
        if (value) {
          this.__bindEntry(value, entry);
        } else if (
          entry.targetObject &&
          !entry.targetObject.isDisposed?.()
        ) {
          const up =
            entry.targetProperty.charAt(0).toUpperCase() +
            entry.targetProperty.slice(1);
          if (typeof entry.targetObject[`reset${up}`] === "function") {
            entry.targetObject[`reset${up}`]();
          } else if (typeof entry.targetObject[`set${up}`] === "function") {
            entry.targetObject[`set${up}`](null);
          }
        }
      }
    },

    /**
     * Establishes forward (and optional reverse) `SingleValueBinding` for one entry.
     *
     * @param {qx.core.Object} model
     * @param {Object} entry
     * @private
     */
    __bindEntry(model, entry) {
      if (!model || !entry.targetObject) return;
      if (typeof model.bind === "function") {
        entry.forwardId = model.bind(
          entry.sourceProperty,
          entry.targetObject,
          entry.targetProperty,
          entry.options || undefined
        );
      }
      if (
        entry.bidirectional &&
        typeof entry.targetObject.bind === "function"
      ) {
        entry.reverseId = entry.targetObject.bind(
          entry.targetProperty,
          model,
          entry.sourceProperty,
          entry.reverseOptions || undefined
        );
      }
    },

    /**
     * Tears down forward and reverse bindings for one entry.
     *
     * @param {qx.core.Object|null} model
     * @param {Object} entry
     * @private
     */
    __unbindEntry(model, entry) {
      if (
        model &&
        entry.forwardId &&
        !model.isDisposed?.() &&
        typeof model.removeBinding === "function"
      ) {
        model.removeBinding(entry.forwardId);
      }
      entry.forwardId = null;

      if (
        entry.targetObject &&
        entry.reverseId &&
        !entry.targetObject.isDisposed?.() &&
        typeof entry.targetObject.removeBinding === "function"
      ) {
        entry.targetObject.removeBinding(entry.reverseId);
      }
      entry.reverseId = null;
    }
  },

  destruct() {
    const model = this.getModel();
    if (this.__targets) {
      for (const entry of this.__targets) {
        this.__unbindEntry(model, entry);
      }
      this.__targets = null;
    }
  }
});

  }
  return globalThis.ville?.data?.controller?.Object;
})();
export default Object;
