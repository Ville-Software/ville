import { ville, qx } from "../../kernel.js";
import __dep_0 from "./AbstractGui.js";
import __dep_1 from "../core/Box.js";
import __dep_2 from "../root/Application.js";

export const Standalone = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0, __dep_1, __dep_2);
  if (!globalThis.ville?.ui?.application?.Standalone) {
/**
 * Concrete Mode 3 standalone application base class (`ville.ui.application.Standalone`).
 *
 * Sets `ville.cssLayout` to `true` and mounts a pure DOM root widget
 * (`ville.ui.root.Application`) inside `<div id="ville-app">` without loading
 * Qooxdoo v7's JS layout engine or DOM event handlers.
 *
 * @example
 * qx.Class.define("myapp.Application", {
 *   extend: ville.ui.application.Standalone,
 *   members: {
 *     main() {
 *       super.main();
 *       const btn = new ville.ui.form.Button("Hello Mode 3");
 *       this.getRoot().add(btn);
 *     }
 *   }
 * });
 */
ville.Class.define("ville.ui.application.Standalone", {
  extend: ville.ui.application.AbstractGui,

  environment: {
    "ville.cssLayout": true
  },

  members: {
    /**
     * Initializes Mode 3 runtime environment rules and delegates root
     * creation to `super.main()`.
     *
     * @this {ville.ui.application.Standalone}
     */
    main() {
      if (ville.core.Environment.get("ville.cssEngine") == "mantine") {
        // Hook for optional Mantine-specific application initialization
      }

      this.base(arguments);
    },

    /**
     * Instantiates the Mode 3 `ville.ui.root.Application` bound to `document`
     * (or a lightweight headless `Box` root when running in Node.js SSR / CLI tests).
     *
     * @returns {ville.ui.core.Widget} Application root widget.
     * @protected
     */
    _createRootWidget() {
      if (typeof document === "undefined") {
        return new ville.ui.core.Box("div");
      }
      return new ville.ui.root.Application(document);
    }
  },

  defer(statics) {
    if (globalThis.ville) {
      globalThis.ville.application = globalThis.ville.application || {};
      globalThis.ville.application.Standalone = statics;
    }
    if (globalThis.qx) {
      globalThis.qx.application = globalThis.qx.application || {};
      globalThis.qx.application.Standalone = statics;
    }
  }
});

  }
  return globalThis.ville?.ui?.application?.Standalone;
})();
export default Standalone;
