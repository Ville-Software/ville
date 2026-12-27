import { ville, qx } from "../../kernel.js";
import __dep_0 from "./IField.js";

export const IStringForm = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0);
  if (!globalThis.ville?.ui?.form?.IStringForm) {
/**
 * Mode 3 form interface (`ville.ui.form.IStringForm`) for widgets whose primary
 * value is a string (such as `ville.ui.basic.Label` and `ville.ui.form.Label`).
 *
 * Replaces `qx.ui.form.IStringForm` so Mode 3 classes have zero `qx.ui.*` dependencies.
 */
ville.Interface.define("ville.ui.form.IStringForm", {
  extend: ville.ui.form.IField,

  events: {
    /**
     * Fired when the string value is modified.
     */
    changeValue: "ville.event.type.Data"
  },

  members: {
    /**
     * Sets the element's string value.
     *
     * @param {string|null} value New string value.
     */
    setValue(value) {
      return arguments.length === 1;
    },

    /**
     * Resets the element's value to its initial value.
     */
    resetValue() {},

    /**
     * Returns the element's current string value.
     *
     * @returns {string|null} Current string value.
     */
    getValue() {}
  }
});

  }
  return globalThis.ville?.ui?.form?.IStringForm;
})();
export default IStringForm;
