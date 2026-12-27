import { ville, qx } from "../../kernel.js";
import __dep_0 from "./Appearance.js";

export const Theme = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0);
  if (!globalThis.ville?.theme?.obsidian?.Theme) {
/**
 * Obsidian Vendor Meta Theme (`ville.theme.obsidian.Theme` — `STRAT-CSS-06`).
 */
ville.Theme.define("ville.theme.obsidian.Theme", {
  title: "Obsidian",

  meta: {
    appearance: ville.theme.obsidian.Appearance
  }
});

  }
  return globalThis.ville?.theme?.obsidian?.Theme;
})();
export default Theme;
