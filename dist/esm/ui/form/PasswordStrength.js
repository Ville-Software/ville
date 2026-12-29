import { ville, qx } from "../../kernel.js";
import __dep_0 from "../../html/Element.js";
import __dep_1 from "../../html/Text.js";
import __dep_2 from "../core/Widget.js";

export const PasswordStrength = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0, __dep_1, __dep_2);
  if (!globalThis.ville?.ui?.form?.PasswordStrength) {
/**
 * Path B Browser-Native Password Strength Meter & Checklist (`ville.ui.form.PasswordStrength` — v1.1 Sprint 3, `WAP-01`).
 *
 * Uses a native HTML5 `<meter min="0" max="4" low="2" high="3" optimum="4">` paired with
 * an accessible requirements checklist (icon + text — never color alone) and optional
 * one-line binding to any `PasswordField` / `TextField` via `bindToField(field)`.
 *
 * @example
 * const pwd = new ville.ui.form.PasswordField();
 * const strength = new ville.ui.form.PasswordStrength();
 * strength.bindToField(pwd);
 */
ville.Class.define("ville.ui.form.PasswordStrength", {
  extend: ville.ui.core.Widget,

  statics: {
    STRENGTH_LABELS: ["Empty", "Weak", "Fair", "Good", "Strong"],

    /**
     * Build the default 4-rule password checklist for a given `minLength`.
     *
     * @param {number} [minLength=8]
     * @returns {Array<{id:string, label:string, test:(v:string)=>boolean}>}
     */
    defaultRules(minLength = 8) {
      const len = Math.max(4, Number(minLength) || 8);
      return [
        { id: "length", label: `At least ${len} characters`, test: (v) => v.length >= len },
        { id: "case", label: "Upper and lowercase letters", test: (v) => /[a-z]/.test(v) && /[A-Z]/.test(v) },
        { id: "number", label: "At least one number", test: (v) => /\d/.test(v) },
        { id: "symbol", label: "At least one symbol", test: (v) => /[^A-Za-z0-9]/.test(v) }
      ];
    }
  },

  /**
   * @param {string} [value=""] Optional initial password string to evaluate.
   * @param {Object|null} [options=null] Optional `{ minLength, showChecklist, rules }`.
   */
  construct(value = "", options = null) {
    // @ts-ignore
    this.base(arguments);

    this.__boundField = null;
    this.__boundListenerId = null;

    const rootEl = this.getContentElement();

    const headerEl = new ville.html.Element("div", null, {
      class: "ville-password-strength-header"
    });
    const titleEl = new ville.html.Element("span", null, {
      class: "ville-password-strength-title"
    });
    titleEl.add(new ville.html.Text("Password strength"));

    const levelEl = new ville.html.Element("span", null, {
      class: "ville-password-strength-level",
      role: "status",
      "aria-live": "polite"
    });
    const levelText = new ville.html.Text("Empty");
    levelEl.add(levelText);

    headerEl.add(titleEl);
    headerEl.add(levelEl);

    const meterEl = new ville.html.Element("meter", null, {
      class: "ville-password-strength-meter",
      min: "0",
      max: "4",
      low: "2",
      high: "3",
      optimum: "4",
      value: "0",
      "aria-label": "Password strength"
    });

    const listEl = new ville.html.Element("ul", null, {
      class: "ville-password-strength-rules"
    });

    rootEl.add(headerEl);
    rootEl.add(meterEl);
    rootEl.add(listEl);

    this.__levelText = levelText;
    this.__meterEl = meterEl;
    this.__listEl = listEl;

    this.initMinLength();
    this.initShowChecklist();

    const opts = options && typeof options === "object" ? options : {};
    if (typeof opts.minLength === "number") this.setMinLength(opts.minLength);
    if (typeof opts.showChecklist === "boolean") this.setShowChecklist(opts.showChecklist);
    if (Array.isArray(opts.rules)) this.setRules(opts.rules);
    if (value != null && value !== "") this.setValue(String(value));

    this._evaluate();
  },

  events: {
    /** Fired when computed strength score (`0`–`4`) changes. Data: `{ score, label, passed, total }`. */
    changeScore: "ville.event.type.Data"
  },

  properties: {
    appearance: {
      refine: true,
      init: "passwordstrength"
    },

    /** Password string currently being evaluated. */
    value: {
      check: "String",
      nullable: true,
      init: "",
      apply: "_evaluate",
      event: "changeValue"
    },

    /** Minimum character length used by default rules. */
    minLength: {
      check: "Integer",
      init: 8,
      apply: "_evaluate",
      event: "changeMinLength"
    },

    /** Display the accessible requirements checklist beneath the `<meter>`. */
    showChecklist: {
      check: "Boolean",
      init: true,
      apply: "_applyShowChecklist",
      event: "changeShowChecklist"
    },

    /** Optional custom rule descriptors (`[{ id, label, test: (v) => boolean }]`). */
    rules: {
      check: "Array",
      nullable: true,
      init: null,
      apply: "_evaluate",
      event: "changeRules"
    }
  },

  members: {
    /** @type {ville.html.Text|null} @private */
    __levelText: null,
    /** @type {ville.html.Element|null} @private */
    __meterEl: null,
    /** @type {ville.html.Element|null} @private */
    __listEl: null,
    /** @type {number} @private */
    __lastScore: -1,
    /** @type {ville.ui.core.Widget|null} @private */
    __boundField: null,
    /** @type {*} @private */
    __boundListenerId: null,

    /**
     * Returns `<div class="ville-password-strength">`.
     *
     * @returns {ville.html.Element}
     * @override
     */
    _createContentElement() {
      return new ville.html.Element("div", null, {
        class: "ville-password-strength"
      });
    },

    /**
     * Returns the active list of rules and whether each currently passes.
     *
     * @returns {Array<{id:string, label:string, passed:boolean}>}
     */
    getRuleResults() {
      const val = String(this.getValue() || "");
      const activeRules = Array.isArray(this.getRules()) && this.getRules().length > 0
        ? this.getRules()
        : ville.ui.form.PasswordStrength.defaultRules(this.getMinLength());
      return activeRules.map((rule) => ({
        id: rule.id || rule.label,
        label: String(rule.label || ""),
        passed: Boolean(val.length > 0 && typeof rule.test === "function" && rule.test(val))
      }));
    },

    /**
     * Returns the normalized strength score (`0` = empty, `1` = weak, `2` = fair, `3` = good, `4` = strong).
     *
     * @returns {number}
     */
    getScore() {
      const val = String(this.getValue() || "");
      if (!val) return 0;
      const results = this.getRuleResults();
      if (results.length === 0) return 0;
      const passed = results.filter((r) => r.passed).length;
      if (passed === 0) return 1;
      return Math.max(1, Math.min(4, Math.round((passed / results.length) * 4)));
    },

    /** @returns {string} Human-readable strength tier label. */
    getStrengthLabel() {
      return ville.ui.form.PasswordStrength.STRENGTH_LABELS[this.getScore()] || "Empty";
    },

    /** @returns {boolean} `true` if all rules currently pass. */
    isStrong() {
      const res = this.getRuleResults();
      return res.length > 0 && res.every((r) => r.passed);
    },

    /**
     * Two-way link this meter to any `PasswordField` / `TextField` widget.
     *
     * @param {ville.ui.core.Widget} field Form field firing `changeValue`.
     * @returns {this}
     */
    bindToField(field) {
      this._unbindField();
      if (!field || typeof field.addListener !== "function") return this;
      this.__boundField = field;
      this.__boundListenerId = field.addListener("changeValue", (e) => {
        const nextVal = e && typeof e.getData === "function" ? e.getData() : "";
        this.setValue(nextVal == null ? "" : String(nextVal));
      });
      if (typeof field.getValue === "function") {
        const cur = field.getValue();
        this.setValue(cur == null ? "" : String(cur));
      }
      return this;
    },

    _unbindField() {
      if (this.__boundField && this.__boundListenerId != null) {
        if (!this.__boundField.isDisposed?.() && typeof this.__boundField.removeListenerById === "function") {
          this.__boundField.removeListenerById(this.__boundListenerId);
        }
      }
      this.__boundField = null;
      this.__boundListenerId = null;
    },

    _applyShowChecklist(value) {
      if (this.__listEl) {
        this.__listEl.setStyle("display", value ? "" : "none");
      }
    },

    _evaluate() {
      const results = this.getRuleResults();
      const score = this.getScore();
      const label = ville.ui.form.PasswordStrength.STRENGTH_LABELS[score] || "Empty";

      this._setAttribute("data-score", String(score));
      if (this.__meterEl) {
        this.__meterEl.setAttribute("value", String(score));
      }
      if (this.__levelText) {
        this.__levelText.setText(label);
      }

      if (this.__listEl) {
        this.__listEl.removeAll();
        for (const r of results) {
          const li = new ville.html.Element("li", null, {
            class: "ville-password-strength-rule",
            "data-passed": r.passed ? "true" : "false"
          });
          const mark = new ville.html.Element("span", null, {
            class: "ville-password-strength-mark",
            "aria-hidden": "true"
          });
          mark.add(new ville.html.Text(r.passed ? "✓" : "○"));
          li.add(mark);
          li.add(new ville.html.Text(r.label));
          this.__listEl.add(li);
        }
      }

      if (score !== this.__lastScore) {
        this.__lastScore = score;
        this.fireDataEvent("changeScore", {
          score,
          label,
          passed: results.filter((r) => r.passed).length,
          total: results.length
        });
      }
      ville.ui.core.Widget.scheduleFlush();
    }
  },

  destruct() {
    this._unbindField();
    this.__levelText = null;
    this.__meterEl = null;
    this.__listEl = null;
  }
});

  }
  return globalThis.ville?.ui?.form?.PasswordStrength;
})();
export default PasswordStrength;
