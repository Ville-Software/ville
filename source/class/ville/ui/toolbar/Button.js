/**
 * Toolbar buttons are specialized `{ville.ui.form.Button}` instances styled for `{ville.ui.toolbar.ToolBar}`.
 */
ville.Class.define("ville.ui.toolbar.Button", {
  extend: ville.ui.form.Button,

  construct(label, icon, command) {
    this.base(arguments, label, icon, command);
  },

  properties: {
    appearance: {
      refine: true,
      init: "toolbar-button"
    },

    show: {
      refine: true,
      init: "both"
    },

    focusable: {
      refine: true,
      init: false
    }
  }
});
