import { ville, qx } from "../../kernel.js";
import __dep_0 from "../../html/Element.js";
import __dep_1 from "../../html/Text.js";
import __dep_2 from "../core/Box.js";
import __dep_3 from "../core/Widget.js";

export const Pagination = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0, __dep_1, __dep_2, __dep_3);
  if (!globalThis.ville?.ui?.navigation?.Pagination) {
/**
 * Path B Semantic Pagination Control (`ville.ui.navigation.Pagination` — v1.0 Core Gap Batch).
 *
 * Accessible `<nav aria-label="Pagination"><ol>` control with smart ellipsis calculation,
 * `aria-current="page"`, Prev/Next + optional First/Last controls, and zero external dependencies.
 */
ville.Class.define("ville.ui.navigation.Pagination", {
  extend: ville.ui.core.Box,

  statics: {
    /**
     * Compute the sequence of page numbers and `"dots"` ellipsis markers.
     *
     * @param {number} total Total page count (>= 1).
     * @param {number} current Active 1-based page number.
     * @param {number} [siblings=1] Pages shown on each side of `current`.
     * @param {number} [boundaries=1] Pages always shown at start and end.
     * @returns {Array<number|"dots">}
     */
    computeRange(total, current, siblings = 1, boundaries = 1) {
      const safeTotal = Math.max(1, Math.floor(total || 1));
      const safeCurrent = Math.max(1, Math.min(safeTotal, Math.floor(current || 1)));
      const totalShown = siblings * 2 + 3 + boundaries * 2;
      if (totalShown >= safeTotal) {
        return Array.from({ length: safeTotal }, (_, i) => i + 1);
      }

      const leftSibling = Math.max(safeCurrent - siblings, boundaries + 1);
      const rightSibling = Math.min(safeCurrent + siblings, safeTotal - boundaries);

      const showLeftDots = leftSibling > boundaries + 2;
      const showRightDots = rightSibling < safeTotal - boundaries - 1;

      const range = (start, end) =>
        Array.from({ length: Math.max(0, end - start + 1) }, (_, i) => start + i);

      if (!showLeftDots && showRightDots) {
        const leftCount = siblings * 2 + boundaries + 2;
        return [
          ...range(1, leftCount),
          "dots",
          ...range(safeTotal - boundaries + 1, safeTotal)
        ];
      }

      if (showLeftDots && !showRightDots) {
        const rightCount = siblings * 2 + boundaries + 2;
        return [
          ...range(1, boundaries),
          "dots",
          ...range(safeTotal - rightCount + 1, safeTotal)
        ];
      }

      return [
        ...range(1, boundaries),
        "dots",
        ...range(leftSibling, rightSibling),
        "dots",
        ...range(safeTotal - boundaries + 1, safeTotal)
      ];
    }
  },

  /**
   * @param {number} [total=1] Total number of pages.
   * @param {number} [value=1] Initial active 1-based page.
   */
  construct(total = 1, value = 1) {
    // @ts-ignore
    this.base(arguments, "nav");
    this.addClass("ville-pagination");
    this._setAttribute("aria-label", "Pagination");

    const listEl = new ville.html.Element("ol", null, {
      class: "ville-pagination-list"
    });
    this.getContentElement().add(listEl);
    this.__listEl = listEl;

    this.initSize();
    this.initSiblings();
    this.initBoundaries();
    this.initShowEdges();
    this.setTotal(Math.max(1, Math.floor(total || 1)));
    this.setValue(Math.max(1, Math.min(this.getTotal(), Math.floor(value || 1))));
    this._rebuild();
  },

  events: {
    /** Fired whenever the user selects a new page (data = 1-based page number). */
    pageChange: "ville.event.type.Data"
  },

  properties: {
    appearance: {
      refine: true,
      init: "pagination"
    },

    /** Total number of pages (>= 1). */
    total: {
      check: "Number",
      init: 1,
      apply: "_applyTotal",
      event: "changeTotal"
    },

    /** Current 1-based active page number. */
    value: {
      check: "Number",
      init: 1,
      apply: "_applyValue",
      event: "changeValue"
    },

    /** Number of sibling page buttons on each side of the active page. */
    siblings: {
      check: "Number",
      init: 1,
      apply: "_rebuild"
    },

    /** Number of boundary page buttons always shown at the start and end. */
    boundaries: {
      check: "Number",
      init: 1,
      apply: "_rebuild"
    },

    /** Whether First («) and Last (») edge buttons are rendered. */
    showEdges: {
      check: "Boolean",
      init: false,
      apply: "_rebuild"
    },

    /** Control size scale (`"xs"`, `"sm"`, `"md"`, `"lg"`). */
    size: {
      check: ["xs", "sm", "md", "lg"],
      init: "md",
      themeable: true,
      apply: "_applySize",
      event: "changeSize"
    }
  },

  members: {
    /** @type {ville.html.Element|null} @private */
    __listEl: null,

    /** Navigate to the next page if available. */
    next() {
      if (this.getValue() < this.getTotal()) {
        this._selectPage(this.getValue() + 1);
      }
    },

    /** Navigate to the previous page if available. */
    previous() {
      if (this.getValue() > 1) {
        this._selectPage(this.getValue() - 1);
      }
    },

    /** Navigate to page 1. */
    first() {
      this._selectPage(1);
    },

    /** Navigate to the last page. */
    last() {
      this._selectPage(this.getTotal());
    },

    /** @protected */
    _selectPage(page) {
      const clamped = Math.max(1, Math.min(this.getTotal(), Math.floor(page)));
      const prev = this.getValue();
      if (clamped !== prev) {
        this.setValue(clamped);
        this.fireDataEvent("pageChange", clamped, prev);
      }
    },

    _applyTotal(value) {
      const safe = Math.max(1, Math.floor(value || 1));
      if (this.getValue() > safe) {
        this.setValue(safe);
      }
      this._rebuild();
    },

    _applyValue() {
      this._rebuild();
    },

    _applySize(value, old) {
      this._setAttribute("data-size", value || "md");
      this._syncModifierState("size", value, old);
    },

    /** @protected */
    _makeItemButton(text, ariaLabel, disabled, active, onClick) {
      const li = new ville.html.Element("li", null, {
        class: "ville-pagination-item"
      });
      const attrs = {
        type: "button",
        class: "ville-pagination-btn",
        "aria-label": ariaLabel
      };
      if (disabled) attrs.disabled = "";
      if (active) {
        attrs["aria-current"] = "page";
        attrs["data-active"] = "true";
      }
      const btn = new ville.html.Element("button", null, attrs);
      btn.add(new ville.html.Text(String(text)));
      if (!disabled && typeof onClick === "function") {
        btn.addListener("click", () => {
          if (this.isEnabled()) onClick();
        });
      }
      li.add(btn);
      return li;
    },

    /** @protected */
    _rebuild() {
      if (!this.__listEl) return;
      this.__listEl.removeAll();

      const total = Math.max(1, Math.floor(this.getTotal() || 1));
      const current = Math.max(1, Math.min(total, Math.floor(this.getValue() || 1)));

      if (this.getShowEdges()) {
        this.__listEl.add(
          this._makeItemButton("«", "First page", current <= 1, false, () => this.first())
        );
      }

      this.__listEl.add(
        this._makeItemButton("‹", "Previous page", current <= 1, false, () => this.previous())
      );

      const range = ville.ui.navigation.Pagination.computeRange(
        total,
        current,
        this.getSiblings(),
        this.getBoundaries()
      );

      for (const token of range) {
        if (token === "dots") {
          const li = new ville.html.Element("li", null, {
            class: "ville-pagination-item ville-pagination-dots",
            "aria-hidden": "true"
          });
          li.add(new ville.html.Text("…"));
          this.__listEl.add(li);
        } else {
          const pageNum = token;
          this.__listEl.add(
            this._makeItemButton(
              pageNum,
              `Page ${pageNum}`,
              false,
              pageNum === current,
              () => this._selectPage(pageNum)
            )
          );
        }
      }

      this.__listEl.add(
        this._makeItemButton("›", "Next page", current >= total, false, () => this.next())
      );

      if (this.getShowEdges()) {
        this.__listEl.add(
          this._makeItemButton("»", "Last page", current >= total, false, () => this.last())
        );
      }

      ville.ui.core.Widget.scheduleFlush();
    }
  },

  destruct() {
    this.__listEl = null;
  }
});

  }
  return globalThis.ville?.ui?.navigation?.Pagination;
})();
export default Pagination;
