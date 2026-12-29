import { ville, qx } from "../../kernel.js";
import __dep_0 from "../../html/Element.js";
import __dep_1 from "../../html/Text.js";
import __dep_2 from "../core/Widget.js";
import __dep_3 from "../icon/Default.js";

export const OverflowList = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0, __dep_1, __dep_2, __dep_3);
  if (!globalThis.ville?.ui?.layout?.OverflowList) {
/**
 * Path B Responsive Priority+ Overflow List (`ville.ui.layout.OverflowList` — v1.1 Sprint 2, `WAP-01`).
 *
 * Keeps a single-line horizontal bar of actions, breadcrumbs, or filter items from wrapping
 * or clipping by measuring available inline width via browser-native `ResizeObserver` (`T1`)
 * and collapsing overflow entries into an accessible native Popover API (`popover="auto"`)
 * menu button (`+N`).
 *
 * Supports collapsing from `"end"` (toolbar / action bar) or `"start"` (breadcrumbs), optional
 * per-item `priority` weighting (higher priority stays visible longer), `minVisibleItems`,
 * deterministic `maxVisible` capping for SSR, and programmatic `recalculate(width, itemWidths)`.
 *
 * @example
 * const bar = new ville.ui.layout.OverflowList([
 *   { id: "save", label: "Save", priority: 10 },
 *   { id: "export", label: "Export CSV", priority: 5 },
 *   { id: "share", label: "Share", priority: 3 },
 *   { id: "archive", label: "Archive", priority: 1 }
 * ]);
 * bar.addListener("itemSelect", (e) => console.log(e.getData().item.id));
 */
ville.Class.define("ville.ui.layout.OverflowList", {
  extend: ville.ui.core.Widget,

  statics: {
    /** @type {number} @private */
    __nextId: 1
  },

  /**
   * @param {Array<{id?:string, label:string, icon?:string, disabled?:boolean, priority?:number, data?:any}>|null} [items=null]
   * @param {Object|null} [options=null] Optional `{ collapseFrom, minVisibleItems, maxVisible, overflowLabel, gap }`.
   */
  construct(items = null, options = null) {
    // @ts-ignore
    this.base(arguments);

    this.__menuId = `ville-overflow-menu-${ville.ui.layout.OverflowList.__nextId++}`;
    this.__resizeObserver = null;
    this.__itemEls = [];
    this.__visibleIndices = [];
    this.__overflowIndices = [];

    const rootEl = this.getContentElement();

    const itemsWrap = new ville.html.Element("div", null, {
      class: "ville-overflow-items"
    });

    const triggerBtn = new ville.html.Element("button", null, {
      type: "button",
      class: "ville-overflow-trigger",
      popovertarget: this.__menuId,
      "aria-haspopup": "menu",
      "aria-expanded": "false"
    });
    const triggerText = new ville.html.Text("");
    triggerBtn.add(triggerText);
    triggerBtn.setStyle("display", "none");

    const menuEl = new ville.html.Element("div", null, {
      id: this.__menuId,
      class: "ville-overflow-menu",
      popover: "auto",
      role: "menu"
    });
    menuEl.addListener("toggle", (e) => {
      const nativeEv = typeof e.getNativeEvent === "function" ? e.getNativeEvent() : e;
      const isOpen = nativeEv && nativeEv.newState === "open";
      triggerBtn.setAttribute("aria-expanded", isOpen ? "true" : "false");
    });

    rootEl.add(itemsWrap);
    rootEl.add(triggerBtn);
    rootEl.add(menuEl);

    rootEl.addListener("appear", () => {
      this._attachResizeObserver();
      this.recalculate();
    });

    this.__itemsWrap = itemsWrap;
    this.__triggerBtn = triggerBtn;
    this.__triggerText = triggerText;
    this.__menuEl = menuEl;

    this.initCollapseFrom();
    this.initMinVisibleItems();
    this.initOverflowLabel();
    this.initGap();

    const opts = options && typeof options === "object" ? options : {};
    if (opts.collapseFrom) this.setCollapseFrom(opts.collapseFrom);
    if (typeof opts.minVisibleItems === "number") this.setMinVisibleItems(opts.minVisibleItems);
    if (typeof opts.maxVisible === "number") this.setMaxVisible(opts.maxVisible);
    if (opts.overflowLabel != null) this.setOverflowLabel(String(opts.overflowLabel));
    if (opts.gap != null) this.setGap(String(opts.gap));

    if (Array.isArray(items)) {
      this.setItems(items);
    }
  },

  events: {
    /** Fired when a visible or overflowed item button is clicked. Data: `{ item, index, fromOverflow }`. */
    itemSelect: "ville.event.type.Data",

    /** Fired when the partition between visible and overflow items changes. Data: `{ visibleItems, overflowItems }`. */
    overflowChange: "ville.event.type.Data"
  },

  properties: {
    appearance: {
      refine: true,
      init: "overflowlist"
    },

    /** Array of item descriptors (`{ id?, label, icon?, disabled?, priority?, data? }`). */
    items: {
      check: "Array",
      nullable: true,
      init: null,
      apply: "_rebuildItems",
      event: "changeItems"
    },

    /** Edge from which equal-priority items collapse first (`"end"` or `"start"`). */
    collapseFrom: {
      check: ["end", "start"],
      init: "end",
      apply: "_applyCollapseFrom",
      event: "changeCollapseFrom"
    },

    /** Minimum number of items kept visible regardless of container width. */
    minVisibleItems: {
      check: "Integer",
      init: 0,
      apply: "_recomputePartition",
      event: "changeMinVisibleItems"
    },

    /** Optional fixed upper bound on visible items (deterministic in SSR & fixed layouts). */
    maxVisible: {
      check: "Integer",
      nullable: true,
      init: null,
      apply: "_recomputePartition",
      event: "changeMaxVisible"
    },

    /** Label template for the overflow button (`"{count}"` is replaced by overflow count). */
    overflowLabel: {
      check: "String",
      init: "+{count}",
      apply: "_syncOverflowTrigger",
      event: "changeOverflowLabel"
    },

    /** CSS gap between visible items. */
    gap: {
      check: "String",
      init: "0.375rem",
      apply: "_applyGap",
      event: "changeGap"
    }
  },

  members: {
    /** @type {string} @private */
    __menuId: "",
    /** @type {ResizeObserver|null} @private */
    __resizeObserver: null,
    /** @type {ville.html.Element[]} @private */
    __itemEls: null,
    /** @type {number[]} @private */
    __visibleIndices: null,
    /** @type {number[]} @private */
    __overflowIndices: null,
    /** @type {ville.html.Element|null} @private */
    __itemsWrap: null,
    /** @type {ville.html.Element|null} @private */
    __triggerBtn: null,
    /** @type {ville.html.Text|null} @private */
    __triggerText: null,
    /** @type {ville.html.Element|null} @private */
    __menuEl: null,

    /**
     * Returns `<div class="ville-overflow-list">`.
     *
     * @returns {ville.html.Element}
     * @override
     */
    _createContentElement() {
      return new ville.html.Element("div", null, {
        class: "ville-overflow-list"
      });
    },

    /**
     * Returns the currently visible item descriptors.
     *
     * @returns {Array<Object>}
     */
    getVisibleItems() {
      const all = this.getItems() || [];
      return (this.__visibleIndices || []).map((i) => all[i]).filter(Boolean);
    },

    /**
     * Returns the currently overflowed item descriptors housed in the popover menu.
     *
     * @returns {Array<Object>}
     */
    getOverflowItems() {
      const all = this.getItems() || [];
      return (this.__overflowIndices || []).map((i) => all[i]).filter(Boolean);
    },

    /**
     * Re-evaluate which items fit in `availableWidth` (auto-measured from the live DOM if omitted).
     *
     * @param {number|null} [availableWidth=null] Optional explicit container width in px (for deterministic calculation/tests).
     * @param {number[]|null} [itemWidths=null] Optional explicit per-item widths in px.
     * @param {number} [overflowTriggerWidth=48] Reserved width in px for the `+N` trigger when overflow occurs.
     * @param {number} [gapPx=6] Inter-item gap in px.
     */
    recalculate(availableWidth = null, itemWidths = null, overflowTriggerWidth = 48, gapPx = 6) {
      const items = this.getItems() || [];
      const count = items.length;
      if (count === 0) {
        this._applyPartition([], []);
        return;
      }

      const minVis = Math.max(0, Math.min(count, Number(this.getMinVisibleItems()) || 0));
      const maxVisRaw = this.getMaxVisible();
      const maxVis =
        typeof maxVisRaw === "number" && maxVisRaw >= 0
          ? Math.min(count, Math.max(minVis, maxVisRaw))
          : count;

      // Determine priority-ordered collapse order (lowest priority collapses first; ties follow collapseFrom)
      const collapseFrom = this.getCollapseFrom() || "end";
      const candidates = items.map((item, idx) => ({
        idx,
        priority: item && typeof item.priority === "number" ? item.priority : 0
      }));

      // Sort by collapse order: lowest priority first; tie-break by end (higher idx first) or start (lower idx first)
      const collapseOrder = candidates.toSorted((a, b) => {
        if (a.priority !== b.priority) return a.priority - b.priority;
        return collapseFrom === "start" ? a.idx - b.idx : b.idx - a.idx;
      });

      const hiddenSet = new Set();

      // Step 1: Apply deterministic maxVisible cap first
      if (maxVis < count) {
        const toHide = count - maxVis;
        for (let i = 0; i < collapseOrder.length && hiddenSet.size < toHide; i++) {
          hiddenSet.add(collapseOrder[i].idx);
        }
      }

      // Step 2: Apply width-based collapse if widths are supplied or measurable in live DOM
      let containerW = availableWidth;
      let widths = itemWidths;

      if (containerW == null && typeof window !== "undefined") {
        const rootDom = this.getContentElement().getDomElement();
        if (rootDom && rootDom.clientWidth > 0) {
          containerW = rootDom.clientWidth;
          widths = this.__itemEls.map((el) => {
            const dom = el.getDomElement();
            if (!dom) return 0;
            const prevDisplay = dom.style.display;
            dom.style.display = "";
            const w = dom.offsetWidth || 0;
            dom.style.display = prevDisplay;
            return w;
          });
        }
      }

      if (typeof containerW === "number" && containerW > 0 && Array.isArray(widths) && widths.length === count) {
        const measureVisibleTotal = () => {
          let total = 0;
          let visCount = 0;
          for (let i = 0; i < count; i++) {
            if (!hiddenSet.has(i)) {
              total += widths[i] || 0;
              visCount++;
            }
          }
          if (visCount > 1) total += (visCount - 1) * gapPx;
          if (hiddenSet.size > 0) total += overflowTriggerWidth + (visCount > 0 ? gapPx : 0);
          return total;
        };

        for (let i = 0; i < collapseOrder.length; i++) {
          if (count - hiddenSet.size <= minVis) break;
          if (measureVisibleTotal() <= containerW) break;
          hiddenSet.add(collapseOrder[i].idx);
        }
      }

      const visible = [];
      const overflow = [];
      for (let i = 0; i < count; i++) {
        if (hiddenSet.has(i)) overflow.push(i);
        else visible.push(i);
      }

      this._applyPartition(visible, overflow);
    },

    _applyCollapseFrom(value) {
      this._setAttribute("data-collapse-from", value || "end");
      this.recalculate();
    },

    _applyGap(value) {
      this.getContentElement().setStyle("--ville-overflow-gap", value || "0.375rem");
    },

    _recomputePartition() {
      this.recalculate();
    },

    _rebuildItems(items) {
      if (!this.__itemsWrap) return;
      this.__itemsWrap.removeAll();
      this.__itemEls = [];

      if (Array.isArray(items)) {
        for (let i = 0; i < items.length; i++) {
          const item = items[i];
          if (!item || typeof item !== "object") continue;

          const btnAttrs = {
            type: "button",
            class: "ville-overflow-item"
          };
          if (item.disabled) btnAttrs.disabled = true;

          const btn = new ville.html.Element("button", null, btnAttrs);
          if (item.icon && ville.ui.icon && ville.ui.icon.Default) {
            const iconEl = ville.ui.icon.Default.createElement(item.icon, {
              size: 14,
              useSprite: true
            });
            if (iconEl) btn.add(iconEl);
          }
          btn.add(new ville.html.Text(item.label != null ? String(item.label) : ""));

          const idx = i;
          btn.addListener("click", () => {
            if (!item.disabled && this.isEnabled()) {
              this.fireDataEvent("itemSelect", { item, index: idx, fromOverflow: false });
            }
          });

          this.__itemEls.push(btn);
          this.__itemsWrap.add(btn);
        }
      }

      this.recalculate();
    },

    _applyPartition(visible, overflow) {
      const prevOverflowKey = (this.__overflowIndices || []).join(",");
      const nextOverflowKey = overflow.join(",");

      this.__visibleIndices = visible;
      this.__overflowIndices = overflow;

      const hiddenSet = new Set(overflow);
      for (let i = 0; i < this.__itemEls.length; i++) {
        this.__itemEls[i].setStyle("display", hiddenSet.has(i) ? "none" : "");
      }

      // Rebuild overflow menu items
      if (this.__menuEl) {
        this.__menuEl.removeAll();
        const all = this.getItems() || [];
        for (const idx of overflow) {
          const item = all[idx];
          if (!item) continue;
          const menuBtnAttrs = {
            type: "button",
            role: "menuitem",
            class: "ville-overflow-menuitem"
          };
          if (item.disabled) menuBtnAttrs.disabled = true;
          const menuBtn = new ville.html.Element("button", null, menuBtnAttrs);
          if (item.icon && ville.ui.icon && ville.ui.icon.Default) {
            const iconEl = ville.ui.icon.Default.createElement(item.icon, {
              size: 14,
              useSprite: true
            });
            if (iconEl) menuBtn.add(iconEl);
          }
          menuBtn.add(new ville.html.Text(item.label != null ? String(item.label) : ""));
          menuBtn.addListener("click", () => {
            if (item.disabled || !this.isEnabled()) return;
            const menuDom = this.__menuEl ? this.__menuEl.getDomElement() : null;
            if (menuDom && typeof menuDom.hidePopover === "function") {
              try {
                menuDom.hidePopover();
              } catch (_) {}
            }
            this.fireDataEvent("itemSelect", { item, index: idx, fromOverflow: true });
          });
          this.__menuEl.add(menuBtn);
        }
      }

      this._syncOverflowTrigger();

      if (prevOverflowKey !== nextOverflowKey) {
        this.fireDataEvent("overflowChange", {
          visibleItems: this.getVisibleItems(),
          overflowItems: this.getOverflowItems()
        });
      }
      ville.ui.core.Widget.scheduleFlush();
    },

    _syncOverflowTrigger() {
      if (!this.__triggerBtn || !this.__triggerText) return;
      const count = this.__overflowIndices ? this.__overflowIndices.length : 0;
      if (count > 0) {
        const tpl = this.getOverflowLabel() || "+{count}";
        const label = tpl.replace(/\{count\}/g, String(count));
        this.__triggerText.setText(label);
        this.__triggerBtn.setAttribute("aria-label", `${count} more items`);
        this.__triggerBtn.setStyle("display", "");
      } else {
        this.__triggerText.setText("");
        this.__triggerBtn.setStyle("display", "none");
      }
    },

    _attachResizeObserver() {
      if (this.__resizeObserver || typeof ResizeObserver === "undefined") return;
      const rootDom = this.getContentElement().getDomElement();
      if (!rootDom) return;
      this.__resizeObserver = new ResizeObserver(() => {
        if (!this.isDisposed()) {
          this.recalculate();
        }
      });
      this.__resizeObserver.observe(rootDom);
    }
  },

  destruct() {
    if (this.__resizeObserver) {
      this.__resizeObserver.disconnect();
      this.__resizeObserver = null;
    }
    this.__itemEls = null;
    this.__visibleIndices = null;
    this.__overflowIndices = null;
    this.__itemsWrap = null;
    this.__triggerBtn = null;
    this.__triggerText = null;
    this.__menuEl = null;
  }
});

  }
  return globalThis.ville?.ui?.layout?.OverflowList;
})();
export default OverflowList;
