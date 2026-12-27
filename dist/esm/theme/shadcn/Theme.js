import { ville, qx } from "../../kernel.js";
import __dep_0 from "./Appearance.js";

export const Theme = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0);
  if (!globalThis.ville?.theme?.shadcn?.Theme) {
/**
 * shadcn/ui Vendor Meta Theme (`ville.theme.shadcn.Theme` — `STRAT-CSS-06`).
 */
ville.Theme.define("ville.theme.shadcn.Theme", {
  title: "shadcn/ui",

  meta: {
    appearance: ville.theme.shadcn.Appearance
  }
});

  }
  return globalThis.ville?.theme?.shadcn?.Theme;
})();
export default Theme;
