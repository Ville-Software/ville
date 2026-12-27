import { ville, qx } from "../../kernel.js";
import __dep_0 from "../form/IBooleanForm.js";
import __dep_1 from "./Button.js";

export const CheckBox = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0, __dep_1);
  if (!globalThis.ville?.ui?.menu?.CheckBox) {
/**
 * Mode 3 / Path B Checkable Menu Item (`ville.ui.menu.CheckBox` — `STRAT-CORE-09`).
 *
 * Extends `ville.ui.menu.Button` (`<button role="menuitemcheckbox">`) with a reactive
 * boolean `value` property, `aria-checked` state, and `<svg><use>` `CHECK` sprite icon
 * when checked—using semantic HTML instead of `qx.ui.menu.AbstractButton` and `ButtonLayout`.
 */
ville.Class.define("ville.ui.menu.CheckBox", {
  extend: ville.ui.menu.Button,
  implement: [ville.ui.form.IBooleanForm],

  /**
   * @param {string|null} [label] Initial menu item label.
   * @param {ville.ui.menu.Menu|null} [menu] Optional submenu popover.
   * @param {boolean} [value=false] Initial checked state.
   */
  construct(label, menu, value = false) {
    // @ts-ignore
    this.base(arguments, label, null, null, menu);

    this.setAriaRole("menuitemcheckbox");
    this.getContentElement().setAttribute("aria-checked", "false");

    this.addListener("execute", this._onExecute, this);

    if (value) {
      this.setValue(true);
    }
  },

  properties: {
    appearance: {
      refine: true,
      init: "menu-checkbox"
    },

    /** Whether the menu checkbox item is checked. */
    value: {
      check: "Boolean",
      init: false,
      nullable: true,
      apply: "_applyValue",
      event: "changeValue"
    }
  },

  members: {
    /**
     * @lint ignoreReferenceField(_bindableProperties)
     */
    _bindableProperties: ["enabled", "label", "toolTipText", "value", "menu"],

    _applyValue(value) {
      const checked = Boolean(value);
      checked ? this.addState("checked") : this.removeState("checked");
      this.setIcon(checked ? "CHECK" : null);
      this.getContentElement().setAttribute("aria-checked", String(checked));
    },

    _onExecute() {
      this.toggleValue();
    }
  }
});

  }
  return globalThis.ville?.ui?.menu?.CheckBox;
})();
export default CheckBox;
