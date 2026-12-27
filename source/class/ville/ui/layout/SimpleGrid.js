/**
 * Mode 3 SimpleGrid layout (`ville.ui.layout.SimpleGrid`).
 */
ville.Class.define("ville.ui.layout.SimpleGrid", {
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
      init: "simplegrid"
    }
  }
});
