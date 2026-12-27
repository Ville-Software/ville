import { ville, qx } from "../../../kernel.js";

export const Model = /*#__PURE__*/ (() => {
  if (!globalThis.ville?.ui?.table?.selection?.Model) {
/**
 * Table Row Selection Model (`ville.ui.table.selection.Model` / `qx.ui.table.selection.Model`).
 *
 * Supports all 5 Qooxdoo selection modes (`NO_SELECTION`, `SINGLE_SELECTION`,
 * `SINGLE_INTERVAL_SELECTION`, `MULTIPLE_INTERVAL_SELECTION`, `MULTIPLE_INTERVAL_SELECTION_TOGGLE`),
 * interval operations (`setSelectionInterval`, `addSelectionInterval`, `removeSelectionInterval`),
 * `iterateSelection(fn, ctx)`, `getSelectedRanges()`, and `changeSelection` events.
 */
ville.Class.define("ville.ui.table.selection.Model", {
  extend: ville.core.Object,

  construct() {
    // @ts-ignore
    this.base(arguments);
    this.__selectedSet = new Set();
    this.__anchorIndex = -1;
    this.__leadIndex = -1;
    this.__batchModeCount = 0;
    this.__hadChangeInBatch = false;
  },

  statics: {
    NO_SELECTION: 1,
    SINGLE_SELECTION: 2,
    SINGLE_INTERVAL_SELECTION: 3,
    MULTIPLE_INTERVAL_SELECTION: 4,
    MULTIPLE_INTERVAL_SELECTION_TOGGLE: 5
  },

  events: {
    /** Fired when the row selection changes. */
    changeSelection: "ville.event.type.Event"
  },

  properties: {
    /**
     * Active selection mode (`1..5` or `"none"|"single"|"multi"`).
     */
    selectionMode: {
      init: 2,
      transform: "_transformSelectionMode",
      apply: "_applySelectionMode"
    }
  },

  members: {
    NO_SELECTION: 1,
    SINGLE_SELECTION: 2,
    SINGLE_INTERVAL_SELECTION: 3,
    MULTIPLE_INTERVAL_SELECTION: 4,
    MULTIPLE_INTERVAL_SELECTION_TOGGLE: 5,

    /** @type {Set<number>|null} @private */
    __selectedSet: null,

    /** @type {number} @private */
    __anchorIndex: -1,

    /** @type {number} @private */
    __leadIndex: -1,

    /** @type {number} @private */
    __batchModeCount: 0,

    /** @type {boolean} @private */
    __hadChangeInBatch: false,

    _transformSelectionMode(val) {
      if (val === "none") return 1;
      if (val === "single") return 2;
      if (val === "multi") return 4;
      return Number(val) || 2;
    },

    _applySelectionMode(value) {
      if (value === 1) {
        this.resetSelection();
      } else if (value === 2 && this.__selectedSet && this.__selectedSet.size > 1) {
        const first = this.getSelectedIndices()[0];
        this.setSelectionInterval(first, first);
      }
    },

    setBatchMode(batchMode) {
      if (batchMode) {
        this.__batchModeCount++;
      } else if (this.__batchModeCount > 0) {
        this.__batchModeCount--;
        if (this.__batchModeCount === 0 && this.__hadChangeInBatch) {
          this.__hadChangeInBatch = false;
          this.fireEvent("changeSelection");
        }
      }
      return this.hasBatchMode();
    },

    hasBatchMode() {
      return this.__batchModeCount > 0;
    },

    _fireChangeSelection() {
      if (this.hasBatchMode()) {
        this.__hadChangeInBatch = true;
      } else {
        this.fireEvent("changeSelection");
      }
    },

    resetSelection() {
      if (!this.__selectedSet || this.__selectedSet.size === 0) return;
      this.__selectedSet.clear();
      this.__anchorIndex = -1;
      this.__leadIndex = -1;
      this._fireChangeSelection();
    },

    isSelectionEmpty() {
      return !this.__selectedSet || this.__selectedSet.size === 0;
    },

    getSelectedCount() {
      return this.__selectedSet ? this.__selectedSet.size : 0;
    },

    isSelectedIndex(index) {
      return Boolean(this.__selectedSet && this.__selectedSet.has(index));
    },

    getSelectedIndices() {
      return this.__selectedSet
        ? Array.from(this.__selectedSet).sort((a, b) => a - b)
        : [];
    },

    setSelectionInterval(fromIndex, toIndex) {
      const mode = this.getSelectionMode();
      if (mode === 1) return;

      const min = Math.max(0, Math.min(fromIndex, toIndex));
      const max = mode === 2 ? min : Math.max(fromIndex, toIndex);

      const prevIndices = this.getSelectedIndices();
      this.__selectedSet.clear();
      for (let i = min; i <= max; i++) {
        this.__selectedSet.add(i);
      }
      this.__anchorIndex = fromIndex;
      this.__leadIndex = toIndex;

      const nextIndices = this.getSelectedIndices();
      if (!ville.lang.Array.equals(prevIndices, nextIndices)) {
        this._fireChangeSelection();
      }
    },

    addSelectionInterval(fromIndex, toIndex) {
      const mode = this.getSelectionMode();
      if (mode === 1) return;
      if (mode === 2 || mode === 3) {
        this.setSelectionInterval(fromIndex, toIndex);
        return;
      }

      const min = Math.max(0, Math.min(fromIndex, toIndex));
      const max = Math.max(fromIndex, toIndex);
      let changed = false;
      for (let i = min; i <= max; i++) {
        if (!this.__selectedSet.has(i)) {
          this.__selectedSet.add(i);
          changed = true;
        }
      }
      this.__anchorIndex = fromIndex;
      this.__leadIndex = toIndex;
      if (changed) {
        this._fireChangeSelection();
      }
    },

    removeSelectionInterval(fromIndex, toIndex) {
      if (!this.__selectedSet || this.__selectedSet.size === 0) return;
      const min = Math.max(0, Math.min(fromIndex, toIndex));
      const max = Math.max(fromIndex, toIndex);
      let changed = false;
      for (let i = min; i <= max; i++) {
        if (this.__selectedSet.delete(i)) {
          changed = true;
        }
      }
      this.__leadIndex = toIndex;
      if (changed) {
        this._fireChangeSelection();
      }
    },

    getSelectedRanges() {
      const sorted = this.getSelectedIndices();
      const ranges = [];
      if (sorted.length === 0) return ranges;

      let minIdx = sorted[0];
      let maxIdx = sorted[0];
      for (let i = 1; i < sorted.length; i++) {
        if (sorted[i] === maxIdx + 1) {
          maxIdx = sorted[i];
        } else {
          ranges.push({ minIndex: minIdx, maxIndex: maxIdx });
          minIdx = sorted[i];
          maxIdx = sorted[i];
        }
      }
      ranges.push({ minIndex: minIdx, maxIndex: maxIdx });
      return ranges;
    },

    iterateSelection(iterator, object) {
      if (typeof iterator !== "function") return;
      const sorted = this.getSelectedIndices();
      for (let i = 0; i < sorted.length; i++) {
        iterator.call(object || null, sorted[i]);
      }
    },

    getAnchorSelectionIndex() {
      return this.__anchorIndex;
    },

    _setAnchorSelectionIndex(index) {
      this.__anchorIndex = index;
    },

    getLeadSelectionIndex() {
      return this.__leadIndex;
    },

    _setLeadSelectionIndex(index) {
      this.__leadIndex = index;
    }
  },

  destruct() {
    this.__selectedSet = null;
  }
});

  }
  return globalThis.ville?.ui?.table?.selection?.Model;
})();
export default Model;
