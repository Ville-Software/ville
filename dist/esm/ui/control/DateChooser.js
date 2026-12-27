import { ville, qx } from "../../kernel.js";
import __dep_0 from "../basic/Label.js";
import __dep_1 from "../core/Box.js";
import __dep_2 from "../core/Widget.js";
import __dep_3 from "../form/ActionIcon.js";
import __dep_4 from "../form/Button.js";
import __dep_5 from "../form/IDateForm.js";
import __dep_6 from "../form/IField.js";
import __dep_7 from "../form/IForm.js";
import __dep_8 from "../form/MForm.js";

export const DateChooser = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0, __dep_1, __dep_2, __dep_3, __dep_4, __dep_5, __dep_6, __dep_7, __dep_8);
  if (!globalThis.ville?.ui?.control?.DateChooser) {
/**
 * Mode 3 / Path B Standalone & Popover Calendar Control (`ville.ui.control.DateChooser` — `STRAT-WIDGET-06`).
 *
 * Standards-first counterpart to classic `qx.ui.control.DateChooser` powered by
 * `Intl.DateTimeFormat`, a single delegated click/keyboard handler, and zero child
 * `Widget` instances per day cell. Usable both standalone and inside `ville.ui.form.DateField`'s
 * top-layer popover.
 */
ville.Class.define("ville.ui.control.DateChooser", {
  extend: ville.ui.core.Box,
  include: [ville.ui.form.MForm],
  implement: [
    ville.ui.form.IField,
    ville.ui.form.IDateForm,
    ville.ui.form.IForm
  ],

  /**
   * @param {Date|string|null} [date] Optional initial selected date (`Date` or `"YYYY-MM-DD"`).
   */
  construct(date) {
    // @ts-ignore
    this.base(arguments);

    const parsedInit = this._coerceDate(date);
    const initial = parsedInit || new Date();
    this.__shownYear = initial.getFullYear();
    this.__shownMonth = initial.getMonth();
    this.__focusedDate = new Date(
      initial.getFullYear(),
      initial.getMonth(),
      initial.getDate()
    );

    this.addClass("ville-datechooser");
    this.setAttribute("role", "application");
    this.setAttribute("aria-label", "Calendar");

    this._createChildControl("navigation-bar");
    this._createChildControl("date-pane");
    this._createChildControl("footer-bar");

    if (parsedInit) {
      this.setValue(parsedInit);
    } else {
      this.setShownYear(this.__shownYear);
      this.setShownMonth(this.__shownMonth);
      this._renderCalendarGrid();
    }
  },

  events: {
    /** Fired when a date cell is activated/selected by user interaction. */
    execute: "ville.event.type.Event"
  },

  properties: {
    appearance: {
      refine: true,
      init: "datechooser"
    },

    /** Currently selected `Date` value. */
    value: {
      check: "Date",
      nullable: true,
      init: null,
      apply: "_applyValue",
      event: "changeValue"
    },

    /** Currently displayed 4-digit year. */
    shownYear: {
      check: "Integer",
      nullable: true,
      init: null,
      event: "changeShownYear"
    },

    /** Currently displayed zero-based month (0 = January .. 11 = December). */
    shownMonth: {
      check: "Integer",
      nullable: true,
      init: null,
      event: "changeShownMonth"
    },

    /** Optional minimum selectable date (`"YYYY-MM-DD"` string or `Date`). */
    minDate: {
      nullable: true,
      init: null,
      apply: "_applyBounds"
    },

    /** Optional maximum selectable date (`"YYYY-MM-DD"` string or `Date`). */
    maxDate: {
      nullable: true,
      init: null,
      apply: "_applyBounds"
    },

    /** First day of week (`0` = Sunday, `1` = Monday, ... `6` = Saturday). */
    firstDayOfWeek: {
      check: "Integer",
      init: 0,
      apply: "_applyBounds"
    },

    /** Whether to display the footer bar with quick "Today" and "Clear" actions. */
    showTodayButton: {
      check: "Boolean",
      init: true,
      apply: "_applyShowTodayButton"
    }
  },

  members: {
    /** @type {number} @private */
    __shownYear: 2026,

    /** @type {number} @private */
    __shownMonth: 0,

    /** @type {Date|null} @private */
    __focusedDate: null,

    /**
     * Converts a `Date` or `"YYYY-MM-DD"` string into a local midnight `Date`, or `null`.
     *
     * @param {Date|string|null|undefined} input
     * @returns {Date|null}
     * @protected
     */
    _coerceDate(input) {
      if (input instanceof Date && !Number.isNaN(input.getTime())) {
        return new Date(input.getFullYear(), input.getMonth(), input.getDate());
      }
      if (typeof input === "string" && input.trim()) {
        const isoMatch = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(input.trim());
        if (isoMatch) {
          const y = Number(isoMatch[1]);
          const m = Number(isoMatch[2]) - 1;
          const d = Number(isoMatch[3]);
          const dt = new Date(y, m, d);
          if (
            dt.getFullYear() === y &&
            dt.getMonth() === m &&
            dt.getDate() === d
          ) {
            return dt;
          }
          return null;
        }
        const fallback = new Date(input.trim());
        if (!Number.isNaN(fallback.getTime())) {
          return new Date(
            fallback.getFullYear(),
            fallback.getMonth(),
            fallback.getDate()
          );
        }
      }
      return null;
    },

    /**
     * Formats a local `Date` as `"YYYY-MM-DD"`.
     *
     * @param {Date} dt
     * @returns {string}
     * @protected
     */
    _toIsoKey(dt) {
      const y = dt.getFullYear();
      const m = String(dt.getMonth() + 1).padStart(2, "0");
      const d = String(dt.getDate()).padStart(2, "0");
      return `${y}-${m}-${d}`;
    },

    /**
     * Returns `true` if `dt` falls outside `[minDate, maxDate]`.
     *
     * @param {Date} dt
     * @returns {boolean}
     * @protected
     */
    _isDateDisabled(dt) {
      const min = this._coerceDate(this.getMinDate());
      const max = this._coerceDate(this.getMaxDate());
      const t = dt.getTime();
      if (min && t < min.getTime()) {
        return true;
      }
      if (max && t > max.getTime()) {
        return true;
      }
      return false;
    },

    /**
     * @override
     * @param {string} id
     * @param {*} [hash]
     * @returns {ville.ui.core.Widget|null}
     * @protected
     */
    _createChildControlImpl(id, hash) {
      let control;

      switch (id) {
        case "navigation-bar": {
          control = new ville.ui.core.Box("div");
          control.addClass("ville-datechooser-nav");

          const prevGroup = new ville.ui.core.Box("div");
          prevGroup.addClass("ville-datechooser-nav-group");
          prevGroup.add(
            this._createChildControl("last-year-button"),
            this._createChildControl("last-month-button")
          );

          const monthLabel = this._createChildControl("month-year-label");

          const nextGroup = new ville.ui.core.Box("div");
          nextGroup.addClass("ville-datechooser-nav-group");
          nextGroup.add(
            this._createChildControl("next-month-button"),
            this._createChildControl("next-year-button")
          );

          control.add(prevGroup, monthLabel, nextGroup);
          this._add(control);
          break;
        }

        case "last-year-button":
          control = new ville.ui.form.Button("«", null, "subtle");
          control.addClass("ville-datechooser-nav-btn");
          control.setSize("xs");
          control.setAttribute("aria-label", "Previous year");
          control.addListener("execute", () =>
            this.showMonth(this.__shownMonth, this.__shownYear - 1)
          );
          break;

        case "last-month-button":
          control = new ville.ui.form.ActionIcon("CHEVRON_LEFT", "subtle");
          control.addClass("ville-datechooser-nav-btn");
          control.setAriaLabel("Previous month");
          control.addListener("execute", () =>
            this.showMonth(this.__shownMonth - 1, this.__shownYear)
          );
          break;

        case "next-month-button":
          control = new ville.ui.form.ActionIcon("CHEVRON_RIGHT", "subtle");
          control.addClass("ville-datechooser-nav-btn");
          control.setAriaLabel("Next month");
          control.addListener("execute", () =>
            this.showMonth(this.__shownMonth + 1, this.__shownYear)
          );
          break;

        case "next-year-button":
          control = new ville.ui.form.Button("»", null, "subtle");
          control.addClass("ville-datechooser-nav-btn");
          control.setSize("xs");
          control.setAttribute("aria-label", "Next year");
          control.addListener("execute", () =>
            this.showMonth(this.__shownMonth, this.__shownYear + 1)
          );
          break;

        case "month-year-label":
          control = new ville.ui.basic.Label("");
          control.addClass("ville-datechooser-title");
          control.setAttribute("aria-live", "polite");
          break;

        case "date-pane": {
          control = new ville.ui.core.Box("div");
          control.addClass("ville-datechooser-grid");
          const paneEl = control.getContentElement();
          paneEl.setAttributes({ role: "grid" });
          paneEl.addListener("click", this._onDatePaneClick, this);
          paneEl.addListener("keydown", this._onDatePaneKeyDown, this);
          this._add(control);
          break;
        }

        case "footer-bar": {
          control = new ville.ui.core.Box("div");
          control.addClass("ville-datechooser-footer");

          const todayBtn = new ville.ui.form.Button("Today", null, "subtle");
          todayBtn.setSize("xs");
          todayBtn.addClass("ville-datechooser-footer-btn");
          todayBtn.addListener("execute", () => {
            const now = new Date();
            const today = new Date(
              now.getFullYear(),
              now.getMonth(),
              now.getDate()
            );
            if (!this._isDateDisabled(today)) {
              this.setValue(today);
              this.fireEvent("execute");
            } else {
              this.showMonth(today.getMonth(), today.getFullYear());
            }
          });

          const clearBtn = new ville.ui.form.Button("Clear", null, "subtle");
          clearBtn.setSize("xs");
          clearBtn.addClass("ville-datechooser-footer-btn");
          clearBtn.addListener("execute", () => {
            this.setValue(null);
            this.fireEvent("execute");
          });

          control.add(todayBtn, clearBtn);
          this._add(control);
          break;
        }
      }

      return control || this.base(arguments, id, hash);
    },

    /**
     * Navigates the calendar view to the specified `month` (0..11) and `year`.
     *
     * @param {number} [month]
     * @param {number} [year]
     */
    showMonth(month, year) {
      const targetDate = new Date(
        year !== undefined ? year : this.__shownYear,
        month !== undefined ? month : this.__shownMonth,
        1
      );
      this.__shownYear = targetDate.getFullYear();
      this.__shownMonth = targetDate.getMonth();
      this.setShownYear(this.__shownYear);
      this.setShownMonth(this.__shownMonth);
      this._renderCalendarGrid();
    },

    /**
     * Renders localized weekday headers and a fixed 6-week (42-cell) day grid
     * inside `date-pane` using native `Intl.DateTimeFormat`.
     *
     * @protected
     */
    _renderCalendarGrid() {
      const locale =
        typeof this.getLocale === "function" && this.getLocale()
          ? this.getLocale()
          : undefined;
      const monthLabel = this.getChildControl("month-year-label", true);
      const viewDate = new Date(this.__shownYear, this.__shownMonth, 1);

      if (monthLabel) {
        const titleStr = new Intl.DateTimeFormat(locale, {
          month: "long",
          year: "numeric"
        }).format(viewDate);
        monthLabel.setValue(titleStr);
      }

      const pane = this.getChildControl("date-pane", true);
      if (!pane) {
        return;
      }

      const startDow = ((this.getFirstDayOfWeek() || 0) % 7 + 7) % 7;
      const weekdayFmt = new Intl.DateTimeFormat(locale, { weekday: "short" });
      const fullDateFmt = new Intl.DateTimeFormat(locale, {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric"
      });

      const htmlParts = [];

      // 2024-01-07 is a Sunday; offset by startDow for localized weekday labels
      for (let i = 0; i < 7; i++) {
        const refDay = new Date(2024, 0, 7 + ((startDow + i) % 7));
        const wdLabel = weekdayFmt.format(refDay).slice(0, 2);
        htmlParts.push(
          `<span class="ville-datechooser-weekday" role="columnheader">${wdLabel}</span>`
        );
      }

      const firstDow = viewDate.getDay();
      const leadingDays = (firstDow - startDow + 7) % 7;
      const gridStart = new Date(
        this.__shownYear,
        this.__shownMonth,
        1 - leadingDays
      );

      const selected = this.getValue();
      const selectedKey = selected instanceof Date ? this._toIsoKey(selected) : "";
      const now = new Date();
      const todayKey = this._toIsoKey(now);

      for (let cell = 0; cell < 42; cell++) {
        const cellDate = new Date(
          gridStart.getFullYear(),
          gridStart.getMonth(),
          gridStart.getDate() + cell
        );
        const iso = this._toIsoKey(cellDate);
        const isOutside = cellDate.getMonth() !== this.__shownMonth;
        const isSelected = iso === selectedKey;
        const isToday = iso === todayKey;
        const isDisabled = this._isDateDisabled(cellDate);

        const attrs = [
          'type="button"',
          'class="ville-datechooser-day"',
          `data-ville-date="${iso}"`,
          `data-ville-day="${cellDate.getDate()}"`,
          `aria-label="${fullDateFmt.format(cellDate)}"`,
          `aria-pressed="${isSelected ? "true" : "false"}"`,
          `aria-selected="${isSelected ? "true" : "false"}"`
        ];
        if (isOutside) {
          attrs.push('data-outside="true"');
        }
        if (isToday) {
          attrs.push('data-today="true"', 'aria-current="date"');
        }
        if (isSelected) {
          attrs.push('data-selected="true"');
        }
        if (isDisabled) {
          attrs.push("disabled", 'aria-disabled="true"');
        }

        htmlParts.push(`<button ${attrs.join(" ")}>${cellDate.getDate()}</button>`);
      }

      pane.getContentElement().setAttribute("html", htmlParts.join(""));
      ville.ui.core.Widget.scheduleFlush();
    },

    /**
     * Delegated click listener on `date-pane` (`[data-ville-date]`).
     *
     * @param {Object} e
     * @protected
     */
    _onDatePaneClick(e) {
      if (!this.isEnabled()) {
        return;
      }
      const nativeEvt = e?.getNativeEvent ? e.getNativeEvent() : e;
      const target = /** @type {HTMLElement|null} */ (nativeEvt?.target);
      if (!target || typeof target.closest !== "function") {
        return;
      }
      const dayBtn = target.closest("[data-ville-date]");
      if (!dayBtn || dayBtn.hasAttribute("disabled")) {
        return;
      }
      const iso = dayBtn.getAttribute("data-ville-date");
      const picked = this._coerceDate(iso);
      if (picked && !this._isDateDisabled(picked)) {
        this.__focusedDate = picked;
        this.setValue(picked);
        this.fireEvent("execute");
      }
    },

    /**
     * Keyboard grid navigation (`Arrow*`, `PageUp`/`PageDown`, `Home`/`End`, `Enter`/`Space`).
     *
     * @param {Object} e
     * @protected
     */
    _onDatePaneKeyDown(e) {
      if (!this.isEnabled()) {
        return;
      }
      const nativeEvt = e?.getNativeEvent ? e.getNativeEvent() : e;
      const key = typeof e.getKey === "function" ? e.getKey() : nativeEvt?.key;
      const shift = Boolean(nativeEvt?.shiftKey);
      const target = /** @type {HTMLElement|null} */ (nativeEvt?.target);
      const activeIso = target?.getAttribute?.("data-ville-date");
      const base =
        this._coerceDate(activeIso) ||
        this.__focusedDate ||
        this.getValue() ||
        new Date(this.__shownYear, this.__shownMonth, 1);

      let next = null;
      if (key === "ArrowLeft") {
        next = new Date(base.getFullYear(), base.getMonth(), base.getDate() - 1);
      } else if (key === "ArrowRight") {
        next = new Date(base.getFullYear(), base.getMonth(), base.getDate() + 1);
      } else if (key === "ArrowUp") {
        next = new Date(base.getFullYear(), base.getMonth(), base.getDate() - 7);
      } else if (key === "ArrowDown") {
        next = new Date(base.getFullYear(), base.getMonth(), base.getDate() + 7);
      } else if (key === "PageUp") {
        next = new Date(
          base.getFullYear() - (shift ? 1 : 0),
          base.getMonth() - (shift ? 0 : 1),
          base.getDate()
        );
      } else if (key === "PageDown") {
        next = new Date(
          base.getFullYear() + (shift ? 1 : 0),
          base.getMonth() + (shift ? 0 : 1),
          base.getDate()
        );
      } else if (key === "Home") {
        next = new Date(base.getFullYear(), base.getMonth(), 1);
      } else if (key === "End") {
        next = new Date(base.getFullYear(), base.getMonth() + 1, 0);
      } else {
        return;
      }

      if (typeof e.preventDefault === "function") {
        e.preventDefault();
      } else if (nativeEvt?.preventDefault) {
        nativeEvt.preventDefault();
      }

      this.__focusedDate = next;
      if (
        next.getFullYear() !== this.__shownYear ||
        next.getMonth() !== this.__shownMonth
      ) {
        this.showMonth(next.getMonth(), next.getFullYear());
      }
      const nextIso = this._toIsoKey(next);
      queueMicrotask(() => {
        const dom = this._ensureDomElement?.();
        const btn = dom?.querySelector?.(`[data-ville-date="${nextIso}"]`);
        if (btn && typeof btn.focus === "function") {
          btn.focus();
        }
      });
    },

    _applyValue(value) {
      if (value instanceof Date && !Number.isNaN(value.getTime())) {
        this.__shownYear = value.getFullYear();
        this.__shownMonth = value.getMonth();
        this.__focusedDate = new Date(
          value.getFullYear(),
          value.getMonth(),
          value.getDate()
        );
        this.setShownYear(this.__shownYear);
        this.setShownMonth(this.__shownMonth);
      }
      this._renderCalendarGrid();
    },

    _applyBounds() {
      this._renderCalendarGrid();
    },

    _applyShowTodayButton(value) {
      const footer = this.getChildControl("footer-bar", true);
      if (footer) {
        value ? footer.show() : footer.exclude();
      }
    }
  }
});

  }
  return globalThis.ville?.ui?.control?.DateChooser;
})();
export default DateChooser;
