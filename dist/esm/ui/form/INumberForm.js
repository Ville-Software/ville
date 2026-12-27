import { ville, qx } from "../../kernel.js";
import __dep_0 from "./IField.js";

export const INumberForm = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0);
  if (!globalThis.ville?.ui?.form?.INumberForm) {
/**
 * Form interface for all form widgets which use a numeric value as their
 * primary data type like a spinner.
 */
ville.Interface.define("ville.ui.form.INumberForm", {
  extend: ville.ui.form.IField,

  events: {
    /** Fired when the value was modified */
    changeValue: "ville.event.type.Data"
  },

  members: {
    /**
     * Sets the element's value.
     *
     * @param value {Number|null} The new value of the element.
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
     * @return {Number|null} The value.
     */
    getValue() {}
  }
});

  }
  return globalThis.ville?.ui?.form?.INumberForm;
})();
export default INumberForm;
