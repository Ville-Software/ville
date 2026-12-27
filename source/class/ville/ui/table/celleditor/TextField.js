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
