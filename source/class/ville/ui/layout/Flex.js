/**
 * Mode 3 Flex container (`ville.ui.layout.Flex`).
 */
ville.Class.define("ville.ui.layout.Flex", {
  extend: ville.ui.core.Box,

  /**
   * @param {string} [component="div"] Root HTML tag name.
   */
  construct(component) {
    this.base(arguments, component);
  },

  properties: {
    appearance: {
      refine: true,
      init: "layout-flex"
    }
  }
});
