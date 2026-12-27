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
