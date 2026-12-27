import { ville, qx } from "../../kernel.js";
import __dep_0 from "./Appearance.js";

export const Theme = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0);
  if (!globalThis.ville?.theme?.mui?.Theme) {
/**
 * Material UI v9 Meta Theme (`ville.theme.mui.Theme`).
 *
 * Implements the Material UI (`@mui/material` CSS Theme Variables) token and
 * component architecture (`--mui-palette-*`, `--mui-shape-borderRadius`,
 * `--mui-shadows-*`, `--mui-overlays-*`) with Material Blue (`#1976d2` light /
 * `#90caf9` dark), 3-part Umbra/Penumbra/Ambient elevation shadows, OutlinedInput
 * `2px` focus rings, and `data-mui-color-scheme="light|dark"` synchronization.
 */
ville.Theme.define("ville.theme.mui.Theme", {
  title: "Material UI (MUI v9 Design)",

  meta: {
    appearance: ville.theme.mui.Appearance
  }
});

  }
  return globalThis.ville?.theme?.mui?.Theme;
})();
export default Theme;
