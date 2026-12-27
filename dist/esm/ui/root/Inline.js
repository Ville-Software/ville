import { ville, qx } from "../../kernel.js";
import __dep_0 from "../../html/Element.js";
import __dep_1 from "../../html/Root.js";
import __dep_2 from "./Abstract.js";

export const Inline = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0, __dep_1, __dep_2);
  if (!globalThis.ville?.ui?.root?.Inline) {
/**
 * Inline root widget for embedding Mode 3 (`ville.ui.*`) widgets into any existing
 * host DOM element (Strangler-Fig migrations, Laravel Blade templates, or partial-page
 * mounts without taking over `document.body` or `#ville-app`).
 *
 * Replaces `qx.ui.root.Inline` with a lightweight Path B wrapper around `ville.html.Root`.
 *
 * @example
 * const root = new ville.ui.root.Inline(document.getElementById("sidebar-widget"));
 * root.add(new ville.ui.form.Button("Save"));
 */
ville.Class.define("ville.ui.root.Inline", {
  extend: ville.ui.root.Abstract,

  /**
   * Creates a new inline root bound to a caller-supplied DOM element (or ID/CSS selector).
   *
   * @param {HTMLElement|string} el Host DOM element, element ID, or CSS selector.
   */
  construct(el) {
    this.__hostEl = el;

    this.base(arguments);

    // Eagerly materialize and bind the ville.html.Root element
    this.getContentElement();
  },

  members: {
    /** @type {HTMLElement|string|null} @private */
    __hostEl: null,

    /**
     * Resolves the caller-supplied host DOM element and binds a `ville.html.Root` to it.
     *
     * @this {ville.ui.root.Inline}
     * @returns {ville.html.Root} Root HTML element wrapper.
     * @protected
     */
    _createContentElement() {
      let elem = this.__hostEl;
      if (typeof elem === "string" && typeof document !== "undefined") {
        elem = document.getElementById(elem) || document.querySelector(elem);
      }

      if (!elem || typeof elem !== "object") {
        throw new Error(
          `ville.ui.root.Inline: Unable to resolve host DOM element (${String(this.__hostEl)}).`
        );
      }

      const root = new ville.html.Root(/** @type {HTMLElement} */ (elem));
      root.connectObject(this);

      ville.html.Element.flush();

      return root;
    },

    /**
     * Disposes the inline root widget and clears Ville-managed children without
     * removing the host container element from the page.
     *
     * @this {ville.ui.root.Inline}
     */
    destroy() {
      if (this.isDisposed()) {
        return;
      }
      this.base(arguments);
    }
  },

  destruct() {
    this.__hostEl = null;
  }
});

  }
  return globalThis.ville?.ui?.root?.Inline;
})();
export default Inline;
