import { ville, qx } from "../../kernel.js";
import __dep_0 from "../list/List.js";

export const List = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0);
  if (!globalThis.ville?.ui?.form?.List) {
/**
 * Unified `ville.ui.form.List` alias extending `{ville.ui.list.List}` (`STRAT-WIDGET-08`).
 *
 * Ensures both `new ville.ui.form.List()` and `new ville.ui.list.List()` share
 * the exact same non-virtual `MDataView` + `<template>` cloning engine.
 */
ville.Class.define("ville.ui.form.List", {
  extend: ville.ui.list.List
});

  }
  return globalThis.ville?.ui?.form?.List;
})();
export default List;
