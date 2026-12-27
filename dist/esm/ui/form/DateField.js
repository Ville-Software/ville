import { ville, qx } from "../../kernel.js";
import __dep_0 from "../control/DateChooser.js";
import __dep_1 from "../core/Widget.js";
import __dep_2 from "./ActionIcon.js";
import __dep_3 from "./IDateForm.js";
import __dep_4 from "./IField.js";
import __dep_5 from "./IForm.js";
import __dep_6 from "./IStringForm.js";
import __dep_7 from "./MForm.js";
import __dep_8 from "./TextField.js";
import __dep_9 from "../overlay/Popup.js";

export const DateField = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0, __dep_1, __dep_2, __dep_3, __dep_4, __dep_5, __dep_6, __dep_7, __dep_8, __dep_9);
  if (!globalThis.ville?.ui?.form?.DateField) {
/**
 * Mode 3 / Path B Popover-Backed DateField Widget (`ville.ui.form.DateField` — `STRAT-WIDGET-06`).
 *
 * Standards-first counterpart to `qx.ui.form.DateField` combining:
 *  - Editable text input (`textfield` child control) supporting ISO (`"YYYY-MM-DD"`)
 *    and locale-friendly typed dates (`"MM/DD/YYYY"`, etc.).
 *  - Calendar toggle button (`button` child control with `CALENDAR` icon) placed via
 *    `buttonPosition` (`"inside-end"` default, `"inside-start"`, `"inline-end"`, `"inline-start"`).
 *  - Top-Layer Popover (`popup` child control via `ville.ui.overlay.Popup` + `MPlacement`)
 *    hosting a live themed `ville.ui.control.DateChooser` (`list` child control) that
 *    adapts automatically across all 7 Chameleon themes and Light/Dark color schemes.
 */
ville.Class.define("ville.ui.form.DateField", {
  extend: ville.ui.core.Widget,
  include: [ville.ui.form.MForm],
  implement: [
    ville.ui.form.IField,
    ville.ui.form.IDateForm,
    ville.ui.form.IStringForm,
    ville.ui.form.IForm
  ],

  /**
   * @param {string|Date|null} [value] Optional initial ISO date string (`"YYYY-MM-DD"`) or `Date`.
   */
  construct(value) {
    // @ts-ignore
    this.base(arguments);

    this.addClass("ville-datefield");
    this.initVariant();
    this.initSize();
    this.initRadius();

    this._createChildControl("textfield");
    this._createChildControl("button");
    this._createChildControl("popup");

    this.initButtonPosition();
    this.initPlaceholder();

    if (value instanceof Date) {
      this.setDateValue(value);
    } else if (typeof value === "string" && value.trim()) {
      this.setValue(value);
    }
  },

  properties: {
    appearance: {
      refine: true,
      init: "datefield"
    },

    /** Visual variant (`"default"`, `"filled"`, `"unstyled"`). */
    variant: {
      init: "default",
      check: ["default", "filled", "unstyled"],
      nullable: true,
      themeable: true,
      apply: "_applyVariant",
      event: "changeVariant"
    },

    /** Size scale (`"xs"`, `"sm"`, `"md"`, `"lg"`, `"xl"`). */
    size: {
      init: "sm",
      check: ["xs", "sm", "md", "lg", "xl"],
      nullable: true,
      themeable: true,
      apply: "_applySize",
      event: "changeSize"
    },

    /** Border radius scale (`"xs"`, `"sm"`, `"md"`, `"lg"`, `"xl"`). */
    radius: {
      init: "md",
      check: ["xs", "sm", "md", "lg", "xl"],
      nullable: true,
      themeable: true,
      apply: "_applyRadius",
      event: "changeRadius"
    },

    /** Placement of the calendar icon trigger relative to the text input. */
    buttonPosition: {
      init: "inside-end",
      check: ["inside-end", "inside-start", "inline-end", "inline-start"],
      themeable: true,
      apply: "_applyButtonPosition",
      event: "changeButtonPosition"
    },

    /** Current value as an ISO `"YYYY-MM-DD"` string (or `""` when empty). */
    value: {
      check: "String",
      nullable: true,
      init: "",
      transform: "_transformValue",
      apply: "_applyValue",
      event: "changeValue"
    },

    /** Native form field `name` forwarded to the inner `<input>`. */
    name: {
      check: "String",
      nullable: true,
      init: null,
      apply: "_applyName"
    },

    /** Placeholder text forwarded to the inner `<input>`. */
    placeholder: {
      check: "String",
      nullable: true,
      init: "YYYY-MM-DD",
      apply: "_applyPlaceholder"
    },

    /** Minimum allowed ISO date (`"YYYY-MM-DD"`). */
    minDate: {
      check: "String",
      nullable: true,
      init: null,
      apply: "_applyMinDate"
    },

    /** Maximum allowed ISO date (`"YYYY-MM-DD"`). */
    maxDate: {
      check: "String",
      nullable: true,
      init: null,
      apply: "_applyMaxDate"
    },

    /** First day of week forwarded to the `DateChooser` (`0` = Sunday, `1` = Monday). */
    firstDayOfWeek: {
      check: "Integer",
      init: 0,
      apply: "_applyFirstDayOfWeek"
    },

    /** Whether the calendar popover is currently open in `#top-layer`. */
    opened: {
      check: "Boolean",
      init: false,
      apply: "_applyOpened",
      event: "changeOpened"
    }
  },

  members: {
    /** @type {boolean} @private */
    __syncingValue: false,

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
        case "textfield": {
          control = new ville.ui.form.TextField();
          const tfEl = control.getContentElement();
          const popupId = `ville-datefield-popup-${this.toHashCode()}`;
          tfEl.setAttributes({
            role: "combobox",
            "aria-haspopup": "dialog",
            "aria-expanded": "false",
            "aria-controls": popupId,
            inputmode: "numeric",
            autocomplete: "off"
          });

          control.addListener("changeValue", (e) => {
            if (this.__syncingValue) {
              return;
            }
            const raw = (e.getData() || "").trim();
            if (!raw) {
              this.__syncingValue = true;
              try {
                this.setValue("");
              } finally {
                this.__syncingValue = false;
              }
              return;
            }
            const parsed = this.parseDate(raw);
            if (parsed) {
              const iso = this.formatIsoDate(parsed);
              this.__syncingValue = true;
              try {
                this.setValue(iso);
              } finally {
                this.__syncingValue = false;
              }
            }
          });

          tfEl.addListener("keydown", (e) => {
            const key = typeof e.getKey === "function" ? e.getKey() : e.key;
            if (key === "ArrowDown" || key === "F4") {
              e.preventDefault();
              this.open();
            } else if (key === "Escape" && this.getOpened()) {
              e.preventDefault();
              this.close();
            }
          });

          this._add(control);
          break;
        }

        case "button": {
          control = new ville.ui.form.ActionIcon("CALENDAR", "subtle");
          control.setTabIndex(-1);
          control.setAriaLabel("Open calendar");
          control.addListener("execute", () => {
            if (this.isEnabled()) {
              this.toggle();
            }
          });
          this._add(control);
          break;
        }

        case "list": {
          control = new ville.ui.control.DateChooser(this.getDateValue());
          control.addListener("execute", () => {
            const picked = control.getValue();
            this.setDateValue(picked);
            this.close();
            const tf = this.getChildControl("textfield", true);
            if (tf && typeof tf.focus === "function") {
              tf.focus();
            }
          });
          break;
        }

        case "popup": {
          control = new ville.ui.overlay.Popup();
          control.addClass("ville-datefield-popup");
          control.setPopoverMode("auto");
          control.setPosition("bottom-left");
          control.placeToWidget(this);

          const popEl = control.getContentElement();
          const popupId = `ville-datefield-popup-${this.toHashCode()}`;
          popEl.setAttributes({
            id: popupId,
            role: "dialog",
            "aria-label": "Choose date"
          });

          const chooser = this._createChildControl("list");
          control.add(chooser);

          // Keep `opened` in sync when native light-dismiss (outside click / Escape) closes the popover
          popEl.addListener("toggle", (e) => {
            const nativeEvt = e?.getNativeEvent ? e.getNativeEvent() : e;
            const isOpenNow = nativeEvt?.newState === "open";
            if (this.getOpened() !== isOpenNow) {
              this.setOpened(isOpenNow);
            }
          });
          break;
        }
      }

      return control || this.base(arguments, id, hash);
    },

    /**
     * Formats a JavaScript `Date` instance as an ISO `"YYYY-MM-DD"` string.
     *
     * @param {Date|null} date
     * @returns {string}
     */
    formatIsoDate(date) {
      if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
        return "";
      }
      const y = date.getFullYear();
      const m = String(date.getMonth() + 1).padStart(2, "0");
      const d = String(date.getDate()).padStart(2, "0");
      return `${y}-${m}-${d}`;
    },

    /**
     * Parses `"YYYY-MM-DD"`, `"MM/DD/YYYY"`, or standard date strings into a local `Date`.
     *
     * @param {string|Date|null} input
     * @returns {Date|null}
     */
    parseDate(input) {
      if (input instanceof Date && !Number.isNaN(input.getTime())) {
        return new Date(input.getFullYear(), input.getMonth(), input.getDate());
      }
      if (typeof input !== "string" || !input.trim()) {
        return null;
      }
      const str = input.trim();
      const iso = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(str);
      if (iso) {
        const y = Number(iso[1]);
        const m = Number(iso[2]) - 1;
        const d = Number(iso[3]);
        const dt = new Date(y, m, d);
        return dt.getFullYear() === y &&
          dt.getMonth() === m &&
          dt.getDate() === d
          ? dt
          : null;
      }
      const us = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(str);
      if (us) {
        const m = Number(us[1]) - 1;
        const d = Number(us[2]);
        const y = Number(us[3]);
        const dt = new Date(y, m, d);
        return dt.getFullYear() === y &&
          dt.getMonth() === m &&
          dt.getDate() === d
          ? dt
          : null;
      }
      return null;
    },

    /**
     * Returns `true` when the date field has no selected value.
     *
     * @returns {boolean}
     */
    isEmpty() {
      const v = this.getValue();
      return !v || String(v).trim() === "";
    },

    /**
     * Returns the current value as a JavaScript `Date` object, or `null` if empty.
     *
     * @returns {Date|null}
     */
    getDateValue() {
      return this.parseDate(this.getValue());
    },

    /**
     * Sets the date value from a JavaScript `Date` object or ISO `"YYYY-MM-DD"` string.
     *
     * @param {Date|string|null} dateOrIso
     */
    setDateValue(dateOrIso) {
      if (dateOrIso instanceof Date) {
        this.setValue(this.formatIsoDate(dateOrIso));
      } else if (typeof dateOrIso === "string" && dateOrIso.trim()) {
        const parsed = this.parseDate(dateOrIso);
        this.setValue(parsed ? this.formatIsoDate(parsed) : dateOrIso.trim());
      } else {
        this.setValue("");
      }
    },

    /**
     * Normalizes `Date` instances and strings into ISO `"YYYY-MM-DD"` strings.
     *
     * @param {Date|string|null|undefined} value
     * @returns {string}
     * @protected
     */
    _transformValue(value) {
      if (value instanceof Date) {
        return this.formatIsoDate(value);
      }
      return value != null ? String(value) : "";
    },

    /** Opens the top-layer `DateChooser` calendar popover. */
    open() {
      if (this.isEnabled()) {
        this.setOpened(true);
      }
    },

    /** Closes the top-layer `DateChooser` calendar popover. */
    close() {
      this.setOpened(false);
    },

    /** Toggles the top-layer `DateChooser` calendar popover. */
    toggle() {
      if (this.isEnabled()) {
        this.setOpened(!this.getOpened());
      }
    },

    /** Alias for `open()` matching HTMLInputElement's `showPicker()` convention. */
    showPicker() {
      this.open();
    },

    /*
    ---------------------------------------------------------------------------
      PROPERTY APPLIERS
    ---------------------------------------------------------------------------
    */

    _applyVariant(value, old) {
      this._syncModifierState("variant", value, old);
      const tf = this.getChildControl("textfield", true);
      if (tf && value) {
        tf.setVariant(value);
      }
    },

    _applySize(value, old) {
      this._syncModifierState("size", value, old);
      const tf = this.getChildControl("textfield", true);
      if (tf) {
        tf.setSize(value);
      }
    },

    _applyRadius(value, old) {
      this._syncModifierState("radius", value, old);
      const tf = this.getChildControl("textfield", true);
      if (tf) {
        tf.setRadius(value);
      }
    },

    _applyButtonPosition(value, old) {
      this._syncModifierState("buttonPosition", value, old);
      this.setAttribute("data-button-position", value || "inside-end");
    },

    _applyValue(value) {
      const str = value !== null && value !== undefined ? String(value) : "";
      if (!this.__syncingValue) {
        this.__syncingValue = true;
        try {
          const tf = this.getChildControl("textfield", true);
          if (tf) {
            tf.setValue(str);
          }
        } finally {
          this.__syncingValue = false;
        }
      }
      const chooser = this.getChildControl("list", true);
      if (chooser) {
        chooser.setValue(this.parseDate(str));
      }
    },

    _applyName(value) {
      const tf = this.getChildControl("textfield", true);
      if (tf) {
        tf.setName(value);
      }
    },

    _applyPlaceholder(value) {
      const tf = this.getChildControl("textfield", true);
      if (tf) {
        tf.setPlaceholder(value);
      }
    },

    _applyMinDate(value) {
      const chooser = this.getChildControl("list", true);
      if (chooser) {
        chooser.setMinDate(value);
      }
    },

    _applyMaxDate(value) {
      const chooser = this.getChildControl("list", true);
      if (chooser) {
        chooser.setMaxDate(value);
      }
    },

    _applyFirstDayOfWeek(value) {
      const chooser = this.getChildControl("list", true);
      if (chooser) {
        chooser.setFirstDayOfWeek(value);
      }
    },

    _applyOpened(value) {
      value ? this.addState("opened") : this.removeState("opened");
      this.setAttribute("data-opened", value ? "true" : null);
      const tf = this.getChildControl("textfield", true);
      if (tf) {
        tf.getContentElement().setAttribute(
          "aria-expanded",
          value ? "true" : "false"
        );
      }
      const chooser = this.getChildControl("list", true);
      if (value && chooser) {
        const current = this.getDateValue();
        if (current) {
          chooser.setValue(current);
        }
      }
      const popup = this.getChildControl("popup", true);
      if (popup) {
        popup.setOpened(value);
      }
    }
  }
});

  }
  return globalThis.ville?.ui?.form?.DateField;
})();
export default DateField;
