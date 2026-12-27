import { ville, qx } from "../../kernel.js";
import __dep_0 from "./IField.js";

export const IModelForm = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0);
  if (!globalThis.ville?.ui?.form?.IModelForm) {
/**
 * Form interface for all form widgets which have a model object as their primary data type.
 */
ville.Interface.define("ville.ui.form.IModelForm", {
  extend: ville.ui.form.IField,

  events: {
    /** Fired when the value was modified */
    changeValue: "ville.event.type.Data"
  },

  members: {
    /**
     * Sets the element's value.
     *
     * @param {*} value The new value of the element.
     */
    setValue(value) {
      return arguments.length == 1;
    },

    /**
     * Resets the element's value to its initial value.
     */
    resetValue() {},

    /**
     * The element's user set value.
     *
     * @returns {*} The value.
     */
    getValue() {}
  }
});

  }
  return globalThis.ville?.ui?.form?.IModelForm;
})();
export default IModelForm;
