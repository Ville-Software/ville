import { ville, qx } from "../../kernel.js";
import __dep_0 from "./Appearance.js";

export const Theme = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0);
  if (!globalThis.ville?.theme?.carbon?.Theme) {
/**
 * IBM Carbon v11 Meta Theme (`ville.theme.carbon.Theme`).
 *
 * Implements the IBM Carbon Design System (`@carbon/styles` v1.119.0) token and
 * component architecture (`g10` White/Gray-10 Light & `g100` Gray-100 Dark) with
 * IBM Blue 60 (`#0f62fe`) primary interactive accents, IBM Plex Sans / Mono
 * typography scale, `0px` sharp architectural geometry, bottom-bordered `--cds-field-01`
 * form inputs, and `2px` inset focus rings.
 */
ville.Theme.define("ville.theme.carbon.Theme", {
  title: "IBM Carbon v11 (Design System)",

  meta: {
    appearance: ville.theme.carbon.Appearance
  }
});

  }
  return globalThis.ville?.theme?.carbon?.Theme;
})();
export default Theme;
