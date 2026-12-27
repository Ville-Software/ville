import { ville, qx } from "../../kernel.js";
import __dep_0 from "../../html/Element.js";
import __dep_1 from "../../html/Text.js";
import __dep_2 from "../core/Box.js";
import __dep_3 from "../core/Widget.js";

export const Stepper = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0, __dep_1, __dep_2, __dep_3);
  if (!globalThis.ville?.ui?.navigation?.Stepper) {
/**
 * Path B Semantic Stepper / Progress Indicator (`ville.ui.navigation.Stepper` — v1.0 Core Gap Batch).
 *
 * Semantic `<ol>` multi-step wizard and progress indicator with `aria-current="step"`,
 * completed/active/pending/error states, horizontal or vertical orientation, and optional
 * non-linear step click navigation.
 */
ville.Class.define("ville.ui.navigation.Stepper", {
  extend: ville.ui.core.Box,

  /**
   * @param {Array<{label: string, description?: string, status?: "completed"|"active"|"pending"|"error"}>} [steps=[]] Step descriptors.
   * @param {number} [active=0] Active 0-based step index.
   */
  construct(steps = [], active = 0) {
    // @ts-ignore
    this.base(arguments, "ol");
    this.addClass("ville-stepper");
    this._setAttribute("aria-label", "Progress steps");

    this.initOrientation();
    this.initClickable();
    this.setSteps(Array.isArray(steps) ? steps : []);
    this.setActive(Math.max(0, Math.floor(active || 0)));
    this._rebuild();
  },

  events: {
    /** Fired when a clickable step is activated (data = `{ index, step }`). */
    stepClick: "ville.event.type.Data"
  },

  properties: {
    appearance: {
      refine: true,
      init: "stepper"
    },

    /** Array of step objects (`{ label, description?, status? }`). */
    steps: {
      check: "Array",
      init: [],
      apply: "_rebuild",
      event: "changeSteps"
    },

    /** Zero-based index of the currently active step. */
    active: {
      check: "Number",
      init: 0,
      apply: "_rebuild",
      event: "changeActive"
    },

    /** Layout axis (`"horizontal"` or `"vertical"`). */
    orientation: {
      check: ["horizontal", "vertical"],
      init: "horizontal",
      themeable: true,
      apply: "_applyOrientation",
      event: "changeOrientation"
    },

    /** Whether steps can be clicked directly to jump between steps. */
    clickable: {
      check: "Boolean",
      init: false,
      apply: "_rebuild",
      event: "changeClickable"
    }
  },

  members: {
    /** Advance to the next step (clamped to `steps.length`). */
    nextStep() {
      const steps = this.getSteps() || [];
      if (this.getActive() < steps.length) {
        this.setActive(this.getActive() + 1);
      }
    },

    /** Return to the previous step (clamped to `0`). */
    prevStep() {
      if (this.getActive() > 0) {
        this.setActive(this.getActive() - 1);
      }
    },

    /**
     * Jump directly to a specific 0-based step index.
     *
     * @param {number} index Target 0-based step index.
     */
    goToStep(index) {
      const steps = this.getSteps() || [];
      const clamped = Math.max(0, Math.min(steps.length, Math.floor(index)));
      this.setActive(clamped);
    },

    _applyOrientation(value, old) {
      this._setAttribute("data-orientation", value || "horizontal");
      this._syncModifierState("orientation", value, old);
    },

    /** @protected */
    _rebuild() {
      const el = this.getContentElement();
      el.removeAll();

      const steps = this.getSteps() || [];
      const active = Math.max(0, Math.floor(this.getActive() || 0));
      const clickable = this.getClickable();

      steps.forEach((step, idx) => {
        const status =
          step && step.status
            ? step.status
            : idx < active
              ? "completed"
              : idx === active
                ? "active"
                : "pending";

        const liAttrs = {
          class: "ville-stepper-step",
          "data-status": status
        };
        if (status === "active") {
          liAttrs["aria-current"] = "step";
        }
        const li = new ville.html.Element("li", null, liAttrs);

        const triggerTag = clickable ? "button" : "div";
        const triggerAttrs = {
          class: "ville-stepper-trigger"
        };
        if (clickable) {
          triggerAttrs.type = "button";
        }
        const trigger = new ville.html.Element(triggerTag, null, triggerAttrs);

        const indicator = new ville.html.Element("span", null, {
          class: "ville-stepper-indicator",
          "aria-hidden": "true"
        });
        indicator.add(new ville.html.Text(status === "completed" ? "✓" : String(idx + 1)));

        const textWrap = new ville.html.Element("span", null, {
          class: "ville-stepper-content"
        });
        const labelEl = new ville.html.Element("span", null, {
          class: "ville-stepper-label"
        });
        labelEl.add(new ville.html.Text(step && step.label ? String(step.label) : `Step ${idx + 1}`));
        textWrap.add(labelEl);

        if (step && step.description) {
          const descEl = new ville.html.Element("span", null, {
            class: "ville-stepper-description"
          });
          descEl.add(new ville.html.Text(String(step.description)));
          textWrap.add(descEl);
        }

        trigger.add(indicator);
        trigger.add(textWrap);

        if (clickable) {
          trigger.addListener("click", () => {
            if (this.isEnabled()) {
              this.setActive(idx);
              this.fireDataEvent("stepClick", { index: idx, step });
            }
          });
        }

        li.add(trigger);
        if (idx < steps.length - 1) {
          li.add(
            new ville.html.Element("span", null, {
              class: "ville-stepper-connector",
              "aria-hidden": "true"
            })
          );
        }

        el.add(li);
      });

      ville.ui.core.Widget.scheduleFlush();
    }
  }
});

  }
  return globalThis.ville?.ui?.navigation?.Stepper;
})();
export default Stepper;
