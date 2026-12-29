import { ville, qx } from "../../kernel.js";
import __dep_0 from "../../html/Element.js";
import __dep_1 from "../../html/Text.js";
import __dep_2 from "../core/Box.js";
import __dep_3 from "../core/Widget.js";
import __dep_4 from "../icon/Default.js";

export const Result = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0, __dep_1, __dep_2, __dep_3, __dep_4);
  if (!globalThis.ville?.ui?.feedback?.Result) {
/**
 * Path B Semantic Outcome / Full-State Result Surface (`ville.ui.feedback.Result` — v1.1 Sprint 2, `WAP-01`).
 *
 * Standardized full-state outcome screen (`<section class="ville-result">`) for workflow
 * completions, errors, permissions, and HTTP states (`"info"`, `"success"`, `"warning"`,
 * `"error"`, `"403"`, `"404"`, `"500"`), with icon/status emblem, title, subtitle,
 * CTA action slot, and optional supplementary detail panel.
 *
 * @example
 * const res = new ville.ui.feedback.Result("success", "Deployment complete", "Release v1.1.0 is live.");
 * res.addAction(new ville.ui.form.Button("View release"));
 */
ville.Class.define("ville.ui.feedback.Result", {
  extend: ville.ui.core.Box,

  statics: {
    STATUS_ICON_MAP: {
      info: "INFO",
      success: "CHECK_CIRCLE",
      warning: "ALERT_TRIANGLE",
      error: "ALERT_CIRCLE"
    }
  },

  /**
   * @param {"info"|"success"|"warning"|"error"|"403"|"404"|"500"} [status="info"] Outcome status token.
   * @param {string} [title=""] Primary outcome heading.
   * @param {string|null} [subtitle=null] Supporting explanation text.
   */
  construct(status = "info", title = "", subtitle = null) {
    // @ts-ignore
    this.base(arguments, "section");
    this.addClass("ville-result");

    const rootEl = this.getContentElement();

    const visualEl = new ville.html.Element("div", null, {
      class: "ville-result-visual",
      "aria-hidden": "true"
    });

    const titleEl = new ville.html.Element("h3", null, {
      class: "ville-result-title"
    });
    const titleText = new ville.html.Text("");
    titleEl.add(titleText);

    const subtitleEl = new ville.html.Element("p", null, {
      class: "ville-result-subtitle"
    });
    const subtitleText = new ville.html.Text("");
    subtitleEl.add(subtitleText);
    subtitleEl.setStyle("display", "none");

    const actionsBox = new ville.ui.core.Box("div");
    actionsBox.addClass("ville-result-actions");
    actionsBox.setStyle("display", "none");

    const extraBox = new ville.ui.core.Box("div");
    extraBox.addClass("ville-result-extra");
    extraBox.setStyle("display", "none");

    rootEl.add(visualEl);
    rootEl.add(titleEl);
    rootEl.add(subtitleEl);
    this._add(actionsBox);
    this._add(extraBox);

    this.__visualEl = visualEl;
    this.__titleText = titleText;
    this.__subtitleEl = subtitleEl;
    this.__subtitleText = subtitleText;
    this.__actionsBox = actionsBox;
    this.__extraBox = extraBox;

    this.initSize();
    this.initStatus();
    if (status) {
      this.setStatus(status);
    }
    if (title != null) {
      this.setTitle(String(title));
    }
    if (subtitle != null) {
      this.setSubtitle(String(subtitle));
    }
  },

  properties: {
    appearance: {
      refine: true,
      init: "result"
    },

    /** Semantic status controlling color accents, ARIA role, and default emblem. */
    status: {
      check: ["info", "success", "warning", "error", "403", "404", "500"],
      init: "info",
      themeable: true,
      apply: "_applyStatus",
      event: "changeStatus"
    },

    /** Primary outcome heading text. */
    title: {
      check: "String",
      init: "",
      apply: "_applyTitle",
      event: "changeTitle"
    },

    /** Optional supporting subtitle text. */
    subtitle: {
      check: "String",
      nullable: true,
      init: null,
      apply: "_applySubtitle",
      event: "changeSubtitle"
    },

    /** Optional explicit icon key (`ville.ui.icon.Default`) overriding the status default. */
    icon: {
      check: "String",
      nullable: true,
      init: null,
      apply: "_syncVisual",
      event: "changeIcon"
    },

    /** Density & typography scale (`"sm"`, `"md"`, `"lg"`). */
    size: {
      check: ["sm", "md", "lg"],
      init: "md",
      themeable: true,
      apply: "_applySize",
      event: "changeSize"
    }
  },

  members: {
    /** @type {ville.html.Element|null} @private */
    __visualEl: null,
    /** @type {ville.html.Text|null} @private */
    __titleText: null,
    /** @type {ville.html.Element|null} @private */
    __subtitleEl: null,
    /** @type {ville.html.Text|null} @private */
    __subtitleText: null,
    /** @type {ville.ui.core.Box|null} @private */
    __actionsBox: null,
    /** @type {ville.ui.core.Box|null} @private */
    __extraBox: null,

    /**
     * Append a CTA button or control to the result action bar.
     *
     * @param {ville.ui.core.Widget} widget Action widget.
     * @returns {this}
     */
    addAction(widget) {
      if (this.__actionsBox && widget) {
        this.__actionsBox.add(widget);
        this.__actionsBox.setStyle("display", "flex");
      }
      return this;
    },

    /**
     * Append supplementary content (e.g., error checklist, `Code`, or `DataList`) below actions.
     *
     * @param {ville.ui.core.Widget} widget Detail widget.
     * @returns {this}
     */
    addContent(widget) {
      if (this.__extraBox && widget) {
        this.__extraBox.add(widget);
        this.__extraBox.setStyle("display", "block");
      }
      return this;
    },

    /**
     * Convenience alias to replace supplementary detail content with a single widget.
     *
     * @param {ville.ui.core.Widget|null} widget Detail widget or `null` to clear.
     * @returns {this}
     */
    setExtra(widget) {
      if (!this.__extraBox) return this;
      this.__extraBox.removeAll();
      if (widget) {
        this.__extraBox.add(widget);
        this.__extraBox.setStyle("display", "block");
      } else {
        this.__extraBox.setStyle("display", "none");
      }
      return this;
    },

    _applyStatus(value, old) {
      const status = value || "info";
      this._setAttribute("data-status", status);
      this._setAttribute("role", status === "error" || status === "500" ? "alert" : "status");
      this._syncModifierState("status", status, old);
      this._syncVisual();
    },

    _applyTitle(value) {
      if (this.__titleText) {
        this.__titleText.setText(value != null ? String(value) : "");
        ville.ui.core.Widget.scheduleFlush();
      }
    },

    _applySubtitle(value) {
      if (!this.__subtitleEl || !this.__subtitleText) return;
      const has = value != null && String(value).length > 0;
      this.__subtitleText.setText(has ? String(value) : "");
      this.__subtitleEl.setStyle("display", has ? "block" : "none");
      ville.ui.core.Widget.scheduleFlush();
    },

    _applySize(value, old) {
      this._setAttribute("data-size", value || "md");
      this._syncModifierState("size", value, old);
    },

    _syncVisual() {
      if (!this.__visualEl) return;
      this.__visualEl.removeAll();

      const status = this.getStatus() || "info";
      const explicitIcon = this.getIcon();
      const iconKey =
        explicitIcon || ville.ui.feedback.Result.STATUS_ICON_MAP[status] || null;

      if (iconKey && ville.ui.icon && ville.ui.icon.Default) {
        const iconNode = ville.ui.icon.Default.createElement(iconKey, {
          size: 44,
          useSprite: true
        });
        if (iconNode) {
          this.__visualEl.add(iconNode);
          ville.ui.core.Widget.scheduleFlush();
          return;
        }
      }

      // HTTP status emblem (`403`, `404`, `500`)
      const codeEl = new ville.html.Element("span", null, {
        class: "ville-result-code"
      });
      codeEl.add(new ville.html.Text(String(status)));
      this.__visualEl.add(codeEl);
      ville.ui.core.Widget.scheduleFlush();
    }
  },

  destruct() {
    this.__visualEl = null;
    this.__titleText = null;
    this.__subtitleEl = null;
    this.__subtitleText = null;
    this.__actionsBox = null;
    this.__extraBox = null;
  }
});

  }
  return globalThis.ville?.ui?.feedback?.Result;
})();
export default Result;
