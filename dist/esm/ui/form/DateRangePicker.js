import { ville, qx } from "../../kernel.js";
import __dep_0 from "../../html/Element.js";
import __dep_1 from "../../html/Input.js";
import __dep_2 from "../../html/Text.js";
import __dep_3 from "../core/Widget.js";
import __dep_4 from "./IField.js";
import __dep_5 from "./IForm.js";
import __dep_6 from "./MForm.js";
import __dep_7 from "../icon/Default.js";

export const DateRangePicker = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0, __dep_1, __dep_2, __dep_3, __dep_4, __dep_5, __dep_6, __dep_7);
  if (!globalThis.ville?.ui?.form?.DateRangePicker) {
/**
 * Path B Semantic Date Range Picker (`ville.ui.form.DateRangePicker` — v1.1 Sprint 3, `WAP-01`).
 *
 * Groups paired browser-native `<input type="date">` controls inside a semantic HTML5
 * `<fieldset>` + `<legend>` (`T1`/`T2`) with explicit `<label for>` bindings, automatic
 * cross-min/max clamping (`start <= end`), clear action, and optional quick-range presets
 * (e.g., `"Last 7 days"`, `"Last 30 days"`, `"This month"`).
 *
 * @example
 * const range = new ville.ui.form.DateRangePicker({
 *   legend: "Reporting period",
 *   startDate: "2026-12-01",
 *   endDate: "2026-12-31",
 *   presets: ville.ui.form.DateRangePicker.defaultPresets()
 * });
 */
ville.Class.define("ville.ui.form.DateRangePicker", {
  extend: ville.ui.core.Widget,
  include: [ville.ui.form.MForm],
  implement: [ville.ui.form.IField, ville.ui.form.IForm],

  statics: {
    /** @type {number} @private */
    __nextId: 1,

    /**
     * Format a `Date` as local `"YYYY-MM-DD"`.
     *
     * @param {Date} date
     * @returns {string}
     */
    formatIsoDate(date) {
      const y = date.getFullYear();
      const m = String(date.getMonth() + 1).padStart(2, "0");
      const d = String(date.getDate()).padStart(2, "0");
      return `${y}-${m}-${d}`;
    },

    /**
     * Returns standard quick-select presets relative to `refDate` (defaults to today).
     *
     * @param {Date} [refDate]
     * @returns {Array<{label:string, start:string, end:string}>}
     */
    defaultPresets(refDate = new Date()) {
      const end = new Date(refDate.getFullYear(), refDate.getMonth(), refDate.getDate());
      const subDays = (n) => new Date(end.getFullYear(), end.getMonth(), end.getDate() - n);
      const monthStart = new Date(end.getFullYear(), end.getMonth(), 1);
      const fmt = ville.ui.form.DateRangePicker.formatIsoDate;
      return [
        { label: "Last 7 days", start: fmt(subDays(6)), end: fmt(end) },
        { label: "Last 30 days", start: fmt(subDays(29)), end: fmt(end) },
        { label: "This month", start: fmt(monthStart), end: fmt(end) }
      ];
    }
  },

  /**
   * @param {Object|null} [options=null] Optional `{ startDate, endDate, minDate, maxDate, legend, startLabel, endLabel, presets, clearable, name }`.
   */
  construct(options = null) {
    // @ts-ignore
    this.base(arguments);

    const uid = ville.ui.form.DateRangePicker.__nextId++;
    this.__startId = `ville-daterange-start-${uid}`;
    this.__endId = `ville-daterange-end-${uid}`;
    this.__syncing = false;

    const rootEl = this.getContentElement();

    const legendEl = new ville.html.Element("legend", null, {
      class: "ville-date-range-legend"
    });
    const legendText = new ville.html.Text("Date range");
    legendEl.add(legendText);

    const fieldsRow = new ville.html.Element("div", null, {
      class: "ville-date-range-fields"
    });

    // Start field
    const startGroup = new ville.html.Element("div", null, {
      class: "ville-date-range-field"
    });
    const startLabelEl = new ville.html.Element("label", null, {
      class: "ville-date-range-label",
      for: this.__startId
    });
    const startLabelText = new ville.html.Text("Start date");
    startLabelEl.add(startLabelText);

    const startInput = new ville.html.Input("date");
    startInput.setAttribute("id", this.__startId);
    startInput.addClass("ville-date-range-input");
    startInput.addListener("change", () => {
      const dom = startInput.getDomElement();
      const next = dom && "value" in dom ? String(dom.value || "") : String(startInput.getValue() || "");
      this.setStartDate(next || null);
    });
    startGroup.add(startLabelEl);
    startGroup.add(startInput);

    const sepEl = new ville.html.Element("span", null, {
      class: "ville-date-range-sep",
      "aria-hidden": "true"
    });
    sepEl.add(new ville.html.Text("–"));

    // End field
    const endGroup = new ville.html.Element("div", null, {
      class: "ville-date-range-field"
    });
    const endLabelEl = new ville.html.Element("label", null, {
      class: "ville-date-range-label",
      for: this.__endId
    });
    const endLabelText = new ville.html.Text("End date");
    endLabelEl.add(endLabelText);

    const endInput = new ville.html.Input("date");
    endInput.setAttribute("id", this.__endId);
    endInput.addClass("ville-date-range-input");
    endInput.addListener("change", () => {
      const dom = endInput.getDomElement();
      const next = dom && "value" in dom ? String(dom.value || "") : String(endInput.getValue() || "");
      this.setEndDate(next || null);
    });
    endGroup.add(endLabelEl);
    endGroup.add(endInput);

    // Clear button
    const clearBtn = new ville.html.Element("button", null, {
      type: "button",
      class: "ville-date-range-clear",
      "aria-label": "Clear date range"
    });
    if (ville.ui.icon && ville.ui.icon.Default) {
      clearBtn.add(
        ville.ui.icon.Default.createElement("CLOSE", { size: 13, useSprite: true }) ||
          new ville.html.Text("×")
      );
    } else {
      clearBtn.add(new ville.html.Text("×"));
    }
    clearBtn.setStyle("display", "none");
    clearBtn.addListener("click", () => {
      this.clear();
    });

    fieldsRow.add(startGroup);
    fieldsRow.add(sepEl);
    fieldsRow.add(endGroup);
    fieldsRow.add(clearBtn);

    const presetsEl = new ville.html.Element("div", null, {
      class: "ville-date-range-presets"
    });
    presetsEl.setStyle("display", "none");

    rootEl.add(legendEl);
    rootEl.add(fieldsRow);
    rootEl.add(presetsEl);

    this.__legendText = legendText;
    this.__startLabelText = startLabelText;
    this.__endLabelText = endLabelText;
    this.__startInput = startInput;
    this.__endInput = endInput;
    this.__clearBtn = clearBtn;
    this.__presetsEl = presetsEl;

    this.initLegend();
    this.initStartLabel();
    this.initEndLabel();
    this.initClearable();

    const opts = options && typeof options === "object" ? options : {};
    if (opts.legend != null) this.setLegend(String(opts.legend));
    if (opts.startLabel != null) this.setStartLabel(String(opts.startLabel));
    if (opts.endLabel != null) this.setEndLabel(String(opts.endLabel));
    if (opts.minDate) this.setMinDate(String(opts.minDate));
    if (opts.maxDate) this.setMaxDate(String(opts.maxDate));
    if (typeof opts.clearable === "boolean") this.setClearable(opts.clearable);
    if (opts.name) this.setName(String(opts.name));
    if (Array.isArray(opts.presets)) this.setPresets(opts.presets);
    if (opts.startDate || opts.endDate) {
      this.setRange(opts.startDate || null, opts.endDate || null);
    }
  },

  properties: {
    appearance: {
      refine: true,
      init: "daterangepicker"
    },

    /** ISO `"YYYY-MM-DD"` start date. */
    startDate: {
      check: "String",
      nullable: true,
      init: null,
      apply: "_syncRangeFromBounds",
      event: "changeStartDate"
    },

    /** ISO `"YYYY-MM-DD"` end date. */
    endDate: {
      check: "String",
      nullable: true,
      init: null,
      apply: "_syncRangeFromBounds",
      event: "changeEndDate"
    },

    /** Composite `{ start, end }` value for `Form` / `IForm` binding. */
    value: {
      nullable: true,
      init: null,
      apply: "_applyValue",
      event: "changeValue"
    },

    /** Global minimum selectable ISO date. */
    minDate: {
      check: "String",
      nullable: true,
      init: null,
      apply: "_syncConstraints"
    },

    /** Global maximum selectable ISO date. */
    maxDate: {
      check: "String",
      nullable: true,
      init: null,
      apply: "_syncConstraints"
    },

    /** Semantic `<legend>` text for the date-range `<fieldset>`. */
    legend: {
      check: "String",
      init: "Date range",
      apply: "_applyLegend"
    },

    /** Accessible `<label>` for the start date input. */
    startLabel: {
      check: "String",
      init: "Start date",
      apply: "_applyStartLabel"
    },

    /** Accessible `<label>` for the end date input. */
    endLabel: {
      check: "String",
      init: "End date",
      apply: "_applyEndLabel"
    },

    /** Optional array of quick-range presets (`[{ label, start, end }]`). */
    presets: {
      check: "Array",
      nullable: true,
      init: null,
      apply: "_renderPresets",
      event: "changePresets"
    },

    /** Show clear button when a start or end date is set. */
    clearable: {
      check: "Boolean",
      init: true,
      apply: "_syncClearButton"
    },

    /** Base `name` attribute (`${name}_start`, `${name}_end`). */
    name: {
      check: "String",
      nullable: true,
      init: null,
      apply: "_applyName"
    }
  },

  members: {
    /** @type {string} @private */
    __startId: "",
    /** @type {string} @private */
    __endId: "",
    /** @type {boolean} @private */
    __syncing: false,
    /** @type {ville.html.Text|null} @private */
    __legendText: null,
    /** @type {ville.html.Text|null} @private */
    __startLabelText: null,
    /** @type {ville.html.Text|null} @private */
    __endLabelText: null,
    /** @type {ville.html.Input|null} @private */
    __startInput: null,
    /** @type {ville.html.Input|null} @private */
    __endInput: null,
    /** @type {ville.html.Element|null} @private */
    __clearBtn: null,
    /** @type {ville.html.Element|null} @private */
    __presetsEl: null,

    /**
     * Returns semantic `<fieldset class="ville-date-range">` (`T2`).
     *
     * @returns {ville.html.Element}
     * @override
     */
    _createContentElement() {
      return new ville.html.Element("fieldset", null, {
        class: "ville-date-range"
      });
    },

    /**
     * Set both `start` and `end` atomically (auto-swaps if `start > end`).
     *
     * @param {string|null} start
     * @param {string|null} end
     * @returns {this}
     */
    setRange(start, end) {
      let s = start ? String(start).trim() : null;
      let e = end ? String(end).trim() : null;
      if (s && e && s > e) {
        const tmp = s;
        s = e;
        e = tmp;
      }
      this.__syncing = true;
      try {
        this.setStartDate(s);
        this.setEndDate(e);
      } finally {
        this.__syncing = false;
      }
      this._syncRangeFromBounds();
      return this;
    },

    /** @returns {{ start: string|null, end: string|null }} */
    getRange() {
      return {
        start: this.getStartDate() || null,
        end: this.getEndDate() || null
      };
    },

    /** Apply a `{ label, start, end }` preset descriptor. */
    applyPreset(preset) {
      if (!preset || typeof preset !== "object") return this;
      return this.setRange(preset.start || null, preset.end || null);
    },

    /** Clear both start and end dates. */
    clear() {
      return this.setRange(null, null);
    },

    /** @returns {boolean} `true` if empty or `start <= end` within `[minDate, maxDate]`. */
    isValidRange() {
      const { start, end } = this.getRange();
      if (start && end && start > end) return false;
      const min = this.getMinDate();
      const max = this.getMaxDate();
      if (min && ((start && start < min) || (end && end < min))) return false;
      if (max && ((start && start > max) || (end && end > max))) return false;
      return true;
    },

    _applyLegend(value) {
      if (this.__legendText) this.__legendText.setText(value || "Date range");
    },

    _applyStartLabel(value) {
      if (this.__startLabelText) this.__startLabelText.setText(value || "Start date");
    },

    _applyEndLabel(value) {
      if (this.__endLabelText) this.__endLabelText.setText(value || "End date");
    },

    _applyName(value) {
      if (this.__startInput) this.__startInput.setAttribute("name", value ? `${value}_start` : null);
      if (this.__endInput) this.__endInput.setAttribute("name", value ? `${value}_end` : null);
    },

    _applyValue(val) {
      if (this.__syncing) return;
      if (val && typeof val === "object") {
        this.setRange(val.start || null, val.end || null);
      } else {
        this.clear();
      }
    },

    _syncRangeFromBounds() {
      if (this.__syncing) return;
      const start = this.getStartDate() || null;
      const end = this.getEndDate() || null;

      if (this.__startInput) {
        this.__startInput.setValue(start || "");
        const dom = this.__startInput.getDomElement();
        if (dom && "value" in dom) dom.value = start || "";
      }
      if (this.__endInput) {
        this.__endInput.setValue(end || "");
        const dom = this.__endInput.getDomElement();
        if (dom && "value" in dom) dom.value = end || "";
      }

      this._syncConstraints();
      this._syncClearButton();

      this.__syncing = true;
      try {
        this.setValue(start || end ? { start, end } : null);
      } finally {
        this.__syncing = false;
      }
      ville.ui.core.Widget.scheduleFlush();
    },

    _syncConstraints() {
      const min = this.getMinDate() || null;
      const max = this.getMaxDate() || null;
      const start = this.getStartDate() || null;
      const end = this.getEndDate() || null;

      if (this.__startInput) {
        this.__startInput.setAttribute("min", min);
        this.__startInput.setAttribute("max", end && (!max || end < max) ? end : max);
      }
      if (this.__endInput) {
        this.__endInput.setAttribute("min", start && (!min || start > min) ? start : min);
        this.__endInput.setAttribute("max", max);
      }
    },

    _syncClearButton() {
      if (!this.__clearBtn) return;
      const show = this.getClearable() && Boolean(this.getStartDate() || this.getEndDate());
      this.__clearBtn.setStyle("display", show ? "inline-flex" : "none");
    },

    _renderPresets(presets) {
      if (!this.__presetsEl) return;
      this.__presetsEl.removeAll();
      if (!Array.isArray(presets) || presets.length === 0) {
        this.__presetsEl.setStyle("display", "none");
        return;
      }
      for (const preset of presets) {
        if (!preset || typeof preset !== "object") continue;
        const btn = new ville.html.Element("button", null, {
          type: "button",
          class: "ville-date-range-preset"
        });
        btn.add(new ville.html.Text(String(preset.label || "")));
        btn.addListener("click", () => {
          this.applyPreset(preset);
        });
        this.__presetsEl.add(btn);
      }
      this.__presetsEl.setStyle("display", "flex");
      ville.ui.core.Widget.scheduleFlush();
    }
  },

  destruct() {
    this.__legendText = null;
    this.__startLabelText = null;
    this.__endLabelText = null;
    this.__startInput = null;
    this.__endInput = null;
    this.__clearBtn = null;
    this.__presetsEl = null;
  }
});

  }
  return globalThis.ville?.ui?.form?.DateRangePicker;
})();
export default DateRangePicker;
