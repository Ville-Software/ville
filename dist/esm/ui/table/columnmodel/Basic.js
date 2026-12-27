import { ville, qx } from "../../../kernel.js";
import __dep_0 from "../celleditor/TextField.js";
import __dep_1 from "../cellrenderer/Default.js";
import __dep_2 from "../headerrenderer/Default.js";

export const Basic = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0, __dep_1, __dep_2);
  if (!globalThis.ville?.ui?.table?.columnmodel?.Basic) {
/**
 * Basic Table Column Model (`ville.ui.table.columnmodel.Basic` / `qx.ui.table.columnmodel.Basic`).
 *
 * Manages per-column data cell renderers (`setDataCellRenderer`), header cell renderers
 * (`setHeaderCellRenderer`), cell editor factories (`setCellEditorFactory`), column widths
 * (`setColumnWidth`), visibility (`setColumnVisible`), and column reordering (`moveColumn`, `setColumnsOrder`).
 */
ville.Class.define("ville.ui.table.columnmodel.Basic", {
  extend: ville.core.Object,

  construct() {
    // @ts-ignore
    this.base(arguments);
    this.__columnDataArr = [];
    this.__overallColumnArr = [];
    this.__visibleColumnArr = [];
    this.__colToOverallXMap = {};
    this.__colToVisibleXMap = {};
    this.__defaultDataRenderer = new ville.ui.table.cellrenderer.Default();
    this.__defaultHeaderRenderer = new ville.ui.table.headerrenderer.Default();
    this.__defaultEditorFactory = new ville.ui.table.celleditor.TextField();
  },

  events: {
    widthChanged: "ville.event.type.Data",
    visibilityChangedPre: "ville.event.type.Data",
    visibilityChanged: "ville.event.type.Data",
    orderChanged: "ville.event.type.Data",
    headerCellRendererChanged: "ville.event.type.Data"
  },

  members: {
    /** @type {Array<Object>|null} @private */
    __columnDataArr: null,

    /** @type {number[]|null} @private */
    __overallColumnArr: null,

    /** @type {number[]|null} @private */
    __visibleColumnArr: null,

    /** @type {Object<number, number>|null} @private */
    __colToOverallXMap: null,

    /** @type {Object<number, number>|null} @private */
    __colToVisibleXMap: null,

    /** @type {ville.ui.table.ICellRenderer|null} @private */
    __defaultDataRenderer: null,

    /** @type {ville.ui.table.IHeaderRenderer|null} @private */
    __defaultHeaderRenderer: null,

    /** @type {ville.ui.table.ICellEditorFactory|null} @private */
    __defaultEditorFactory: null,

    /** @type {ville.ui.table.Table|null} @protected */
    _table: null,

    /**
     * Initializes the column model for `colCount` columns.
     *
     * @param {number} colCount Number of columns in the table model.
     * @param {ville.ui.table.Table} [table] Owning table widget.
     */
    init(colCount, table) {
      if (table) {
        this._table = table;
      }
      const count = Math.max(0, Number(colCount) || 0);
      const prevData = this.__columnDataArr || [];
      this.__columnDataArr = [];
      this.__overallColumnArr = [];

      for (let c = 0; c < count; c++) {
        const existing = prevData[c];
        this.__columnDataArr[c] = existing || {
          width: null,
          visible: true,
          dataRenderer: null,
          headerRenderer: null,
          editorFactory: null
        };
        this.__overallColumnArr.push(c);
      }
      this._rebuildColumnMaps();
    },

    _ensureColEntry(col) {
      if (!this.__columnDataArr) {
        this.__columnDataArr = [];
        this.__overallColumnArr = [];
      }
      while (this.__columnDataArr.length <= col) {
        const idx = this.__columnDataArr.length;
        this.__columnDataArr.push({
          width: null,
          visible: true,
          dataRenderer: null,
          headerRenderer: null,
          editorFactory: null
        });
        this.__overallColumnArr.push(idx);
      }
      this._rebuildColumnMaps();
      return this.__columnDataArr[col];
    },

    _rebuildColumnMaps() {
      this.__visibleColumnArr = [];
      this.__colToOverallXMap = {};
      this.__colToVisibleXMap = {};
      for (let overX = 0; overX < this.__overallColumnArr.length; overX++) {
        const col = this.__overallColumnArr[overX];
        this.__colToOverallXMap[col] = overX;
        const entry = this.__columnDataArr[col];
        if (!entry || entry.visible !== false) {
          this.__colToVisibleXMap[col] = this.__visibleColumnArr.length;
          this.__visibleColumnArr.push(col);
        }
      }
    },

    setDataCellRenderer(col, renderer) {
      const entry = this._ensureColEntry(col);
      entry.dataRenderer = renderer;
      if (this._table) this._table._scheduleTableRender();
    },

    getDataCellRenderer(col) {
      const entry = this.__columnDataArr?.[col];
      return (entry && entry.dataRenderer) || this.__defaultDataRenderer;
    },

    setHeaderCellRenderer(col, renderer) {
      const entry = this._ensureColEntry(col);
      entry.headerRenderer = renderer;
      this.fireDataEvent("headerCellRendererChanged", { col });
      if (this._table) this._table._scheduleTableRender();
    },

    getHeaderCellRenderer(col) {
      const entry = this.__columnDataArr?.[col];
      return (entry && entry.headerRenderer) || this.__defaultHeaderRenderer;
    },

    setCellEditorFactory(col, factory) {
      const entry = this._ensureColEntry(col);
      entry.editorFactory = factory;
      if (this._table) this._table._scheduleTableRender();
    },

    getCellEditorFactory(col) {
      const entry = this.__columnDataArr?.[col];
      return (entry && entry.editorFactory) || this.__defaultEditorFactory;
    },

    setColumnWidth(col, width, isMouseAction = false) {
      const entry = this._ensureColEntry(col);
      const oldWidth = entry.width;
      if (oldWidth === width) return;
      entry.width = width;
      this.fireDataEvent("widthChanged", {
        col,
        newWidth: width,
        oldWidth,
        isMouseAction: Boolean(isMouseAction)
      });
      if (this._table) {
        this._table._syncColumnWidthFromModel(col, width);
      }
    },

    getColumnWidth(col) {
      const entry = this.__columnDataArr?.[col];
      return entry && entry.width != null ? entry.width : 115;
    },

    setColumnVisible(col, visible) {
      const entry = this._ensureColEntry(col);
      const boolVis = Boolean(visible);
      if (entry.visible === boolVis) return;
      const data = { col, visible: boolVis };
      this.fireDataEvent("visibilityChangedPre", data);
      entry.visible = boolVis;
      this._rebuildColumnMaps();
      this.fireDataEvent("visibilityChanged", data);
      if (this._table) {
        this._table._syncColumnVisibleFromModel(col, boolVis);
      }
    },

    isColumnVisible(col) {
      const entry = this.__columnDataArr?.[col];
      return entry ? entry.visible !== false : true;
    },

    setColumnsOrder(overallXPosToColArr) {
      if (!Array.isArray(overallXPosToColArr)) return;
      this.__overallColumnArr = overallXPosToColArr.slice();
      this._rebuildColumnMaps();
      this.fireDataEvent("orderChanged", {
        col: 0,
        fromOverXPos: 0,
        toOverXPos: 0
      });
      if (this._table) this._table._scheduleTableRender();
    },

    moveColumn(fromOverXPos, toOverXPos) {
      if (
        fromOverXPos === toOverXPos ||
        fromOverXPos < 0 ||
        fromOverXPos >= this.__overallColumnArr.length
      ) {
        return;
      }
      const [col] = this.__overallColumnArr.splice(fromOverXPos, 1);
      const clampedTo = Math.max(0, Math.min(toOverXPos, this.__overallColumnArr.length));
      this.__overallColumnArr.splice(clampedTo, 0, col);
      this._rebuildColumnMaps();
      this.fireDataEvent("orderChanged", {
        col,
        fromOverXPos,
        toOverXPos: clampedTo
      });
      if (this._table) this._table._scheduleTableRender();
    },

    getOverallColumnCount() {
      return this.__overallColumnArr ? this.__overallColumnArr.length : 0;
    },

    getVisibleColumnCount() {
      return this.__visibleColumnArr ? this.__visibleColumnArr.length : 0;
    },

    getVisibleColumns() {
      return this.__visibleColumnArr ? this.__visibleColumnArr.slice() : [];
    },

    getOverallX(col) {
      return this.__colToOverallXMap?.[col];
    },

    getOverallColumnAtX(overXPos) {
      return this.__overallColumnArr?.[overXPos];
    },

    getVisibleX(col) {
      return this.__colToVisibleXMap?.[col];
    },

    getVisibleColumnAtX(visXPos) {
      return this.__visibleColumnArr?.[visXPos];
    }
  },

  destruct() {
    this._disposeObjects(
      "__defaultDataRenderer",
      "__defaultHeaderRenderer",
      "__defaultEditorFactory"
    );
    this.__columnDataArr = null;
    this.__overallColumnArr = null;
    this.__visibleColumnArr = null;
    this.__colToOverallXMap = null;
    this.__colToVisibleXMap = null;
    this._table = null;
  }
});

  }
  return globalThis.ville?.ui?.table?.columnmodel?.Basic;
})();
export default Basic;
