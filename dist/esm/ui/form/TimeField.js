import { ville, qx } from "../../kernel.js";
import __dep_0 from "./IStringForm.js";
import __dep_1 from "./core/Input.js";

export const TimeField = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0, __dep_1);
  if (!globalThis.ville?.ui?.form?.TimeField) {
/**
 * Path B Browser-Native Time Input Widget (`ville.ui.form.TimeField` — v1.1 Sprint 3, `WAP-01`).
 *
 * Wraps a single semantic HTML5 `<input type="time">` element via `ville.ui.form.core.Input`
 * (`T1`/`T2`), supporting native 12h/24h locale formatting, `min`/`max` time bounds,
 * `step` granularity, `showSeconds` (`step="1"`), Constraint Validation, and `Form` binding.
 *
 * @example
 * const start = new ville.ui.form.TimeField("09:00");
 * start.setMin("08:00");
 * start.setMax("18:00");
 */
ville.Class.define("ville.ui.form.TimeField", {
  extend: ville.ui.form.core.Input,
  implement: [ville.ui.form.IStringForm],

  /**
   * @param {string|null} [value=""] Initial 24-hour ISO time string (`"HH:MM"` or `"HH:MM:SS"`).
   * @param {Object|null} [options=null] Optional `{ min, max, step, showSeconds }`.
   */
  construct(value = "", options = null) {
    // @ts-ignore
    this.base(arguments, "time", value, null);
    this.addClass("ville-timefield");

    const opts = options && typeof options === "object" ? options : {};
    if (opts.min != null) this.setMin(String(opts.min));
    if (opts.max != null) this.setMax(String(opts.max));
    if (typeof opts.showSeconds === "boolean") this.setShowSeconds(opts.showSeconds);
    if (typeof opts.step === "number") this.setStep(opts.step);
  },

  properties: {
    appearance: {
      refine: true,
      init: "timefield"
    },

    /** Minimum allowed time (`"HH:MM"` or `"HH:MM:SS"`). */
    min: {
      check: "String",
      nullable: true,
      init: null,
      apply: "_applyMin",
      event: "changeMin"
    },

    /** Maximum allowed time (`"HH:MM"` or `"HH:MM:SS"`). */
    max: {
      check: "String",
      nullable: true,
      init: null,
      apply: "_applyMax",
      event: "changeMax"
    },

    /** Step granularity in seconds (e.g., `60` for minutes, `1` for seconds, `900` for 15-min intervals). */
    step: {
      check: "Number",
      nullable: true,
      init: null,
      apply: "_applyStep",
      event: "changeStep"
    },

    /** Convenience flag enabling seconds entry (`step="1"` unless explicit `step` is set). */
    showSeconds: {
      check: "Boolean",
      init: false,
      apply: "_applyShowSeconds",
      event: "changeShowSeconds"
    }
  },

  members: {
    _applyMin(value) {
      this._setAttribute("min", value || null);
    },

    _applyMax(value) {
      this._setAttribute("max", value || null);
    },

    _applyStep(value) {
      if (value != null && Number.isFinite(value) && value > 0) {
        this._setAttribute("step", String(value));
      } else if (this.getShowSeconds()) {
        this._setAttribute("step", "1");
      } else {
        this._setAttribute("step", null);
      }
    },

    _applyShowSeconds(value) {
      if (this.getStep() != null) return;
      this._setAttribute("step", value ? "1" : null);
    }
  }
});

  }
  return globalThis.ville?.ui?.form?.TimeField;
})();
export default TimeField;
