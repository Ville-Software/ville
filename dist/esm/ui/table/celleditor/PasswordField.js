import { ville, qx } from "../../../kernel.js";
import __dep_0 from "../../form/PasswordField.js";
import __dep_1 from "./AbstractField.js";

export const PasswordField = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0, __dep_1);
  if (!globalThis.ville?.ui?.table?.celleditor?.PasswordField) {
/**
 * PasswordField Table Cell Editor Factory (`ville.ui.table.celleditor.PasswordField` / `qx.ui.table.celleditor.PasswordField`).
 */
ville.Class.define("ville.ui.table.celleditor.PasswordField", {
  extend: ville.ui.table.celleditor.AbstractField,

  members: {
    _createEditor() {
      return new ville.ui.form.PasswordField();
    }
  }
});

  }
  return globalThis.ville?.ui?.table?.celleditor?.PasswordField;
})();
export default PasswordField;
