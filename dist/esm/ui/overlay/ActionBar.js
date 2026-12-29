import { ville, qx } from "../../kernel.js";
import __dep_0 from "../../html/Element.js";
import __dep_1 from "../../html/Text.js";
import __dep_2 from "../core/Box.js";
import __dep_3 from "../core/Widget.js";
import __dep_4 from "../icon/Default.js";

export const ActionBar = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0, __dep_1, __dep_2, __dep_3, __dep_4);
  if (!globalThis.ville?.ui?.overlay?.ActionBar) {
/**
 * Path B Contextual Batch Selection Action Bar (`ville.ui.overlay.ActionBar` — v1.1 Sprint 4, `WAP-01`).
 *
 * Floating contextual tray (`role="region"`) that smoothly appears when `count > 0`
 * (or `open` is `true`) to surface bulk operations (`Export`, `Archive`, `Delete`) paired
 * with `Table`, `Tree`, or `CheckedList` multi-selection, complete with a polite live count
 * indicator and accessible clear-selection dismiss trigger.
 *
 * @example
 * const bar = new ville.ui.overlay.ActionBar({ position: "bottom-center" });
 * bar.addAction(new ville.ui.form.Button("Export CSV"));
 * bar.addAction(new ville.ui.form.Button("Delete"));
 * bar.addListener("clear", () => table.getSelectionModel().resetSelection());
 * bar.setCount(4);
 */
ville.Class.define("ville.ui.overlay.ActionBar", {
  extend: ville.ui.core.Box,

  /**
   * @param {Object|null} [options=null] Optional `{ count, open, labelTemplate, position, dismissible, accessibleLabel }`.
   */
  construct(options = null) {
    // @ts-ignore
    this.base(arguments, "div");
    this.addClass("ville-action-bar");
    this._setAttribute("role", "region");
    this._setAttribute("aria-label", "Selection actions");

    const rootEl = this.getContentElement();

    const countEl = new ville.html.Element("span", null, {
      class: "ville-action-bar-count",
      role: "status",
      "aria-live": "polite"
    });
    const countText = new ville.html.Text("0 selected");
    countEl.add(countText);

    const actionsBox = new ville.ui.core.Box("div");
    actionsBox.addClass("ville-action-bar-actions");

    const clearBtn = new ville.html.Element("button", null, {
      type: "button",
      class: "ville-action-bar-clear",
      "aria-label": "Clear selection"
    });
    if (ville.ui.icon && ville.ui.icon.Default) {
      clearBtn.add(
        ville.ui.icon.Default.createElement("CLOSE", { size: 14, useSprite: true }) ||
          new ville.html.Text("×")
      );
    } else {
      clearBtn.add(new ville.html.Text("×"));
    }
    clearBtn.addListener("click", () => {
      this.setCount(0);
      this.setOpen(false);
      this.fireEvent("clear");
    });

    rootEl.add(countEl);
    this._add(actionsBox);
    rootEl.add(clearBtn);

    this.__countText = countText;
    this.__actionsBox = actionsBox;
    this.__clearBtn = clearBtn;

    this.initLabelTemplate();
    this.initPosition();
    this.initDismissible();
    this.initAccessibleLabel();

    const opts = options && typeof options === "object" ? options : {};
    if (opts.labelTemplate != null) this.setLabelTemplate(String(opts.labelTemplate));
    if (opts.position) this.setPosition(opts.position);
    if (typeof opts.dismissible === "boolean") this.setDismissible(opts.dismissible);
    if (opts.accessibleLabel) this.setAccessibleLabel(String(opts.accessibleLabel));
    if (typeof opts.count === "number") this.setCount(opts.count);
    if (typeof opts.open === "boolean") this.setOpen(opts.open);

    this._syncVisibility();
  },

  events: {
    /** Fired when the user activates the clear-selection dismiss button. */
    clear: "ville.event.type.Event"
  },

  properties: {
    appearance: {
      refine: true,
      init: "actionbar"
    },

    /** Active selected item count (automatically sets `open: true` when `> 0` and `false` when `0`). */
    count: {
      check: "Integer",
      init: 0,
      apply: "_applyCount",
      event: "changeCount"
    },

    /** Explicit visibility state (`data-open="true|false"`). */
    open: {
      check: "Boolean",
      init: false,
      apply: "_syncVisibility",
      event: "changeOpen"
    },

    /** Label template for the selection count (`"{count}"` is replaced by `count`). */
    labelTemplate: {
      check: "String",
      init: "{count} selected",
      apply: "_syncCountLabel"
    },

    /** Floating dock placement (`"bottom-center"`, `"bottom-start"`, `"bottom-end"`, `"top-center"`). */
    position: {
      check: ["bottom-center", "bottom-start", "bottom-end", "top-center"],
      init: "bottom-center",
      apply: "_applyPosition",
      event: "changePosition"
    },

    /** Show the clear-selection close button. */
    dismissible: {
      check: "Boolean",
      init: true,
      apply: "_applyDismissible"
    },

    /** Accessible landmark name (`aria-label`). */
    accessibleLabel: {
      check: "String",
      init: "Selection actions",
      apply: "_applyAccessibleLabel"
    }
  },

  members: {
    /** @type {ville.html.Text|null} @private */
    __countText: null,
    /** @type {ville.ui.core.Box|null} @private */
    __actionsBox: null,
    /** @type {ville.html.Element|null} @private */
    __clearBtn: null,

    /**
     * Append a batch action button or control into the bar's action slot.
     *
     * @param {ville.ui.core.Widget} widget Action button/widget.
     * @returns {this}
     */
    addAction(widget) {
      if (this.__actionsBox && widget) {
        this.__actionsBox.add(widget);
      }
      return this;
    },

    /**
     * Convenience helper to bind `ActionBar` directly to any `Table` selection model or `CheckedList`.
     *
     * @param {ville.ui.core.Widget} source Widget exposing `getSelectionModel()` or `changeChecked`.
     * @returns {this}
     */
    bindToSelection(source) {
      if (!source) return this;
      if (typeof source.getSelectionModel === "function") {
        const sm = source.getSelectionModel();
        if (sm && typeof sm.addListener === "function") {
          const sync = () => {
            const c = typeof sm.getSelectedCount === "function" ? sm.getSelectedCount() : 0;
            this.setCount(c);
          };
          sm.addListener("changeSelection", sync);
          this.addListener("clear", () => {
            if (typeof sm.resetSelection === "function") sm.resetSelection();
          });
          sync();
        }
      } else if (typeof source.addListener === "function") {
        const sync = () => {
          const sel = typeof source.getSelection === "function" ? source.getSelection() : [];
          this.setCount(Array.isArray(sel) ? sel.length : 0);
        };
        source.addListener("changeSelection", sync);
        this.addListener("clear", () => {
          if (typeof source.resetSelection === "function") source.resetSelection();
        });
        sync();
      }
      return this;
    },

    _applyCount(value) {
      const n = Math.max(0, Math.floor(Number(value) || 0));
      this._syncCountLabel();
      this.setOpen(n > 0);
    },

    _syncCountLabel() {
      if (!this.__countText) return;
      const n = Math.max(0, Math.floor(Number(this.getCount()) || 0));
      const tpl = this.getLabelTemplate() || "{count} selected";
      this.__countText.setText(tpl.replace(/\{count\}/g, String(n)));
      ville.ui.core.Widget.scheduleFlush();
    },

    _applyPosition(value) {
      this._setAttribute("data-position", value || "bottom-center");
    },

    _applyDismissible(value) {
      if (this.__clearBtn) {
        this.__clearBtn.setStyle("display", value ? "inline-flex" : "none");
      }
    },

    _applyAccessibleLabel(value) {
      this._setAttribute("aria-label", value || "Selection actions");
    },

    _syncVisibility() {
      const isOpen = Boolean(this.getOpen());
      this._setAttribute("data-open", isOpen ? "true" : "false");
      this._setAttribute("hidden", isOpen ? null : true);
      ville.ui.core.Widget.scheduleFlush();
    }
  },

  destruct() {
    this.__countText = null;
    this.__actionsBox = null;
    this.__clearBtn = null;
  }
});

  }
  return globalThis.ville?.ui?.overlay?.ActionBar;
})();
export default ActionBar;
