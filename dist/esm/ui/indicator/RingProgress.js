import { ville, qx } from "../../kernel.js";
import __dep_0 from "../../html/Element.js";
import __dep_1 from "../../html/Text.js";
import __dep_2 from "../core/Widget.js";

export const RingProgress = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0, __dep_1, __dep_2);
  if (!globalThis.ville?.ui?.indicator?.RingProgress) {
/**
 * Path B SVG Circular Ring Progress Indicator (`ville.ui.indicator.RingProgress` — v1.1 Sprint 2, `WAP-01`).
 *
 * Renders a lightweight, theme-aware circular progress ring (`role="progressbar"`) using
 * pure SVG `<circle>` arcs (single `value` or multi-segment `sections` array), optional
 * rounded stroke caps, and an accessible centered label or custom widget slot.
 *
 * @example
 * const ring = new ville.ui.indicator.RingProgress(74, { tone: "success", size: 112 });
 *
 * @example
 * const breakdown = new ville.ui.indicator.RingProgress(null, {
 *   sections: [
 *     { value: 45, tone: "primary", label: "Code" },
 *     { value: 25, tone: "warning", label: "Assets" },
 *     { value: 15, tone: "success", label: "Tests" }
 *   ],
 *   label: "85%"
 * });
 */
ville.Class.define("ville.ui.indicator.RingProgress", {
  extend: ville.ui.core.Widget,

  statics: {
    /**
     * Semantic tone-to-CSS-color-expression map (theme token aware).
     * @type {Record<string, string>}
     */
    TONE_COLORS: {
      primary: "var(--villeui-color-filled, var(--primary, #25962b))",
      success: "light-dark(#1b7420, #69d66c)",
      warning: "light-dark(#b45309, #fbbf24)",
      error: "light-dark(#b91c1c, #f87171)",
      info: "light-dark(#1d4ed8, #60a5fa)",
      neutral: "color-mix(in srgb, currentColor 55%, transparent)"
    }
  },

  /**
   * @param {number|null} [value=0] Progress percentage (`0`–`100`); pass `null` when supplying `options.sections`.
   * @param {Object|null} [options=null] Optional `{ sections, size, thickness, roundCaps, label, showPercentage, tone, accessibleLabel }`.
   */
  construct(value = 0, options = null) {
    // @ts-ignore
    this.base(arguments);

    const rootEl = this.getContentElement();

    const svgHost = new ville.html.Element("span", null, {
      class: "ville-ring-progress-svg"
    });
    const labelHost = new ville.html.Element("span", null, {
      class: "ville-ring-progress-label"
    });
    const labelText = new ville.html.Text("");
    labelHost.add(labelText);

    rootEl.add(svgHost);
    rootEl.add(labelHost);

    this.__svgHost = svgHost;
    this.__labelHost = labelHost;
    this.__labelText = labelText;
    this.__centerWidget = null;

    this.initSize();
    this.initThickness();
    this.initRoundCaps();
    this.initShowPercentage();
    this.initTone();
    this.initAccessibleLabel();

    const opts = options && typeof options === "object" ? options : {};
    if (typeof opts.size === "number") this.setSize(opts.size);
    if (typeof opts.thickness === "number") this.setThickness(opts.thickness);
    if (typeof opts.roundCaps === "boolean") this.setRoundCaps(opts.roundCaps);
    if (typeof opts.showPercentage === "boolean") this.setShowPercentage(opts.showPercentage);
    if (opts.tone) this.setTone(opts.tone);
    if (opts.label != null) this.setLabel(String(opts.label));
    if (opts.accessibleLabel) this.setAccessibleLabel(String(opts.accessibleLabel));
    if (Array.isArray(opts.sections)) {
      this.setSections(opts.sections);
    } else if (typeof value === "number") {
      this.setValue(value);
    }

    this._renderRing();
  },

  properties: {
    appearance: {
      refine: true,
      init: "ringprogress"
    },

    /** Single-segment progress value (`0`–`100`). Used when `sections` is `null`. */
    value: {
      check: "Number",
      init: 0,
      apply: "_renderRing",
      event: "changeValue"
    },

    /** Optional multi-segment array (`[{ value, tone?, color?, label? }]`). */
    sections: {
      check: "Array",
      nullable: true,
      init: null,
      apply: "_renderRing",
      event: "changeSections"
    },

    /** Outer ring diameter in CSS pixels (`>= 32`). */
    size: {
      check: "Integer",
      init: 96,
      apply: "_renderRing",
      event: "changeSize"
    },

    /** Ring stroke thickness in CSS pixels (`>= 2`). */
    thickness: {
      check: "Integer",
      init: 10,
      apply: "_renderRing",
      event: "changeThickness"
    },

    /** Use rounded SVG stroke caps (`stroke-linecap="round"`). */
    roundCaps: {
      check: "Boolean",
      init: true,
      apply: "_renderRing",
      event: "changeRoundCaps"
    },

    /** Optional explicit center text label (overrides auto percentage). */
    label: {
      check: "String",
      nullable: true,
      init: null,
      apply: "_renderRing",
      event: "changeLabel"
    },

    /** Automatically render `"{pct}%"` inside the ring when `label` is `null`. */
    showPercentage: {
      check: "Boolean",
      init: true,
      apply: "_renderRing",
      event: "changeShowPercentage"
    },

    /** Semantic color tone for single-value mode. */
    tone: {
      check: ["primary", "success", "warning", "error", "info", "neutral"],
      init: "primary",
      themeable: true,
      apply: "_applyTone",
      event: "changeTone"
    },

    /** Accessible name applied to `aria-label`. */
    accessibleLabel: {
      check: "String",
      init: "Progress",
      apply: "_applyAccessibleLabel",
      event: "changeAccessibleLabel"
    }
  },

  members: {
    /** @type {ville.html.Element|null} @private */
    __svgHost: null,
    /** @type {ville.html.Element|null} @private */
    __labelHost: null,
    /** @type {ville.html.Text|null} @private */
    __labelText: null,
    /** @type {ville.ui.core.Widget|null} @private */
    __centerWidget: null,

    /**
     * Returns `<div role="progressbar" aria-valuemin="0" aria-valuemax="100">`.
     *
     * @returns {ville.html.Element}
     * @override
     */
    _createContentElement() {
      return new ville.html.Element("div", null, {
        class: "ville-ring-progress",
        role: "progressbar",
        "aria-valuemin": "0",
        "aria-valuemax": "100",
        "aria-valuenow": "0"
      });
    },

    /**
     * Returns the clamped total percentage (`0`–`100`) across `sections` or `value`.
     *
     * @returns {number}
     */
    getTotalValue() {
      const sections = this.getSections();
      if (Array.isArray(sections) && sections.length > 0) {
        let sum = 0;
        for (const s of sections) {
          if (s && typeof s.value === "number" && Number.isFinite(s.value) && s.value > 0) {
            sum += s.value;
          }
        }
        return Math.max(0, Math.min(100, sum));
      }
      const val = Number(this.getValue());
      return Number.isFinite(val) ? Math.max(0, Math.min(100, val)) : 0;
    },

    /**
     * Replace the center text label with an arbitrary Ville UI widget (e.g., an icon or metric).
     *
     * @param {ville.ui.core.Widget|null} widget Center widget or `null` to restore text label.
     * @returns {this}
     */
    setCenterWidget(widget) {
      this.__centerWidget = widget || null;
      this._renderRing();
      return this;
    },

    _applyTone(value) {
      this._setAttribute("data-tone", value || "primary");
      this._renderRing();
    },

    _applyAccessibleLabel(value) {
      this._setAttribute("aria-label", value || "Progress");
    },

    /** @protected */
    _renderRing() {
      if (!this.__svgHost || !this.__labelHost) return;

      const size = Math.max(32, Number(this.getSize()) || 96);
      const thickness = Math.max(2, Math.min(Math.floor(size / 2) - 2, Number(this.getThickness()) || 10));
      const cx = size / 2;
      const radius = cx - thickness / 2;
      const circumference = 2 * Math.PI * radius;
      const linecap = this.getRoundCaps() ? "round" : "butt";

      const rawSections = this.getSections();
      const toneMap = ville.ui.indicator.RingProgress.TONE_COLORS;
      const activeSections =
        Array.isArray(rawSections) && rawSections.length > 0
          ? rawSections
          : [{ value: this.getValue(), tone: this.getTone() || "primary" }];

      let cumulativePct = 0;
      const arcParts = [];
      for (let i = 0; i < activeSections.length; i++) {
        const sec = activeSections[i];
        if (!sec) continue;
        const pct = Math.max(0, Math.min(100 - cumulativePct, Number(sec.value) || 0));
        if (pct <= 0) continue;

        const arcLen = (pct / 100) * circumference;
        const gapLen = Math.max(0, circumference - arcLen);
        const startOffset = -(cumulativePct / 100) * circumference;
        const strokeColor = sec.color
          ? String(sec.color).replace(/["<>]/g, "")
          : toneMap[sec.tone || "primary"] || toneMap.primary;

        arcParts.push(
          `<circle class="ville-ring-progress-arc" cx="${cx}" cy="${cx}" r="${radius.toFixed(2)}" ` +
          `fill="none" stroke="${strokeColor}" stroke-width="${thickness}" ` +
          `stroke-linecap="${linecap}" stroke-dasharray="${arcLen.toFixed(2)} ${gapLen.toFixed(2)}" ` +
          `stroke-dashoffset="${startOffset.toFixed(2)}" transform="rotate(-90 ${cx} ${cx})"/>`
        );
        cumulativePct += pct;
      }

      const svgMarkup =
        `<svg class="ville-ring-progress-graphic" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" aria-hidden="true">` +
        `<circle class="ville-ring-progress-track" cx="${cx}" cy="${cx}" r="${radius.toFixed(2)}" ` +
        `fill="none" stroke-width="${thickness}"/>` +
        arcParts.join("") +
        `</svg>`;

      this.getContentElement().setStyles({
        inlineSize: `${size}px`,
        blockSize: `${size}px`
      });

      this.__svgHost.removeAll();
      const svgEl = new ville.html.Element("svg");
      svgEl.useMarkup(svgMarkup);
      this.__svgHost.add(svgEl);

      const total = Math.round(cumulativePct);
      this._setAttribute("aria-valuenow", String(total));

      this.__labelHost.removeAll();
      if (this.__centerWidget && typeof this.__centerWidget.getContentElement === "function") {
        this.__labelHost.add(this.__centerWidget.getContentElement());
      } else {
        const explicit = this.getLabel();
        const text =
          explicit != null
            ? String(explicit)
            : this.getShowPercentage()
              ? `${total}%`
              : "";
        if (this.__labelText) {
          this.__labelText.setText(text);
          this.__labelHost.add(this.__labelText);
        }
      }

      ville.ui.core.Widget.scheduleFlush();
    }
  },

  destruct() {
    this.__svgHost = null;
    this.__labelHost = null;
    this.__labelText = null;
    this.__centerWidget = null;
  }
});

  }
  return globalThis.ville?.ui?.indicator?.RingProgress;
})();
export default RingProgress;
