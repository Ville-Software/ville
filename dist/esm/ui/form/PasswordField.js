import { ville, qx } from "../../kernel.js";
import __dep_0 from "./IStringForm.js";
import __dep_1 from "./core/Input.js";

export const PasswordField = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0, __dep_1);
  if (!globalThis.ville?.ui?.form?.PasswordField) {
/**
 * Mode 3 PasswordField widget (`ville.ui.form.PasswordField`) rendering a single
 * semantic `<input type="password">` element via `ville.ui.form.core.Input`.
 *
 * @example
 * const password = new ville.ui.form.PasswordField("", "Enter password");
 * password.setRequired(true);
 */
ville.Class.define("ville.ui.form.PasswordField", {
  extend: ville.ui.form.core.Input,
  implement: [ville.ui.form.IStringForm],

  /**
   * Creates a new PasswordField (`<input type="password">`).
   *
   * @param {string|null} [value=""] Initial password value.
   * @param {string|null} [placeholder] Optional placeholder text.
   */
  construct(value = "", placeholder = null) {
    this.base(arguments, "password", value, placeholder);
    this.setAutoComplete("current-password");
  },

  properties: {
    /**
     * Appearance selector ID resolved against the active theme (defaults to `"textfield"`).
     */
    appearance: {
      refine: true,
      init: "textfield"
    }
  }
});

  }
  return globalThis.ville?.ui?.form?.PasswordField;
})();
export default PasswordField;
