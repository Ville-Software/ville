import { ville, qx } from "../../kernel.js";
import __dep_0 from "./RadioGroup.js";

export const IRadioItem = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0);
  if (!globalThis.ville?.ui?.form?.IRadioItem) {
/**
 * Interface for radio-selectable items (`RadioButton`, `TabButton`,
 * `toolbar.RadioButton`, `menu.RadioButton`) managed by `ville.ui.form.RadioGroup`.
 */
ville.Interface.define("ville.ui.form.IRadioItem", {
  events: {
    /** Fired when the item was checked or unchecked */
    changeValue: "ville.event.type.Data"
  },

  members: {
    /**
     * Set whether the item is checked
     *
     * @param value {Boolean} whether the item should be checked
     */
    setValue(value) {},

    /**
     * Get whether the item is checked
     *
     * @return {Boolean} whether the item is checked
     */
    getValue() {},

    /**
     * Set the radiogroup, which manages this item
     *
     * @param value {ville.ui.form.RadioGroup|null} The radiogroup managing the item.
     */
    setGroup(value) {
      if (value !== null) {
        this.assertInstance(value, ville.ui.form.RadioGroup);
      }
    },

    /**
     * Get the radiogroup, which manages this item
     *
     * @return {ville.ui.form.RadioGroup|null} The radiogroup managing the item.
     */
    getGroup() {}
  }
});

  }
  return globalThis.ville?.ui?.form?.IRadioItem;
})();
export default IRadioItem;
