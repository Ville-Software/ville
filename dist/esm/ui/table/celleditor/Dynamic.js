import { ville, qx } from "../../../kernel.js";
import __dep_0 from "../ICellEditorFactory.js";
import __dep_1 from "./TextField.js";

export const Dynamic = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0, __dep_1);
  if (!globalThis.ville?.ui?.table?.celleditor?.Dynamic) {
/**
 * Dynamic Per-Cell Table Cell Editor Factory (`ville.ui.table.celleditor.Dynamic` / `qx.ui.table.celleditor.Dynamic`).
 */
ville.Class.define("ville.ui.table.celleditor.Dynamic", {
  extend: ville.core.Object,
  implement: [ville.ui.table.ICellEditorFactory],

  construct(cellEditorFactoryFunction = null) {
    // @ts-ignore
    this.base(arguments);
    this.__editorToFactoryMap = new WeakMap();
    if (cellEditorFactoryFunction) {
      this.setCellEditorFactoryFunction(cellEditorFactoryFunction);
    }
  },

  properties: {
    cellEditorFactoryFunction: {
      check: "Function",
      nullable: true,
      init: null
    }
  },

  members: {
    createCellEditor(cellInfo) {
      const fn = this.getCellEditorFactoryFunction();
      const factory =
        typeof fn === "function"
          ? fn(cellInfo)
          : new ville.ui.table.celleditor.TextField();
      const editor = factory.createCellEditor(cellInfo);
      if (editor && typeof editor === "object") {
        this.__editorToFactoryMap.set(editor, factory);
      }
      return editor;
    },

    getCellEditorValue(cellEditor) {
      const factory =
        cellEditor && this.__editorToFactoryMap.get(cellEditor);
      if (factory && typeof factory.getCellEditorValue === "function") {
        return factory.getCellEditorValue(cellEditor);
      }
      return cellEditor && typeof cellEditor.getValue === "function"
        ? cellEditor.getValue()
        : null;
    }
  }
});

  }
  return globalThis.ville?.ui?.table?.celleditor?.Dynamic;
})();
export default Dynamic;
