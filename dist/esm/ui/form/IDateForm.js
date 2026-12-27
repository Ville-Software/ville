import { ville, qx } from "../../kernel.js";
import __dep_0 from "./IField.js";

export const IDateForm = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0);
  if (!globalThis.ville?.ui?.form?.IDateForm) {
/**
 * Form interface for all form widgets which have date as their primary
 * data type like datechooser's.
 */
ville.Interface.define("ville.ui.form.IDateForm", {
  extend: ville.ui.form.IField,

  events: {
    /** Fired when the value was modified */
    changeValue: "ville.event.type.Data"
  },

  members: {
    /**
     * Sets the element's value.
     *
     * @param value {Date|null} The new value of the element.
     * @return {Date|null}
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
     * @return {Date|null} The value.
     */
    getValue() {}
  }
});

  }
  return globalThis.ville?.ui?.form?.IDateForm;
})();
export default IDateForm;
