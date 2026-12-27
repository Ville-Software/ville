import { ville, qx } from "../../kernel.js";
import __dep_0 from "./Page.js";

export const ScrollingPage = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0);
  if (!globalThis.ville?.ui?.tabview?.ScrollingPage) {
/**
 * Extension of `{ville.ui.tabview.Page}` that enables native vertical overflow scrolling
 * on the tab panel content.
 */
ville.Class.define("ville.ui.tabview.ScrollingPage", {
  extend: ville.ui.tabview.Page,

  construct(label, icon) {
    this.base(arguments, label, icon);
    this.setStyles({
      overflowY: "auto",
      overflowX: "hidden"
    });
  }
});

  }
  return globalThis.ville?.ui?.tabview?.ScrollingPage;
})();
export default ScrollingPage;
