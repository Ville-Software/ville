/**
 * A MenuBar is a specialized `{ville.ui.toolbar.ToolBar}` with `role="menubar"`.
 */
ville.Class.define("ville.ui.toolbar.MenuBar", {
  extend: ville.ui.toolbar.ToolBar,

  construct() {
    this.base(arguments);
    this.setAttribute("role", "menubar");
  },

  properties: {
    appearance: {
      refine: true,
      init: "menubar"
    }
  }
});
