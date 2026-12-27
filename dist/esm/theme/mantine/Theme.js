import { ville, qx } from "../../kernel.js";
import __dep_0 from "./Appearance.js";

export const Theme = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0);
  if (!globalThis.ville?.theme?.mantine?.Theme) {
ville.Theme.define("ville.theme.mantine.Theme",
{  
  title: "Mantine",

  meta :
  {
    appearance : ville.theme.mantine.Appearance
  }
});
  }
  return globalThis.ville?.theme?.mantine?.Theme;
})();
export default Theme;
