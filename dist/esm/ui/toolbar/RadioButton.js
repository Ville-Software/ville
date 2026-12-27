import { ville, qx } from "../../kernel.js";
import __dep_0 from "../form/IModel.js";
import __dep_1 from "../form/IRadioItem.js";
import __dep_2 from "../form/MModelProperty.js";
import __dep_3 from "./CheckBox.js";

export const RadioButton = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0, __dep_1, __dep_2, __dep_3);
  if (!globalThis.ville?.ui?.toolbar?.RadioButton) {
/**
 * Radio buttons are used to manage a single selection among multiple toolbar buttons.
 */
ville.Class.define("ville.ui.toolbar.RadioButton", {
  extend: ville.ui.toolbar.CheckBox,
  implement: [ville.ui.form.IRadioItem, ville.ui.form.IModel],
  include: [ville.ui.form.MModelProperty],

  properties: {
    /** The assigned `ville.ui.form.RadioGroup` which handles the switching between registered buttons */
    group: {
      check: "ville.ui.form.RadioGroup",
      nullable: true,
      apply: "_applyGroup"
    },

    /**
     * Prohibit the deselecting of the checked radio button when clicked.
     */
    noEmptySelection: {
      check: "Boolean",
      init: true
    }
  },

  members: {
    _applyGroup(value, old) {
      if (old) {
        old.remove(this);
      }
      if (value) {
        value.add(this);
      }
    },

    _applyValue(value, old) {
      this.base(arguments, value, old);
      if (value) {
        const grp = this.getGroup();
        if (grp) {
          grp.setSelection([this]);
        }
      }
    },

    _onExecute(e) {
      const grp = this.getGroup();
      if (grp && (this.isNoEmptySelection() || !grp.getAllowEmptySelection())) {
        this.setValue(true);
      } else {
        this.toggleValue();
      }
    }
  }
});

  }
  return globalThis.ville?.ui?.toolbar?.RadioButton;
})();
export default RadioButton;
