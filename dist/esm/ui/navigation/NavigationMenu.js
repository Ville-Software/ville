import { ville, qx } from "../../kernel.js";
import __dep_0 from "../../html/Element.js";
import __dep_1 from "../../html/Text.js";
import __dep_2 from "../core/Widget.js";
import __dep_3 from "../icon/Default.js";

export const NavigationMenu = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0, __dep_1, __dep_2, __dep_3);
  if (!globalThis.ville?.ui?.navigation?.NavigationMenu) {
/**
 * Path B Semantic Multi-Level Site Navigation Menu (`ville.ui.navigation.NavigationMenu` — v1.1 Sprint 4, `WAP-01`).
 *
 * Follows Modern Web Guidance for accessible site navigation (`<nav>` landmark + `<ul>`/`<li>`
 * list keeping all links in natural `Tab` order — no misapplied application `role="menubar"`):
 *  - Direct links render `<a href="...">` with `aria-current="page"` for active routes
 *  - Submenu entries render `<button type="button" popovertarget="..." aria-expanded="false" aria-controls="...">`
 *    immediately followed by a native Top-Layer `<div popover="auto">` multi-column dropdown
 *    panel with rich link titles, descriptions, optional icons, and hover-preview support.
 *
 * @example
 * const nav = new ville.ui.navigation.NavigationMenu([
 *   { label: "Home", href: "/", current: true },
 *   { label: "Docs", columns: 2, children: [
 *     { label: "Getting Started", description: "Install and build in 2 minutes", href: "/docs/start" },
 *     { label: "Themes", description: "8 CSS-vendor-agnostic themes", href: "/docs/themes" }
 *   ]}
 * ]);
 */
ville.Class.define("ville.ui.navigation.NavigationMenu", {
  extend: ville.ui.core.Widget,

  statics: {
    /** @type {number} @private */
    __nextId: 1
  },

  /**
   * @param {Array<{id?:string, label:string, href?:string, current?:boolean, icon?:string, columns?:number, children?:Array<Object>}>|null} [items=null]
   * @param {Object|null} [options=null] Optional `{ accessibleLabel, orientation, hoverPreview }`.
   */
  construct(items = null, options = null) {
    // @ts-ignore
    this.base(arguments);

    this.__listEl = new ville.html.Element("ul", null, {
      class: "ville-nav-menu-list"
    });
    this.getContentElement().add(this.__listEl);

    this.initAccessibleLabel();
    this.initOrientation();
    this.initHoverPreview();

    const opts = options && typeof options === "object" ? options : {};
    if (opts.accessibleLabel) this.setAccessibleLabel(String(opts.accessibleLabel));
    if (opts.orientation) this.setOrientation(opts.orientation);
    if (typeof opts.hoverPreview === "boolean") this.setHoverPreview(opts.hoverPreview);

    if (Array.isArray(items)) {
      this.setItems(items);
    }
  },

  events: {
    /** Fired when a navigation link is clicked. Data: `{ item, href, event }`. */
    navigate: "ville.event.type.Data"
  },

  properties: {
    appearance: {
      refine: true,
      init: "navigationmenu"
    },

    /** Top-level navigation links and dropdown panel descriptors. */
    items: {
      check: "Array",
      nullable: true,
      init: null,
      apply: "_rebuildMenu",
      event: "changeItems"
    },

    /** Accessible landmark name (`aria-label` on `<nav>`). */
    accessibleLabel: {
      check: "String",
      init: "Primary navigation",
      apply: "_applyAccessibleLabel"
    },

    /** Bar axis (`"horizontal"` or `"vertical"`). */
    orientation: {
      check: ["horizontal", "vertical"],
      init: "horizontal",
      apply: "_applyOrientation",
      event: "changeOrientation"
    },

    /** Open dropdown panels on hover on pointer-hover devices (click always pins/toggles). */
    hoverPreview: {
      check: "Boolean",
      init: true,
      event: "changeHoverPreview"
    }
  },

  members: {
    /** @type {ville.html.Element|null} @private */
    __listEl: null,

    /**
     * Returns semantic `<nav class="ville-nav-menu">` (`T2`).
     *
     * @returns {ville.html.Element}
     * @override
     */
    _createContentElement() {
      return new ville.html.Element("nav", null, {
        class: "ville-nav-menu",
        "aria-label": "Primary navigation"
      });
    },

    /**
     * Mark the link matching `href` as the current page (`aria-current="page"`).
     *
     * @param {string} href Target route href.
     * @returns {this}
     */
    setCurrentHref(href) {
      const items = this.getItems();
      if (!Array.isArray(items)) return this;
      const mark = (list) =>
        list.map((it) => {
          const next = Object.assign({}, it, { current: it.href === href });
          if (Array.isArray(it.children)) {
            next.children = mark(it.children);
          }
          return next;
        });
      this.setItems(mark(items));
      return this;
    },

    _applyAccessibleLabel(value) {
      this._setAttribute("aria-label", value || "Primary navigation");
    },

    _applyOrientation(value) {
      this._setAttribute("data-orientation", value || "horizontal");
    },

    _rebuildMenu(items) {
      if (!this.__listEl) return;
      this.__listEl.removeAll();
      if (!Array.isArray(items)) return;

      for (const item of items) {
        if (!item || typeof item !== "object") continue;

        const hasChildren = Array.isArray(item.children) && item.children.length > 0;
        const li = new ville.html.Element("li", null, {
          class: hasChildren ? "ville-nav-menu-item ville-nav-menu-dropdown" : "ville-nav-menu-item"
        });

        if (!hasChildren) {
          const aAttrs = {
            class: "ville-nav-menu-link",
            href: item.href || "#"
          };
          if (item.current) aAttrs["aria-current"] = "page";
          const link = new ville.html.Element("a", null, aAttrs);
          if (item.icon && ville.ui.icon && ville.ui.icon.Default) {
            const ic = ville.ui.icon.Default.createElement(item.icon, { size: 15, useSprite: true });
            if (ic) link.add(ic);
          }
          link.add(new ville.html.Text(String(item.label || "")));
          link.addListener("click", (e) => {
            this.fireDataEvent("navigate", { item, href: item.href || "#", event: e });
          });
          li.add(link);
        } else {
          const panelId = `ville-nav-panel-${ville.ui.navigation.NavigationMenu.__nextId++}`;
          const trigger = new ville.html.Element("button", null, {
            type: "button",
            class: "ville-nav-menu-trigger",
            popovertarget: panelId,
            "aria-expanded": "false",
            "aria-controls": panelId
          });
          trigger.add(new ville.html.Text(String(item.label || "")));
          if (ville.ui.icon && ville.ui.icon.Default) {
            const chev = ville.ui.icon.Default.createElement("CHEVRON_DOWN", { size: 13, useSprite: true });
            if (chev) trigger.add(chev);
          }

          const cols = Math.max(1, Math.min(3, Number(item.columns) || 1));
          const panel = new ville.html.Element("div", null, {
            id: panelId,
            class: "ville-nav-menu-panel",
            popover: "auto",
            "data-columns": String(cols)
          });
          panel.setStyle("--ville-nav-cols", String(cols));

          const subList = new ville.html.Element("ul", null, {
            class: "ville-nav-menu-sublist"
          });

          for (const child of item.children) {
            if (!child || typeof child !== "object") continue;
            const subLi = new ville.html.Element("li", null, {
              class: "ville-nav-menu-subitem"
            });
            const subAttrs = {
              class: "ville-nav-menu-sublink",
              href: child.href || "#"
            };
            if (child.current) subAttrs["aria-current"] = "page";
            const subLink = new ville.html.Element("a", null, subAttrs);

            const titleSpan = new ville.html.Element("span", null, {
              class: "ville-nav-menu-sublink-title"
            });
            titleSpan.add(new ville.html.Text(String(child.label || "")));
            subLink.add(titleSpan);

            if (child.description) {
              const descSpan = new ville.html.Element("span", null, {
                class: "ville-nav-menu-sublink-desc"
              });
              descSpan.add(new ville.html.Text(String(child.description)));
              subLink.add(descSpan);
            }

            subLink.addListener("click", (e) => {
              const pDom = panel.getDomElement();
              if (pDom && typeof pDom.hidePopover === "function") {
                try {
                  pDom.hidePopover();
                } catch (_) {}
              }
              this.fireDataEvent("navigate", { item: child, href: child.href || "#", event: e });
            });
            subLi.add(subLink);
            subList.add(subLi);
          }

          panel.add(subList);

          let hoverPreviewed = false;
          panel.addListener("toggle", (e) => {
            const nativeEv = typeof e.getNativeEvent === "function" ? e.getNativeEvent() : e;
            const isOpen = Boolean(nativeEv && nativeEv.newState === "open");
            trigger.setAttribute("aria-expanded", isOpen ? "true" : "false");
            if (!isOpen) hoverPreviewed = false;
          });

          // Hover preview per Modern Web Guidance navbar specification
          li.addListener("pointerenter", (e) => {
            if (!this.getHoverPreview() || typeof window === "undefined") return;
            const nativeEv = typeof e.getNativeEvent === "function" ? e.getNativeEvent() : e;
            if (nativeEv && nativeEv.pointerType === "touch") return;
            if (typeof window.matchMedia === "function" && !window.matchMedia("(hover: hover)").matches) return;
            const pDom = panel.getDomElement();
            const tDom = trigger.getDomElement();
            if (pDom && typeof pDom.showPopover === "function" && !pDom.matches?.(":popover-open")) {
              hoverPreviewed = true;
              try {
                pDom.showPopover(tDom ? { source: tDom } : undefined);
              } catch (_) {
                try {
                  pDom.showPopover();
                } catch (_) {}
              }
            }
          });

          li.addListener("pointerleave", () => {
            if (!hoverPreviewed) return;
            const pDom = panel.getDomElement();
            if (pDom && typeof pDom.hidePopover === "function") {
              try {
                pDom.hidePopover();
              } catch (_) {}
            }
            hoverPreviewed = false;
          });

          trigger.addListener("click", (e) => {
            if (hoverPreviewed) {
              // Pin open instead of immediately toggling closed
              hoverPreviewed = false;
              if (typeof e.preventDefault === "function") e.preventDefault();
            }
          });

          li.add(trigger);
          li.add(panel);
        }

        this.__listEl.add(li);
      }

      ville.ui.core.Widget.scheduleFlush();
    }
  },

  destruct() {
    this.__listEl = null;
  }
});

  }
  return globalThis.ville?.ui?.navigation?.NavigationMenu;
})();
export default NavigationMenu;
