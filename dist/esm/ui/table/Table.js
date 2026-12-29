import { ville, qx } from "../../kernel.js";
import __dep_0 from "../../html/Element.js";
import __dep_1 from "../../html/Serializer.js";
import __dep_2 from "../basic/Label.js";
import __dep_3 from "../core/Box.js";
import __dep_4 from "../core/MDataView.js";
import __dep_5 from "../core/Widget.js";
import __dep_6 from "../form/Button.js";
import __dep_7 from "../icon/Default.js";
import __dep_8 from "../layout/VBox.js";
import __dep_9 from "../navigation/Pagination.js";
import __dep_10 from "./columnmodel/Resize.js";
import __dep_11 from "./model/Simple.js";
import __dep_12 from "./selection/Model.js";
import __dep_13 from "../theme/manager/Meta.js";

export const Table = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0, __dep_1, __dep_2, __dep_3, __dep_4, __dep_5, __dep_6, __dep_7, __dep_8, __dep_9, __dep_10, __dep_11, __dep_12, __dep_13);
  if (!globalThis.ville?.ui?.table?.Table) {
/**
 * Ville UI's `QxLayout`-Style Take on `qx.ui.table.Table` (`ville.ui.table.Table` — `STRAT-WIDGET-08`, `STRAT-CORE-07`, `STRAT-CORE-09`).
 *
 * Layers Qooxdoo's high-level `qx.ui.table.Table` developer ergonomics directly onto
 * Ville UI's pure semantic HTML5 `<table>` foundation (`SimpleTable`):
 *  - **Direct Semantic `<table>` Architecture**: Renders a real semantic
 *    `<table>` (`<thead>`, `<tbody>`, `<tfoot>`, `<tr>`, `<th scope="col">`, `<td>`) inside a
 *    native overflow scroll container (`scrollend`) with sticky `<thead>` (`position: sticky`).
 *  - **100% `ITableModel` / `ville.ui.table.model.Simple` Contract**:
 *    Accepts `new ville.ui.table.Table(tableModel)` or `setTableModel(model)`, automatically
 *    synchronizing columns, sorting (`sortByColumn`), filtering (`searchQuery`), and edits (`setValue`).
 *  - **Two-Tier Vertical Scaling (`STRAT-WIDGET-08`)**:
 *    * **Tier 1 (< `virtualThreshold` rows, default 250)**: Native CSS `content-visibility: auto` on `<tr>`.
 *    * **Tier 2 (>= `virtualThreshold` rows, up to 100,000+ rows)**: Windowed `<tbody>` rendering
 *      only the visible viewport slice (~35 rows) + top/bottom `<tr class="ville-table-spacer">` rows
 *      driven by native `scroll` / `scrollend` events at 60/120 FPS.
 *  - **Wide-Table & Pinned Columns Architecture (`2026-12-04`)**:
 *    * Supports dozens of columns cleanly via `wideMode` (`"auto" | "true" | "false"`), `minColumnWidth`,
 *      horizontal `MScrollShadow`, **Frozen/Pinned Left & Right Columns** (`pinnedLeftColumns`,
 *      `pinnedRightColumns` via CSS `position: sticky` + dynamic scroll-edge elevation shadow),
 *      per-column visibility (`setColumnVisible(col, bool)`), and an interactive `#top-layer`
 *      **Column Visibility Chooser Popover** (`columnMenuVisible: true`).
 *  - **Inline Double-Click Cell Editing**, **Pointer-Captured Column Resizing**, and
 *    **Zero-DOM-Mutation Live Search Highlighting (`CSS.highlights`)**.
 *
 * @childControl toolbar-bar {ville.ui.core.Box} Optional top utility bar hosting the Column Visibility Popover button
 * @childControl scroll-viewport {ville.ui.core.Box} Native overflow scroll wrapper around the semantic `<table>`
 * @childControl table-el {ville.ui.core.Widget} The inner semantic `<table>` element
 * @childControl statusbar {ville.ui.basic.Label} Footer status bar displaying row, column & selection counts
 */
ville.Class.define("ville.ui.table.Table", {
  extend: ville.ui.core.Box,

  /**
   * @param {ville.ui.table.ITableModel|null} [tableModel=null] Optional initial table model.
   */
  construct(tableModel = null, custom = null) {
    // @ts-ignore
    this.base(arguments, new ville.ui.layout.VBox(0));
    this.addClass("ville-table");

    this.__custom = custom || null;
    this.__columnWidths = {};
    this.__columnAlignments = {};
    this.__hiddenColumns = new Set();
    this.__selectedRowIndices = new Set();
    this.__anchorRowIndex = -1;
    this.__scrollTop = 0;
    this.__focusedCol = 0;
    this.__focusedRow = 0;
    this.__activeEditContext = null;
    this.__syncingSelectionModel = false;
    this.__expandedRows = new Set();
    this.__columnOrder = null;
    this.__emptyWidget = null;
    this.__filterPopoverEl = null;
    this.__dragColState = null;

    const sm = new ville.ui.table.selection.Model();
    this.setSelectionModel(sm);

    const tcm =
      custom && typeof custom.tableColumnModel === "function"
        ? custom.tableColumnModel(this)
        : new ville.ui.table.columnmodel.Resize();
    this.setTableColumnModel(tcm);

    this._createChildControl("scroll-viewport");
    this._createChildControl("statusbar");

    this.__vendorThemeListenerId = ville.ui.theme.manager.Meta.getInstance().addListener(
      "changeVendorTheme",
      this._scheduleTableRender,
      this
    );

    if (tableModel) {
      this.setTableModel(tableModel);
    } else {
      this.setTableModel(new ville.ui.table.model.Simple());
    }
  },

  events: {
    /** Fired when a row is clicked/selected. Data: `{ rowIndex, rowData, selectedIndices }` */
    rowSelect: "ville.event.type.Data",

    /** Fired when the selection changes (`changeSelection` compatibility). */
    changeSelection: "ville.event.type.Data",

    /** Fired when an editable cell's value is modified by the user. Data: `{ row, col, value, oldValue }` */
    dataEdited: "ville.event.type.Data",

    /** Fired when a cell is tapped/clicked. Data: `{ row, col }` */
    cellTap: "ville.event.type.Data",

    /** Fired when a cell is double-clicked. Data: `{ row, col }` */
    cellDbltap: "ville.event.type.Data",

    /** Fired when column visibility changes. Data: `{ columnIndex, visible }` */
    columnVisibilityChanged: "ville.event.type.Data",

    /** Fired when a table row is right-clicked (`contextmenu`). Data: `{ rowIndex, colIndex, rowData, nativeEvent }` */
    rowContextMenu: "ville.event.type.Data",

    /** Fired when a row is expanded or collapsed (`v1.1` Sprint 5). Data: `{ rowIndex, expanded, expandedRows }` */
    rowExpandChange: "ville.event.type.Data",

    /** Fired when visible columns are reordered (`v1.1` Sprint 5). Data: `{ order, from, to }` */
    columnOrderChanged: "ville.event.type.Data"
  },

  properties: {
    appearance: {
      refine: true,
      init: "table"
    },

    /** Attached `ville.ui.table.ITableModel` (e.g. `ville.ui.table.model.Simple`). */
    tableModel: {
      check: "ville.ui.table.ITableModel",
      nullable: true,
      init: null,
      apply: "_applyTableModel",
      event: "changeTableModel"
    },

    /** Row height in pixels used for `contain-intrinsic-size` and Tier 2 windowing. */
    rowHeight: {
      check: "Integer",
      init: 34,
      apply: "_scheduleTableRender"
    },

    /** Row count threshold at which Tier 2 windowed `<tbody>` virtualization activates. */
    virtualThreshold: {
      check: "Integer",
      init: 250,
      apply: "_scheduleTableRender"
    },

    /** Maximum viewport height of the scrollable table area (in pixels or CSS string). */
    viewportHeight: {
      init: 260,
      apply: "_applyViewportHeight"
    },

    /** Whether alternating rows are striped (`false`, `true` / `"odd"`, or `"even"`). */
    striped: {
      init: true,
      apply: "_scheduleTableRender"
    },

    /** Whether hovering over a `<tbody>` row highlights it (`data-hover`). */
    highlightOnHover: {
      check: "Boolean",
      init: true,
      apply: "_scheduleTableRender"
    },

    /** Whether vertical borders are drawn between columns (`data-with-column-border`). */
    withColumnBorders: {
      check: "Boolean",
      init: true,
      apply: "_scheduleTableRender"
    },

    /** Whether horizontal borders are drawn between rows (`data-with-row-border`). */
    withRowBorders: {
      check: "Boolean",
      init: true,
      apply: "_scheduleTableRender"
    },

    /** Whether the footer status bar (`"Showing X of Y rows"`) is visible. */
    statusBarVisible: {
      check: "Boolean",
      init: true,
      apply: "_applyStatusBarVisible"
    },

    /**
     * Whether table cells are rendered in compact single-line mode (`true` by default):
     * cell content does not wrap and truncates with an ellipsis (`text-overflow: ellipsis`)
     * while exposing the full cell value via a native hover `title` tooltip.
     */
    compact: {
      check: "Boolean",
      init: true,
      apply: "_applyCompact",
      event: "changeCompact"
    },

    /**
     * Number of leading visible columns frozen to the left edge (`position: sticky; left: ...`).
     */
    pinnedLeftColumns: {
      check: "Integer",
      init: 0,
      apply: "_scheduleTableRender",
      event: "changePinnedLeftColumns"
    },

    /**
     * Number of trailing visible columns frozen to the right edge (`position: sticky; right: ...`).
     */
    pinnedRightColumns: {
      check: "Integer",
      init: 0,
      apply: "_scheduleTableRender",
      event: "changePinnedRightColumns"
    },

    /**
     * Minimum column width in pixels applied when rendering wide horizontal tables (`default: 115`).
     */
    minColumnWidth: {
      check: "Integer",
      init: 115,
      apply: "_scheduleTableRender"
    },

    /**
     * Horizontal wide-table sizing mode:
     * - `"auto"` (default): Activates `width: max-content; min-width: 100%` automatically when
     *   visible column count >= `8` or when `pinnedLeftColumns` / `pinnedRightColumns` > `0`.
     * - `"true"`: Always sizes table horizontally to `max-content` with horizontal scrolling.
     * - `"false"`: Stretches/fits columns within `100%` container width.
     */
    wideMode: {
      check: ["auto", "true", "false"],
      init: "auto",
      apply: "_scheduleTableRender"
    },

    /**
     * Whether to display a header bar with an interactive `Columns (visible/total)` Popover
     * checklist for toggling columns in wide tables (`false` by default).
     */
    columnMenuVisible: {
      check: "Boolean",
      init: false,
      apply: "_applyColumnMenuVisible"
    },

    /** Built-in Empty State outline icon name (`ville.ui.icon.Default.GLYPHS` key) shown when `rowCount === 0`. */
    emptyIcon: {
      check: "String",
      init: "SEARCH",
      apply: "_scheduleTableRender"
    },

    /** Built-in Empty State primary heading shown when `rowCount === 0`. */
    emptyTitle: {
      check: "String",
      init: "No records found",
      apply: "_scheduleTableRender"
    },

    /** Built-in Empty State secondary message shown below `emptyTitle` when `rowCount === 0`. */
    emptySubtitle: {
      check: "String",
      nullable: true,
      init: "Try adjusting your search or filter criteria.",
      apply: "_scheduleTableRender"
    },

    /** Selection mode (`"none"`, `"single"`, `"multi"`). */
    selectionMode: {
      check: ["none", "single", "multi"],
      init: "single",
      apply: "_applySelectionMode"
    },

    /** Row focus indicator visibility (Qooxdoo Table compatibility). */
    showCellFocusIndicator: {
      check: "Boolean",
      init: true
    },

    /** Optional callback `(rowData, rowIndex) => string|null` returning extra CSS class(es) for each `<tr>`. */
    rowClassCallback: {
      check: "Function",
      nullable: true,
      init: null,
      apply: "_scheduleTableRender"
    },

    /** Live search substring highlighted across visible cells via `CSS.highlights`. */
    highlightQuery: {
      check: "String",
      nullable: true,
      init: null,
      apply: "_applyHighlightQuery"
    },

    /** Optional `ville.ui.menu.Menu` automatically opened on row right-click (`contextmenu`). */
    contextMenu: {
      nullable: true,
      init: null,
      event: "changeContextMenu"
    },

    /** Row density preset (`"compact"`, `"normal"`, `"comfortable"` — `v1.1` Sprint 5). */
    density: {
      check: ["compact", "normal", "comfortable"],
      init: "normal",
      themeable: true,
      apply: "_applyDensity",
      event: "changeDensity"
    },

    /** Loading shimmer / overlay state (`aria-busy="true"` — `v1.1` Sprint 5). */
    loading: {
      check: "Boolean",
      init: false,
      apply: "_applyLoading",
      event: "changeLoading"
    },

    /** Optional page size for built-in pagination (`null` = unpaginated — `v1.1` Sprint 5). */
    pageSize: {
      check: "Integer",
      nullable: true,
      init: null,
      apply: "_applyPaginationConfig",
      event: "changePageSize"
    },

    /** Active 1-based page number when `pageSize` is active (`v1.1` Sprint 5). */
    currentPage: {
      check: "Integer",
      init: 1,
      apply: "_applyCurrentPage",
      event: "changeCurrentPage"
    },

    /** Show inline row expansion chevrons and detail sub-rows (`v1.1` Sprint 5). */
    expandableRows: {
      check: "Boolean",
      init: false,
      apply: "_scheduleTableRender",
      event: "changeExpandableRows"
    },

    /** Callback `(rowMap, rowIndex, table) => Widget|Element|string` rendered inside expanded detail rows. */
    rowDetailRenderer: {
      check: "Function",
      nullable: true,
      init: null,
      apply: "_scheduleTableRender"
    },

    /** Enable Shift+click multi-column sorting (`v1.1` Sprint 5). */
    multiSort: {
      check: "Boolean",
      init: false,
      apply: "_scheduleTableRender",
      event: "changeMultiSort"
    },

    /** Show per-column filter trigger buttons and popovers in `<thead>` (`v1.1` Sprint 5). */
    filterableColumns: {
      check: "Boolean",
      init: false,
      apply: "_scheduleTableRender",
      event: "changeFilterableColumns"
    },

    /** Enable pointer/drag column reordering with `Escape` cancel (`v1.1` Sprint 5). */
    reorderableColumns: {
      check: "Boolean",
      init: false,
      apply: "_scheduleTableRender",
      event: "changeReorderableColumns"
    }
  },

  members: {
    /** @type {Object<number, number|string>} @private */
    __columnWidths: null,

    /** @type {Object<number, "left"|"center"|"right">} @private */
    __columnAlignments: null,

    /** @type {Set<number>} @private */
    __hiddenColumns: null,

    /** @type {Set<number>} @private */
    __selectedRowIndices: null,

    /** @type {number} @private */
    __scrollTop: 0,

    /** @type {boolean} @private */
    __renderScheduled: false,

    /** @type {string[]} @private */
    __modelListenerIds: null,

    /** @type {HTMLElement|null} @private */
    __colMenuPopoverEl: null,

    /** @type {ville.ui.form.Button|null} @private */
    __colMenuBtn: null,

    _createChildControlImpl(id) {
      let control;

      switch (id) {
        case "toolbar-bar": {
          control = new ville.ui.core.Box("div");
          control.addClass("ville-table-colmenu-bar");

          const hint = new ville.ui.basic.Label("Horizontal scroll & column pinning active");
          hint.addClass("ville-table-colmenu-hint");
          this.__colBarHint = hint;

          const btn = new ville.ui.form.Button("Columns");
          btn.setSize("xs");
          btn.setVariant("default");
          btn.addListener("execute", () => this._toggleColumnMenuPopover());
          this.__colMenuBtn = btn;

          control.add(hint, btn);
          this._addAt(control, 0);
          break;
        }

        case "scroll-viewport": {
          const vpH = this.getViewportHeight();
          control = new ville.ui.core.Box();
          control.addClass("ville-table-viewport");
          control.setStyles({
            flex: "1 1 0%",
            minHeight: "0",
            overflowY: "auto",
            overflowX: "auto",
            maxHeight: typeof vpH === "number" ? `${vpH}px` : String(vpH),
            width: "100%",
            position: "relative"
          });
          const vpEl = control.getContentElement();
          vpEl.addListener("scroll", () => {
            const domVp = vpEl.getDomElement();
            if (!domVp) return;
            this._syncHorizontalScrollState(domVp);

            const nextTop = domVp.scrollTop;
            const model = this.getTableModel();
            const rowCount = model ? model.getRowCount() : 0;
            const isRemote = Boolean(model && typeof model.prefetchRows === "function");
            if (rowCount >= this.getVirtualThreshold() || isRemote) {
              const rowH = this.getRowHeight() || 34;
              if (Math.abs(nextTop - this.__scrollTop) >= rowH * 2) {
                this.__scrollTop = nextTop;
                this._renderTableDom();
              }
            }
          });

          const tableWidget = this._createChildControl("table-el");
          control.add(tableWidget);
          this._add(control, { flex: 1 });
          break;
        }

        case "table-el": {
          control = new ville.ui.core.Box("table");
          control.addClass("ville-simpletable");
          const tblEl = control.getContentElement();
          tblEl.setAttributes({
            "data-with-table-border": "true",
            "data-tabular-nums": "true"
          });
          tblEl.addListener("click", this._onTableClick, this);
          tblEl.addListener("dblclick", this._onTableDblClick, this);
          tblEl.addListener("contextmenu", this._onTableContextMenu, this);
          tblEl.addListener("keydown", this._onTableKeyDown, this);
          tblEl.addListener("pointerdown", this._onHeaderResizePointerDown, this);
          tblEl.addListener("dragstart", this._onHeaderDragStart, this);
          tblEl.addListener("dragover", this._onHeaderDragOver, this);
          tblEl.addListener("drop", this._onHeaderDrop, this);
          tblEl.addListener("dragend", this._onHeaderDragEnd, this);
          break;
        }

        case "pagination-bar": {
          control = new ville.ui.core.Box("div");
          control.addClass("ville-table-pagination-bar");
          const pager = new ville.ui.navigation.Pagination(1, 1);
          pager.addListener("changeValue", (e) => {
            const nextP = e && typeof e.getData === "function" ? e.getData() : 1;
            if (nextP !== this.getCurrentPage()) {
              this.setCurrentPage(nextP);
            }
          });
          this.__paginationWidget = pager;
          control.add(pager);
          this._add(control);
          break;
        }

        case "statusbar":
          control = new ville.ui.basic.Label("0 rows");
          control.addClass("ville-table-statusbar");
          control.setStyles({
            fontSize: "0.75rem",
            opacity: "0.75",
            padding: "6px 10px"
          });
          this._add(control);
          break;
      }

      return control || this.base(arguments, id);
    },

    /**
     * Updates `data-scrolled-x` and `data-scrolled-right` attributes on the outer `.ville-table`
     * so pinned left/right columns cast an elevation shadow only while scrolled horizontally.
     *
     * @param {HTMLElement} [domVp]
     * @private
     */
    _syncHorizontalScrollState(domVp) {
      const vp =
        domVp ||
        this.getChildControl("scroll-viewport", true)
          ?.getContentElement()
          ?.getDomElement();
      if (!vp) return;
      const maxScrollLeft = Math.max(0, vp.scrollWidth - vp.clientWidth);
      const hasLeftScroll = vp.scrollLeft > 2;
      const hasRightScroll = maxScrollLeft - vp.scrollLeft > 2;
      this.setAttribute("data-scrolled-x", hasLeftScroll ? "true" : "false");
      this.setAttribute("data-scrolled-right", hasRightScroll ? "true" : "false");
    },

    _applyColumnMenuVisible(value) {
      if (value) {
        this.getChildControl("toolbar-bar").show();
        this._scheduleTableRender();
      } else {
        const bar = this.getChildControl("toolbar-bar", true);
        if (bar) bar.exclude();
      }
    },

    /**
     * Shows or hides a specific column by model index (`0..columnCount-1`).
     *
     * @param {number} columnIndex
     * @param {boolean} visible
     */
    getTableColumnModel() {
      if (!this.__tableColumnModel) {
        this.setTableColumnModel(new ville.ui.table.columnmodel.Resize());
      }
      return this.__tableColumnModel;
    },

    setTableColumnModel(tcm) {
      if (this.__tableColumnModel === tcm) return;
      if (this.__tableColumnModel && !this.__tableColumnModel.isDisposed?.()) {
        this.__tableColumnModel.dispose();
      }
      this.__tableColumnModel = tcm;
      const model = this.getTableModel();
      if (tcm && model) {
        tcm.init(model.getColumnCount(), this);
      }
      this._scheduleTableRender();
    },

    getSelectionModel() {
      return this.__selectionModel;
    },

    setSelectionModel(sm) {
      if (this.__selectionModel === sm) return;
      if (this.__selectionModel && this.__selectionModelListenerId) {
        this.__selectionModel.removeListenerById(this.__selectionModelListenerId);
        this.__selectionModelListenerId = null;
      }
      this.__selectionModel = sm;
      if (sm) {
        this.__selectionModelListenerId = sm.addListener(
          "changeSelection",
          this._onSelectionModelChanged,
          this
        );
      }
    },

    _onSelectionModelChanged() {
      if (this.__syncingSelectionModel || !this.__selectionModel) return;
      this.__syncingSelectionModel = true;
      try {
        this.__selectedRowIndices.clear();
        for (const idx of this.__selectionModel.getSelectedIndices()) {
          this.__selectedRowIndices.add(idx);
        }
        this._scheduleTableRender();
        this.fireDataEvent("changeSelection", this.getSelectedRowIndices());
      } finally {
        this.__syncingSelectionModel = false;
      }
    },

    _applySelectionMode(value) {
      if (this.__selectionModel) {
        this.__selectionModel.setSelectionMode(value);
      }
      const tblWidget = this.getChildControl("table-el", true);
      if (tblWidget) {
        tblWidget.setAttribute("aria-multiselectable", value === "multi" ? "true" : null);
      }
    },

    getDataRowRenderer() {
      return this.__dataRowRenderer || null;
    },

    setDataRowRenderer(renderer) {
      this.__dataRowRenderer = renderer;
    },

    setFocusedCell(col, row, scrollVisible = false) {
      this.__focusedCol = col;
      this.__focusedRow = row;
    },

    getFocusedColumn() {
      return this.__focusedCol;
    },

    getFocusedRow() {
      return this.__focusedRow;
    },

    isEditing() {
      return Boolean(this.__activeEditContext);
    },

    getActiveCellEditor() {
      return this.__activeEditContext ? this.__activeEditContext.editor : null;
    },

    startEditing(col, row) {
      const model = this.getTableModel();
      if (!model) return false;
      const targetCol = col !== undefined ? col : this.__focusedCol;
      const targetRow = row !== undefined ? row : this.__focusedRow;
      if (
        targetCol == null ||
        targetRow == null ||
        targetRow < 0 ||
        targetRow >= model.getRowCount() ||
        !model.isColumnEditable(targetCol)
      ) {
        return false;
      }
      if (this.__activeEditContext) {
        this.stopEditing();
      }
      const tcm = this.getTableColumnModel();
      const factory = tcm.getCellEditorFactory(targetCol);
      if (!factory || typeof factory.createCellEditor !== "function") {
        return false;
      }
      const oldValue = model.getValue(targetCol, targetRow);
      const cellInfo = {
        table: this,
        col: targetCol,
        row: targetRow,
        xPos: tcm.getVisibleX(targetCol) ?? targetCol,
        value: oldValue,
        rowData: model.getRowData(targetRow)
      };
      const editor = factory.createCellEditor(cellInfo);
      this.__activeEditContext = {
        col: targetCol,
        row: targetRow,
        oldValue,
        factory,
        editor
      };
      return true;
    },

    stopEditing() {
      const ctx = this.__activeEditContext;
      if (!ctx) return;
      this.__activeEditContext = null;
      const model = this.getTableModel();
      if (model && ctx.factory && typeof ctx.factory.getCellEditorValue === "function") {
        const newVal = ctx.factory.getCellEditorValue(ctx.editor);
        if (newVal !== ctx.oldValue) {
          model.setValue(ctx.col, ctx.row, newVal);
          this.fireDataEvent("dataEdited", {
            row: ctx.row,
            col: ctx.col,
            value: newVal,
            oldValue: ctx.oldValue
          });
        }
      }
      if (ctx.editor && typeof ctx.editor.dispose === "function" && !ctx.editor.isDisposed?.()) {
        ctx.editor.dispose();
      }
      this._scheduleTableRender();
    },

    cancelEditing() {
      const ctx = this.__activeEditContext;
      if (!ctx) return;
      this.__activeEditContext = null;
      if (ctx.editor && typeof ctx.editor.dispose === "function" && !ctx.editor.isDisposed?.()) {
        ctx.editor.dispose();
      }
      this._scheduleTableRender();
    },

    _syncColumnWidthFromModel(columnIndex, width) {
      this.__columnWidths[columnIndex] =
        typeof width === "number" ? `${width}px` : String(width);
      this._scheduleTableRender();
    },

    _syncColumnVisibleFromModel(columnIndex, visible) {
      if (visible) {
        this.__hiddenColumns.delete(columnIndex);
      } else {
        this.__hiddenColumns.add(columnIndex);
      }
      this.fireDataEvent("columnVisibilityChanged", {
        columnIndex,
        visible: Boolean(visible)
      });
      this._scheduleTableRender();
    },

    setColumnVisible(columnIndex, visible) {
      const tcm = this.getTableColumnModel();
      if (tcm) {
        tcm.setColumnVisible(columnIndex, visible);
      } else {
        this._syncColumnVisibleFromModel(columnIndex, visible);
      }
    },

    /**
     * Returns `true` if `columnIndex` is currently visible.
     *
     * @param {number} columnIndex
     * @returns {boolean}
     */
    isColumnVisible(columnIndex) {
      return !this.__hiddenColumns.has(columnIndex);
    },

    /**
     * Resets all hidden columns back to visible.
     */
    showAllColumns() {
      const model = this.getTableModel();
      const colCount = model ? model.getColumnCount() : 0;
      this.__hiddenColumns.clear();
      if (this.__tableColumnModel) {
        for (let c = 0; c < colCount; c++) {
          this.__tableColumnModel.setColumnVisible(c, true);
        }
      }
      this._scheduleTableRender();
    },

    /**
     * Opens/toggles the `#top-layer` Column Visibility checklist popover anchored below `__colMenuBtn`.
     *
     * @private
     */
    _toggleColumnMenuPopover() {
      const model = this.getTableModel();
      if (!model || typeof document === "undefined") return;

      if (!this.__colMenuPopoverEl || !this.__colMenuPopoverEl.isConnected) {
        const pop = document.createElement("div");
        pop.className = "ville-table-colmenu-popover";
        pop.setAttribute("popover", "auto");
        document.body.appendChild(pop);
        this.__colMenuPopoverEl = pop;
      }

      const pop = this.__colMenuPopoverEl;
      if (typeof pop.matches === "function" && pop.matches(":popover-open")) {
        pop.hidePopover();
        return;
      }

      this._populateColumnMenuDom(pop, model);

      const btnDom = this.__colMenuBtn
        ? this.__colMenuBtn.getContentElement().getDomElement()
        : null;
      if (btnDom) {
        const r = btnDom.getBoundingClientRect();
        pop.style.top = `${Math.round(r.bottom + 6)}px`;
        pop.style.left = `${Math.max(12, Math.round(r.right - 235))}px`;
      }

      if (typeof pop.showPopover === "function") {
        pop.showPopover();
      }
    },

    _populateColumnMenuDom(pop, model) {
      pop.replaceChildren();
      const colCount = model.getColumnCount();

      const hdr = document.createElement("div");
      hdr.className = "ville-table-colmenu-header";

      const title = document.createElement("span");
      title.textContent = "Visible Columns";

      const showAllBtn = document.createElement("button");
      showAllBtn.type = "button";
      showAllBtn.className = "ville-table-colmenu-reset";
      showAllBtn.textContent = "Show all";
      showAllBtn.addEventListener("click", () => {
        this.showAllColumns();
        this._populateColumnMenuDom(pop, model);
      });

      hdr.appendChild(title);
      hdr.appendChild(showAllBtn);
      pop.appendChild(hdr);

      const list = document.createElement("div");
      list.className = "ville-table-colmenu-list";

      const pinL = this.getPinnedLeftColumns();
      for (let c = 0; c < colCount; c++) {
        const row = document.createElement("label");
        row.className = "ville-table-colmenu-item";

        const cb = document.createElement("input");
        cb.type = "checkbox";
        cb.checked = this.isColumnVisible(c);

        // Prevent hiding the very last visible column
        cb.addEventListener("change", () => {
          const visibleAfter =
            colCount - this.__hiddenColumns.size + (cb.checked ? 1 : -1);
          if (visibleAfter < 1) {
            cb.checked = true;
            return;
          }
          this.setColumnVisible(c, cb.checked);
        });

        const txt = document.createElement("span");
        txt.textContent = model.getColumnName(c) || `Column ${c + 1}`;

        row.appendChild(cb);
        row.appendChild(txt);

        if (c < pinL) {
          const badge = document.createElement("span");
          badge.className = "ville-table-colmenu-pin-badge";
          badge.textContent = "Pinned";
          row.appendChild(badge);
        }

        list.appendChild(row);
      }

      pop.appendChild(list);
    },

    _applyViewportHeight(value) {
      const vp = this.getChildControl("scroll-viewport", true);
      if (vp) {
        vp.setStyle(
          "maxHeight",
          typeof value === "number" ? `${value}px` : String(value)
        );
      }
    },

    _applyStatusBarVisible(value) {
      const sb = this.getChildControl("statusbar", true);
      if (sb) {
        value ? sb.show() : sb.exclude();
      }
    },

    _applyCompact(value) {
      const flag = value ? "true" : "false";
      this._setAttribute("data-compact", flag);
      const tableWidget = this.getChildControl("table-el", true);
      if (tableWidget) {
        tableWidget.setAttribute("data-compact", flag);
      }
      this._scheduleTableRender();
    },

    /*
    ---------------------------------------------------------------------------
      v1.1 SPRINT 5 TIER B+ UPGRADES (DENSITY, LOADING, EMPTY SLOT, PAGINATION,
      AUTO-FIT, COLUMN REORDER, ROW EXPANSION, COLUMN FILTERS, ACTIONBAR)
    ---------------------------------------------------------------------------
    */

    _applyDensity(value) {
      const mode = value || "normal";
      this._setAttribute("data-density", mode);
      const tableWidget = this.getChildControl("table-el", true);
      if (tableWidget) {
        tableWidget.setAttribute("data-density", mode);
      }
      const nextH = mode === "compact" ? 28 : mode === "comfortable" ? 44 : 34;
      this.setRowHeight(nextH);
      this._scheduleTableRender();
    },

    _applyLoading(value) {
      this._setAttribute("data-loading", value ? "true" : null);
      this._setAttribute("aria-busy", value ? "true" : null);
      this._scheduleTableRender();
    },

    /**
     * Supply a custom `EmptyState` (or any Ville UI `Widget`) rendered when `rowCount === 0`.
     *
     * @param {ville.ui.core.Widget|null} widget
     * @returns {this}
     */
    setEmptyWidget(widget) {
      this.__emptyWidget = widget || null;
      this._scheduleTableRender();
      return this;
    },

    /** @returns {ville.ui.core.Widget|null} */
    getEmptyWidget() {
      return this.__emptyWidget;
    },

    /**
     * Returns total page count when `pageSize` is configured (or `1` when unpaginated).
     *
     * @returns {number}
     */
    getTotalPages() {
      const model = this.getTableModel();
      const ps = this.getPageSize();
      if (!model || !ps || ps <= 0) return 1;
      return Math.max(1, Math.ceil(model.getRowCount() / ps));
    },

    /**
     * Returns the visible `[startRow, endRow)` range for the active page (or full model).
     *
     * @returns {{ startRow: number, endRow: number, totalRows: number }}
     */
    getVisibleRowRange() {
      const model = this.getTableModel();
      const totalRows = model ? model.getRowCount() : 0;
      const ps = this.getPageSize();
      if (!ps || ps <= 0) {
        return { startRow: 0, endRow: totalRows, totalRows };
      }
      const totalPages = Math.max(1, Math.ceil(totalRows / ps));
      const page = Math.max(1, Math.min(totalPages, this.getCurrentPage() || 1));
      const startRow = (page - 1) * ps;
      const endRow = Math.min(totalRows, startRow + ps);
      return { startRow, endRow, totalRows };
    },

    _applyPaginationConfig() {
      const ps = this.getPageSize();
      if (ps && ps > 0) {
        this.getChildControl("pagination-bar").show();
      } else {
        const bar = this.getChildControl("pagination-bar", true);
        if (bar) bar.exclude();
      }
      this._scheduleTableRender();
    },

    _applyCurrentPage() {
      this.__scrollTop = 0;
      this._scheduleTableRender();
    },

    /** Expand an inline detail sub-row for `rowIndex`. */
    expandRow(rowIndex) {
      this.__expandedRows.add(rowIndex);
      this._scheduleTableRender();
      this.fireDataEvent("rowExpandChange", {
        rowIndex,
        expanded: true,
        expandedRows: this.getExpandedRows()
      });
      return this;
    },

    /** Collapse an inline detail sub-row for `rowIndex`. */
    collapseRow(rowIndex) {
      this.__expandedRows.delete(rowIndex);
      this._scheduleTableRender();
      this.fireDataEvent("rowExpandChange", {
        rowIndex,
        expanded: false,
        expandedRows: this.getExpandedRows()
      });
      return this;
    },

    /** Toggle expansion state for `rowIndex`. */
    toggleRowExpanded(rowIndex) {
      return this.isRowExpanded(rowIndex)
        ? this.collapseRow(rowIndex)
        : this.expandRow(rowIndex);
    },

    /** @returns {boolean} */
    isRowExpanded(rowIndex) {
      return Boolean(this.__expandedRows && this.__expandedRows.has(rowIndex));
    },

    /** @returns {number[]} */
    getExpandedRows() {
      return Array.from(this.__expandedRows || []).sort((a, b) => a - b);
    },

    /**
     * Auto-fits a column's width based on header label + longest visible cell value
     * (triggered on resizer double-click or programmatically).
     *
     * @param {number} colIdx Model column index.
     * @returns {number} Computed width in pixels.
     */
    autoFitColumn(colIdx) {
      const model = this.getTableModel();
      if (!model || colIdx < 0 || colIdx >= model.getColumnCount()) return 115;
      let maxChars = String(model.getColumnName(colIdx) || "").length + 4;
      const rowCount = Math.min(model.getRowCount(), 200);
      for (let r = 0; r < rowCount; r++) {
        const val = model.getValue(colIdx, r);
        const len = String(val == null ? "" : val).length;
        if (len > maxChars) maxChars = len;
      }
      const fitted = Math.max(72, Math.min(420, Math.round(maxChars * 8.2 + 28)));
      this.setColumnWidth(colIdx, fitted);
      return fitted;
    },

    /** Returns the explicit column order array (or natural `[0..N-1]` order). */
    getColumnOrder() {
      const model = this.getTableModel();
      const total = model ? model.getColumnCount() : 0;
      if (Array.isArray(this.__columnOrder) && this.__columnOrder.length === total) {
        return this.__columnOrder.slice();
      }
      return Array.from({ length: total }, (_, i) => i);
    },

    /** Sets explicit column display order by model column indices. */
    setColumnOrder(orderArr) {
      if (!Array.isArray(orderArr)) {
        this.__columnOrder = null;
      } else {
        this.__columnOrder = orderArr.slice();
      }
      this._scheduleTableRender();
      return this;
    },

    /**
     * Moves a column from visible index `fromVisIdx` to `toVisIdx`.
     *
     * @param {number} fromVisIdx
     * @param {number} toVisIdx
     * @returns {boolean} `true` if reordered.
     */
    moveColumn(fromVisIdx, toVisIdx) {
      const order = this.getColumnOrder();
      const visible = order.filter((c) => !this.__hiddenColumns.has(c));
      if (
        fromVisIdx < 0 ||
        toVisIdx < 0 ||
        fromVisIdx >= visible.length ||
        toVisIdx >= visible.length ||
        fromVisIdx === toVisIdx
      ) {
        return false;
      }
      const [movedCol] = visible.splice(fromVisIdx, 1);
      visible.splice(toVisIdx, 0, movedCol);
      const hidden = order.filter((c) => this.__hiddenColumns.has(c));
      this.__columnOrder = visible.concat(hidden);
      this._scheduleTableRender();
      this.fireDataEvent("columnOrderChanged", {
        order: this.__columnOrder.slice(),
        from: fromVisIdx,
        to: toVisIdx
      });
      return true;
    },

    /**
     * Set or clear a per-column filter on the underlying model (`v1.1` Sprint 5).
     *
     * @param {number} colIdx
     * @param {string|Function|null} queryOrPredicate
     */
    setColumnFilter(colIdx, queryOrPredicate) {
      const model = this.getTableModel();
      if (model && typeof model.setColumnFilter === "function") {
        model.setColumnFilter(colIdx, queryOrPredicate);
        if (this.getPageSize()) this.setCurrentPage(1);
        this._scheduleTableRender();
      }
      return this;
    },

    /** @param {number} colIdx */
    getColumnFilter(colIdx) {
      const model = this.getTableModel();
      return model && typeof model.getColumnFilter === "function"
        ? model.getColumnFilter(colIdx)
        : null;
    },

    /** Clear all active per-column filters. */
    clearColumnFilters() {
      const model = this.getTableModel();
      if (model && typeof model.clearColumnFilters === "function") {
        model.clearColumnFilters();
        this._scheduleTableRender();
      }
      return this;
    },

    /**
     * Pairs a `ville.ui.overlay.ActionBar` with this table's multi-selection state.
     *
     * @param {ville.ui.overlay.ActionBar} actionBar
     * @returns {ville.ui.overlay.ActionBar}
     */
    attachActionBar(actionBar) {
      if (actionBar && typeof actionBar.bindToSelection === "function") {
        actionBar.bindToSelection(this);
      }
      return actionBar;
    },

    _openColumnFilterPopover(colIdx, anchorBtn) {
      if (typeof document === "undefined") return;
      const model = this.getTableModel();
      if (!model || typeof model.setColumnFilter !== "function") return;
      if (this.__filterPopoverEl && this.__filterPopoverEl.isConnected) {
        this.__filterPopoverEl.remove();
      }
      const pop = document.createElement("div");
      pop.className = "ville-table-filter-popover";
      pop.setAttribute("popover", "auto");

      const title = document.createElement("div");
      title.className = "ville-table-filter-title";
      title.textContent = `Filter: ${model.getColumnName(colIdx) || `Col ${colIdx + 1}`}`;

      const input = document.createElement("input");
      input.type = "search";
      input.className = "ville-table-filter-input";
      input.placeholder = "Contains...";
      const cur = model.getColumnFilter(colIdx);
      input.value = typeof cur === "string" ? cur : "";
      input.addEventListener("input", () => {
        this.setColumnFilter(colIdx, input.value);
      });

      const clearBtn = document.createElement("button");
      clearBtn.type = "button";
      clearBtn.className = "ville-table-filter-clear";
      clearBtn.textContent = "Clear";
      clearBtn.addEventListener("click", () => {
        input.value = "";
        this.setColumnFilter(colIdx, null);
        if (typeof pop.hidePopover === "function") {
          try {
            pop.hidePopover();
          } catch (_) {}
        }
      });

      pop.appendChild(title);
      pop.appendChild(input);
      pop.appendChild(clearBtn);
      document.body.appendChild(pop);
      this.__filterPopoverEl = pop;

      if (anchorBtn && typeof anchorBtn.getBoundingClientRect === "function") {
        const rect = anchorBtn.getBoundingClientRect();
        pop.style.position = "fixed";
        pop.style.top = `${Math.round(rect.bottom + 6)}px`;
        pop.style.left = `${Math.round(Math.max(8, rect.left - 80))}px`;
        pop.style.margin = "0";
      }
      if (typeof pop.showPopover === "function") {
        try {
          pop.showPopover();
        } catch (_) {}
      }
      input.focus();
    },

    _onHeaderDragStart(e) {
      if (!this.getReorderableColumns()) return;
      const nativeEvt = e && typeof e.getNativeEvent === "function" ? e.getNativeEvent() : e;
      const target = /** @type {HTMLElement|null} */ (nativeEvt ? nativeEvt.target : null);
      const th = target && typeof target.closest === "function" ? target.closest("th[data-vis-index]") : null;
      if (!th) return;
      const fromVis = Number(th.getAttribute("data-vis-index"));
      this.__dragColState = { fromVis, originalOrder: this.getColumnOrder() };
      if (nativeEvt && nativeEvt.dataTransfer) {
        nativeEvt.dataTransfer.effectAllowed = "move";
        try {
          nativeEvt.dataTransfer.setData("text/plain", String(fromVis));
        } catch (_) {}
      }
      th.setAttribute("data-dragging", "true");
    },

    _onHeaderDragOver(e) {
      if (!this.getReorderableColumns() || !this.__dragColState) return;
      const nativeEvt = e && typeof e.getNativeEvent === "function" ? e.getNativeEvent() : e;
      const target = /** @type {HTMLElement|null} */ (nativeEvt ? nativeEvt.target : null);
      if (target && typeof target.closest === "function" && target.closest("th[data-vis-index]")) {
        if (nativeEvt && typeof nativeEvt.preventDefault === "function") nativeEvt.preventDefault();
      }
    },

    _onHeaderDrop(e) {
      if (!this.getReorderableColumns() || !this.__dragColState) return;
      const nativeEvt = e && typeof e.getNativeEvent === "function" ? e.getNativeEvent() : e;
      const target = /** @type {HTMLElement|null} */ (nativeEvt ? nativeEvt.target : null);
      const th = target && typeof target.closest === "function" ? target.closest("th[data-vis-index]") : null;
      if (!th) return;
      if (nativeEvt && typeof nativeEvt.preventDefault === "function") nativeEvt.preventDefault();
      const toVis = Number(th.getAttribute("data-vis-index"));
      const fromVis = this.__dragColState.fromVis;
      this.__dragColState = null;
      this.moveColumn(fromVis, toVis);
    },

    _onHeaderDragEnd() {
      this.__dragColState = null;
    },

    /**
     * Generates the inline SVG markup for the built-in Empty State icon (`this.getEmptyIcon()`).
     *
     * @returns {string}
     * @protected
     */
    _getEmptyStateIconSvg() {
      const iconKey = String(this.getEmptyIcon() || "SEARCH")
        .toUpperCase()
        .replace(/-/g, "_");
      const glyph =
        (ville.ui.icon &&
          ville.ui.icon.Default &&
          ville.ui.icon.Default.GLYPHS &&
          (ville.ui.icon.Default.GLYPHS[iconKey] ||
            ville.ui.icon.Default.GLYPHS.SEARCH)) ||
        null;
      if (!glyph) return "";
      const viewBox = glyph.viewBox || "0 0 24 24";
      const fill = glyph.fill || "none";
      const stroke = glyph.stroke || "currentColor";
      const strokeWidth = glyph.strokeWidth
        ? ` stroke-width="${glyph.strokeWidth}"`
        : ' stroke-width="2"';
      const strokeLinecap = glyph.strokeLinecap
        ? ` stroke-linecap="${glyph.strokeLinecap}"`
        : ' stroke-linecap="round"';
      const strokeLinejoin = glyph.strokeLinejoin
        ? ` stroke-linejoin="${glyph.strokeLinejoin}"`
        : ' stroke-linejoin="round"';
      const inner = glyph.markup || `<path d="${glyph.path || ""}"/>`;
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" width="20px" height="20px" fill="${fill}" stroke="${stroke}"${strokeWidth}${strokeLinecap}${strokeLinejoin} aria-hidden="true">${inner}</svg>`;
    },

    _applyTableModel(value, old) {
      if (old && this.__modelListenerIds) {
        for (const id of this.__modelListenerIds) {
          old.removeListenerById(id);
        }
      }
      this.__modelListenerIds = [];
      this.__selectedRowIndices.clear();
      this.__hiddenColumns.clear();
      this.__expandedRows.clear();
      this.__columnOrder = null;
      this.__scrollTop = 0;

      if (value) {
        if (this.__tableColumnModel) {
          this.__tableColumnModel.init(value.getColumnCount(), this);
        }
        this.__modelListenerIds.push(
          value.addListener("dataChanged", this._scheduleTableRender, this),
          value.addListener(
            "metaDataChanged",
            () => {
              if (
                this.__tableColumnModel &&
                this.__tableColumnModel.getOverallColumnCount() !== value.getColumnCount()
              ) {
                this.__tableColumnModel.init(value.getColumnCount(), this);
              }
              this._scheduleTableRender();
            },
            this
          ),
          value.addListener("sorted", this._scheduleTableRender, this)
        );
        if (typeof value.getSearchQuery === "function") {
          this.__modelListenerIds.push(
            value.addListener(
              "changeSearchQuery",
              (e) => this.setHighlightQuery(e.getData()),
              this
            )
          );
        }
      }

      this._scheduleTableRender();
    },

    /**
     * Sets the width of a specific column in pixels (or CSS string).
     *
     * @param {number} columnIndex
     * @param {number|string} width
     */
    setColumnWidth(columnIndex, width) {
      this.__columnWidths[columnIndex] =
        typeof width === "number" ? `${width}px` : String(width);
      if (this.__tableColumnModel) {
        this.__tableColumnModel.setColumnWidth(columnIndex, width);
      }
      this._scheduleTableRender();
    },

    /**
     * Sets horizontal alignment (`"left"`, `"center"`, `"right"`) for a specific column.
     *
     * @param {number} columnIndex
     * @param {"left"|"center"|"right"} align
     */
    setColumnAlignment(columnIndex, align) {
      this.__columnAlignments[columnIndex] = align;
      this._scheduleTableRender();
    },

    /**
     * Returns the selected row indices as an array of integers.
     *
     * @returns {number[]}
     */
    getSelectedRowIndices() {
      return Array.from(this.__selectedRowIndices).sort((a, b) => a - b);
    },

    /**
     * Returns the data maps for all currently selected rows.
     *
     * @returns {Array<Object>}
     */
    getSelectedRows() {
      const model = this.getTableModel();
      if (!model) return [];
      return this.getSelectedRowIndices().map((idx) =>
        typeof model.getRowDataAsMap === "function"
          ? model.getRowDataAsMap(idx)
          : model.getRowData(idx)
      );
    },

    /**
     * Selects the specified row index (or array of indices) and syncs `getSelectionModel()`.
     *
     * @param {number|number[]} rowIndexOrArr
     */
    setSelectedRowIndices(rowIndexOrArr) {
      this.__selectedRowIndices.clear();
      const list = Array.isArray(rowIndexOrArr) ? rowIndexOrArr : [rowIndexOrArr];
      for (const idx of list) {
        if (typeof idx === "number" && idx >= 0) {
          this.__selectedRowIndices.add(idx);
        }
      }
      if (this.__selectionModel && !this.__syncingSelectionModel) {
        this.__syncingSelectionModel = true;
        try {
          this.__selectionModel.setBatchMode(true);
          this.__selectionModel.resetSelection();
          for (const idx of this.__selectedRowIndices) {
            this.__selectionModel.addSelectionInterval(idx, idx);
          }
          this.__selectionModel.setBatchMode(false);
        } finally {
          this.__syncingSelectionModel = false;
        }
      }
      this._scheduleTableRender();
    },

    /**
     * Selects all rows in the current table model (Finder `Cmd/Ctrl+A` parity).
     */
    selectAll() {
      const model = this.getTableModel();
      if (!model || this.getSelectionMode() === "none") return;
      const rowCount = model.getRowCount();
      const all = [];
      for (let i = 0; i < rowCount; i++) {
        all.push(i);
      }
      this.setSelectedRowIndices(all);
      this.fireDataEvent("changeSelection", this.getSelectedRowIndices());
    },

    /**
     * Clears the current row selection.
     */
    resetSelection() {
      this.__selectedRowIndices.clear();
      if (this.__selectionModel && !this.__syncingSelectionModel) {
        this.__syncingSelectionModel = true;
        try {
          this.__selectionModel.resetSelection();
        } finally {
          this.__syncingSelectionModel = false;
        }
      }
      this._scheduleTableRender();
    },

    _scheduleTableRender() {
      if (this.__renderScheduled) return;
      this.__renderScheduled = true;
      queueMicrotask(() => {
        this.__renderScheduled = false;
        if (!this.isDisposed()) {
          this._renderTableDom();
        }
      });
    },

    /**
     * Parses a configured column width (`"150px"`, `150`) or falls back to `minColumnWidth`.
     *
     * @param {number} colIdx
     * @returns {number}
     * @private
     */
    _estimateColumnWidthPx(colIdx) {
      const raw = this.__columnWidths[colIdx];
      if (typeof raw === "number") return raw;
      if (typeof raw === "string" && raw.endsWith("px")) {
        const parsed = parseFloat(raw);
        if (Number.isFinite(parsed)) return parsed;
      }
      return this.getMinColumnWidth() || 115;
    },

    /**
     * Renders the semantic `<thead>` and Tier 1 / Tier 2 `<tbody>` (or Empty State) into `table-el`,
     * including CSS `position: sticky` left/right pinned columns for wide tables.
     *
     * @protected
     */
    _renderTableDom() {
      const tableWidget = this.getChildControl("table-el", true);
      const model = this.getTableModel();
      if (!tableWidget || !model) return;

      const isCompact = Boolean(this.getCompact());
      this._setAttribute("data-compact", flagBool(isCompact));
      tableWidget.setAttribute("data-compact", flagBool(isCompact));
      tableWidget.setAttribute(
        "aria-multiselectable",
        this.getSelectionMode() === "multi" ? "true" : null
      );

      const totalCols = model.getColumnCount();
      const tcm = this.getTableColumnModel();
      if (tcm && tcm.getOverallColumnCount() !== totalCols) {
        tcm.init(totalCols, this);
      }
      const orderedVisible =
        Array.isArray(this.__columnOrder) && this.__columnOrder.length === totalCols
          ? this.__columnOrder
          : tcm
            ? tcm.getVisibleColumns()
            : [];
      const visibleCols = [];
      if (orderedVisible.length > 0) {
        for (const c of orderedVisible) {
          if (c < totalCols && !this.__hiddenColumns.has(c)) {
            visibleCols.push(c);
          }
        }
      } else {
        for (let c = 0; c < totalCols; c++) {
          if (!this.__hiddenColumns.has(c)) {
            visibleCols.push(c);
          }
        }
      }

      const pinLeftCount = Math.max(
        0,
        Math.min(visibleCols.length, this.getPinnedLeftColumns() || 0)
      );
      const pinRightCount = Math.max(
        0,
        Math.min(
          Math.max(0, visibleCols.length - pinLeftCount),
          this.getPinnedRightColumns() || 0
        )
      );

      const widePref = this.getWideMode();
      const isWide =
        widePref === "true" ||
        (widePref === "auto" &&
          (visibleCols.length >= 8 || pinLeftCount > 0 || pinRightCount > 0));

      tableWidget.setAttribute("data-wide", isWide ? "true" : "false");
      this.setAttribute("data-wide", isWide ? "true" : "false");

      // Update Column Menu button readout if enabled
      if (this.getColumnMenuVisible() && this.__colMenuBtn) {
        this.__colMenuBtn.setLabel(`Columns (${visibleCols.length}/${totalCols})`);
        if (this.__colBarHint) {
          const pinNote =
            pinLeftCount > 0
              ? `${pinLeftCount} left column${pinLeftCount > 1 ? "s" : ""} pinned · Scroll horizontally →`
              : `${visibleCols.length} columns active`;
          this.__colBarHint.setValue(pinNote);
        }
      }

      // Pre-compute initial sticky left & right offsets across visibleCols
      const leftOffsets = {};
      let accLeft = 0;
      for (let v = 0; v < pinLeftCount; v++) {
        const colIdx = visibleCols[v];
        leftOffsets[v] = accLeft;
        accLeft += this._estimateColumnWidthPx(colIdx);
      }

      const rightOffsets = {};
      let accRight = 0;
      for (
        let v = visibleCols.length - 1;
        v >= visibleCols.length - pinRightCount;
        v--
      ) {
        const colIdx = visibleCols[v];
        rightOffsets[v] = accRight;
        accRight += this._estimateColumnWidthPx(colIdx);
      }

      const minColPx = this.getMinColumnWidth() || 115;
      const rowCount = model.getRowCount();
      const totalUnfiltered =
        typeof model.getUnfilteredRowCount === "function"
          ? model.getUnfilteredRowCount()
          : rowCount;
      const sortCol = model.getSortColumnIndex();
      const sortAsc = model.isSortAscending();
      const sortDescriptors =
        typeof model.getSortDescriptors === "function" ? model.getSortDescriptors() : [];
      const expandable = Boolean(this.getExpandableRows());
      const filterable = Boolean(this.getFilterableColumns());
      const reorderable = Boolean(this.getReorderableColumns());
      const totalColSpan = Math.max(1, visibleCols.length + (expandable ? 1 : 0));

      // Sync built-in pagination widget when `pageSize` is configured
      const pageSize = this.getPageSize();
      const isPaginated = Boolean(pageSize && pageSize > 0);
      if (isPaginated && this.__paginationWidget) {
        const totalPages = this.getTotalPages();
        const clampedPage = Math.max(1, Math.min(totalPages, this.getCurrentPage() || 1));
        this.__paginationWidget.setTotal(totalPages);
        if (this.__paginationWidget.getValue() !== clampedPage) {
          this.__paginationWidget.setValue(clampedPage);
        }
      }

      const escape = (str) =>
        String(str ?? "")
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;")
          .replace(/"/g, "&quot;");

      const withRowBorders = this.getWithRowBorders();
      const withColBorders = this.getWithColumnBorders();
      const hoverAttr = this.getHighlightOnHover() ? ' data-hover="true"' : "";
      const rowBorderAttr = withRowBorders ? ' data-with-row-border="true"' : "";
      const colBorderAttr = withColBorders ? ' data-with-column-border="true"' : "";
      const stripedVal = this.getStriped();
      const stripedAttr =
        stripedVal === true || stripedVal === "odd"
          ? ' data-striped="odd"'
          : stripedVal === "even"
          ? ' data-striped="even"'
          : "";

      const activeVendor =
        ville.ui.theme.manager.Meta.getInstance().getVendorTheme() ||
        ville.core.Environment.get("ville.cssEngine") ||
        "ville";
      const isMantine = activeVendor === "mantine";
      const theadCls = isMantine
        ? "m_b242d975 mantine-Table-thead ville-simpletable-thead"
        : "ville-simpletable-thead";
      const trCls = isMantine
        ? "m_4e7aa4fd mantine-Table-tr ville-simpletable-tr"
        : "ville-simpletable-tr";
      const thCls = isMantine
        ? "m_4e7aa4f3 mantine-Table-th ville-simpletable-th"
        : "ville-simpletable-th";
      const tbodyCls = isMantine
        ? "m_b2404537 mantine-Table-tbody ville-simpletable-tbody"
        : "ville-simpletable-tbody";
      const tdCls = isMantine
        ? "m_4e7aa4ef mantine-Table-td ville-simpletable-td"
        : "ville-simpletable-td";

      const parts = [];

      // 1. Sticky Semantic <thead> with sort indicators, pinned attributes & pointer-captured resize handles
      if (visibleCols.length > 0) {
        parts.push(`<thead class="${theadCls}" data-sticky="true">`);
        parts.push(`<tr class="${trCls}"${rowBorderAttr}>`);

        if (expandable) {
          parts.push(
            `<th scope="col" class="${thCls} ville-table-expand-th"${colBorderAttr} aria-label="Expand row" style="width:36px;min-width:36px;"></th>`
          );
        }

        for (let v = 0; v < visibleCols.length; v++) {
          const c = visibleCols[v];
          const colName = model.getColumnName(c) || "";
          const sortable = model.isColumnSortable(c);
          const editable = model.isColumnEditable(c);
          const descIdx = sortDescriptors.findIndex((d) => d.columnIndex === c);
          const isSorted = descIdx !== -1 || sortCol === c;
          const colAsc = descIdx !== -1 ? sortDescriptors[descIdx].ascending : sortAsc;
          const ariaSort = isSorted
            ? ` aria-sort="${colAsc ? "ascending" : "descending"}"`
            : "";
          const sortOrderSuffix = sortDescriptors.length > 1 && descIdx !== -1 ? String(descIdx + 1) : "";
          const sortIndicator = sortable
            ? isSorted
              ? (colAsc ? " ▲" : " ▼") + sortOrderSuffix
              : " ⇅"
            : "";
          const editBadge = editable ? " ✎" : "";
          const align = this.__columnAlignments[c] || "left";
          const explicitW = this.__columnWidths[c];
          const widthStyle = explicitW
            ? `width:${escape(explicitW)};min-width:${escape(explicitW)};`
            : isWide
            ? `min-width:${minColPx}px;`
            : "";
          const cursorStyle = sortable ? "cursor:pointer;user-select:none;" : "";

          let pinAttrs = "";
          let pinStyles = "";
          if (v < pinLeftCount) {
            pinAttrs += ' data-pinned="left"';
            if (v === pinLeftCount - 1) {
              pinAttrs += ' data-pinned-edge="left"';
            }
            pinStyles = `left:${leftOffsets[v]}px;`;
          } else if (v >= visibleCols.length - pinRightCount) {
            pinAttrs += ' data-pinned="right"';
            if (v === visibleCols.length - pinRightCount) {
              pinAttrs += ' data-pinned-edge="right"';
            }
            pinStyles = `right:${rightOffsets[v]}px;`;
          }

          const headerRenderer = tcm ? tcm.getHeaderCellRenderer(c) : null;
          const headerCellInfo = {
            table: this,
            col: c,
            xPos: v,
            name: colName,
            editable,
            sorted: isSorted,
            sortedAscending: colAsc
          };
          const headerLabelHtml =
            headerRenderer && typeof headerRenderer.createHeaderCellHtml === "function"
              ? `${headerRenderer.createHeaderCellHtml(headerCellInfo)}${editBadge}`
              : `<span>${escape(colName)}${editBadge}</span>`;
          const headerToolTip =
            headerRenderer && typeof headerRenderer.getToolTip === "function" && headerRenderer.getToolTip()
              ? ` title="${escape(headerRenderer.getToolTip())}"`
              : "";
          const activeFilter =
            filterable && typeof model.getColumnFilter === "function" ? model.getColumnFilter(c) : null;
          const filterBtnHtml = filterable
            ? `<button type="button" class="ville-table-col-filter-btn" data-filter-col="${c}" data-active="${
                activeFilter ? "true" : "false"
              }" aria-label="Filter ${escape(colName)}">⧩</button>`
            : "";
          const dragAttr = reorderable ? ' draggable="true" data-reorderable="true"' : "";

          parts.push(
            `<th scope="col" class="${thCls}" data-col-index="${c}" data-vis-index="${v}"${pinAttrs}${dragAttr}${
              sortable ? ' data-sortable="true" tabindex="0"' : ""
            }${colBorderAttr}${ariaSort}${headerToolTip} style="text-align:${align};${widthStyle}${pinStyles}${cursorStyle}">` +
              headerLabelHtml +
              `<span class="ville-simpletable-sort-icon" aria-hidden="true">${sortIndicator}</span>` +
              filterBtnHtml +
              `<span class="ville-table-col-resizer" data-resize-col="${c}" title="Drag to resize, double-click to auto-fit" style="position:absolute;top:0;right:0;bottom:0;width:6px;cursor:col-resize;"></span>` +
            `</th>`
          );
        }

        parts.push(`</tr></thead>`);
      }

      // 2. Semantic <tbody> (Built-in Empty State when rowCount === 0, else Tier 1 / Tier 2 rows)
      parts.push(`<tbody class="${tbodyCls}">`);

      const threshold = this.getVirtualThreshold() || 250;
      const rowH = this.getRowHeight() || 34;
      const isRemoteModel = typeof model.prefetchRows === "function";
      const useTier2 = rowCount >= threshold || isRemoteModel;

      const pageRange = this.getVisibleRowRange();
      let startRow = pageRange.startRow;
      let endRow = pageRange.endRow;

      if (this.getLoading()) {
        parts.push(
          `<tr class="ville-table-loading-row">` +
            `<td colspan="${totalColSpan}" class="ville-table-empty-cell">` +
              `<div class="ville-table-loading-state" role="status" aria-live="polite">` +
                `<span class="ville-table-loading-spinner" aria-hidden="true"></span>` +
                `<span>Loading data...</span>` +
              `</div>` +
            `</td>` +
          `</tr>`
        );
      } else if (rowCount === 0 || visibleCols.length === 0) {
        const isBusyRemote =
          isRemoteModel &&
          typeof model.getBusy === "function" &&
          model.getBusy();
        if (this.__emptyWidget && !isBusyRemote && ville.html && ville.html.Serializer) {
          const customEmptyHtml = ville.html.Serializer.serialize(this.__emptyWidget, {
            autoInitTheme: false
          });
          parts.push(
            `<tr class="ville-table-empty-row">` +
              `<td colspan="${totalColSpan}" class="ville-table-empty-cell">${customEmptyHtml}</td>` +
            `</tr>`
          );
        } else {
          const iconSvg = this._getEmptyStateIconSvg();
          const emptyTitle = escape(
            isBusyRemote
              ? "Loading remote dataset..."
              : this.getEmptyTitle() || "No records found"
          );
          const emptySub =
            !isBusyRemote && this.getEmptySubtitle()
              ? `<div class="ville-table-empty-subtitle">${escape(
                  this.getEmptySubtitle()
                )}</div>`
              : "";
          parts.push(
            `<tr class="ville-table-empty-row">` +
              `<td colspan="${totalColSpan}" class="ville-table-empty-cell">` +
                `<div class="ville-table-empty-state">` +
                  `<div class="ville-table-empty-icon-box">${iconSvg}</div>` +
                  `<div class="ville-table-empty-title">${emptyTitle}</div>` +
                  `${emptySub}` +
                `</div>` +
              `</td>` +
            `</tr>`
          );
        }
      } else {
        if (useTier2 && !isPaginated) {
          const vp = this.getChildControl("scroll-viewport", true);
          const vpDom = vp ? vp.getContentElement().getDomElement() : null;
          const scrollTop = vpDom ? vpDom.scrollTop : this.__scrollTop;
          const viewportH =
            (vpDom && vpDom.clientHeight) ||
            Number(this.getViewportHeight()) ||
            260;
          const overscan = 10;
          startRow = Math.max(0, Math.floor(scrollTop / rowH) - overscan);
          endRow = Math.min(
            rowCount,
            Math.ceil((scrollTop + viewportH) / rowH) + overscan
          );
        }

        if (isRemoteModel && endRow > startRow) {
          model.prefetchRows(startRow, Math.max(startRow, endRow - 1));
        }

        if (useTier2 && !isPaginated && startRow > 0) {
          parts.push(
            `<tr class="ville-table-spacer-top" aria-hidden="true" style="height:${
              startRow * rowH
            }px;"><td colspan="${totalColSpan}" style="padding:0;border:0;"></td></tr>`
          );
        }

        const rowClassCb = this.getRowClassCallback();
        const detailRenderer = this.getRowDetailRenderer();
        for (let r = startRow; r < endRow; r++) {
          const isSelected = this.__selectedRowIndices.has(r);
          const isExpanded = expandable && this.__expandedRows.has(r);
          const rowLoaded =
            !isRemoteModel ||
            typeof model.isRowLoaded !== "function" ||
            model.isRowLoaded(r);
          const selAttr = isSelected
            ? ' data-selected="true" aria-selected="true"'
            : ' aria-selected="false"';
          const loadingAttr = !rowLoaded ? ' data-loading="true"' : "";
          const cvStyle = useTier2 && !isPaginated
            ? `height:${rowH}px;`
            : `content-visibility:auto;contain-intrinsic-size:auto ${rowH}px;`;
          let extraRowCls = "";
          if (typeof rowClassCb === "function" && rowLoaded) {
            const rowDataForCls =
              typeof model.getRowDataAsMap === "function"
                ? model.getRowDataAsMap(r)
                : model.getRowData(r);
            const cbRes = rowClassCb(rowDataForCls, r);
            if (cbRes) {
              extraRowCls = " " + escape(String(cbRes).trim());
            }
          }

          parts.push(
            `<tr class="${trCls}${extraRowCls}" data-row-index="${r}" tabindex="0"${rowBorderAttr}${hoverAttr}${stripedAttr}${selAttr}${loadingAttr} style="${cvStyle}">`
          );

          if (expandable) {
            parts.push(
              `<td class="${tdCls} ville-table-expand-td"${colBorderAttr} style="width:36px;text-align:center;">` +
                `<button type="button" class="ville-table-expand-btn" data-expand-row="${r}" aria-expanded="${
                  isExpanded ? "true" : "false"
                }" aria-label="${isExpanded ? "Collapse" : "Expand"} row ${r + 1}">${
                  isExpanded ? "▾" : "▸"
                }</button>` +
              `</td>`
            );
          }

          for (let v = 0; v < visibleCols.length; v++) {
            const c = visibleCols[v];
            const val = rowLoaded ? model.getValue(c, r) : "⋯";
            const escapedVal = escape(val);
            const align =
              this.__columnAlignments[c] ||
              (typeof val === "number" ? "right" : "left");
            const editableAttr =
              rowLoaded && model.isColumnEditable(c)
                ? ' data-editable="true"'
                : "";
            const titleAttr =
              isCompact && rowLoaded && escapedVal
                ? ` title="${escapedVal}"`
                : "";
            const explicitW = this.__columnWidths[c];
            const widthStyle = explicitW
              ? `width:${escape(explicitW)};min-width:${escape(explicitW)};max-width:${escape(explicitW)};`
              : isWide
              ? `min-width:${minColPx}px;`
              : "";

            let pinAttrs = "";
            let pinStyles = "";
            if (v < pinLeftCount) {
              pinAttrs += ' data-pinned="left"';
              if (v === pinLeftCount - 1) {
                pinAttrs += ' data-pinned-edge="left"';
              }
              pinStyles = `left:${leftOffsets[v]}px;`;
            } else if (v >= visibleCols.length - pinRightCount) {
              pinAttrs += ' data-pinned="right"';
              if (v === visibleCols.length - pinRightCount) {
                pinAttrs += ' data-pinned-edge="right"';
              }
              pinStyles = `right:${rightOffsets[v]}px;`;
            }

            const cellRenderer = rowLoaded && tcm ? tcm.getDataCellRenderer(c) : null;
            let cellInnerHtml = escapedVal;
            let extraCellClass = "";
            let extraCellStyle = "";
            let extraCellAttrs = "";

            if (cellRenderer) {
              const cellInfo = {
                table: this,
                row: r,
                col: c,
                xPos: v,
                value: val,
                rowData: rowLoaded ? model.getRowData(r) : null,
                selected: isSelected,
                focusedRow: this.__focusedRow === r,
                editable: rowLoaded && model.isColumnEditable(c),
                style: "",
                styleLeft: 0,
                styleWidth: this._estimateColumnWidthPx(c),
                styleHeight: rowH
              };
              if (typeof cellRenderer._getContentHtml === "function") {
                cellInnerHtml = cellRenderer._getContentHtml(cellInfo);
                if (typeof cellRenderer._getCellClass === "function") {
                  extraCellClass = " " + (cellRenderer._getCellClass(cellInfo) || "");
                }
                if (typeof cellRenderer._getCellStyle === "function") {
                  extraCellStyle = cellRenderer._getCellStyle(cellInfo) || "";
                }
                if (typeof cellRenderer._getCellAttributes === "function") {
                  extraCellAttrs = cellRenderer._getCellAttributes(cellInfo) || "";
                }
              } else if (typeof cellRenderer.createDataCellHtml === "function") {
                const htmlArr = [];
                const ret = cellRenderer.createDataCellHtml(cellInfo, htmlArr);
                cellInnerHtml = htmlArr.length > 0 ? htmlArr.join("") : ret != null ? String(ret) : escapedVal;
              }
            }

            parts.push(
              `<td class="${tdCls}${extraCellClass}" data-row-index="${r}" data-col-index="${c}" data-vis-index="${v}"${pinAttrs}${editableAttr}${colBorderAttr}${titleAttr}${extraCellAttrs} style="text-align:${align};${widthStyle}${pinStyles}${extraCellStyle}">${cellInnerHtml}</td>`
            );
          }

          parts.push(`</tr>`);

          if (isExpanded) {
            let detailHtml = "";
            if (typeof detailRenderer === "function") {
              const rowMap =
                typeof model.getRowDataAsMap === "function"
                  ? model.getRowDataAsMap(r)
                  : model.getRowData(r);
              const rendered = detailRenderer(rowMap, r, this);
              if (rendered && typeof rendered.getContentElement === "function" && ville.html && ville.html.Serializer) {
                detailHtml = ville.html.Serializer.serialize(rendered, { autoInitTheme: false });
              } else if (rendered instanceof ville.html.Element && ville.html && ville.html.Serializer) {
                detailHtml = ville.html.Serializer.serialize(rendered, { autoInitTheme: false });
              } else if (rendered != null) {
                detailHtml = escape(String(rendered));
              }
            }
            parts.push(
              `<tr class="ville-table-detail-row" data-detail-for="${r}">` +
                `<td colspan="${totalColSpan}" class="ville-table-detail-cell">${detailHtml}</td>` +
              `</tr>`
            );
          }
        }

        if (useTier2 && !isPaginated && endRow < rowCount) {
          parts.push(
            `<tr class="ville-table-spacer-bottom" aria-hidden="true" style="height:${
              (rowCount - endRow) * rowH
            }px;"><td colspan="${totalColSpan}" style="padding:0;border:0;"></td></tr>`
          );
        }
      }

      parts.push(`</tbody>`);

      tableWidget.getContentElement().setAttribute("html", parts.join(""));

      // Update statusbar readout
      const sb = this.getChildControl("statusbar", true);
      if (sb) {
        const remoteBlocks =
          isRemoteModel && typeof model.getCachedBlockCount === "function"
            ? ` · Remote LRU (${model.getCachedBlockCount()} cached blocks)`
            : "";
        const tierLabel = useTier2
          ? `Tier 2 Virtual Window (${endRow - startRow} DOM rows)${remoteBlocks}`
          : `Tier 1 CSS content-visibility`;
        const filterLabel =
          rowCount !== totalUnfiltered
            ? `${rowCount} of ${totalUnfiltered} rows`
            : `${rowCount} rows`;
        const colLabel =
          visibleCols.length !== totalCols
            ? ` · ${visibleCols.length}/${totalCols} cols`
            : ` · ${totalCols} cols`;
        const pinLabel =
          pinLeftCount > 0 || pinRightCount > 0
            ? ` · Pinned (${pinLeftCount}L${pinRightCount > 0 ? "/" + pinRightCount + "R" : ""})`
            : "";
        const selCount = this.__selectedRowIndices.size;
        const selLabel = selCount > 0 ? ` · ${selCount} selected` : "";
        const compactLabel = isCompact ? " · Compact" : "";
        sb.setValue(
          `${filterLabel}${colLabel}${pinLabel}${selLabel}${compactLabel} · ${tierLabel}`
        );
      }

      ville.ui.core.Widget.scheduleFlush();

      // After DOM flush: sync exact measured sticky column offsets + horizontal scroll shadow + CSS.highlights
      queueMicrotask(() => {
        if (this.isDisposed()) return;
        const domTbl = /** @type {HTMLTableElement|null} */ (
          tableWidget.getContentElement().getDomElement()
        );
        if (domTbl && (pinLeftCount > 0 || pinRightCount > 0)) {
          this._reconcilePinnedColumnOffsets(domTbl, pinLeftCount, pinRightCount);
        }
        this._syncHorizontalScrollState();

        const q =
          this.getHighlightQuery() ||
          (typeof model.getSearchQuery === "function"
            ? model.getSearchQuery()
            : null);
        ville.ui.core.MDataView.applyCssHighlight(domTbl, q);
      });
    },

    /**
     * Measures live `<th>` widths after DOM flush so multi-column pinned `left` / `right`
     * offsets align to the exact sub-pixel even when column widths were not explicitly set.
     *
     * @param {HTMLTableElement} domTbl
     * @param {number} pinLeftCount
     * @param {number} pinRightCount
     * @private
     */
    _reconcilePinnedColumnOffsets(domTbl, pinLeftCount, pinRightCount) {
      const thList = Array.from(domTbl.querySelectorAll("thead th[data-vis-index]"));
      if (thList.length === 0) return;

      if (pinLeftCount > 1) {
        let sumL = 0;
        for (let v = 0; v < Math.min(pinLeftCount, thList.length); v++) {
          const px = `${Math.round(sumL)}px`;
          domTbl
            .querySelectorAll(`[data-vis-index="${v}"][data-pinned="left"]`)
            .forEach((cell) => {
              /** @type {HTMLElement} */ (cell).style.left = px;
            });
          sumL += /** @type {HTMLElement} */ (thList[v]).getBoundingClientRect().width;
        }
      }

      if (pinRightCount > 1) {
        let sumR = 0;
        for (
          let v = thList.length - 1;
          v >= Math.max(0, thList.length - pinRightCount);
          v--
        ) {
          const px = `${Math.round(sumR)}px`;
          domTbl
            .querySelectorAll(`[data-vis-index="${v}"][data-pinned="right"]`)
            .forEach((cell) => {
              /** @type {HTMLElement} */ (cell).style.right = px;
            });
          sumR += /** @type {HTMLElement} */ (thList[v]).getBoundingClientRect().width;
        }
      }
    },

    _applyHighlightQuery(value) {
      const tableWidget = this.getChildControl("table-el", true);
      const domTbl = tableWidget
        ? tableWidget.getContentElement().getDomElement()
        : null;
      ville.ui.core.MDataView.applyCssHighlight(domTbl, value);
    },

    _onTableClick(e) {
      if (!this.getEnabled()) return;
      const model = this.getTableModel();
      if (!model) return;

      const nativeEvt = e && typeof e.getNativeEvent === "function" ? e.getNativeEvent() : e;
      const target = /** @type {HTMLElement|null} */ (nativeEvt ? nativeEvt.target : null);
      if (!target || typeof target.closest !== "function") return;

      if (target.closest("[data-resize-col]") || target.tagName === "INPUT") {
        return;
      }

      const expandBtn = target.closest("[data-expand-row]");
      if (expandBtn) {
        const expRow = Number(expandBtn.getAttribute("data-expand-row"));
        this.toggleRowExpanded(expRow);
        return;
      }

      const filterBtn = target.closest("[data-filter-col]");
      if (filterBtn) {
        const fCol = Number(filterBtn.getAttribute("data-filter-col"));
        this._openColumnFilterPopover(fCol, /** @type {HTMLElement} */ (filterBtn));
        return;
      }

      const th = target.closest("th[data-col-index]");
      if (th) {
        const colIdx = Number(th.getAttribute("data-col-index"));
        if (model.isColumnSortable(colIdx)) {
          if (this.getMultiSort() && typeof model.toggleSortColumn === "function") {
            model.toggleSortColumn(colIdx, Boolean(nativeEvt && nativeEvt.shiftKey));
          } else {
            const nextAsc =
              model.getSortColumnIndex() === colIdx ? !model.isSortAscending() : true;
            model.sortByColumn(colIdx, nextAsc);
          }
        }
        return;
      }

      const td = target.closest("td[data-row-index]");
      const tr = target.closest("tr[data-row-index]");
      if (!tr) return;

      const rowIdx = Number(tr.getAttribute("data-row-index"));
      const colIdx = td ? Number(td.getAttribute("data-col-index")) : 0;

      this.fireDataEvent("cellTap", { row: rowIdx, col: colIdx });

      const selMode = this.getSelectionMode();
      if (selMode !== "none") {
        if (selMode === "multi" && nativeEvt.shiftKey && this.__anchorRowIndex >= 0) {
          const lo = Math.min(this.__anchorRowIndex, rowIdx);
          const hi = Math.max(this.__anchorRowIndex, rowIdx);
          this.__selectedRowIndices.clear();
          for (let i = lo; i <= hi; i++) {
            this.__selectedRowIndices.add(i);
          }
        } else if (selMode === "multi" && (nativeEvt.metaKey || nativeEvt.ctrlKey)) {
          this.__anchorRowIndex = rowIdx;
          if (this.__selectedRowIndices.has(rowIdx)) {
            this.__selectedRowIndices.delete(rowIdx);
          } else {
            this.__selectedRowIndices.add(rowIdx);
          }
        } else {
          this.__anchorRowIndex = rowIdx;
          this.__selectedRowIndices.clear();
          this.__selectedRowIndices.add(rowIdx);
        }

        const selIndices = this.getSelectedRowIndices();
        this.setSelectedRowIndices(selIndices);
        const rowData =
          typeof model.getRowDataAsMap === "function"
            ? model.getRowDataAsMap(rowIdx)
            : model.getRowData(rowIdx);
        this.fireDataEvent("rowSelect", {
          rowIndex: rowIdx,
          rowData,
          selectedIndices: selIndices
        });
        this.fireDataEvent("changeSelection", selIndices);
      }
    },

    _onTableContextMenu(e) {
      if (!this.getEnabled()) return;
      const model = this.getTableModel();
      if (!model) return;

      const nativeEvt = e && typeof e.getNativeEvent === "function" ? e.getNativeEvent() : e;
      const target = /** @type {HTMLElement|null} */ (nativeEvt ? nativeEvt.target : null);
      if (!target || typeof target.closest !== "function") return;

      const tr = target.closest("tr[data-row-index]");
      if (!tr) return;
      const td = target.closest("td[data-col-index]");

      const rowIdx = Number(tr.getAttribute("data-row-index"));
      const colIdx = td ? Number(td.getAttribute("data-col-index")) : -1;
      const rowData =
        typeof model.getRowDataAsMap === "function"
          ? model.getRowDataAsMap(rowIdx)
          : model.getRowData(rowIdx);

      if (this.getSelectionMode() !== "none" && !this.__selectedRowIndices.has(rowIdx)) {
        this.setSelectedRowIndices([rowIdx]);
      }

      this.fireDataEvent("rowContextMenu", {
        rowIndex: rowIdx,
        colIndex: colIdx,
        rowData,
        nativeEvent: nativeEvt
      });

      const menu = this.getContextMenu();
      if (menu) {
        if (nativeEvt && typeof nativeEvt.preventDefault === "function") {
          nativeEvt.preventDefault();
        }
        const x = nativeEvt && typeof nativeEvt.clientX === "number" ? nativeEvt.clientX : 0;
        const y = nativeEvt && typeof nativeEvt.clientY === "number" ? nativeEvt.clientY : 0;
        if (typeof menu.openAtPoint === "function") {
          menu.openAtPoint({ left: x, top: y });
        } else if (typeof menu.placeToPoint === "function" && typeof menu.show === "function") {
          menu.placeToPoint({ left: x, top: y });
          menu.show();
        } else if (typeof menu.open === "function") {
          menu.open();
        }
      }
    },

    _onTableDblClick(e) {
      if (!this.getEnabled()) return;
      const model = this.getTableModel();
      if (!model) return;

      const nativeEvt = e && typeof e.getNativeEvent === "function" ? e.getNativeEvent() : e;
      const target = /** @type {HTMLElement|null} */ (nativeEvt ? nativeEvt.target : null);
      if (!target || typeof target.closest !== "function") return;

      const resizerHandle = target.closest("[data-resize-col]");
      if (resizerHandle) {
        const rCol = Number(resizerHandle.getAttribute("data-resize-col"));
        this.autoFitColumn(rCol);
        return;
      }

      const td = /** @type {HTMLElement|null} */ (
        target.closest("td[data-row-index][data-col-index]")
      );
      if (!td || td.querySelector("input")) return;

      const rowIdx = Number(td.getAttribute("data-row-index"));
      const colIdx = Number(td.getAttribute("data-col-index"));

      this.fireDataEvent("cellDbltap", { row: rowIdx, col: colIdx });

      if (!model.isColumnEditable(colIdx)) return;

      const oldVal = model.getValue(colIdx, rowIdx);
      const isNumeric = typeof oldVal === "number";
      const input = document.createElement("input");
      input.type = isNumeric ? "number" : "text";
      input.value = oldVal !== undefined && oldVal !== null ? String(oldVal) : "";
      input.className = "ville-table-inline-editor";
      input.style.width = "100%";
      input.style.boxSizing = "border-box";
      input.style.font = "inherit";
      input.style.padding = "2px 4px";

      let committed = false;
      const commit = (save) => {
        if (committed) return;
        committed = true;
        if (save) {
          const nextVal = isNumeric ? Number(input.value) : input.value;
          if (nextVal !== oldVal) {
            model.setValue(colIdx, rowIdx, nextVal);
            this.fireDataEvent("dataEdited", {
              row: rowIdx,
              col: colIdx,
              value: nextVal,
              oldValue: oldVal
            });
          } else {
            this._renderTableDom();
          }
        } else {
          this._renderTableDom();
        }
      };

      input.addEventListener("keydown", (ke) => {
        if (ke.isComposing || ke.keyCode === 229) return;
        if (ke.key === "Enter") {
          ke.preventDefault();
          commit(true);
        } else if (ke.key === "Escape") {
          ke.preventDefault();
          commit(false);
        }
      });
      input.addEventListener("blur", () => commit(true), { once: true });

      td.textContent = "";
      td.appendChild(input);
      input.focus();
      input.select();
    },

    _onHeaderResizePointerDown(e) {
      const nativeEvt = e && typeof e.getNativeEvent === "function" ? e.getNativeEvent() : e;
      const target = /** @type {HTMLElement|null} */ (nativeEvt ? nativeEvt.target : null);
      if (!target || typeof target.closest !== "function") return;

      const handle = /** @type {HTMLElement|null} */ (
        target.closest("[data-resize-col]")
      );
      if (!handle) return;

      const th = handle.closest("th");
      if (!th) return;

      if (typeof e.preventDefault === "function") {
        e.preventDefault();
      }
      if (typeof e.stopPropagation === "function") {
        e.stopPropagation();
      }

      const colIdx = Number(handle.getAttribute("data-resize-col"));
      const startX = nativeEvt.clientX;
      const startWidth = th.getBoundingClientRect().width;
      const pointerId = nativeEvt.pointerId;

      if (pointerId != null && typeof handle.setPointerCapture === "function") {
        try {
          handle.setPointerCapture(pointerId);
        } catch (_) {}
      }

      const onMove = (me) => {
        const nextW = Math.max(56, Math.round(startWidth + (me.clientX - startX)));
        const wPx = `${nextW}px`;
        th.style.width = wPx;
        th.style.minWidth = wPx;
        this.__columnWidths[colIdx] = wPx;
      };

      const onUp = () => {
        handle.removeEventListener("pointermove", onMove);
        handle.removeEventListener("pointerup", onUp);
        handle.removeEventListener("pointercancel", onUp);
        this._scheduleTableRender();
      };

      handle.addEventListener("pointermove", onMove);
      handle.addEventListener("pointerup", onUp);
      handle.addEventListener("pointercancel", onUp);
    },

    _onTableKeyDown(e) {
      if (!this.getEnabled()) return;
      const model = this.getTableModel();
      if (!model) return;

      const nativeEvt = e && typeof e.getNativeEvent === "function" ? e.getNativeEvent() : e;
      const target = /** @type {HTMLElement|null} */ (nativeEvt ? nativeEvt.target : null);
      if (!target || typeof target.closest !== "function" || target.tagName === "INPUT") {
        return;
      }

      const key = typeof e.getKey === "function" ? e.getKey() : nativeEvt.key;

      if (key === "Escape" && this.__dragColState) {
        if (this.__dragColState.originalOrder) {
          this.setColumnOrder(this.__dragColState.originalOrder);
        }
        this.__dragColState = null;
        return;
      }

      const th = target.closest("th[data-col-index]");
      if (th && (key === "Enter" || key === " " || key === "Spacebar")) {
        if (typeof e.preventDefault === "function") e.preventDefault();
        const colIdx = Number(th.getAttribute("data-col-index"));
        if (model.isColumnSortable(colIdx)) {
          const nextAsc =
            model.getSortColumnIndex() === colIdx ? !model.isSortAscending() : true;
          model.sortByColumn(colIdx, nextAsc);
        }
        return;
      }

      const tr = target.closest("tr[data-row-index]");
      if (!tr) return;

      const rowIdx = Number(tr.getAttribute("data-row-index"));
      const rowCount = model.getRowCount();

      if (
        (nativeEvt.metaKey || nativeEvt.ctrlKey) &&
        String(key).toLowerCase() === "a" &&
        this.getSelectionMode() === "multi"
      ) {
        if (typeof e.preventDefault === "function") e.preventDefault();
        if (nativeEvt && typeof nativeEvt.preventDefault === "function") nativeEvt.preventDefault();
        this.selectAll();
        return;
      }

      if (key === "Escape" && this.__selectedRowIndices.size > 0) {
        this.resetSelection();
        this.fireDataEvent("changeSelection", []);
        return;
      }

      if (key === "ArrowDown" || key === "ArrowUp") {
        if (typeof e.preventDefault === "function") e.preventDefault();
        const nextIdx =
          key === "ArrowDown"
            ? Math.min(rowCount - 1, rowIdx + 1)
            : Math.max(0, rowIdx - 1);
        this.setSelectedRowIndices([nextIdx]);
        const rowData =
          typeof model.getRowDataAsMap === "function"
            ? model.getRowDataAsMap(nextIdx)
            : model.getRowData(nextIdx);
        this.fireDataEvent("rowSelect", {
          rowIndex: nextIdx,
          rowData,
          selectedIndices: [nextIdx]
        });
        this.fireDataEvent("changeSelection", [nextIdx]);
        queueMicrotask(() => {
          const tblEl = this.getChildControl("table-el", true)?.getContentElement()?.getDomElement();
          const nextTr = /** @type {HTMLElement|null} */ (
            tblEl ? tblEl.querySelector(`tr[data-row-index="${nextIdx}"]`) : null
          );
          if (nextTr) nextTr.focus();
        });
      }
    }
  },

  destruct() {
    if (this.__colMenuPopoverEl && this.__colMenuPopoverEl.isConnected) {
      this.__colMenuPopoverEl.remove();
      this.__colMenuPopoverEl = null;
    }
    if (this.__filterPopoverEl && this.__filterPopoverEl.isConnected) {
      this.__filterPopoverEl.remove();
      this.__filterPopoverEl = null;
    }
    this.__expandedRows = null;
    this.__columnOrder = null;
    this.__emptyWidget = null;
    this.__dragColState = null;
    if (this.__vendorThemeListenerId) {
      ville.ui.theme.manager.Meta.getInstance().removeListenerById(
        this.__vendorThemeListenerId
      );
      this.__vendorThemeListenerId = null;
    }
    const model = this.getTableModel();
    if (model && this.__modelListenerIds) {
      for (const id of this.__modelListenerIds) {
        model.removeListenerById(id);
      }
    }
    if (this.__selectionModel && this.__selectionModelListenerId) {
      this.__selectionModel.removeListenerById(this.__selectionModelListenerId);
      this.__selectionModelListenerId = null;
    }
    this._disposeObjects("__tableColumnModel", "__selectionModel");
    this.__modelListenerIds = null;
    this.__columnWidths = null;
    this.__columnAlignments = null;
    this.__hiddenColumns = null;
    this.__selectedRowIndices = null;
  }
});

function flagBool(v) {
  return v ? "true" : "false";
}

  }
  return globalThis.ville?.ui?.table?.Table;
})();
export default Table;
