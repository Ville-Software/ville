import { ville, qx } from "../../kernel.js";
import __dep_0 from "../core/Box.js";
import __dep_1 from "./IForm.js";
import __dep_2 from "./MForm.js";
import __dep_3 from "../layout/Abstract.js";
import __dep_4 from "../layout/VBox.js";

export const RadioButtonGroup = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0, __dep_1, __dep_2, __dep_3, __dep_4);
  if (!globalThis.ville?.ui?.form?.RadioButtonGroup) {
/**
 * Path B Semantic Radio Button Group (`STRAT-FORM-04` & `STRAT-CORE-09`).
 *
 * Standards-first counterpart to `qx.ui.form.RadioButtonGroup` + `qx.ui.form.RadioGroup`
 * manager with a standards-backed `<div role="radiogroup">` container that:
 * 1. Assigns a shared `name` attribute to every child `ville.ui.form.RadioButton`
 *    so the browser natively handles mutual exclusion and arrow-key roving focus.
 * 2. Listens to a single bubbling native `"change"` event on the group container.
 * 3. Preserves Qooxdoo's `ISingleSelection` (`getSelection`, `setSelection`,
 *    `resetSelection`, `getSelectables`) and `MModelSelection` (`getModelSelection`,
 *    `setModelSelection`) contracts so `ville.data.controller.Form` binds cleanly.
 */
ville.Class.define("ville.ui.form.RadioButtonGroup", {
  extend: ville.ui.core.Box,
  include: [ville.ui.form.MForm],
  implement: [ville.ui.form.IForm],

  construct(layout) {
    this.base(arguments);

    this.__items = [];
    this.__groupName = `ville-radiogroup-${this.toHashCode()}`;

    if (layout instanceof ville.ui.layout.Abstract) {
      this._setLayout(layout);
    } else {
      this._setLayout(new ville.ui.layout.VBox(8));
    }

    const el = this.getContentElement();
    el.setAttribute("role", "radiogroup");
    el.addListener("change", this._onBubbledChange, this);
  },

  events: {
    /** Fired when the selected radio button changes. */
    changeSelection: "ville.event.type.Data",

    /** Fired when the selected radio button's value/model changes. */
    changeValue: "ville.event.type.Data"
  },

  properties: {
    appearance: {
      refine: true,
      init: "radiobuttongroup"
    },

    /**
     * Shared HTML `<input type="radio" name="...">` group identifier.
     */
    name: {
      check: "String",
      nullable: true,
      init: null,
      apply: "_applyName"
    }
  },

  members: {
    __items: null,
    __groupName: null,
    __selectedItem: null,

    /**
     * Returns the effective HTML `name` shared across child radio inputs.
     *
     * @return {String}
     */
    getEffectiveGroupName() {
      return this.getName() || this.__groupName;
    },

    // Override Box#add to support both `add(child, layoutOptions)` and variadic `add(r1, r2, r3)`
    add(child, options) {
      const registerRadio = (item) => {
        if (item && !this.__items.includes(item)) {
          this.__items.push(item);
          if (typeof item.setName === "function") {
            item.setName(this.getEffectiveGroupName());
          }
          if (typeof item.setGroup === "function") {
            item.setGroup(this);
          }
          if (typeof item.getValue === "function" && item.getValue()) {
            this.__selectItem(item);
          }
        }
      };

      const isVariadicWidgets =
        arguments.length > 2 ||
        (arguments.length === 2 &&
          options &&
          typeof options.getContentElement === "function");

      if (isVariadicWidgets) {
        for (let i = 0; i < arguments.length; i++) {
          const item = arguments[i];
          if (item && typeof item.getContentElement === "function") {
            this.base(arguments, item);
            registerRadio(item);
          }
        }
        return this;
      }

      this.base(arguments, child, options);
      registerRadio(child);
      return this;
    },

    remove(child) {
      const idx = this.__items ? this.__items.indexOf(child) : -1;
      if (idx !== -1) {
        this.__items.splice(idx, 1);
      }
      if (this.__selectedItem === child) {
        this.__selectedItem = null;
      }
      return this.base(arguments, child);
    },

    removeAll() {
      if (this.__items) {
        this.__items.length = 0;
      }
      this.__selectedItem = null;
      return this.base(arguments);
    },

    _onBubbledChange() {
      if (!this.__items) return;
      for (const item of this.__items) {
        const domInput = item.getInputElement?.()?.getDomElement?.();
        if (domInput && domInput.checked) {
          this.__selectItem(item);
          return;
        }
      }
    },

    __selectItem(selected) {
      if (!this.__items) return;
      const oldItem = this.__selectedItem;
      this.__selectedItem = selected || null;
      for (const item of this.__items) {
        if (typeof item.setValue === "function") {
          item.setValue(item === selected);
        }
      }
      if (oldItem !== this.__selectedItem) {
        const nextSel = this.__selectedItem ? [this.__selectedItem] : [];
        const prevSel = oldItem ? [oldItem] : [];
        this.fireDataEvent("changeSelection", nextSel, prevSel);
        this.fireDataEvent(
          "changeValue",
          this.getValue(),
          oldItem ? this.__extractItemValue(oldItem) : null
        );
      }
    },

    __extractItemValue(item) {
      if (!item) return null;
      if (typeof item.getModel === "function" && item.getModel() != null) {
        return item.getModel();
      }
      if (typeof item.getLabel === "function") {
        return item.getLabel();
      }
      return item;
    },

    /*
    ---------------------------------------------------------------------------
      SELECTION & FORM VALUE API (`ISingleSelection`, `MModelSelection`, `IField`)
    ---------------------------------------------------------------------------
    */

    getSelection() {
      return this.__selectedItem ? [this.__selectedItem] : [];
    },

    setSelection(items) {
      const target = Array.isArray(items) && items.length > 0 ? items[0] : null;
      this.__selectItem(target);
    },

    resetSelection() {
      this.__selectItem(null);
    },

    isSelected(item) {
      return this.__selectedItem === item;
    },

    isSelectionEmpty() {
      return this.__selectedItem == null;
    },

    getSelectables() {
      return this.__items ? this.__items.slice() : [];
    },

    getModelSelection() {
      const val = this.getValue();
      return new ville.data.Array(val != null ? [val] : []);
    },

    setModelSelection(models) {
      const target =
        models && typeof models.getItem === "function"
          ? models.getItem(0)
          : Array.isArray(models)
          ? models[0]
          : null;
      this.setValue(target);
    },

    getValue() {
      return this.__extractItemValue(this.__selectedItem);
    },

    setValue(value) {
      if (value == null) {
        this.resetSelection();
        return;
      }
      if (!this.__items) return;
      for (const item of this.__items) {
        if (item === value || this.__extractItemValue(item) === value) {
          this.__selectItem(item);
          return;
        }
      }
    },

    resetValue() {
      this.resetSelection();
    },

    _applyName() {
      if (!this.__items) {
        return;
      }
      const effective = this.getEffectiveGroupName();
      for (const item of this.__items) {
        if (typeof item.setName === "function") {
          item.setName(effective);
        }
      }
    }
  },

  destruct() {
    this.__items = null;
    this.__selectedItem = null;
  }
});

  }
  return globalThis.ville?.ui?.form?.RadioButtonGroup;
})();
export default RadioButtonGroup;
