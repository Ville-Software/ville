/**
 * A Separator used as a visual divider between items in a `{ville.ui.toolbar.ToolBar}`.
 */
ville.Class.define("ville.ui.toolbar.Separator", {
  extend: ville.ui.core.Divider,

  construct() {
    this.base(arguments);
    this.setOrientation("vertical");
  },

  properties: {
    appearance: {
      refine: true,
      init: "toolbar-separator"
    }
  }
});
