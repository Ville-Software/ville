import { ville, qx } from "../../../kernel.js";
import __dep_0 from "../../form/TextField.js";
import __dep_1 from "./AbstractField.js";

export const TextField = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0, __dep_1);
  if (!globalThis.ville?.ui?.table?.celleditor?.TextField) {
/**
 * TextField Table Cell Editor Factory (`ville.ui.table.celleditor.TextField` / `qx.ui.table.celleditor.TextField`).
 */
ville.Class.define("ville.ui.table.celleditor.TextField", {
  extend: ville.ui.table.celleditor.AbstractField,

  members: {
    _createEditor() {
      return new ville.ui.form.TextField();
    }
  }
});

  }
  return globalThis.ville?.ui?.table?.celleditor?.TextField;
})();
export default TextField;
