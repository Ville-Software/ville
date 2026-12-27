import { ville, qx } from "../../kernel.js";
import __dep_0 from "./IField.js";

export const IBooleanForm = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0);
  if (!globalThis.ville?.ui?.form?.IBooleanForm) {
/**
 * Form interface for all form widgets which have boolean as their primary
 * data type like a checkbox or switch.
 */
ville.Interface.define("ville.ui.form.IBooleanForm", {
  extend: ville.ui.form.IField,

  events: {
    /** Fired when the value was modified */
    changeValue: "ville.event.type.Data"
  },

  members: {
    /**
     * Sets the element's value.
     *
     * @param value {Boolean|null} The new value of the element.
     * @return {Boolean|null}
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
     * @return {Boolean|null} The value.
     */
    getValue() {}
  }
});

  }
  return globalThis.ville?.ui?.form?.IBooleanForm;
})();
export default IBooleanForm;
