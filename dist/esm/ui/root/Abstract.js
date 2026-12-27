import { ville, qx } from "../../kernel.js";
import __dep_0 from "../core/MChildrenHandling.js";
import __dep_1 from "../core/Widget.js";

export const Abstract = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0, __dep_1);
  if (!globalThis.ville?.ui?.root?.Abstract) {
/**
 * Abstract shared base class for Mode 3 root widgets (`ville.ui.root.*`).
 *
 * Extends `ville.ui.core.Widget` directly and includes `ville.ui.core.MChildrenHandling`
 * to expose the public container API (`add`, `addAt`, `addBefore`, `addAfter`,
 * `remove`, `removeAt`, `removeAll`, `getChildren`, `hasChildren`, `indexOf`)
 * for mounting top-level widgets without JS layout or focus-handler queues.
 */
ville.Class.define("ville.ui.root.Abstract", {
  type: "abstract",
  extend: ville.ui.core.Widget,
  include: [ville.ui.core.MChildrenHandling],

  /**
   * Initializes the abstract root widget.
   */
  construct() {
    this.base(arguments);
  },

  properties: {
    /**
     * Appearance selector ID for the root container (defaults to `"root"`).
     */
    appearance: {
      refine: true,
      init: "root"
    },

    /**
     * Whether the root widget and its subtree are enabled.
     */
    enabled: {
      refine: true,
      init: true
    }
  },

  members: {
    /**
     * Identifies this widget as a root container in the widget hierarchy.
     *
     * @returns {boolean} Always `true` for root widgets.
     */
    isRootWidget() {
      return true;
    }
  }
});

  }
  return globalThis.ville?.ui?.root?.Abstract;
})();
export default Abstract;
