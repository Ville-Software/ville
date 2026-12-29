import { ville, qx } from "../../kernel.js";
import __dep_0 from "../../html/Element.js";
import __dep_1 from "../../html/Text.js";
import __dep_2 from "../core/Box.js";

export const Statistic = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0, __dep_1, __dep_2);
  if (!globalThis.ville?.ui?.data?.Statistic) {
/**
 * Path B Semantic KPI Statistic & Countdown Primitive (`ville.ui.data.Statistic` — v1.1 Sprint 1, `WAP-01`).
 *
 * Displays a crisp metric figure with `tabular-nums`, browser-native `Intl.NumberFormat`
 * formatting (`T1`), prefix/suffix affixes, trend delta badge (`up` / `down` / `neutral`),
 * optional supporting hint, loading shimmer state, and an optional live countdown timer
 * (`countdownTarget`) with deterministic `dispose()` cleanup.
 *
 * @example
 * const revenue = new ville.ui.data.Statistic("Monthly Revenue", 48250, {
 *   formatOptions: { style: "currency", currency: "USD", maximumFractionDigits: 0 },
 *   delta: "+14.2%",
 *   trend: "up",
 *   description: "vs. prior 30 days"
 * });
 */
ville.Class.define("ville.ui.data.Statistic", {
  extend: ville.ui.core.Box,

  statics: {
    /**
     * Format remaining milliseconds into `HH:MM:SS` or `Dd HH:MM:SS`.
     *
     * @param {number} remainingMs Remaining milliseconds (>= 0).
     * @returns {string}
     */
    formatDuration(remainingMs) {
      const totalSec = Math.max(0, Math.floor(remainingMs / 1000));
      const days = Math.floor(totalSec / 86400);
      const hours = Math.floor((totalSec % 86400) / 3600);
      const mins = Math.floor((totalSec % 3600) / 60);
      const secs = totalSec % 60;
      const pad = (n) => String(n).padStart(2, "0");
      const hms = `${pad(hours)}:${pad(mins)}:${pad(secs)}`;
      return days > 0 ? `${days}d ${hms}` : hms;
    }
  },

  /**
   * @param {string} [label=""] Metric title / label.
   * @param {number|string|null} [value=0] Numeric or pre-formatted value.
   * @param {Object|null} [options=null] Optional `{ prefix, suffix, delta, trend, description, locale, formatOptions, size, loading, countdownTarget }`.
   */
  construct(label = "", value = 0, options = null) {
    // @ts-ignore
    this.base(arguments, "div");
    this.addClass("ville-statistic");
    this._setAttribute("role", "group");

    this.__countdownTimerId = null;

    const rootEl = this.getContentElement();

    const labelEl = new ville.html.Element("div", null, {
      class: "ville-statistic-label"
    });
    const labelText = new ville.html.Text("");
    labelEl.add(labelText);

    const valueRow = new ville.html.Element("div", null, {
      class: "ville-statistic-value-row"
    });
    const prefixEl = new ville.html.Element("span", null, {
      class: "ville-statistic-affix ville-statistic-prefix"
    });
    const prefixText = new ville.html.Text("");
    prefixEl.add(prefixText);
    prefixEl.setStyle("display", "none");

    const valueEl = new ville.html.Element("span", null, {
      class: "ville-statistic-value"
    });
    const valueText = new ville.html.Text("");
    valueEl.add(valueText);

    const suffixEl = new ville.html.Element("span", null, {
      class: "ville-statistic-affix ville-statistic-suffix"
    });
    const suffixText = new ville.html.Text("");
    suffixEl.add(suffixText);
    suffixEl.setStyle("display", "none");

    const deltaEl = new ville.html.Element("span", null, {
      class: "ville-statistic-delta"
    });
    const deltaText = new ville.html.Text("");
    deltaEl.add(deltaText);
    deltaEl.setStyle("display", "none");

    valueRow.add(prefixEl);
    valueRow.add(valueEl);
    valueRow.add(suffixEl);
    valueRow.add(deltaEl);

    const descEl = new ville.html.Element("div", null, {
      class: "ville-statistic-description"
    });
    const descText = new ville.html.Text("");
    descEl.add(descText);
    descEl.setStyle("display", "none");

    rootEl.add(labelEl);
    rootEl.add(valueRow);
    rootEl.add(descEl);

    this.__labelText = labelText;
    this.__prefixEl = prefixEl;
    this.__prefixText = prefixText;
    this.__valueText = valueText;
    this.__suffixEl = suffixEl;
    this.__suffixText = suffixText;
    this.__deltaEl = deltaEl;
    this.__deltaText = deltaText;
    this.__descEl = descEl;
    this.__descText = descText;

    this.initSize();
    this.initTrend();

    const opts = options && typeof options === "object" ? options : {};
    if (opts.locale) this.setLocale(opts.locale);
    if (opts.formatOptions) this.setFormatOptions(opts.formatOptions);
    if (opts.prefix != null) this.setPrefix(String(opts.prefix));
    if (opts.suffix != null) this.setSuffix(String(opts.suffix));
    if (opts.delta != null) this.setDelta(String(opts.delta));
    if (opts.trend) this.setTrend(opts.trend);
    if (opts.description != null) this.setDescription(String(opts.description));
    if (opts.size) this.setSize(opts.size);
    if (typeof opts.loading === "boolean") this.setLoading(opts.loading);

    if (label != null) {
      this.setLabel(String(label));
    }
    if (opts.countdownTarget != null) {
      this.setCountdownTarget(opts.countdownTarget);
    } else {
      if (value != null) {
        this.setValue(value);
      }
      this._syncFormattedValue();
    }
  },

  events: {
    /** Fired when a live countdown reaches zero. */
    finish: "ville.event.type.Event"
  },

  properties: {
    appearance: {
      refine: true,
      init: "statistic"
    },

    /** Descriptive metric title displayed above the figure. */
    label: {
      check: "String",
      init: "",
      apply: "_applyLabel",
      event: "changeLabel"
    },

    /** Numeric or string metric value. */
    value: {
      init: 0,
      nullable: true,
      apply: "_syncFormattedValue",
      event: "changeValue"
    },

    /** Optional leading affix (e.g. `"$"` or `"~"`). */
    prefix: {
      check: "String",
      nullable: true,
      init: null,
      apply: "_applyPrefix",
      event: "changePrefix"
    },

    /** Optional trailing affix (e.g. `"%"` or `"ms"`). */
    suffix: {
      check: "String",
      nullable: true,
      init: null,
      apply: "_applySuffix",
      event: "changeSuffix"
    },

    /** Optional trend delta label (e.g. `"+12.4%"` or `"-3.1%"`). */
    delta: {
      check: "String",
      nullable: true,
      init: null,
      apply: "_applyDelta",
      event: "changeDelta"
    },

    /** Visual semantic direction of `delta` (`"up"`, `"down"`, `"neutral"`). */
    trend: {
      check: ["up", "down", "neutral"],
      init: "neutral",
      apply: "_applyTrend",
      event: "changeTrend"
    },

    /** Supporting helper caption displayed beneath the figure. */
    description: {
      check: "String",
      nullable: true,
      init: null,
      apply: "_applyDescription",
      event: "changeDescription"
    },

    /** Optional BCP 47 locale passed to `Intl.NumberFormat` (e.g. `"en-US"`). */
    locale: {
      check: "String",
      nullable: true,
      init: null,
      apply: "_syncFormattedValue"
    },

    /** Optional `Intl.NumberFormatOptions` object for numeric formatting. */
    formatOptions: {
      check: "Object",
      nullable: true,
      init: null,
      apply: "_syncFormattedValue"
    },

    /** Typography scale (`"sm"`, `"md"`, `"lg"`). */
    size: {
      check: ["sm", "md", "lg"],
      init: "md",
      themeable: true,
      apply: "_applySize",
      event: "changeSize"
    },

    /** Show loading shimmer state (`aria-busy="true"`). */
    loading: {
      check: "Boolean",
      init: false,
      apply: "_applyLoading",
      event: "changeLoading"
    },

    /** Optional epoch ms or `Date` target for live countdown mode (`null` disables countdown). */
    countdownTarget: {
      nullable: true,
      init: null,
      apply: "_applyCountdownTarget",
      event: "changeCountdownTarget"
    }
  },

  members: {
    /** @type {ReturnType<typeof setInterval>|null} @private */
    __countdownTimerId: null,
    /** @type {ville.html.Text|null} @private */
    __labelText: null,
    /** @type {ville.html.Element|null} @private */
    __prefixEl: null,
    /** @type {ville.html.Text|null} @private */
    __prefixText: null,
    /** @type {ville.html.Text|null} @private */
    __valueText: null,
    /** @type {ville.html.Element|null} @private */
    __suffixEl: null,
    /** @type {ville.html.Text|null} @private */
    __suffixText: null,
    /** @type {ville.html.Element|null} @private */
    __deltaEl: null,
    /** @type {ville.html.Text|null} @private */
    __deltaText: null,
    /** @type {ville.html.Element|null} @private */
    __descEl: null,
    /** @type {ville.html.Text|null} @private */
    __descText: null,

    /**
     * Returns the formatted display string currently shown for the metric.
     *
     * @returns {string}
     */
    getFormattedValue() {
      return this.__valueText ? String(this.__valueText.getText() || "") : "";
    },

    _applyLabel(value) {
      const text = value == null ? "" : String(value);
      if (this.__labelText) this.__labelText.setText(text);
      this._setAttribute("aria-label", text || null);
    },

    _applyPrefix(value) {
      if (!this.__prefixEl || !this.__prefixText) return;
      const has = value != null && value !== "";
      this.__prefixText.setText(has ? String(value) : "");
      this.__prefixEl.setStyle("display", has ? "" : "none");
    },

    _applySuffix(value) {
      if (!this.__suffixEl || !this.__suffixText) return;
      const has = value != null && value !== "";
      this.__suffixText.setText(has ? String(value) : "");
      this.__suffixEl.setStyle("display", has ? "" : "none");
    },

    _applyDelta(value) {
      if (!this.__deltaEl || !this.__deltaText) return;
      const has = value != null && value !== "";
      this.__deltaText.setText(has ? String(value) : "");
      this.__deltaEl.setStyle("display", has ? "" : "none");
    },

    _applyTrend(value) {
      if (this.__deltaEl) {
        this.__deltaEl.setAttribute("data-trend", value || "neutral");
      }
    },

    _applyDescription(value) {
      if (!this.__descEl || !this.__descText) return;
      const has = value != null && value !== "";
      this.__descText.setText(has ? String(value) : "");
      this.__descEl.setStyle("display", has ? "" : "none");
    },

    _applySize(value, old) {
      this._setAttribute("data-size", value || "md");
      this._syncModifierState("size", value, old);
    },

    _applyLoading(value) {
      this._setAttribute("data-loading", value ? "true" : null);
      this._setAttribute("aria-busy", value ? "true" : null);
    },

    _syncFormattedValue() {
      if (this.getCountdownTarget() != null) return;
      const raw = this.getValue();
      let formatted = "";
      if (typeof raw === "number" && Number.isFinite(raw)) {
        try {
          const fmt = new Intl.NumberFormat(
            this.getLocale() || undefined,
            this.getFormatOptions() || undefined
          );
          formatted = fmt.format(raw);
        } catch (_) {
          formatted = String(raw);
        }
      } else if (raw != null) {
        formatted = String(raw);
      } else {
        formatted = "—";
      }
      if (this.__valueText) {
        this.__valueText.setText(formatted);
      }
    },

    _applyCountdownTarget(target) {
      this._stopCountdown();
      if (target == null) {
        this._syncFormattedValue();
        return;
      }

      const targetMs = target instanceof Date ? target.getTime() : Number(target);
      if (!Number.isFinite(targetMs)) {
        this._syncFormattedValue();
        return;
      }

      const tick = () => {
        if (this.isDisposed()) {
          this._stopCountdown();
          return;
        }
        const remaining = targetMs - Date.now();
        if (remaining <= 0) {
          if (this.__valueText) {
            this.__valueText.setText(ville.ui.data.Statistic.formatDuration(0));
          }
          this._stopCountdown();
          this.fireEvent("finish");
          return;
        }
        if (this.__valueText) {
          this.__valueText.setText(ville.ui.data.Statistic.formatDuration(remaining));
        }
      };

      tick();
      if (typeof window !== "undefined" && targetMs - Date.now() > 0) {
        this.__countdownTimerId = setInterval(tick, 1000);
      }
    },

    _stopCountdown() {
      if (this.__countdownTimerId !== null) {
        clearInterval(this.__countdownTimerId);
        this.__countdownTimerId = null;
      }
    }
  },

  destruct() {
    this._stopCountdown();
    this.__labelText = null;
    this.__prefixEl = null;
    this.__prefixText = null;
    this.__valueText = null;
    this.__suffixEl = null;
    this.__suffixText = null;
    this.__deltaEl = null;
    this.__deltaText = null;
    this.__descEl = null;
    this.__descText = null;
  }
});

  }
  return globalThis.ville?.ui?.data?.Statistic;
})();
export default Statistic;
