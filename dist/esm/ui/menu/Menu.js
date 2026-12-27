import { ville, qx } from "../../kernel.js";
import __dep_0 from "../core/AbstractButton.js";
import __dep_1 from "../core/Box.js";
import __dep_2 from "../core/Divider.js";

export const Menu = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0, __dep_1, __dep_2);
  if (!globalThis.ville?.ui?.menu?.Menu) {
/**
 * Mode 3 Menu widget (`ville.ui.menu.Menu`) backed by the native HTML Popover API
 * (`popover="auto"`).
 *
 * Eliminates `qx.ui.menu.Manager`, `MPlacement`, `Blocker`, and `MenuSlideBar` in favor
 * of top-layer popover promotion, native light-dismiss, CSS `:hover` / `:focus`,
 * nested submenu coordination (hover-intent + `ArrowRight`/`ArrowLeft` keyboard nav),
 * and CSS overflow scrolling.
 *
 * @external(ville/ville-menu.css)
 */
ville.Class.define("ville.ui.menu.Menu", {
  extend: ville.ui.core.Box,

  construct() {
    this.base(arguments);

    const app = ville.core.Init.getApplication();
    const root = app && typeof app.getRoot === "function" ? app.getRoot() : null;
    if (root && typeof root.add === "function") {
      root.add(this);
    }

    this.setAriaRole("menu");

    const contentEl = this.getContentElement();
    contentEl.setAttribute("id", "menu-" + this.toHashCode());
    contentEl.setAttribute("popover", "auto");

    contentEl.addListener("toggle", this._onPopoverToggle, this);
    contentEl.addListener("pointerover", this._onPointerOver, this);
    contentEl.addListener("keydown", this._onKeyDown, this);
  },

  events: {
    /**
     * Fired when the native popover `toggle` event transitions between `"open"` and `"closed"`.
     * Data payload: `{ newState: "open"|"closed", oldState: "open"|"closed", open: boolean }`.
     */
    toggle: "ville.event.type.Data"
  },

  properties: {
    /**
     * Appearance selector ID resolved against the active theme (defaults to `"menu"`).
     */
    appearance: {
      refine: true,
      init: "menu"
    },

    /**
     * Whether the menu popover is currently open in the browser's top layer.
     */
    open: {
      check: "Boolean",
      init: false,
      apply: "_applyOpen",
      event: "changeOpen"
    },

    /**
     * The currently keyboard-selected menu button (hover highlighting is handled natively via CSS `:hover`).
     */
    selectedButton: {
      check: "ville.ui.core.AbstractButton",
      nullable: true,
      apply: "_applySelectedButton",
      event: "changeSelectedButton"
    },

    /**
     * The menu button whose submenu is currently open.
     */
    openedButton: {
      check: "ville.ui.core.AbstractButton",
      nullable: true,
      apply: "_applyOpenedButton",
      event: "changeOpenedButton"
    },

    /**
     * Button widget that opened this menu (`ville.ui.form.MenuButton` or `ville.ui.menu.Button`).
     */
    opener: {
      check: "ville.ui.core.AbstractButton",
      nullable: true,
      apply: "_applyOpener",
      event: "changeOpener"
    }
  },

  members: {
    /** @type {number|null} @private */
    __hoverOpenTimer: null,

    /** @type {number|null} @private */
    __hoverCloseTimer: null,

    /*
    ---------------------------------------------------------------------------
      PUBLIC API
    ---------------------------------------------------------------------------
    */

    /**
     * Opens the menu popover in the browser top layer.
     *
     * @this {ville.ui.menu.Menu}
     */
    open() {
      this.setOpen(true);
    },

    /**
     * Closes the menu popover.
     *
     * @this {ville.ui.menu.Menu}
     */
    close() {
      this.setOpen(false);
    },

    /**
     * Opens the menu as a context menu at the pointer's viewport coordinates
     * using CSS custom properties (`--menu-x`, `--menu-y`).
     *
     * @this {ville.ui.menu.Menu}
     * @param {Object|MouseEvent} e Pointer wrapper or native `contextmenu` event.
     */
    openAtPointer(e) {
      const x = typeof e.getDocumentLeft === "function" ? e.getDocumentLeft() : e.clientX;
      const y = typeof e.getDocumentTop === "function" ? e.getDocumentTop() : e.clientY;
      this.openAtPoint({ left: x, top: y });
    },

    /**
     * Opens the menu at explicit `{ left, top }` viewport coordinates.
     *
     * @this {ville.ui.menu.Menu}
     * @param {{ left: number, top: number }} point Viewport coordinates.
     */
    openAtPoint(point) {
      const contentEl = this.getContentElement();
      contentEl.setStyle("--menu-x", `${point.left}px`);
      contentEl.setStyle("--menu-y", `${point.top}px`);
      this.addState("contextmenu");
      this.setOpen(true);
    },

    /**
     * Appends a Mode 3 `ville.ui.core.Divider` separator to the menu.
     *
     * @this {ville.ui.menu.Menu}
     * @returns {ville.ui.core.Divider} The added divider widget.
     */
    addSeparator() {
      const separator = new ville.ui.core.Divider();
      separator.setAppearance("menu-separator");
      this.add(separator);
      return separator;
    },

    /**
     * Returns all enabled `AbstractButton` items inside this menu.
     *
     * @this {ville.ui.menu.Menu}
     * @returns {ville.ui.core.AbstractButton[]} Selectable menu buttons.
     */
    getSelectables() {
      const result = [];
      const children = this.getChildren();

      for (let i = 0; i < children.length; i++) {
        const child = children[i];
        if (child instanceof ville.ui.core.AbstractButton && child.isEnabled()) {
          result.push(child);
        }
      }

      return result;
    },

    /**
     * Returns the enclosing parent `ville.ui.menu.Menu` if this menu is a submenu,
     * or `null` if it is a root menu.
     *
     * @this {ville.ui.menu.Menu}
     * @returns {ville.ui.menu.Menu|null} Enclosing parent menu or `null`.
     */
    getParentMenu() {
      let widget = /** @type {ville.ui.core.Widget|null} */ (this.getOpener());
      if (!widget) {
        return null;
      }

      while (widget && !(widget instanceof ville.ui.menu.Menu)) {
        widget = widget.getParent();
      }
      return /** @type {ville.ui.menu.Menu|null} */ (widget);
    },

    /**
     * Cancels any pending hover-intent open/close timers on this menu
     * (and propagates upward so moving diagonally into a submenu keeps parents open).
     *
     * @protected
     */
    _cancelHoverTimers() {
      if (this.__hoverOpenTimer !== null) {
        clearTimeout(this.__hoverOpenTimer);
        this.__hoverOpenTimer = null;
      }
      if (this.__hoverCloseTimer !== null) {
        clearTimeout(this.__hoverCloseTimer);
        this.__hoverCloseTimer = null;
      }
    },

    /**
     * Focuses the first selectable item in this menu (used on keyboard submenu open).
     *
     * @protected
     */
    focusFirstItem() {
      const items = this.getSelectables();
      if (items.length > 0) {
        this.setSelectedButton(items[0]);
        const dom = items[0]._ensureDomElement?.();
        if (dom && typeof dom.focus === "function") {
          dom.focus();
        }
      }
    },

    /*
    ---------------------------------------------------------------------------
      POPOVER SYNCHRONIZATION & PROPERTY APPLIERS
    ---------------------------------------------------------------------------
    */

    /**
     * Synchronizes native `ToggleEvent` state changes (`newState === "open"`)
     * back into the `open` property and parent menu state.
     *
     * @this {ville.ui.menu.Menu}
     * @param {Object} e Native `toggle` event wrapper.
     * @protected
     */
    _onPopoverToggle(e) {
      const nativeEvent = /** @type {ToggleEvent} */ (
        e && typeof e.getNativeEvent === "function" ? e.getNativeEvent() : e
      );
      const newState = nativeEvent.newState;
      const oldState = nativeEvent.oldState;
      const isOpen = newState === "open";

      if (this.getOpen() !== isOpen) {
        this.setOpen(isOpen);
      }

      const parentMenu = this.getParentMenu();
      if (isOpen) {
        if (parentMenu) {
          parentMenu._cancelHoverTimers();
          if (parentMenu.getOpenedButton() !== this.getOpener()) {
            parentMenu.setOpenedButton(this.getOpener());
          }
        }
      } else {
        this._cancelHoverTimers();
        if (parentMenu && parentMenu.getOpenedButton() === this.getOpener()) {
          parentMenu.resetOpenedButton();
        }
        this.resetOpenedButton();
        this.resetSelectedButton();
      }

      this.fireDataEvent("toggle", {
        newState,
        oldState,
        open: isOpen
      });
    },

    /**
     * Ensures nested submenu popovers are DOM descendants of their parent menu
     * popover so native `popover="auto"` ancestry never light-dismisses the parent,
     * and applies a viewport-clamped fallback position if CSS Anchor Positioning
     * is unavailable.
     *
     * @param {HTMLElement} domEl
     * @private
     */
    __prepareSubmenuDom(domEl) {
      const parentMenu = this.getParentMenu();
      if (!parentMenu) {
        return;
      }

      const parentDom = parentMenu._ensureDomElement?.();
      if (parentDom && parentDom.isConnected && domEl.parentNode !== parentDom) {
        parentDom.appendChild(domEl);
      }

      // Viewport fallback when CSS Anchor Positioning (`position-area`) is not supported
      const supportsAnchor =
        typeof CSS !== "undefined" &&
        typeof CSS.supports === "function" &&
        CSS.supports("position-area", "inline-end span-block-end");

      if (!supportsAnchor) {
        const opener = this.getOpener();
        const openerDom = opener?._ensureDomElement?.();
        if (openerDom && typeof openerDom.getBoundingClientRect === "function") {
          const rect = openerDom.getBoundingClientRect();
          const vw = typeof window !== "undefined" ? window.innerWidth : 1280;
          const vh = typeof window !== "undefined" ? window.innerHeight : 800;
          const estWidth = 210;
          const left =
            rect.right + 4 + estWidth <= vw
              ? rect.right + 4
              : Math.max(8, rect.left - estWidth - 4);
          const top = Math.min(Math.max(8, rect.top), Math.max(8, vh - 240));
          domEl.style.left = `${Math.round(left)}px`;
          domEl.style.top = `${Math.round(top)}px`;
        }
      }
    },

    /**
     * Property apply handler for `open`. Calls `showPopover({ source })` / `hidePopover()`
     * only when out of sync with `:popover-open`.
     *
     * @this {ville.ui.menu.Menu}
     * @param {boolean} value Whether the menu should be open.
     * @protected
     */
    _applyOpen(value) {
      if (value) {
        this.addState("open");
      } else {
        this.removeState("open");
        this._cancelHoverTimers();
      }

      const domEl = this._ensureDomElement();
      if (!domEl || !domEl.isConnected) {
        return;
      }

      const isCurrentlyOpen = domEl.matches(":popover-open");
      if (value && !isCurrentlyOpen) {
        this.__prepareSubmenuDom(domEl);
        const opener = this.getOpener();
        const openerDom = opener?._ensureDomElement?.();
        if (openerDom && openerDom.isConnected) {
          try {
            domEl.showPopover({ source: openerDom });
          } catch (_) {
            domEl.showPopover();
          }
        } else {
          domEl.showPopover();
        }
      } else if (!value && isCurrentlyOpen) {
        domEl.hidePopover();
      }
    },

    /**
     * Property apply handler for `selectedButton`.
     *
     * @this {ville.ui.menu.Menu}
     * @param {ville.ui.core.AbstractButton|null} value Newly selected item.
     * @param {ville.ui.core.AbstractButton|null} old Previously selected item.
     * @protected
     */
    _applySelectedButton(value, old) {
      if (old) {
        old.removeState("selected");
        old.setAttribute("data-selected", null);
      }
      if (value) {
        value.addState("selected");
        value.setAttribute("data-selected", "true");
      }

      const opener = this.__getRootOpener();
      const contentEl = opener
        ? opener.getContentElement()
        : this.getContentElement();
      if (!contentEl) {
        return;
      }

      const valueContentEl = value ? value.getContentElement() : null;
      const itemId = valueContentEl ? valueContentEl.getAttribute("id") : null;
      if (itemId) {
        contentEl.setAttribute("aria-activedescendant", itemId);
      } else {
        contentEl.removeAttribute("aria-activedescendant");
      }
    },

    /**
     * Property apply handler for `openedButton`.
     *
     * @this {ville.ui.menu.Menu}
     * @param {ville.ui.core.AbstractButton|null} value Menu button whose submenu is opening.
     * @param {ville.ui.core.AbstractButton|null} old Previous menu button whose submenu was open.
     * @protected
     */
    _applyOpenedButton(value, old) {
      if (old) {
        old.removeState("open");
        old.setAttribute("data-open", null);
        if (typeof old.getMenu === "function" && old.getMenu()) {
          old.getMenu().close();
        }
      }
      if (value) {
        value.addState("open");
        value.setAttribute("data-open", "true");
        if (typeof value.getMenu === "function" && value.getMenu()) {
          value.getMenu().open();
        }
      }
    },

    /**
     * Property apply handler for `opener`. Links `aria-labelledby` to the opener's `id`
     * and binds an explicit CSS Anchor Positioning `--menu-anchor` / `--ville-anchor`
     * so the menu stays anchored to its opener throughout entry and exit transitions.
     *
     * @this {ville.ui.menu.Menu}
     * @param {ville.ui.core.AbstractButton|null} value Opener button.
     * @protected
     */
    _applyOpener(value) {
      const contentEl = this.getContentElement();
      if (!contentEl) {
        return;
      }

      if (value && value.getContentElement()) {
        const openerEl = value.getContentElement();
        let openerId = openerEl.getAttribute("id");
        if (!openerId) {
          openerId = "menu-opener-" + value.toHashCode();
          openerEl.setAttribute("id", openerId);
        }
        contentEl.setAttribute("aria-labelledby", openerId);

        const anchorIdent = `--ville-menu-anchor-${value.toHashCode()}`;
        openerEl.setStyle("anchor-name", anchorIdent);
        contentEl.setStyle("position-anchor", anchorIdent);
        contentEl.setStyle("--ville-anchor", anchorIdent);
        contentEl.setStyle("--menu-anchor", anchorIdent);
      } else {
        contentEl.removeAttribute("aria-labelledby");
      }
    },

    /*
    ---------------------------------------------------------------------------
      SUBMENU COORDINATION & KEYBOARD NAVIGATION
    ---------------------------------------------------------------------------
    */

    /**
     * Resolves a direct child `AbstractButton` widget from a native DOM event target.
     *
     * @param {EventTarget|null} domTarget
     * @returns {ville.ui.core.AbstractButton|null}
     * @private
     */
    __resolveMenuItem(domTarget) {
      if (!domTarget || typeof /** @type {HTMLElement} */ (domTarget).closest !== "function") {
        return null;
      }
      const selfDom = this._ensureDomElement?.();
      const closestMenu = /** @type {HTMLElement} */ (domTarget).closest("[role='menu']");
      if (selfDom && closestMenu && closestMenu !== selfDom) {
        return null;
      }

      const itemEl = /** @type {HTMLElement} */ (domTarget).closest(
        "[role='menuitem'], [role='menuitemcheckbox'], [role='menuitemradio']"
      );
      if (!itemEl) {
        return null;
      }

      const itemId = itemEl.getAttribute("id");
      const children = this.getChildren();
      for (let i = 0; i < children.length; i++) {
        const child = children[i];
        if (!(child instanceof ville.ui.core.AbstractButton)) {
          continue;
        }
        const childDom = child._ensureDomElement?.();
        if (
          childDom === itemEl ||
          (itemId && child.getContentElement()?.getAttribute("id") === itemId)
        ) {
          return child;
        }
      }
      return null;
    },

    /**
     * Coordinates opening/closing nested submenus when hovering over menu items,
     * with brief hover-intent delays so diagonal pointer movement into a submenu
     * feels smooth and never flickers.
     *
     * @this {ville.ui.menu.Menu}
     * @param {Object} e Pointerover event wrapper.
     * @protected
     */
    _onPointerOver(e) {
      // Entering a submenu cancels any pending close timer on its ancestor chain
      let ancestor = this.getParentMenu();
      while (ancestor) {
        ancestor._cancelHoverTimers();
        ancestor = ancestor.getParentMenu();
      }

      const nativeEvt = e && typeof e.getNativeEvent === "function" ? e.getNativeEvent() : e;
      const domTarget = nativeEvt?.target || (typeof e?.getTarget === "function" ? e.getTarget() : null);

      let target =
        domTarget instanceof ville.ui.core.AbstractButton
          ? domTarget
          : this.__resolveMenuItem(domTarget);

      if (!target || !target.isEnabled()) {
        return;
      }

      const subMenu =
        typeof target.getMenu === "function" ? target.getMenu() : null;

      if (subMenu) {
        this._cancelHoverTimers();
        if (this.getOpenedButton() !== target) {
          const delay = this.getOpenedButton() ? 60 : 85;
          this.__hoverOpenTimer = setTimeout(() => {
            this.__hoverOpenTimer = null;
            if (!this.isDisposed() && this.getOpen()) {
              this.setOpenedButton(target);
            }
          }, delay);
        }
      } else if (this.getOpenedButton()) {
        if (this.__hoverOpenTimer !== null) {
          clearTimeout(this.__hoverOpenTimer);
          this.__hoverOpenTimer = null;
        }
        if (this.__hoverCloseTimer === null) {
          this.__hoverCloseTimer = setTimeout(() => {
            this.__hoverCloseTimer = null;
            if (!this.isDisposed() && this.getOpen()) {
              this.resetOpenedButton();
            }
          }, 140);
        }
      }
    },

    /**
     * WAI-ARIA keyboard navigation (`ArrowDown`, `ArrowUp`, `Home`, `End`,
     * `ArrowRight` to open submenu, `ArrowLeft` / `Escape` to close submenu).
     *
     * @this {ville.ui.menu.Menu}
     * @param {Object} e Keydown event wrapper.
     * @protected
     */
    _onKeyDown(e) {
      const nativeEvt = e && typeof e.getNativeEvent === "function" ? e.getNativeEvent() : e;
      const selfDom = this._ensureDomElement?.();
      const domTarget = nativeEvt?.target;
      const closestMenu =
        domTarget && typeof domTarget.closest === "function"
          ? domTarget.closest("[role='menu']")
          : null;
      if (selfDom && closestMenu && closestMenu !== selfDom) {
        return;
      }

      const key = typeof e.getKey === "function" ? e.getKey() : nativeEvt?.key;
      const items = this.getSelectables();
      if (items.length === 0) {
        return;
      }

      const currentItem =
        this.__resolveMenuItem(domTarget) || this.getSelectedButton();
      const curIdx = currentItem ? items.indexOf(currentItem) : -1;

      const prevent = () => {
        if (typeof e.preventDefault === "function") e.preventDefault();
        else if (nativeEvt?.preventDefault) nativeEvt.preventDefault();
        if (typeof e.stopPropagation === "function") e.stopPropagation();
        else if (nativeEvt?.stopPropagation) nativeEvt.stopPropagation();
      };

      const focusItem = (item) => {
        if (!item) return;
        this.setSelectedButton(item);
        const dom = item._ensureDomElement?.();
        if (dom && typeof dom.focus === "function") {
          dom.focus();
        }
      };

      if (key === "ArrowDown") {
        prevent();
        focusItem(items[(curIdx + 1) % items.length]);
      } else if (key === "ArrowUp") {
        prevent();
        focusItem(items[(curIdx - 1 + items.length) % items.length]);
      } else if (key === "Home") {
        prevent();
        focusItem(items[0]);
      } else if (key === "End") {
        prevent();
        focusItem(items[items.length - 1]);
      } else if (key === "ArrowRight") {
        const subMenu =
          currentItem && typeof currentItem.getMenu === "function"
            ? currentItem.getMenu()
            : null;
        if (subMenu) {
          prevent();
          this._cancelHoverTimers();
          this.setOpenedButton(currentItem);
          queueMicrotask(() => subMenu.focusFirstItem());
        }
      } else if (key === "ArrowLeft") {
        const parentMenu = this.getParentMenu();
        if (parentMenu) {
          prevent();
          const opener = this.getOpener();
          parentMenu.resetOpenedButton();
          const openerDom = opener?._ensureDomElement?.();
          if (openerDom && typeof openerDom.focus === "function") {
            openerDom.focus();
          }
        }
      } else if (key === "Escape") {
        prevent();
        const opener = this.getOpener();
        const parentMenu = this.getParentMenu();
        if (parentMenu) {
          parentMenu.resetOpenedButton();
        } else {
          this.close();
        }
        const openerDom = opener?._ensureDomElement?.();
        if (openerDom && typeof openerDom.focus === "function") {
          openerDom.focus();
        }
      }
    },

    /**
     * Walks up the parent menu chain to find the root opener button.
     *
     * @this {ville.ui.menu.Menu}
     * @returns {ville.ui.core.AbstractButton|null} Root opener widget.
     * @private
     */
    __getRootOpener() {
      let parentMenu = this.getParentMenu();
      if (!parentMenu) {
        return this.getOpener();
      }
      let opener = null;
      while (parentMenu) {
        opener = parentMenu.getOpener();
        parentMenu = parentMenu.getParentMenu();
      }
      return opener;
    }
  },

  destruct() {
    this._cancelHoverTimers();
    const contentEl = this.getContentElement();
    if (contentEl) {
      contentEl.removeListener("toggle", this._onPopoverToggle, this);
      contentEl.removeListener("pointerover", this._onPointerOver, this);
      contentEl.removeListener("keydown", this._onKeyDown, this);
    }
  }
});

  }
  return globalThis.ville?.ui?.menu?.Menu;
})();
export default Menu;
