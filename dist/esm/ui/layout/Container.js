import { ville, qx } from "../../kernel.js";
import __dep_0 from "../core/Box.js";

export const Container = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0);
  if (!globalThis.ville?.ui?.layout?.Container) {
/**
 * Mode 3 Container layout (`ville.ui.layout.Container`).
 */
ville.Class.define("ville.ui.layout.Container", {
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
      init: "layout-container"
    },

    /**
     * Container max-width size scale (`"xs"`–`"xl"`).
     */
    size: {
      check: ["xs", "sm", "md", "lg", "xl"],
      nullable: true,
      themeable: true,
      apply: "_applySize",
      event: "changeSize"
    },

    /**
     * Whether the container spans 100% width (`"fluid"` state).
     */
    fluid: {
      check: "Boolean",
      init: false,
      themeable: true,
      apply: "_applyFluid",
      event: "changeFluid"
    }
  },

  members: {
    _applySize(value, old) {
      this._syncModifierState("size", value, old);
    },

    _applyFluid(value) {
      value ? this.addState("fluid") : this.removeState("fluid");
    }
  }
});

  }
  return globalThis.ville?.ui?.layout?.Container;
})();
export default Container;
