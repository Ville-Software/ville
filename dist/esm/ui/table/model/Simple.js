import { ville, qx } from "../../../kernel.js";
import __dep_0 from "../../../core/WorkerClient.js";
import __dep_1 from "../ITableModel.js";

export const Simple = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0, __dep_1);
  if (!globalThis.ville?.ui?.table?.model?.Simple) {
/**
 * Ville UI's `QxLayout`-Style Take on `qx.ui.table.model.Simple` (`ville.ui.table.model.Simple` — `STRAT-CORE-09`, `STRAT-CORE-07`, `STRAT-WIDGET-08`).
 *
 * Preserves 100% of Qooxdoo's beloved `qx.ui.table.model.Simple` developer contract:
 *  - `setColumns(columnNameArr, columnIdArr)`
 *  - `setData(rowArr)` (2D array) and `setDataAsMapArray(mapArr, rememberMaps)` (array of objects)
 *  - `getRowCount()`, `getValue(col, row)`, `getValueById(id, row)`, `setValue(col, row, val)`
 *  - `addRows()`, `addRowsAsMapArray()`, `removeRows()`
 *  - `setEditable()`, `setColumnEditable()`, `setColumnSortable()`, `sortByColumn(col, ascending)`
 *
 * While adding first-class Baseline 2025 capabilities:
 *  - Built-in live filtering (`filter(queryOrFn)` / `setSearchQuery(query)` / `resetFilter()`) without needing a separate model class.
 *  - Optional off-thread Web Worker sorting & filtering (`useWorker: true`) powered by `ville.core.WorkerClient` (`STRAT-CORE-07`), with a reactive `busy` property (`model.bind("busy", button, "loading")`).
 *
 * @ignore(Intl)
 * @ignore(Intl.*)
 */
ville.Class.define("ville.ui.table.model.Simple", {
  extend: ville.core.Object,
  implement: [ville.ui.table.ITableModel],

  construct() {
    // @ts-ignore
    this.base(arguments);

    this.__columnNameArr = [];
    this.__columnIdArr = [];
    this.__columnIndexMap = {};
    this.__editableColMap = {};
    this.__sortableColMap = {};
    this.__rawRowArr = [];
    this.__viewRowArr = [];
    this.__rememberMaps = false;
    this.__sortDescriptors = [];
    this.__columnFilters = {};
  },

  events: {
    /** Fired when table row/cell data changes. */
    dataChanged: "ville.event.type.Data",

    /** Fired when column metadata or sort state changes. */
    metaDataChanged: "ville.event.type.Event",

    /** Fired after sorting completes. Data: `{ columnIndex, ascending }` */
    sorted: "ville.event.type.Data"
  },

  properties: {
    /** Whether all columns are editable by default unless overridden per column. */
    editable: {
      check: "Boolean",
      init: false,
      apply: "_applyEditable"
    },

    /** Whether sorting comparison is case-sensitive. */
    caseSensitiveSorting: {
      check: "Boolean",
      init: false
    },

    /** Live search query string used to filter rows across all columns. */
    searchQuery: {
      check: "String",
      nullable: true,
      init: null,
      apply: "_applySearchQuery",
      event: "changeSearchQuery"
    },

    /**
     * Whether sorting and filtering should execute off the main UI thread inside
     * a `ville.core.WorkerClient` Web Worker (`STRAT-CORE-07`).
     */
    useWorker: {
      check: "Boolean",
      init: false
    },

    /**
     * Reactive flag (`true` while an off-thread `WorkerClient` sort/filter request is running).
     */
    busy: {
      check: "Boolean",
      init: false,
      event: "changeBusy"
    }
  },

  members: {
    /** @type {string[]} @private */
    __columnNameArr: null,

    /** @type {string[]} @private */
    __columnIdArr: null,

    /** @type {Object<string, number>} @private */
    __columnIndexMap: null,

    /** @type {Object<number, boolean>} @private */
    __editableColMap: null,

    /** @type {Object<number, boolean>} @private */
    __sortableColMap: null,

    /** @type {Array<Array|Object>} @private */
    __rawRowArr: null,

    /** @type {Array<Array|Object>} @private */
    __viewRowArr: null,

    /** @type {boolean} @private */
    __rememberMaps: false,

    /** @type {number} @private */
    __sortColumnIndex: -1,

    /** @type {boolean} @private */
    __sortAscending: true,

    /** @type {Array<{columnIndex:number, ascending:boolean}>} @private */
    __sortDescriptors: null,

    /** @type {Object<number, string|Function>} @private */
    __columnFilters: null,

    /** @type {Function|null} @private */
    __filterPredicate: null,

    /** @type {ville.core.WorkerClient|null} @private */
    __workerClient: null,

    /*
    ---------------------------------------------------------------------------
      COLUMN CONFIGURATION (`setColumns`, `getColumnName`, `getColumnId`)
    ---------------------------------------------------------------------------
    */

    /**
     * Sets the table column labels and optional column IDs.
     *
     * @param {string[]} columnNameArr Display names for each column.
     * @param {string[]} [columnIdArr] Optional programmatic IDs (defaults to `columnNameArr`).
     */
    setColumns(columnNameArr, columnIdArr) {
      this.__columnNameArr = Array.isArray(columnNameArr)
        ? columnNameArr.map((n) => String(n))
        : [];
      this.__columnIdArr = Array.isArray(columnIdArr)
        ? columnIdArr.map((id) => String(id))
        : this.__columnNameArr.slice();

      this.__columnIndexMap = {};
      for (let i = 0; i < this.__columnIdArr.length; i++) {
        this.__columnIndexMap[this.__columnIdArr[i]] = i;
      }

      this.fireEvent("metaDataChanged");
    },

    getColumnCount() {
      return this.__columnNameArr ? this.__columnNameArr.length : 0;
    },

    getColumnId(columnIndex) {
      return this.__columnIdArr ? this.__columnIdArr[columnIndex] : undefined;
    },

    getColumnIndexById(columnId) {
      return this.__columnIndexMap && columnId in this.__columnIndexMap
        ? this.__columnIndexMap[columnId]
        : undefined;
    },

    getColumnName(columnIndex) {
      return this.__columnNameArr ? this.__columnNameArr[columnIndex] : undefined;
    },

    setColumnEditable(columnIndex, editable) {
      this.__editableColMap[columnIndex] = Boolean(editable);
      this.fireEvent("metaDataChanged");
    },

    isColumnEditable(columnIndex) {
      if (columnIndex in this.__editableColMap) {
        return this.__editableColMap[columnIndex];
      }
      return this.getEditable();
    },

    setColumnSortable(columnIndex, sortable) {
      this.__sortableColMap[columnIndex] = Boolean(sortable);
      this.fireEvent("metaDataChanged");
    },

    isColumnSortable(columnIndex) {
      if (columnIndex in this.__sortableColMap) {
        return this.__sortableColMap[columnIndex];
      }
      return true;
    },

    _applyEditable() {
      this.fireEvent("metaDataChanged");
    },

    /*
    ---------------------------------------------------------------------------
      ROW DATA MANAGEMENT (`setData`, `setDataAsMapArray`, `getValue`, `setValue`)
    ---------------------------------------------------------------------------
    */

    /**
     * Sets table data as an array of row arrays (`[[col0, col1, ...], ...]`).
     *
     * @param {Array<Array>} rowArr
     * @param {boolean} [clearSorting=true]
     */
    setData(rowArr, clearSorting = true) {
      this.__rememberMaps = false;
      this.__rawRowArr = Array.isArray(rowArr) ? rowArr.slice() : [];
      if (clearSorting) {
        this.__sortColumnIndex = -1;
        this.__sortDescriptors = [];
      }
      this._recomputeViewData();
    },

    /**
     * Returns the current visible 2D row array.
     *
     * @returns {Array<Array>}
     */
    getData() {
      return this.__viewRowArr || [];
    },

    /**
     * Sets table data from an array of plain objects (`[{ id: 1, name: "Alpha" }, ...]`),
     * mapping each object's properties to columns via `columnIdArr`.
     *
     * @param {Array<Object>} mapArr
     * @param {boolean} [rememberMaps=true]
     * @param {boolean} [clearSorting=true]
     */
    setDataAsMapArray(mapArr, rememberMaps = true, clearSorting = true) {
      this.__rememberMaps = Boolean(rememberMaps);
      const list = Array.isArray(mapArr) ? mapArr : [];
      this.__rawRowArr = list.map((map) => this._mapToRowArray(map));
      if (clearSorting) {
        this.__sortColumnIndex = -1;
        this.__sortDescriptors = [];
      }
      this._recomputeViewData();
    },

    /**
     * Returns the visible table data as an array of column-keyed maps.
     *
     * @returns {Array<Object>}
     */
    getDataAsMapArray() {
      const rows = this.__viewRowArr || [];
      return rows.map((_, idx) => this.getRowDataAsMap(idx));
    },

    _mapToRowArray(map) {
      const colCount = this.getColumnCount();
      const row = new Array(colCount);
      for (let c = 0; c < colCount; c++) {
        const id = this.__columnIdArr[c];
        row[c] = map && id in map ? map[id] : undefined;
      }
      if (this.__rememberMaps && map && typeof map === "object") {
        row.originalMap = map;
      }
      return row;
    },

    getRowCount() {
      return this.__viewRowArr ? this.__viewRowArr.length : 0;
    },

    /**
     * Returns the total unfiltered row count.
     *
     * @returns {number}
     */
    getUnfilteredRowCount() {
      return this.__rawRowArr ? this.__rawRowArr.length : 0;
    },

    getRowData(rowIndex) {
      return this.__viewRowArr ? this.__viewRowArr[rowIndex] : null;
    },

    getRowDataAsMap(rowIndex) {
      const row = this.getRowData(rowIndex);
      if (!row) return null;
      if (row.originalMap) {
        const out = Object.assign({}, row.originalMap);
        for (let c = 0; c < this.getColumnCount(); c++) {
          out[this.__columnIdArr[c]] = row[c];
        }
        return out;
      }
      const map = {};
      for (let c = 0; c < this.getColumnCount(); c++) {
        map[this.__columnIdArr[c]] = row[c];
      }
      return map;
    },

    getValue(columnIndex, rowIndex) {
      const row = this.__viewRowArr ? this.__viewRowArr[rowIndex] : null;
      if (!row) return undefined;
      return row[columnIndex];
    },

    getValueById(columnId, rowIndex) {
      const colIdx = this.getColumnIndexById(columnId);
      return colIdx !== undefined ? this.getValue(colIdx, rowIndex) : undefined;
    },

    setValue(columnIndex, rowIndex, value) {
      const row = this.__viewRowArr ? this.__viewRowArr[rowIndex] : null;
      if (!row) return;
      if (row[columnIndex] === value) return;
      row[columnIndex] = value;
      if (row.originalMap && this.__columnIdArr[columnIndex]) {
        row.originalMap[this.__columnIdArr[columnIndex]] = value;
      }
      this.fireDataEvent("dataChanged", {
        firstRow: rowIndex,
        lastRow: rowIndex,
        firstColumn: columnIndex,
        lastColumn: columnIndex
      });
    },

    setValueById(columnId, rowIndex, value) {
      const colIdx = this.getColumnIndexById(columnId);
      if (colIdx !== undefined) {
        this.setValue(colIdx, rowIndex, value);
      }
    },

    addRows(rowArr, startIndex = null, clearSorting = false) {
      if (!Array.isArray(rowArr) || rowArr.length === 0) return;
      if (startIndex === null || startIndex === undefined) {
        this.__rawRowArr.push(...rowArr);
      } else {
        this.__rawRowArr.splice(startIndex, 0, ...rowArr);
      }
      if (clearSorting) {
        this.__sortColumnIndex = -1;
        this.__sortDescriptors = [];
      }
      this._recomputeViewData();
    },

    addRowsAsMapArray(mapArr, startIndex = null, rememberMaps = true, clearSorting = false) {
      this.__rememberMaps = Boolean(rememberMaps);
      const rows = (Array.isArray(mapArr) ? mapArr : []).map((m) => this._mapToRowArray(m));
      this.addRows(rows, startIndex, clearSorting);
    },

    removeRows(startIndex, howMany = 1, clearSorting = false) {
      const targetRow = this.__viewRowArr[startIndex];
      if (!targetRow) return;
      const toRemove = this.__viewRowArr.slice(startIndex, startIndex + howMany);
      const removeSet = new Set(toRemove);
      this.__rawRowArr = this.__rawRowArr.filter((r) => !removeSet.has(r));
      if (clearSorting) {
        this.__sortColumnIndex = -1;
        this.__sortDescriptors = [];
      }
      this._recomputeViewData();
    },

    /*
    ---------------------------------------------------------------------------
      SORTING, FILTERING & OFF-THREAD WORKER EXECUTION (`STRAT-CORE-07`)
    ---------------------------------------------------------------------------
    */

    sortByColumn(columnIndex, ascending = true) {
      if (!this.isColumnSortable(columnIndex)) return;
      this.__sortColumnIndex = columnIndex;
      this.__sortAscending = Boolean(ascending);
      this.__sortDescriptors = [{ columnIndex, ascending: Boolean(ascending) }];
      this._recomputeViewData(true);
    },

    /**
     * Configures multi-column sorting descriptors in priority order (`v1.1` Sprint 5).
     *
     * @param {Array<{columnIndex:number, ascending?:boolean}>} descriptors
     */
    setSortDescriptors(descriptors) {
      const clean = [];
      if (Array.isArray(descriptors)) {
        for (const d of descriptors) {
          if (!d || typeof d.columnIndex !== "number") continue;
          if (!this.isColumnSortable(d.columnIndex)) continue;
          if (clean.some((x) => x.columnIndex === d.columnIndex)) continue;
          clean.push({ columnIndex: d.columnIndex, ascending: d.ascending !== false });
        }
      }
      this.__sortDescriptors = clean;
      if (clean.length > 0) {
        this.__sortColumnIndex = clean[0].columnIndex;
        this.__sortAscending = clean[0].ascending;
      } else {
        this.__sortColumnIndex = -1;
        this.__sortAscending = true;
      }
      this._recomputeViewData(true);
    },

    /**
     * Returns active sort descriptors (`[{ columnIndex, ascending }, ...]`).
     *
     * @returns {Array<{columnIndex:number, ascending:boolean}>}
     */
    getSortDescriptors() {
      return this.__sortDescriptors ? this.__sortDescriptors.map((d) => ({ ...d })) : [];
    },

    /**
     * Toggles sorting for `columnIndex`. When `multi` is `true` (e.g. Shift+click), cycles
     * the column through ascending -> descending -> removed while preserving other sorted columns.
     *
     * @param {number} columnIndex
     * @param {boolean} [multi=false]
     */
    toggleSortColumn(columnIndex, multi = false) {
      if (!this.isColumnSortable(columnIndex)) return;
      const current = this.getSortDescriptors();
      const idx = current.findIndex((d) => d.columnIndex === columnIndex);
      if (!multi) {
        const nextAsc = idx === 0 && current.length === 1 ? !current[0].ascending : true;
        this.sortByColumn(columnIndex, nextAsc);
        return;
      }
      if (idx === -1) {
        current.push({ columnIndex, ascending: true });
      } else if (current[idx].ascending) {
        current[idx].ascending = false;
      } else {
        current.splice(idx, 1);
      }
      this.setSortDescriptors(current);
    },

    clearSorting() {
      if (this.__sortColumnIndex !== -1 || (this.__sortDescriptors && this.__sortDescriptors.length > 0)) {
        this.__sortColumnIndex = -1;
        this.__sortDescriptors = [];
        this._recomputeViewData(true);
      }
    },

    /**
     * Sets or clears a per-column filter substring or predicate (`(value, rowMap) => boolean`).
     *
     * @param {number} columnIndex
     * @param {string|Function|null} queryOrPredicate
     */
    setColumnFilter(columnIndex, queryOrPredicate) {
      if (!this.__columnFilters) this.__columnFilters = {};
      if (queryOrPredicate == null || (typeof queryOrPredicate === "string" && queryOrPredicate.trim() === "")) {
        delete this.__columnFilters[columnIndex];
      } else {
        this.__columnFilters[columnIndex] = queryOrPredicate;
      }
      this._recomputeViewData();
    },

    /** @param {number} columnIndex */
    getColumnFilter(columnIndex) {
      return this.__columnFilters && columnIndex in this.__columnFilters
        ? this.__columnFilters[columnIndex]
        : null;
    },

    /** @returns {Object<number, string|Function>} */
    getColumnFilters() {
      return Object.assign({}, this.__columnFilters || {});
    },

    /** Clears all per-column filters. */
    clearColumnFilters() {
      this.__columnFilters = {};
      this._recomputeViewData();
    },

    getSortColumnIndex() {
      return this.__sortColumnIndex;
    },

    isSortAscending() {
      return this.__sortAscending;
    },

    /**
     * Filters the table rows by a search substring or a custom predicate `(rowMap, rowIndex) => boolean`.
     *
     * @param {string|Function|null} queryOrPredicate
     */
    filter(queryOrPredicate) {
      if (typeof queryOrPredicate === "function") {
        this.__filterPredicate = queryOrPredicate;
        this._recomputeViewData();
      } else {
        this.__filterPredicate = null;
        this.setSearchQuery(queryOrPredicate ? String(queryOrPredicate) : null);
      }
    },

    /**
     * Resets all active filters and restores the full dataset.
     */
    resetFilter() {
      this.__filterPredicate = null;
      this.__columnFilters = {};
      this.setSearchQuery(null);
      this._recomputeViewData();
    },

    _applySearchQuery() {
      this._recomputeViewData();
    },

    /**
     * Returns or lazily creates the model's `ville.core.WorkerClient` instance.
     *
     * @returns {ville.core.WorkerClient}
     */
    getWorkerClient() {
      if (!this.__workerClient) {
        this.__workerClient = new ville.core.WorkerClient();
        this.__workerClient.bind("busy", this, "busy");
      }
      return this.__workerClient;
    },

    /**
     * Recomputes `__viewRowArr` by applying active filters and column sorting
     * (either synchronously or via `ville.core.WorkerClient` when `useWorker: true`
     * and no function predicate is active).
     *
     * @param {boolean} [emitSorted=false]
     * @protected
     */
    _recomputeViewData(emitSorted = false) {
      const raw = this.__rawRowArr ? this.__rawRowArr.slice() : [];
      const query = this.getSearchQuery() ? String(this.getSearchQuery()).trim() : "";
      const colIdx = this.__sortColumnIndex;
      const asc = this.__sortAscending;

      const hasColFilters = this.__columnFilters && Object.keys(this.__columnFilters).length > 0;
      const isMultiSort = this.__sortDescriptors && this.__sortDescriptors.length > 1;
      if (this.getUseWorker() && !this.__filterPredicate && !hasColFilters && !isMultiSort && raw.length > 0) {
        const worker = this.getWorkerClient();
        // Strip non-cloneable originalMap references if needed or pass pure arrays
        const pureRows = raw.map((r, i) => ({ __idx: i, cells: Array.from(r) }));
        worker
          .request("sortAndFilter", {
            rows: pureRows.map((p) => p.cells),
            query,
            columnKey: colIdx >= 0 ? colIdx : null,
            direction: asc ? "asc" : "desc"
          })
          .then((resultRows) => {
            if (this.isDisposed()) return;
            this.__viewRowArr = Array.isArray(resultRows) ? resultRows : [];
            if (emitSorted && colIdx >= 0) {
              this.fireDataEvent("sorted", {
                columnIndex: colIdx,
                ascending: asc
              });
            }
            this.fireEvent("metaDataChanged");
            this.fireDataEvent("dataChanged", {
              firstRow: 0,
              lastRow: Math.max(0, this.__viewRowArr.length - 1),
              firstColumn: 0,
              lastColumn: Math.max(0, this.getColumnCount() - 1)
            });
          })
          .catch(() => {
            this._recomputeViewDataSync(raw, query, colIdx, asc, emitSorted);
          });
        return;
      }

      this._recomputeViewDataSync(raw, query, colIdx, asc, emitSorted);
    },

    _recomputeViewDataSync(raw, query, colIdx, asc, emitSorted) {
      let filtered = raw;

      if (this.__filterPredicate) {
        filtered = filtered.filter((row, idx) =>
          this.__filterPredicate(this._rowToMap(row), idx, row)
        );
      }

      if (this.__columnFilters) {
        const filterEntries = Object.entries(this.__columnFilters);
        if (filterEntries.length > 0) {
          filtered = filtered.filter((row) => {
            for (let i = 0; i < filterEntries.length; i++) {
              const cIdx = Number(filterEntries[i][0]);
              const cond = filterEntries[i][1];
              const cellVal = row[cIdx];
              if (typeof cond === "function") {
                if (!cond(cellVal, this._rowToMap(row))) return false;
              } else {
                const needle = String(cond).trim().toLowerCase();
                if (needle && !String(cellVal ?? "").toLowerCase().includes(needle)) {
                  return false;
                }
              }
            }
            return true;
          });
        }
      }

      if (query) {
        const q = query.toLowerCase();
        filtered = filtered.filter((row) => {
          for (let c = 0; c < row.length; c++) {
            if (row[c] != null && String(row[c]).toLowerCase().includes(q)) {
              return true;
            }
          }
          return false;
        });
      }

      const descriptors =
        this.__sortDescriptors && this.__sortDescriptors.length > 0
          ? this.__sortDescriptors
          : colIdx >= 0 && colIdx < this.getColumnCount()
            ? [{ columnIndex: colIdx, ascending: asc }]
            : [];

      if (descriptors.length > 0) {
        const caseSensitive = this.getCaseSensitiveSorting();
        const collator = new Intl.Collator(undefined, {
          numeric: true,
          sensitivity: caseSensitive ? "variant" : "base"
        });
        const maxCol = this.getColumnCount();
        filtered.sort((a, b) => {
          for (let i = 0; i < descriptors.length; i++) {
            const desc = descriptors[i];
            if (desc.columnIndex < 0 || desc.columnIndex >= maxCol) continue;
            const dir = desc.ascending ? 1 : -1;
            const va = a[desc.columnIndex];
            const vb = b[desc.columnIndex];
            let cmp;
            if (typeof va === "number" && typeof vb === "number") {
              cmp = va - vb;
            } else {
              cmp = collator.compare(String(va ?? ""), String(vb ?? ""));
            }
            if (cmp !== 0) return cmp * dir;
          }
          return 0;
        });
      }

      this.__viewRowArr = filtered;

      if (emitSorted && colIdx >= 0) {
        this.fireDataEvent("sorted", {
          columnIndex: colIdx,
          ascending: asc
        });
      }
      this.fireEvent("metaDataChanged");
      this.fireDataEvent("dataChanged", {
        firstRow: 0,
        lastRow: Math.max(0, filtered.length - 1),
        firstColumn: 0,
        lastColumn: Math.max(0, this.getColumnCount() - 1)
      });
    },

    _rowToMap(row) {
      if (row && row.originalMap) {
        return row.originalMap;
      }
      const map = {};
      for (let c = 0; c < this.getColumnCount(); c++) {
        map[this.__columnIdArr[c]] = row[c];
      }
      return map;
    }
  },

  destruct() {
    this._disposeObjects("__workerClient");
    this.__columnNameArr = null;
    this.__columnIdArr = null;
    this.__columnIndexMap = null;
    this.__editableColMap = null;
    this.__sortableColMap = null;
    this.__rawRowArr = null;
    this.__viewRowArr = null;
    this.__filterPredicate = null;
    this.__sortDescriptors = null;
    this.__columnFilters = null;
  }
});

  }
  return globalThis.ville?.ui?.table?.model?.Simple;
})();
export default Simple;
