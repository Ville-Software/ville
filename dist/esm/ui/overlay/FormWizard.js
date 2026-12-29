import { ville, qx } from "../../kernel.js";
import __dep_0 from "../../html/Element.js";
import __dep_1 from "../../html/Text.js";
import __dep_2 from "../core/Box.js";
import __dep_3 from "../core/Widget.js";
import __dep_4 from "../navigation/Stepper.js";
import __dep_5 from "./Modal.js";

export const FormWizard = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0, __dep_1, __dep_2, __dep_3, __dep_4, __dep_5);
  if (!globalThis.ville?.ui?.overlay?.FormWizard) {
/**
 * Path B Multi-Step Form Wizard (`ville.ui.overlay.FormWizard` — v1.1 Sprint 4, `WAP-01`).
 *
 * Guided multi-step workflow recipe combining `ville.ui.navigation.Stepper`, per-step
 * content/form panels, step-level validation gates (`step.validate` callback or `step.form.validate()`),
 * and accessible focus & keyboard ergonomics per Modern Web Guidance:
 *  - Inactive steps carry `hidden` so they stay out of the keyboard `Tab` order
 *  - Active step heading (`tabindex="-1"`) receives programmatic focus on step transitions
 *  - Preserves user data across Previous / Next navigation
 *  - Works inline (`<section class="ville-form-wizard">`) or mounted inside a `Modal` (`openInModal()`).
 *
 * @example
 * const wizard = new ville.ui.overlay.FormWizard([
 *   { id: "account", label: "Account", content: accountForm, validate: () => accountForm.validate() },
 *   { id: "plan", label: "Plan", content: planPanel },
 *   { id: "confirm", label: "Confirm", content: summaryPanel }
 * ]);
 * wizard.addListener("complete", (e) => console.log("Submitted:", e.getData()));
 */
ville.Class.define("ville.ui.overlay.FormWizard", {
  extend: ville.ui.core.Box,

  /**
   * @param {Array<{id?:string, label:string, description?:string, content?:ville.ui.core.Widget|ville.html.Element|string, form?:Object, validate?:Function}>} [steps=[]]
   * @param {Object|null} [options=null] Optional `{ activeIndex, backLabel, nextLabel, finishLabel, cancelLabel, showCancel, linear }`.
   */
  construct(steps = [], options = null) {
    // @ts-ignore
    this.base(arguments, "section");
    this.addClass("ville-form-wizard");

    this.__stepDefs = [];
    this.__stepPanels = [];
    this.__stepHeadings = [];
    this.__errorBanner = null;
    this.__errorText = null;
    this.__modalHost = null;

    const rootEl = this.getContentElement();

    const stepper = new ville.ui.navigation.Stepper([], 0);
    stepper.addListener("stepClick", (e) => {
      const data = e && typeof e.getData === "function" ? e.getData() : null;
      if (!data) return;
      if (!this.getLinear() || data.index <= this.getActiveIndex()) {
        this.goTo(data.index);
      }
    });

    const errorEl = new ville.html.Element("div", null, {
      class: "ville-form-wizard-error",
      role: "alert"
    });
    const errorText = new ville.html.Text("");
    errorEl.add(errorText);
    errorEl.setStyle("display", "none");

    const panelsEl = new ville.html.Element("div", null, {
      class: "ville-form-wizard-panels"
    });

    const footerEl = new ville.html.Element("div", null, {
      class: "ville-form-wizard-footer"
    });

    const cancelBtn = new ville.html.Element("button", null, {
      type: "button",
      class: "ville-form-wizard-btn ville-form-wizard-cancel"
    });
    const cancelText = new ville.html.Text("Cancel");
    cancelBtn.add(cancelText);
    cancelBtn.setStyle("display", "none");
    cancelBtn.addListener("click", () => {
      this.fireEvent("cancel");
      if (this.__modalHost) this.__modalHost.close();
    });

    const navBtns = new ville.html.Element("div", null, {
      class: "ville-form-wizard-nav"
    });

    const backBtn = new ville.html.Element("button", null, {
      type: "button",
      class: "ville-form-wizard-btn ville-form-wizard-back",
      enterkeyhint: "previous"
    });
    const backText = new ville.html.Text("Back");
    backBtn.add(backText);
    backBtn.addListener("click", () => {
      this.prev();
    });

    const nextBtn = new ville.html.Element("button", null, {
      type: "button",
      class: "ville-form-wizard-btn ville-form-wizard-next",
      enterkeyhint: "next"
    });
    const nextText = new ville.html.Text("Next");
    nextBtn.add(nextText);
    nextBtn.addListener("click", () => {
      this.next();
    });

    navBtns.add(backBtn);
    navBtns.add(nextBtn);
    footerEl.add(cancelBtn);
    footerEl.add(navBtns);

    this._add(stepper);
    rootEl.add(errorEl);
    rootEl.add(panelsEl);
    rootEl.add(footerEl);

    this.__stepper = stepper;
    this.__errorBanner = errorEl;
    this.__errorText = errorText;
    this.__panelsEl = panelsEl;
    this.__cancelBtn = cancelBtn;
    this.__cancelText = cancelText;
    this.__backBtn = backBtn;
    this.__backText = backText;
    this.__nextBtn = nextBtn;
    this.__nextText = nextText;

    this.initBackLabel();
    this.initNextLabel();
    this.initFinishLabel();
    this.initCancelLabel();
    this.initShowCancel();
    this.initLinear();

    const opts = options && typeof options === "object" ? options : {};
    if (opts.backLabel != null) this.setBackLabel(String(opts.backLabel));
    if (opts.nextLabel != null) this.setNextLabel(String(opts.nextLabel));
    if (opts.finishLabel != null) this.setFinishLabel(String(opts.finishLabel));
    if (opts.cancelLabel != null) this.setCancelLabel(String(opts.cancelLabel));
    if (typeof opts.showCancel === "boolean") this.setShowCancel(opts.showCancel);
    if (typeof opts.linear === "boolean") this.setLinear(opts.linear);

    if (Array.isArray(steps) && steps.length > 0) {
      this.setSteps(steps);
    }
    if (typeof opts.activeIndex === "number" && opts.activeIndex > 0) {
      this.goTo(opts.activeIndex);
    } else {
      this._syncActiveView(false);
    }
  },

  events: {
    /** Fired when the active step index changes. Data: `{ index, step }`. */
    stepChange: "ville.event.type.Data",

    /** Fired when validation prevents advancing from the current step. Data: `{ index, step, message }`. */
    validationError: "ville.event.type.Data",

    /** Fired when the user finishes the final step after validation passes. Data: `{ steps, values }`. */
    complete: "ville.event.type.Data",

    /** Fired when the user activates the cancel button. */
    cancel: "ville.event.type.Event"
  },

  properties: {
    appearance: {
      refine: true,
      init: "formwizard"
    },

    /** Zero-based index of the active step. */
    activeIndex: {
      check: "Integer",
      init: 0,
      apply: "_onActiveIndexChanged",
      event: "changeActiveIndex"
    },

    /** Require validating the current step before advancing forward. */
    linear: {
      check: "Boolean",
      init: true,
      apply: "_applyLinear"
    },

    /** Back button text. */
    backLabel: {
      check: "String",
      init: "Back",
      apply: "_syncFooterButtons"
    },

    /** Next button text (non-final steps). */
    nextLabel: {
      check: "String",
      init: "Next",
      apply: "_syncFooterButtons"
    },

    /** Finish button text (final step). */
    finishLabel: {
      check: "String",
      init: "Finish",
      apply: "_syncFooterButtons"
    },

    /** Optional Cancel button text. */
    cancelLabel: {
      check: "String",
      init: "Cancel",
      apply: "_syncFooterButtons"
    },

    /** Show Cancel button in the wizard footer. */
    showCancel: {
      check: "Boolean",
      init: false,
      apply: "_syncFooterButtons"
    }
  },

  members: {
    /** @type {Array<Object>} @private */
    __stepDefs: null,
    /** @type {ville.html.Element[]} @private */
    __stepPanels: null,
    /** @type {ville.html.Element[]} @private */
    __stepHeadings: null,
    /** @type {ville.ui.navigation.Stepper|null} @private */
    __stepper: null,
    /** @type {ville.html.Element|null} @private */
    __errorBanner: null,
    /** @type {ville.html.Text|null} @private */
    __errorText: null,
    /** @type {ville.html.Element|null} @private */
    __panelsEl: null,
    /** @type {ville.html.Element|null} @private */
    __cancelBtn: null,
    /** @type {ville.html.Text|null} @private */
    __cancelText: null,
    /** @type {ville.html.Element|null} @private */
    __backBtn: null,
    /** @type {ville.html.Text|null} @private */
    __backText: null,
    /** @type {ville.html.Element|null} @private */
    __nextBtn: null,
    /** @type {ville.html.Text|null} @private */
    __nextText: null,
    /** @type {ville.ui.overlay.Modal|null} @private */
    __modalHost: null,

    /**
     * Configure all wizard step definitions and rebuild panels + stepper.
     *
     * @param {Array<Object>} steps
     * @returns {this}
     */
    setSteps(steps) {
      this.__stepDefs = Array.isArray(steps) ? steps.slice() : [];
      this.__stepPanels = [];
      this.__stepHeadings = [];

      if (this.__stepper) {
        this.__stepper.setSteps(
          this.__stepDefs.map((s) => ({
            label: s.label || "",
            description: s.description
          }))
        );
      }

      if (this.__panelsEl) {
        this.__panelsEl.removeAll();
        for (let i = 0; i < this.__stepDefs.length; i++) {
          const def = this.__stepDefs[i];
          const panel = new ville.html.Element("div", null, {
            class: "ville-form-wizard-panel",
            "data-step-index": String(i),
            hidden: true
          });

          const heading = new ville.html.Element("h4", null, {
            class: "ville-form-wizard-step-title",
            tabindex: "-1"
          });
          heading.add(new ville.html.Text(String(def.label || `Step ${i + 1}`)));
          panel.add(heading);

          if (def.content != null) {
            const bodyWrap = new ville.html.Element("div", null, {
              class: "ville-form-wizard-step-body"
            });
            if (typeof def.content.getContentElement === "function") {
              bodyWrap.add(def.content.getContentElement());
            } else if (def.content instanceof ville.html.Element) {
              bodyWrap.add(def.content);
            } else {
              bodyWrap.add(new ville.html.Text(String(def.content)));
            }
            panel.add(bodyWrap);
          }

          this.__stepPanels.push(panel);
          this.__stepHeadings.push(heading);
          this.__panelsEl.add(panel);
        }
      }

      this._syncActiveView(false);
      return this;
    },

    /** @returns {number} Total number of configured steps. */
    getStepCount() {
      return this.__stepDefs ? this.__stepDefs.length : 0;
    },

    /** @returns {Object|null} Active step definition. */
    getActiveStep() {
      const idx = this.getActiveIndex();
      return this.__stepDefs && this.__stepDefs[idx] ? this.__stepDefs[idx] : null;
    },

    /** @returns {boolean} `true` when on the last step. */
    isLastStep() {
      return this.getStepCount() > 0 && this.getActiveIndex() >= this.getStepCount() - 1;
    },

    /**
     * Validate the currently active step via `step.validate()` or `step.form.validate()`.
     *
     * @returns {Promise<{ valid: boolean, message: string|null }>}
     */
    async validateCurrentStep() {
      const step = this.getActiveStep();
      if (!step) return { valid: true, message: null };

      if (typeof step.validate === "function") {
        const res = await step.validate(step);
        if (res === false) {
          return { valid: false, message: "Please complete the required fields in this step." };
        }
        if (typeof res === "string" && res.trim().length > 0) {
          return { valid: false, message: res };
        }
        if (res && typeof res === "object" && res.valid === false) {
          return { valid: false, message: res.message || "Validation failed." };
        }
      }

      if (step.form && typeof step.form.validate === "function") {
        const ok = await step.form.validate();
        if (!ok) {
          return { valid: false, message: "Please fix the highlighted form errors to continue." };
        }
      }

      return { valid: true, message: null };
    },

    /**
     * Validate the current step and advance to the next step (or complete on the last step).
     *
     * @returns {Promise<boolean>} `true` if advanced or completed, `false` if blocked by validation.
     */
    async next() {
      const check = await this.validateCurrentStep();
      if (!check.valid) {
        this._setErrorMessage(check.message);
        this.fireDataEvent("validationError", {
          index: this.getActiveIndex(),
          step: this.getActiveStep(),
          message: check.message
        });
        return false;
      }
      this._setErrorMessage(null);

      if (this.isLastStep()) {
        return this.finish();
      }
      this.setActiveIndex(this.getActiveIndex() + 1);
      return true;
    },

    /** Navigate to the previous step without clearing user input. */
    prev() {
      this._setErrorMessage(null);
      if (this.getActiveIndex() > 0) {
        this.setActiveIndex(this.getActiveIndex() - 1);
      }
      return this;
    },

    /** Jump directly to a specific 0-based step index. */
    goTo(index) {
      const count = this.getStepCount();
      if (count === 0) return this;
      const clamped = Math.max(0, Math.min(count - 1, Math.floor(Number(index) || 0)));
      this._setErrorMessage(null);
      this.setActiveIndex(clamped);
      return this;
    },

    /** Complete the wizard, collecting `toJSON()` snapshots from any step forms. */
    finish() {
      const values = {};
      for (let i = 0; i < this.__stepDefs.length; i++) {
        const def = this.__stepDefs[i];
        const key = def.id || `step_${i}`;
        if (def.form && typeof def.form.toJSON === "function") {
          values[key] = def.form.toJSON();
        }
      }
      this.fireDataEvent("complete", { steps: this.__stepDefs.slice(), values });
      if (this.__modalHost) this.__modalHost.close();
      return true;
    },

    /** Reset wizard back to step 0 and clear error banner. */
    reset() {
      this._setErrorMessage(null);
      this.setActiveIndex(0);
      return this;
    },

    /**
     * Convenience helper to host and open this wizard inside a `ville.ui.overlay.Modal`.
     *
     * @param {string} [caption="Wizard"]
     * @returns {ville.ui.overlay.Modal}
     */
    openInModal(caption = "Wizard") {
      if (!this.__modalHost) {
        this.__modalHost = new ville.ui.overlay.Modal(caption);
        this.__modalHost.add(this);
      } else if (caption) {
        this.__modalHost.setCaption(caption);
      }
      this.__modalHost.open();
      return this.__modalHost;
    },

    _applyLinear(value) {
      if (this.__stepper) {
        this.__stepper.setClickable(!value);
      }
    },

    _setErrorMessage(msg) {
      if (!this.__errorBanner || !this.__errorText) return;
      if (msg) {
        this.__errorText.setText(String(msg));
        this.__errorBanner.setStyle("display", "block");
      } else {
        this.__errorText.setText("");
        this.__errorBanner.setStyle("display", "none");
      }
      ville.ui.core.Widget.scheduleFlush();
    },

    _onActiveIndexChanged() {
      this._syncActiveView(true);
      this.fireDataEvent("stepChange", {
        index: this.getActiveIndex(),
        step: this.getActiveStep()
      });
    },

    _syncActiveView(moveFocus) {
      const idx = this.getActiveIndex();
      if (this.__stepper) {
        this.__stepper.setActive(idx);
      }
      for (let i = 0; i < this.__stepPanels.length; i++) {
        const isCurrent = i === idx;
        this.__stepPanels[i].setAttribute("hidden", isCurrent ? null : true);
      }
      this._syncFooterButtons();

      if (moveFocus && this.__stepHeadings && this.__stepHeadings[idx]) {
        const headingDom = this.__stepHeadings[idx].getDomElement();
        if (headingDom && typeof headingDom.focus === "function") {
          headingDom.focus();
        }
      }
      ville.ui.core.Widget.scheduleFlush();
    },

    _syncFooterButtons() {
      const idx = this.getActiveIndex();
      const last = this.isLastStep();
      if (this.__backText) this.__backText.setText(this.getBackLabel() || "Back");
      if (this.__nextText) {
        this.__nextText.setText(last ? this.getFinishLabel() || "Finish" : this.getNextLabel() || "Next");
      }
      if (this.__nextBtn) {
        this.__nextBtn.setAttribute("enterkeyhint", last ? "done" : "next");
      }
      if (this.__backBtn) {
        this.__backBtn.setAttribute("disabled", idx <= 0 ? true : null);
      }
      if (this.__cancelText) this.__cancelText.setText(this.getCancelLabel() || "Cancel");
      if (this.__cancelBtn) {
        this.__cancelBtn.setStyle("display", this.getShowCancel() ? "inline-flex" : "none");
      }
    }
  },

  destruct() {
    if (this.__modalHost && !this.__modalHost.isDisposed()) {
      this.__modalHost.dispose();
    }
    this.__modalHost = null;
    this.__stepDefs = null;
    this.__stepPanels = null;
    this.__stepHeadings = null;
    this.__stepper = null;
    this.__errorBanner = null;
    this.__errorText = null;
    this.__panelsEl = null;
    this.__cancelBtn = null;
    this.__cancelText = null;
    this.__backBtn = null;
    this.__backText = null;
    this.__nextBtn = null;
    this.__nextText = null;
  }
});

  }
  return globalThis.ville?.ui?.overlay?.FormWizard;
})();
export default FormWizard;
