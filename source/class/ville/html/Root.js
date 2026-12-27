/**
 * Mode 3 root virtual DOM element (`ville.html.Root`) wrapping an existing
 * live root `HTMLElement` (e.g., `<div id="ville-app">`).
 *
 * Replaces `qx.html.Root` with zero dependencies on `qx.html.*`.
 */
ville.Class.define("ville.html.Root", {
  extend: ville.html.Element,

  /**
   * Creates a new root virtual DOM element bound to `elem`.
   *
   * @param {HTMLElement} [elem] Live root DOM element to wrap.
   */
  construct(elem) {
    this.base(arguments, "div");
    this.setRoot(true);

    if (elem) {
      this.useElement(elem);
    }
  }
});
