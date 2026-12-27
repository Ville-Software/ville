import { ville, qx } from "../../kernel.js";
import __dep_0 from "./IStringForm.js";
import __dep_1 from "./core/Input.js";

export const TextField = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0, __dep_1);
  if (!globalThis.ville?.ui?.form?.TextField) {
/**
 * Mode 3 TextField widget (`ville.ui.form.TextField`) rendering a single
 * semantic `<input type="text">` element via `ville.ui.form.core.Input`.
 *
 * @example
 * const username = new ville.ui.form.TextField("", "Enter username");
 * username.setRequired(true);
 */
ville.Class.define("ville.ui.form.TextField", {
  extend: ville.ui.form.core.Input,
  implement: [ville.ui.form.IStringForm],

  /**
   * Creates a new TextField (`<input type="text">`).
   *
   * @param {string|null} [value=""] Initial text value.
   * @param {string|null} [placeholder] Optional placeholder text.
   */
  construct(value = "", placeholder = null) {
    this.base(arguments, "text", value, placeholder);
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
  return globalThis.ville?.ui?.form?.TextField;
})();
export default TextField;
