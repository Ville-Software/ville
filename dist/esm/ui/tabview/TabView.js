import { ville, qx } from "../../kernel.js";
import __dep_0 from "../core/Box.js";
import __dep_1 from "../core/ISingleSelection.js";
import __dep_2 from "../core/MContentPadding.js";
import __dep_3 from "../core/MScrollShadow.js";
import __dep_4 from "../core/Widget.js";
import __dep_5 from "../form/Button.js";
import __dep_6 from "../form/RadioGroup.js";
import __dep_7 from "../icon/Default.js";
import __dep_8 from "../layout/Grow.js";
import __dep_9 from "../layout/HBox.js";
import __dep_10 from "../layout/VBox.js";
import __dep_11 from "../menu/Button.js";
import __dep_12 from "../menu/Menu.js";
import __dep_13 from "./Page.js";
import __dep_14 from "../theme/manager/Meta.js";

export const TabView = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0, __dep_1, __dep_2, __dep_3, __dep_4, __dep_5, __dep_6, __dep_7, __dep_8, __dep_9, __dep_10, __dep_11, __dep_12, __dep_13, __dep_14);
  if (!globalThis.ville?.ui?.tabview?.TabView) {
/**
 * A TabView is a multi-page view where only one page is visible at a time,
 * switchable via the tab buttons in the tab bar.
 *
 * Baseline 2025 & Ville UI `ville` Theme Enhancements:
 * - Semantic ARIA tablist (`role="tablist"`), tab (`role="tab"`), and tabpanel (`role="tabpanel"`).
 * - Variants:
 *   - `"default"` / `"primary"`: Hero UI primary rounded pill track container with elevated
 *     sliding pill indicator (horizontal & vertical).
 *   - `"secondary"` / `"outline"`: Hero UI secondary continuous subtle track line
 *     (bottom in horizontal, left in vertical) with sliding `2px` accent bar indicator.
 *   - `"pills"`: Cross-theme Mantine pills alias.
 * - `animateSelection` property (`true` by default): Smoothly animates the active tab pill or
 *   indicator bar from the previous tab button's geometry to the newly selected tab button
 *   using a FLIP CSS transform / Web Animations API transition, and can be turned off via
 *   `setAnimateSelection(false)`.
 * - Overflow `ScrollShadow` + Prev/Next Scroll Buttons: Automatically detects when the tab bar
 *   overflows (`scrollWidth > clientWidth` or `scrollHeight > clientHeight`), applies
 *   `data-scroll-shadow="left|right|both|top|bottom"` edge gradient masks, and displays
 *   `<` / `>` (or `^` / `v` for vertical) scroll buttons.
 *
 * @childControl bar {ville.ui.core.Box} Tab bar container (`role="tablist"`) holding tab buttons
 * @childControl pane {ville.ui.core.Box} Container holding the tab pages
 * @ignore(ResizeObserver)
 */
ville.Class.define("ville.ui.tabview.TabView", {
  extend: ville.ui.core.Box,
  implement: [ville.ui.core.ISingleSelection],
  include: [ville.ui.core.MContentPadding, ville.ui.core.MScrollShadow],

  /**
   * @param barPosition {String?"top"} Initial bar position (`"top"`, `"bottom"`, `"left"`, `"right"`)
   * @param variant {String?"default"} Initial tab variant (`"default"`, `"primary"`, `"secondary"`, `"outline"`, `"pills"`)
   */
  construct(barPosition, variant) {
    this.base(arguments);

    this.__barPositionToState = {
      top: "barTop",
      right: "barRight",
      bottom: "barBottom",
      left: "barLeft"
    };

    this._createChildControl("bar");
    this._createChildControl("pane");

    const manager = (this.__radioGroup = new ville.ui.form.RadioGroup());
    manager.setWrap(false);
    manager.addListener("changeSelection", this._onChangeSelection, this);

    if (barPosition != null) {
      this.setBarPosition(barPosition);
    } else {
      this.initBarPosition();
    }

    if (variant != null) {
      this.setVariant(variant);
    } else {
      this.initVariant();
    }

    this.initAnimateSelection();
    this.initOverflowMode();
    this._setupResponsiveMediaQuery();
    this._setupVendorThemeListener();

    this.addListener("keydown", this._onKeyDown, this);
    this.addListener("appear", () => {
      this._setupOverflowObserver();
      this._updateOverflowState();
    });
  },

  events: {
    /** Fires after the selection was modified. Data: `{ville.ui.tabview.Page[]}` */
    changeSelection: "ville.event.type.Data"
  },

  properties: {
    appearance: {
      refine: true,
      init: "tabview"
    },

    /**
     * This property defines on which side of the TabView the tab bar should be positioned.
     */
    barPosition: {
      check: ["left", "right", "top", "bottom"],
      init: "top",
      apply: "_applyBarPosition"
    },

    /**
     * When `true` (default), a vertical TabView (`barPosition: "left" | "right"`)
     * automatically switches to a horizontal top tab bar above the panes when the
     * viewport width is narrow (`<= 768px`).
     */
    responsiveVertical: {
      check: "Boolean",
      init: true,
      apply: "_applyResponsiveVertical"
    },

    /**
     * Visual variant of the TabView tab buttons (`"default"`, `"primary"`, `"secondary"`, `"outline"`, `"pills"`),
     * supporting both horizontal (`top`/`bottom`) and vertical (`left`/`right`) orientations.
     */
    variant: {
      check: ["default", "primary", "secondary", "outline", "pills"],
      init: "default",
      themeable: true,
      apply: "_applyVariant",
      event: "changeVariant"
    },

    /**
     * Whether selecting a tab smoothly animates the active pill or underline indicator
     * from the previously selected tab button to the new tab button (`true` by default).
     */
    animateSelection: {
      check: "Boolean",
      init: true,
      apply: "_applyAnimateSelection",
      event: "changeAnimateSelection"
    },

    /**
     * Overflow strategy when tab buttons exceed the available tab bar size:
     * - `"auto"` (default): Uses `"menu"` (Fluent 2 `...` overflow menu with active-tab priority)
     *   when the active vendor theme is `"fluent"`, and `"scroll"` (ScrollShadow + `<`/`>` scroll
     *   buttons) for `ville`, `mantine`, `carbon`, `mui`, `obsidian`, and `shadcn`.
     * - `"scroll"`: Always use scrollable tab bar with ScrollShadow masks and prev/next buttons.
     * - `"menu"`: Always collapse overflowing tabs into a `...` overflow popover menu.
     */
    overflowMode: {
      check: ["auto", "scroll", "menu"],
      init: "auto",
      apply: "_applyOverflowMode"
    },

    /**
     * Whether tab switches should wrap in `document.startViewTransition()` when available.
     */
    useViewTransition: {
      check: "Boolean",
      init: false
    }
  },

  members: {
    __radioGroup: null,
    __barPositionToState: null,
    __selectedPage: null,
    __barShell: null,
    __btnScrollPrev: null,
    __btnScrollNext: null,
    __btnOverflowMenu: null,
    __overflowMenu: null,
    __overflowPages: null,
    __resizeObserver: null,
    __narrowMediaQuery: null,
    __onNarrowMediaChange: null,
    __isNarrowViewport: false,
    __vendorThemeListenerId: null,

    /**
     * Adds a Page to the TabView.
     *
     * @param page {ville.ui.tabview.Page} The page to be added
     */
    add(page) {
      this.addAt(page, null);
    },

    /**
     * Adds a Page to the TabView at the specified index.
     *
     * @param page {ville.ui.tabview.Page} The page to be added
     * @param index {Integer?null} Optional target index
     */
    addAt(page, index = null) {
      if (ville.core.Environment.get("ville.debug")) {
        if (!(page instanceof ville.ui.tabview.Page)) {
          throw new Error("Incompatible child for TabView: " + page);
        }
      }

      const bar = this.getChildControl("bar");
      const pane = this.getChildControl("pane");
      const button = page.getButton();

      if (index != null) {
        bar.addAt(button, index);
        pane.addAt(page, index);
      } else {
        bar.add(button);
        pane.add(page);
      }

      const currentSelection = this.__radioGroup.getSelection();
      if (currentSelection.length === 0) {
        this.__selectedPage = page;
        page.show();
      } else {
        page.setVisibility(
          page.isSearchableWhenHidden() ? "until-found" : "excluded"
        );
      }

      this.__radioGroup.add(button);
      const barPosState = this.__barPositionToState[this.getBarPosition()];
      page.addState(barPosState);
      button.addState(barPosState);
      button.addState("variant-" + this.getVariant());
      button.setAttribute("data-tab-variant", this.getVariant());

      page.addListener("close", this._onPageClose, this);
      queueMicrotask(() => this._updateOverflowState());
    },

    /**
     * Removes a Page from the TabView.
     *
     * @param page {ville.ui.tabview.Page} The page to be removed
     */
    remove(page) {
      const bar = this.getChildControl("bar");
      const pane = this.getChildControl("pane");
      const button = page.getButton();

      page.removeListener("close", this._onPageClose, this);

      this.__radioGroup.remove(button);
      bar.remove(button);
      pane.remove(page);

      if (this.__selectedPage === page) {
        const remaining = pane.getChildren();
        this.__selectedPage = remaining[0] || null;
        if (this.__selectedPage) {
          this.setSelection([this.__selectedPage]);
        }
      }

      const barPosState = this.__barPositionToState[this.getBarPosition()];
      page.removeState(barPosState);
      button.removeState(barPosState);
      queueMicrotask(() => this._updateOverflowState());
    },

    /**
     * Returns all TabView pages inside the pane.
     *
     * @return {ville.ui.tabview.Page[]}
     */
    getChildren() {
      return this.getChildControl("pane").getChildren();
    },

    _createChildControlImpl(id) {
      let control;

      switch (id) {
        case "bar": {
          this.__barShell = new ville.ui.core.Box("div");
          this.__barShell.addClass("ville-tabview-bar-shell");

          control = new ville.ui.core.Box(new ville.ui.layout.HBox(2));
          control.setAttribute("role", "tablist");
          control.setZIndex(10);
          control.getContentElement().addListener("scroll", () => {
            this._updateOverflowState();
          });

          this.__btnScrollPrev = new ville.ui.core.Box("button");
          this.__btnScrollPrev.addClass(
            "ville-tabview-scroll-btn ville-tabview-scroll-prev"
          );
          this.__btnScrollPrev.setAttribute("type", "button");
          this.__btnScrollPrev.setAttribute("aria-label", "Scroll tabs backward");
          this.__btnScrollPrev.setAttribute("tabindex", "-1");
          this.__btnScrollPrev.exclude();
          this.__btnScrollPrev.getContentElement().addListener("click", (e) => {
            if (e && typeof e.stopPropagation === "function") e.stopPropagation();
            this._scrollBarBy(-140);
          });

          this.__btnScrollNext = new ville.ui.core.Box("button");
          this.__btnScrollNext.addClass(
            "ville-tabview-scroll-btn ville-tabview-scroll-next"
          );
          this.__btnScrollNext.setAttribute("type", "button");
          this.__btnScrollNext.setAttribute("aria-label", "Scroll tabs forward");
          this.__btnScrollNext.setAttribute("tabindex", "-1");
          this.__btnScrollNext.exclude();
          this.__btnScrollNext.getContentElement().addListener("click", (e) => {
            if (e && typeof e.stopPropagation === "function") e.stopPropagation();
            this._scrollBarBy(140);
          });

          this.__overflowPages = [];
          this.__btnOverflowMenu = new ville.ui.form.Button();
          this.__btnOverflowMenu.setVariant("subtle");
          this.__btnOverflowMenu.addClass("ville-tabview-overflow-btn");
          this.__btnOverflowMenu.setAttribute("type", "button");
          this.__btnOverflowMenu.setAttribute("aria-label", "More tabs");
          this.__btnOverflowMenu.setAttribute("aria-haspopup", "menu");
          this.__btnOverflowMenu.setAttribute("aria-expanded", "false");
          this.__btnOverflowMenu.exclude();
          this._renderOverflowButtonIcon();
          this.__btnOverflowMenu.addListener("execute", () => {
            this._toggleOverflowMenu();
          });

          this.__barShell.add(
            this.__btnScrollPrev,
            control,
            this.__btnOverflowMenu,
            this.__btnScrollNext
          );
          this._addAt(this.__barShell, 0);
          break;
        }

        case "pane":
          control = new ville.ui.core.Box(new ville.ui.layout.Grow());
          control.setZIndex(5);
          this._addAt(control, 1, { flex: 1 });
          break;
      }

      return control || this.base(arguments, id);
    },

    _updateScrollButtonIcons(horizontal) {
      if (!this.__btnScrollPrev || !this.__btnScrollNext) return;
      const prevEl = this.__btnScrollPrev.getContentElement();
      const nextEl = this.__btnScrollNext.getContentElement();
      prevEl.removeAll();
      nextEl.removeAll();

      const prevSvg = ville.ui.icon.Default.createElement(
        horizontal ? "CHEVRON_LEFT" : "CHEVRON_UP",
        { size: 14 }
      );
      const nextSvg = ville.ui.icon.Default.createElement(
        horizontal ? "CHEVRON_RIGHT" : "CHEVRON_DOWN",
        { size: 14 }
      );
      if (prevSvg) prevEl.add(prevSvg);
      if (nextSvg) nextEl.add(nextSvg);
    },

    _scrollBarBy(delta) {
      const barDom = this.getChildControl("bar")
        .getContentElement()
        .getDomElement();
      if (!barDom) return;
      const effPos = this._getEffectiveBarPosition();
      const horizontal = effPos === "top" || effPos === "bottom";
      if (typeof barDom.scrollBy === "function") {
        barDom.scrollBy(
          horizontal
            ? { left: delta, behavior: "smooth" }
            : { top: delta, behavior: "smooth" }
        );
      } else if (horizontal) {
        barDom.scrollLeft += delta;
      } else {
        barDom.scrollTop += delta;
      }
      setTimeout(() => this._updateOverflowState(), 180);
    },

    _setupResponsiveMediaQuery() {
      if (
        typeof window === "undefined" ||
        typeof window.matchMedia !== "function"
      ) {
        return;
      }
      this.__narrowMediaQuery = window.matchMedia("(max-width: 768px)");
      this.__isNarrowViewport = Boolean(this.__narrowMediaQuery.matches);
      this.__onNarrowMediaChange = (e) => {
        const nextNarrow = Boolean(e && e.matches);
        if (this.__isNarrowViewport !== nextNarrow) {
          this.__isNarrowViewport = nextNarrow;
          const pos = this.getBarPosition();
          if (
            this.getResponsiveVertical() &&
            (pos === "left" || pos === "right")
          ) {
            this._applyBarPosition(pos, pos);
          }
        }
      };
      if (typeof this.__narrowMediaQuery.addEventListener === "function") {
        this.__narrowMediaQuery.addEventListener(
          "change",
          this.__onNarrowMediaChange
        );
      }
      const pos = this.getBarPosition();
      if (
        this.__isNarrowViewport &&
        this.getResponsiveVertical() &&
        (pos === "left" || pos === "right")
      ) {
        this._applyBarPosition(pos, pos);
      }
    },

    _applyResponsiveVertical() {
      const pos = this.getBarPosition();
      if (pos === "left" || pos === "right") {
        this._applyBarPosition(pos, pos);
      }
    },

    _getEffectiveBarPosition(rawPos) {
      const pos = rawPos || this.getBarPosition() || "top";
      if (
        this.__isNarrowViewport &&
        this.getResponsiveVertical() &&
        (pos === "left" || pos === "right")
      ) {
        return "top";
      }
      return pos;
    },

    _renderOverflowButtonIcon() {
      if (!this.__btnOverflowMenu) return;
      this.__btnOverflowMenu.setIcon("MORE_HORIZONTAL");
    },

    _setupVendorThemeListener() {
      const meta =
        ville.ui && ville.ui.theme && ville.ui.theme.manager && ville.ui.theme.manager.Meta
          ? ville.ui.theme.manager.Meta.getInstance()
          : null;
      if (!meta || typeof meta.addListener !== "function") {
        return;
      }
      this.__vendorThemeListenerId = meta.addListener(
        "changeVendorTheme",
        this._onVendorThemeChange,
        this
      );
    },

    _onVendorThemeChange() {
      if (this.__overflowMenu && this.__overflowMenu.getOpen()) {
        this.__overflowMenu.close();
      }
      queueMicrotask(() => this._updateOverflowState());
      if (typeof setTimeout === "function") {
        setTimeout(() => {
          if (!this.isDisposed()) {
            this._updateOverflowState();
          }
        }, 80);
      }
    },

    _applyOverflowMode() {
      queueMicrotask(() => this._updateOverflowState());
    },

    _getEffectiveOverflowMode() {
      const mode = this.getOverflowMode();
      if (mode !== "auto") {
        return mode;
      }
      const meta =
        ville.ui && ville.ui.theme && ville.ui.theme.manager && ville.ui.theme.manager.Meta
          ? ville.ui.theme.manager.Meta.getInstance()
          : null;
      const vendor =
        (meta && typeof meta.getVendorTheme === "function" && meta.getVendorTheme()) ||
        (typeof document !== "undefined" &&
          document.documentElement &&
          document.documentElement.getAttribute("data-ville-theme")) ||
        "ville";
      return vendor === "fluent" ? "menu" : "scroll";
    },

    _ensureOverflowMenu() {
      if (this.__overflowMenu) {
        return this.__overflowMenu;
      }
      const menu = new ville.ui.menu.Menu();
      menu.setOpener(this.__btnOverflowMenu);
      menu.addListener("toggle", (e) => {
        const data = e && typeof e.getData === "function" ? e.getData() : null;
        const isOpen = Boolean(data && data.open);
        if (this.__btnOverflowMenu) {
          this.__btnOverflowMenu.setAttribute(
            "aria-expanded",
            isOpen ? "true" : "false"
          );
          this.__btnOverflowMenu.setAttribute(
            "data-open",
            isOpen ? "true" : null
          );
        }
      });
      this.__overflowMenu = menu;
      return menu;
    },

    _toggleOverflowMenu() {
      if (!this.__overflowPages || this.__overflowPages.length === 0) {
        return;
      }
      const menu = this._ensureOverflowMenu();
      if (menu.getOpen()) {
        menu.close();
        return;
      }

      const prevItems = menu.removeAll();
      for (let i = 0; i < prevItems.length; i++) {
        if (prevItems[i] && typeof prevItems[i].dispose === "function") {
          prevItems[i].dispose();
        }
      }

      for (let i = 0; i < this.__overflowPages.length; i++) {
        const page = this.__overflowPages[i];
        const label = typeof page.getLabel === "function" ? page.getLabel() : "";
        const icon = typeof page.getIcon === "function" ? page.getIcon() : null;
        const item = new ville.ui.menu.Button(label, icon);
        if (typeof page.getEnabled === "function" && page.getEnabled() === false) {
          item.setEnabled(false);
        }
        item.addListener("execute", () => {
          menu.close();
          this.setSelection([page]);
          queueMicrotask(() => {
            const btn = page.getButton();
            if (btn && typeof btn.focus === "function") {
              btn.focus();
            }
          });
        });
        menu.add(item);
      }

      menu.open();
    },

    _clearOverflowMenuArtifacts() {
      const pages = this.getChildren();
      for (let i = 0; i < pages.length; i++) {
        const btn = pages[i].getButton();
        if (btn) {
          btn.setAttribute("data-overflow-hidden", null);
        }
      }
      this.__overflowPages = [];
      if (this.__btnOverflowMenu) {
        this.__btnOverflowMenu.exclude();
      }
      if (this.__overflowMenu && this.__overflowMenu.getOpen()) {
        this.__overflowMenu.close();
      }
    },

    _updateMenuOverflowState(horizontal) {
      const bar = this.getChildControl("bar");
      const barDom = bar ? bar.getContentElement().getDomElement() : null;
      const hostDom = this.getContentElement().getDomElement();
      const shellDom = this.__barShell
        ? this.__barShell.getContentElement().getDomElement()
        : null;
      if (!barDom || !this.__barShell) return;

      // Clear any stale scroll offset carried over from scroll-mode themes
      barDom.scrollLeft = 0;
      barDom.scrollTop = 0;
      bar.setAttribute("data-scroll-shadow", "none");
      this.__btnScrollPrev.exclude();
      this.__btnScrollNext.exclude();

      const pages = this.getChildren();
      if (pages.length === 0) {
        this._clearOverflowMenuArtifacts();
        this.__barShell.setAttribute("data-overflow", "false");
        return;
      }

      // Reveal all buttons synchronously before measuring natural dimensions (no paint occurs mid-tick)
      for (let i = 0; i < pages.length; i++) {
        const btn = pages[i].getButton();
        const btnDom = btn ? btn.getContentElement().getDomElement() : null;
        if (btn) btn.setAttribute("data-overflow-hidden", null);
        if (btnDom) btnDom.removeAttribute("data-overflow-hidden");
      }

      let gap = 2;
      if (typeof window !== "undefined" && typeof window.getComputedStyle === "function") {
        const cs = window.getComputedStyle(barDom);
        const parsed = parseFloat(horizontal ? cs.columnGap || cs.gap : cs.rowGap || cs.gap);
        if (!Number.isNaN(parsed) && parsed >= 0) {
          gap = parsed;
        }
      }
      const sizes = [];
      let totalSize = 0;
      for (let i = 0; i < pages.length; i++) {
        const btnDom = pages[i].getButton().getContentElement().getDomElement();
        const rect = btnDom ? btnDom.getBoundingClientRect() : null;
        const sz = rect ? (horizontal ? rect.width : rect.height) : 0;
        sizes.push(sz);
        totalSize += sz + (i > 0 ? gap : 0);
      }

      let available = 0;
      if (horizontal) {
        available = hostDom && hostDom.clientWidth > 0 ? hostDom.clientWidth : barDom.clientWidth;
      } else {
        // Vertical overflow only triggers when the vertical bar or shell has a constrained height
        if (barDom.clientHeight > 0 && barDom.scrollHeight > barDom.clientHeight + 2) {
          available = barDom.clientHeight;
        } else if (shellDom && shellDom.clientHeight > 0 && shellDom.scrollHeight > shellDom.clientHeight + 2) {
          available = shellDom.clientHeight;
        } else {
          available = totalSize;
        }
      }

      if (available <= 0 || totalSize <= available + 1) {
        this.__overflowPages = [];
        this.__barShell.setAttribute("data-overflow", "false");
        if (this.__btnOverflowMenu) this.__btnOverflowMenu.exclude();
        if (this.__overflowMenu && this.__overflowMenu.getOpen()) {
          this.__overflowMenu.close();
        }
        return;
      }

      // Fluent 2 priority: selected tab always stays visible (priority = 2),
      // remaining tabs fill available budget in natural order, rest go into `...` menu.
      const triggerReserve = horizontal ? 44 : 36;
      let budget = Math.max(0, available - triggerReserve);
      const visibleSet = new Set();
      const selectedIdx = this.__selectedPage ? pages.indexOf(this.__selectedPage) : -1;

      if (selectedIdx !== -1) {
        visibleSet.add(pages[selectedIdx]);
        budget -= sizes[selectedIdx];
      }

      for (let i = 0; i < pages.length; i++) {
        if (visibleSet.has(pages[i])) continue;
        const needed = sizes[i] + (visibleSet.size > 0 ? gap : 0);
        if (needed <= budget) {
          visibleSet.add(pages[i]);
          budget -= needed;
        }
      }

      this.__overflowPages = [];
      for (let i = 0; i < pages.length; i++) {
        const page = pages[i];
        const btn = page.getButton();
        const btnDom = btn ? btn.getContentElement().getDomElement() : null;
        if (visibleSet.has(page)) {
          if (btn) btn.setAttribute("data-overflow-hidden", null);
          if (btnDom) btnDom.removeAttribute("data-overflow-hidden");
        } else {
          if (btn) btn.setAttribute("data-overflow-hidden", "true");
          if (btnDom) btnDom.setAttribute("data-overflow-hidden", "true");
          this.__overflowPages.push(page);
        }
      }

      if (this.__overflowPages.length > 0) {
        this.__barShell.setAttribute("data-overflow", "true");
        if (this.__btnOverflowMenu) {
          this.__btnOverflowMenu.setAttribute(
            "aria-label",
            `${this.__overflowPages.length} more tabs`
          );
          this.__btnOverflowMenu.show();
        }
      } else {
        this.__barShell.setAttribute("data-overflow", "false");
        if (this.__btnOverflowMenu) this.__btnOverflowMenu.exclude();
      }
    },

    _setupOverflowObserver() {
      if (this.__resizeObserver || typeof ResizeObserver === "undefined") {
        return;
      }
      const barDom = this.getChildControl("bar")
        .getContentElement()
        .getDomElement();
      const hostDom = this.getContentElement().getDomElement();
      if (!barDom) return;
      this.__resizeObserver = new ResizeObserver(() => {
        this._updateOverflowState();
      });
      this.__resizeObserver.observe(barDom);
      if (hostDom && hostDom !== barDom) {
        this.__resizeObserver.observe(hostDom);
      }
    },

    /**
     * Evaluates tab bar overflow dimensions and updates either:
     * - Fluent 2 `...` overflow menu mode (`overflowMode="menu"` or `fluent` theme)
     * - ScrollShadow + `<` / `>` prev/next scroll buttons mode (all other themes)
     *
     * @protected
     */
    _updateOverflowState() {
      const bar = this.getChildControl("bar");
      const barDom = bar ? bar.getContentElement().getDomElement() : null;
      if (!barDom || !this.__barShell) return;

      const effPos = this._getEffectiveBarPosition();
      const horizontal = effPos === "top" || effPos === "bottom";
      const mode = this._getEffectiveOverflowMode();
      this.__barShell.setAttribute("data-overflow-mode", mode);

      if (mode === "menu") {
        this._updateMenuOverflowState(horizontal);
        return;
      }

      this._clearOverflowMenuArtifacts();

      if (horizontal) {
        const maxScroll = barDom.scrollWidth - barDom.clientWidth;
        if (maxScroll <= 2) {
          bar.setAttribute("data-scroll-shadow", "none");
          this.__barShell.setAttribute("data-overflow", "false");
          this.__btnScrollPrev.exclude();
          this.__btnScrollNext.exclude();
          return;
        }
        const canPrev = barDom.scrollLeft > 2;
        const canNext = barDom.scrollLeft < maxScroll - 2;
        const shadowState =
          canPrev && canNext
            ? "both"
            : canPrev
            ? "left"
            : canNext
            ? "right"
            : "none";
        bar.setAttribute("data-scroll-shadow", shadowState);
        this.__barShell.setAttribute("data-overflow", "true");
        canPrev ? this.__btnScrollPrev.show() : this.__btnScrollPrev.exclude();
        canNext ? this.__btnScrollNext.show() : this.__btnScrollNext.exclude();
      } else {
        const maxScroll = barDom.scrollHeight - barDom.clientHeight;
        if (maxScroll <= 2) {
          bar.setAttribute("data-scroll-shadow", "none");
          this.__barShell.setAttribute("data-overflow", "false");
          this.__btnScrollPrev.exclude();
          this.__btnScrollNext.exclude();
          return;
        }
        const canPrev = barDom.scrollTop > 2;
        const canNext = barDom.scrollTop < maxScroll - 2;
        const shadowState =
          canPrev && canNext
            ? "both-v"
            : canPrev
            ? "top"
            : canNext
            ? "bottom"
            : "none";
        bar.setAttribute("data-scroll-shadow", shadowState);
        this.__barShell.setAttribute("data-overflow", "true");
        canPrev ? this.__btnScrollPrev.show() : this.__btnScrollPrev.exclude();
        canNext ? this.__btnScrollNext.show() : this.__btnScrollNext.exclude();
      }
    },

    _getContentPaddingTarget() {
      return this.getChildControl("pane");
    },

    _applyBarPosition(value, old) {
      const bar = this.getChildControl("bar");
      const pane = this.getChildControl("pane");
      const effectiveValue = this._getEffectiveBarPosition(value);
      const horizontal =
        effectiveValue === "top" || effectiveValue === "bottom";

      bar.setAttribute(
        "aria-orientation",
        horizontal ? "horizontal" : "vertical"
      );
      this._setAttribute(
        "data-orientation",
        horizontal ? "horizontal" : "vertical"
      );
      this._setAttribute("data-bar-position", effectiveValue);
      if (this.__barShell) {
        this.__barShell.setAttribute(
          "data-orientation",
          horizontal ? "horizontal" : "vertical"
        );
      }
      this._updateScrollButtonIcons(horizontal);

      this._removeAll();

      const barContainer = this.__barShell || bar;

      if (horizontal) {
        this._setLayout(new ville.ui.layout.VBox(12));
        bar.setLayout(new ville.ui.layout.HBox(2));
        if (effectiveValue === "top") {
          this._add(barContainer);
          this._add(pane, { flex: 1 });
        } else {
          this._add(pane, { flex: 1 });
          this._add(barContainer);
        }
      } else {
        this._setLayout(new ville.ui.layout.HBox(28));
        bar.setLayout(new ville.ui.layout.VBox(2));
        if (effectiveValue === "left") {
          this._add(barContainer);
          this._add(pane, { flex: 1 });
        } else {
          this._add(pane, { flex: 1 });
          this._add(barContainer);
        }
      }

      const pages = pane.getChildren();
      for (const posKey of ["top", "right", "bottom", "left"]) {
        const st = this.__barPositionToState[posKey];
        this.removeState(st);
        bar.removeState(st);
        pane.removeState(st);
        for (let i = 0; i < pages.length; i++) {
          pages[i].removeState(st);
          pages[i].getButton().removeState(st);
        }
      }

      if (effectiveValue) {
        const newState = this.__barPositionToState[effectiveValue];
        this.addState(newState);
        bar.addState(newState);
        pane.addState(newState);
        for (let i = 0; i < pages.length; i++) {
          pages[i].addState(newState);
          pages[i].getButton().addState(newState);
        }
      }

      queueMicrotask(() => this._updateOverflowState());
    },

    _applyVariant(value, old) {
      this._syncModifierState("variant", value, old);
      const bar = this.getChildControl("bar");
      bar._syncModifierState("variant", value, old);
      this._setAttribute("data-tab-variant", value);
      bar.setAttribute("data-tab-variant", value);
      if (this.__barShell) {
        this.__barShell.setAttribute("data-tab-variant", value);
      }

      const pages = this.getChildren();
      for (let i = 0; i < pages.length; i++) {
        const btn = pages[i].getButton();
        if (btn) {
          btn._syncModifierState("variant", value, old);
          btn.setAttribute("data-tab-variant", value);
        }
      }
    },

    _applyAnimateSelection(value) {
      const flag = value ? "true" : "false";
      this._setAttribute("data-animate-selection", flag);
      const bar = this.getChildControl("bar", true);
      if (bar) {
        bar.setAttribute("data-animate-selection", flag);
      }
    },

    /**
     * Animates the active pill or underline indicator from `oldButton` to `newButton`
     * using FLIP delta CSS variables (`--tab-flip-dx`, `--tab-flip-dy`, `--tab-flip-sx`, `--tab-flip-sy`)
     * when `this.getAnimateSelection()` is `true`.
     *
     * @param {ville.ui.core.Widget|null} oldButton
     * @param {ville.ui.core.Widget|null} newButton
     * @protected
     */
    _animateTabIndicatorTransition(oldButton, newButton) {
      if (
        !this.getAnimateSelection() ||
        !oldButton ||
        !newButton ||
        oldButton === newButton ||
        ville.ui.core.Widget.prefersReducedMotion()
      ) {
        return;
      }

      const oldDom = oldButton.getContentElement().getDomElement();
      const newDom = newButton.getContentElement().getDomElement();
      if (!oldDom || !newDom) return;

      const oldRect = oldDom.getBoundingClientRect();
      const newRect = newDom.getBoundingClientRect();
      if (!oldRect.width || !newRect.width) return;

      const dx = oldRect.left - newRect.left;
      const dy = oldRect.top - newRect.top;
      const sx = oldRect.width / newRect.width;
      const sy = oldRect.height / newRect.height;

      newDom.style.setProperty("--tab-flip-dx", `${dx}px`);
      newDom.style.setProperty("--tab-flip-dy", `${dy}px`);
      newDom.style.setProperty("--tab-flip-sx", `${sx.toFixed(3)}`);
      newDom.style.setProperty("--tab-flip-sy", `${sy.toFixed(3)}`);
      newDom.removeAttribute("data-flip-active");

      // Trigger reflow so the CSS pseudo-element indicator starts at the old button's position
      void newDom.offsetWidth;
      newDom.setAttribute("data-flip-active", "true");
    },

    _onChangeSelection(e) {
      const pane = this.getChildControl("pane");
      const button = e.getData()[0];
      const oldButton = e.getOldData()[0];
      const newPage = button ? button.getUserData("page") : null;
      const oldPage = oldButton ? oldButton.getUserData("page") : this.__selectedPage;

      this._animateTabIndicatorTransition(oldButton, button);

      // Ensure newly selected button scrolls smoothly into view in scroll overflow mode
      if (button && this._getEffectiveOverflowMode() !== "menu") {
        const btnDom = button.getContentElement().getDomElement();
        if (btnDom && typeof btnDom.scrollIntoView === "function") {
          btnDom.scrollIntoView({
            block: "nearest",
            inline: "nearest",
            behavior: this.getAnimateSelection() ? "smooth" : "instant"
          });
        }
      }

      const applySwitch = () => {
        const pages = pane.getChildren();
        for (let i = 0; i < pages.length; i++) {
          const p = pages[i];
          if (p === newPage) {
            p.show();
          } else {
            p.setVisibility(
              p.isSearchableWhenHidden() ? "until-found" : "excluded"
            );
          }
        }
        this.__selectedPage = newPage;
      };

      if (
        this.isUseViewTransition() &&
        typeof document !== "undefined" &&
        typeof document.startViewTransition === "function" &&
        this.isSeeable()
      ) {
        document.startViewTransition(() => {
          applySwitch();
        });
      } else {
        applySwitch();
      }

      const value = newPage ? [newPage] : [];
      const old = oldPage && oldPage !== newPage ? [oldPage] : [];
      this.fireDataEvent("changeSelection", value, old);
      queueMicrotask(() => this._updateOverflowState());
    },

    _onKeyDown(e) {
      const key = typeof e.getKey === "function" ? e.getKey() : e.key;
      const pages = this.getChildren().filter((p) => p.getEnabled() !== false);
      if (pages.length <= 1) return;

      const current = this.__selectedPage;
      const idx = pages.indexOf(current);
      if (idx === -1) return;

      let nextIdx = -1;
      if (
        key === "Right" ||
        key === "ArrowRight" ||
        key === "Down" ||
        key === "ArrowDown"
      ) {
        nextIdx = (idx + 1) % pages.length;
      } else if (
        key === "Left" ||
        key === "ArrowLeft" ||
        key === "Up" ||
        key === "ArrowUp"
      ) {
        nextIdx = (idx - 1 + pages.length) % pages.length;
      } else if (key === "Home") {
        nextIdx = 0;
      } else if (key === "End") {
        nextIdx = pages.length - 1;
      }

      if (nextIdx !== -1 && nextIdx !== idx) {
        if (typeof e.preventDefault === "function") {
          e.preventDefault();
        }
        const targetPage = pages[nextIdx];
        this.setSelection([targetPage]);
        targetPage.getButton().focus();
      }
    },

    _onPageClose(e) {
      const page = e.getTarget();
      this.remove(page);
    },

    // ------------------------------------------------------------------------
    // ISingleSelection Implementation
    // ------------------------------------------------------------------------

    getSelection() {
      const buttons = this.__radioGroup.getSelection();
      const result = [];
      for (let i = 0; i < buttons.length; i++) {
        const page = buttons[i].getUserData("page");
        if (page) result.push(page);
      }
      return result;
    },

    setSelection(items) {
      const buttonItems = [];
      if (Array.isArray(items)) {
        for (let i = 0; i < items.length; i++) {
          if (items[i] && typeof items[i].getButton === "function") {
            buttonItems.push(items[i].getButton());
          }
        }
      }
      this.__radioGroup.setSelection(buttonItems);
    },

    resetSelection() {
      this.__radioGroup.resetSelection();
    },

    isSelected(item) {
      if (!item || typeof item.getButton !== "function") return false;
      return this.__radioGroup.isSelected(item.getButton());
    },

    isSelectionEmpty() {
      return this.__radioGroup.isSelectionEmpty();
    },

    getSelectables(all) {
      const buttons = this.__radioGroup.getSelectables(all);
      const result = [];
      for (let i = 0; i < buttons.length; i++) {
        const page = buttons[i].getUserData("page");
        if (page) result.push(page);
      }
      return result;
    }
  },

  destruct() {
    if (this.__vendorThemeListenerId) {
      const meta =
        ville.ui && ville.ui.theme && ville.ui.theme.manager && ville.ui.theme.manager.Meta
          ? ville.ui.theme.manager.Meta.getInstance()
          : null;
      if (meta && typeof meta.removeListenerById === "function") {
        meta.removeListenerById(this.__vendorThemeListenerId);
      }
      this.__vendorThemeListenerId = null;
    }
    if (this.__resizeObserver) {
      this.__resizeObserver.disconnect();
      this.__resizeObserver = null;
    }
    if (this.__overflowMenu) {
      this.__overflowMenu.dispose();
      this.__overflowMenu = null;
    }
    this._disposeObjects("__radioGroup");
    this.__barPositionToState = null;
    this.__selectedPage = null;
    this.__overflowPages = null;
  }
});

  }
  return globalThis.ville?.ui?.tabview?.TabView;
})();
export default TabView;
