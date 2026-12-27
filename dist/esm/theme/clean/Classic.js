import { ville, qx } from "../../kernel.js";
import __dep_0 from "./Appearance.js";

export const Classic = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0);
  if (!globalThis.ville?.theme?.clean?.Classic) {
/**
 * ville.Clean Meta Theme — Classic Variant (`ville.theme.clean.Classic`).
 *
 * Semantic UI-inspired classic tactile variant with subtle vertical gradients,
 * inset bevel highlights, recessed input depth, and Light & Dark mode support.
 */
ville.Theme.define("ville.theme.clean.Classic", {
  title: "Clean - Classic (ville.Clean)",

  meta: {
    appearance: ville.theme.clean.Appearance
  }
});

  }
  return globalThis.ville?.theme?.clean?.Classic;
})();
export default Classic;
