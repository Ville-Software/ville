import { ville, qx } from "../../kernel.js";
import __dep_0 from "../../html/Element.js";
import __dep_1 from "../../html/Text.js";
import __dep_2 from "../core/MDataView.js";
import __dep_3 from "../core/Widget.js";
import __dep_4 from "./Modal.js";

export const Spotlight = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0, __dep_1, __dep_2, __dep_3, __dep_4);
  if (!globalThis.ville?.ui?.overlay?.Spotlight) {
/**
 * Path B Semantic Command Palette (`ville.ui.overlay.Spotlight`).
 *
 * Extends `ville.ui.overlay.Modal` on native HTML5 `<dialog>` in `#top-layer` with:
 *   - Global keyboard shortcut registration (default `"mod+k"` → `Cmd+K` / `Ctrl+K`)
 *     with deterministic cleanup in `destruct()`.
 *   - Native `<input type="search">` combobox with IME-safe `Enter` confirmation,
 *     `ArrowDown` / `ArrowUp` / `Home` / `End` navigation, and two-stage `Escape`
 *     (clears active query first, closes `<dialog>` when empty).
 *   - Grouped or flat action filtering across `label`, `description`, `group`, and `keywords`,
 *     plus optional custom `filter(query, actions)` callback.
 *   - Zero-DOM-mutation substring match highlighting via `ville.ui.core.MDataView.applyCssHighlight`
 *     (`CSS.highlights` → `::highlight(ville-search-match)`).
 *   - Zero raw HTML string injection (`STRAT-SEC-01` Trusted Types clean) and 100% SSR-safe.
 *
 * @ignore(window)
 * @ignore(document)
 */
ville.Class.define("ville.ui.overlay.Spotlight", {
  extend: ville.ui.overlay.Modal,

  statics: {
    /** Monotonic instance counter for unique ARIA listbox/option IDs. */
    __idCounter: 0,

    /**
     * Parses a shortcut string such as `"mod+k"`, `"ctrl+shift+p"`, or `"/"`
     * into a normalized matcher descriptor.
     *
     * @param {string|null} shortcut Shortcut descriptor string.
     * @returns {{ mod: boolean, ctrl: boolean, meta: boolean, alt: boolean, shift: boolean, key: string }|null}
     */
    parseShortcut(shortcut) {
      if (!shortcut || typeof shortcut !== "string") {
        return null;
      }
      const parts = shortcut
        .toLowerCase()
        .split("+")
        .map((p) => p.trim())
        .filter(Boolean);
      if (parts.length === 0) {
        return null;
      }
      const key = parts[parts.length - 1];
      const mods = new Set(parts.slice(0, -1));
      return {
        mod: mods.has("mod") || mods.has("cmdorctrl"),
        ctrl: mods.has("ctrl") || mods.has("control"),
        meta: mods.has("meta") || mods.has("cmd") || mods.has("command"),
        alt: mods.has("alt") || mods.has("option"),
        shift: mods.has("shift"),
        key
      };
    },

    /**
     * Default multi-token fuzzy/substring filter & relevance ranker across
     * `label`, `title`, `description`, `group`, `keywords`, and `id`.
     *
     * @param {string} query Current search text.
     * @param {Array<Object>} actions Full list of Spotlight action descriptors.
     * @returns {Array<Object>} Filtered & relevance-sorted actions.
     */
    defaultFilter(query, actions) {
      const list = Array.isArray(actions) ? actions : [];
      const q = String(query || "").trim().toLowerCase();
      if (!q) {
        return list.slice();
      }
      const tokens = q.split(/\s+/).filter(Boolean);
      const scored = [];
      for (let i = 0; i < list.length; i++) {
        const action = list[i];
        if (!action || typeof action !== "object") {
          continue;
        }
        const label = String(action.label || action.title || "").toLowerCase();
        const desc = String(action.description || "").toLowerCase();
        const group = String(action.group || "").toLowerCase();
        const id = String(action.id || "").toLowerCase();
        const keywords = Array.isArray(action.keywords)
          ? action.keywords.join(" ").toLowerCase()
          : String(action.keywords || "").toLowerCase();
        const haystack = `${label} ${desc} ${group} ${keywords} ${id}`;

        let allMatch = true;
        for (let t = 0; t < tokens.length; t++) {
          if (!haystack.includes(tokens[t])) {
            allMatch = false;
            break;
          }
        }
        if (!allMatch) {
          continue;
        }

        let score = 0;
        if (label === q) {
          score = 100;
        } else if (label.startsWith(q)) {
          score = 80;
        } else if (label.includes(q)) {
          score = 60;
        } else if (keywords.includes(q)) {
          score = 40;
        } else if (group.includes(q)) {
          score = 30;
        } else {
          score = 20;
        }
        scored.push({ action, score, index: i });
      }
      scored.sort((a, b) => b.score - a.score || a.index - b.index);
      return scored.map((entry) => entry.action);
    }
  },

  /**
   * @param {Array<Object>} [actions=[]] Action items:
   *   `{ id, label, description, group, keywords, shortcut, badge, icon, disabled, onClick }`.
   * @param {Object|null} [options=null] Optional configuration overrides
   *   (`placeholder`, `nothingFound`, `shortcut`, `limit`, `highlightQuery`, `closeOnSelect`, `searchLabel`, `filter`).
   */
  construct(actions = [], options = null) {
    // @ts-ignore
    this.base(arguments, null);

    ville.ui.overlay.Spotlight.__idCounter += 1;
    this.__instanceId = `ville-spotlight-${ville.ui.overlay.Spotlight.__idCounter}`;
    this.__listId = `${this.__instanceId}-list`;
    this.__filteredActions = [];
    this.__optionEls = [];

    const el = this.getContentElement();
    el.addClass("ville-spotlight");
    el.setAttribute("aria-label", "Command palette");
    el.setAttribute("closedby", "any");

    // Spotlight renders its own search header & visible ESC close button inside `pane`
    this.setShowCloseButton(false);
    const defaultHeader = this.getChildControl("header", true);
    if (defaultHeader) {
      defaultHeader.exclude();
    }
    const defaultPane = this.getChildControl("pane", true);
    if (defaultPane) {
      defaultPane.addClass("ville-spotlight-pane");
    }

    this.__buildUi();

    this.addListener("open", () => {
      this._syncHighlight();
      this.focusSearch();
    });

    this.addListener("close", () => {
      this._clearHighlight();
      if (this.getClearQueryOnClose() && this.getQuery()) {
        this.setQuery("");
      }
    });

    this.initPlaceholder();
    this.initNothingFound();
    this.initLimit();
    this.initHighlightQuery();
    this.initSearchLabel();
    this.initShortcut();

    if (options && typeof options === "object") {
      if (options.placeholder !== undefined) this.setPlaceholder(options.placeholder);
      if (options.nothingFound !== undefined) this.setNothingFound(options.nothingFound);
      if (options.shortcut !== undefined) this.setShortcut(options.shortcut);
      if (options.limit !== undefined) this.setLimit(options.limit);
      if (options.highlightQuery !== undefined) this.setHighlightQuery(options.highlightQuery);
      if (options.closeOnSelect !== undefined) this.setCloseOnSelect(options.closeOnSelect);
      if (options.clearQueryOnClose !== undefined) this.setClearQueryOnClose(options.clearQueryOnClose);
      if (options.searchLabel !== undefined) this.setSearchLabel(options.searchLabel);
      if (typeof options.filter === "function") this.setFilter(options.filter);
    }

    if (Array.isArray(actions) && actions.length > 0) {
      this.setActions(actions);
    } else {
      this._renderActions();
    }
  },

  events: {
    /** Fired when the search query changes; event data is the new query string. */
    queryChange: "ville.event.type.Data",

    /** Fired when an action is selected; event data is `{ action, index, query }`. */
    selectAction: "ville.event.type.Data"
  },

  properties: {
    appearance: {
      refine: true,
      init: "spotlight"
    },

    /** Array of command/action descriptors to filter and display. */
    actions: {
      check: "Array",
      nullable: true,
      init: null,
      apply: "_applyActions",
      event: "changeActions"
    },

    /** Current search query text. */
    query: {
      check: "String",
      init: "",
      apply: "_applyQuery",
      event: "changeQuery"
    },

    /** Zero-based index of the currently active (highlighted) filtered action. */
    activeIndex: {
      check: "Integer",
      init: 0,
      apply: "_applyActiveIndex",
      event: "changeActiveIndex"
    },

    /** Placeholder displayed inside the command palette search input. */
    placeholder: {
      check: "String",
      init: "Search commands, pages, or components...",
      apply: "_applyPlaceholder"
    },

    /** Message shown when no actions match the current search query. */
    nothingFound: {
      check: "String",
      init: "No matching results",
      apply: "_applyNothingFound"
    },

    /**
     * Global keyboard shortcut to toggle the palette (e.g. `"mod+k"` for `Cmd+K` / `Ctrl+K`,
     * or `null` to disable the global window shortcut).
     */
    shortcut: {
      check: "String",
      nullable: true,
      init: "mod+k",
      apply: "_applyShortcut"
    },

    /** Maximum number of matching actions rendered at once. */
    limit: {
      check: "Integer",
      init: 50,
      apply: "_applyLimit"
    },

    /** Highlights matching query substrings via `CSS.highlights` when supported. */
    highlightQuery: {
      check: "Boolean",
      init: true,
      apply: "_applyHighlightQuery"
    },

    /** Automatically closes the palette after executing an action. */
    closeOnSelect: {
      check: "Boolean",
      init: true
    },

    /** Clears the search input query whenever the palette closes. */
    clearQueryOnClose: {
      check: "Boolean",
      init: true
    },

    /** Accessible `aria-label` applied to `<dialog>` and the search input. */
    searchLabel: {
      check: "String",
      init: "Command palette",
      apply: "_applySearchLabel"
    },

    /** Optional custom filter function `(query, actions) => filteredActions`. */
    filter: {
      check: "Function",
      nullable: true,
      init: null,
      apply: "_applyFilter"
    }
  },

  members: {
    __instanceId: null,
    __listId: null,
    __filteredActions: null,
    __optionEls: null,
    __inputEl: null,
    __clearBtnEl: null,
    __listEl: null,
    __countText: null,
    __windowKeyHandler: null,

    __buildUi() {
      const shell = new ville.html.Element("div", null, {
        class: "ville-spotlight-shell"
      });

      // Search header bar
      const searchBar = new ville.html.Element("div", null, {
        class: "ville-spotlight-header"
      });

      const iconEl = new ville.html.Element("span", null, {
        class: "ville-spotlight-icon",
        "aria-hidden": "true"
      });
      iconEl.add(new ville.html.Text("⌕"));

      const inputEl = new ville.html.Element("input", null, {
        type: "search",
        class: "ville-spotlight-input",
        role: "combobox",
        "aria-label": "Command palette",
        "aria-autocomplete": "list",
        "aria-expanded": "true",
        "aria-controls": this.__listId,
        autocomplete: "off",
        autocorrect: "off",
        autocapitalize: "off",
        spellcheck: "false",
        autofocus: "autofocus",
        placeholder: "Search commands, pages, or components..."
      });

      const clearBtn = new ville.html.Element("button", null, {
        type: "button",
        class: "ville-spotlight-clear",
        "aria-label": "Clear search"
      });
      clearBtn.add(new ville.html.Text("×"));
      clearBtn.setStyle("display", "none");

      const closeBtn = new ville.html.Element("button", null, {
        type: "button",
        class: "ville-spotlight-close",
        "aria-label": "Close command palette"
      });
      closeBtn.add(new ville.html.Text("ESC"));

      inputEl.addListener("input", (e) => {
        const nativeEvt = e?.getNativeEvent ? e.getNativeEvent() : e;
        if (nativeEvt && nativeEvt.isComposing) {
          return;
        }
        const dom = inputEl.getDomElement();
        const nextVal = dom ? dom.value : "";
        this.setQuery(nextVal);
      });

      inputEl.addListener("keydown", (e) => {
        const nativeEvt = e?.getNativeEvent ? e.getNativeEvent() : e;
        this._handleSearchKeyDown(nativeEvt);
      });

      clearBtn.addListener("click", () => {
        this.setQuery("");
        this.focusSearch();
      });

      closeBtn.addListener("click", () => {
        this.close();
      });

      searchBar.add(iconEl);
      searchBar.add(inputEl);
      searchBar.add(clearBtn);
      searchBar.add(closeBtn);

      // Results listbox
      const listEl = new ville.html.Element("div", null, {
        id: this.__listId,
        class: "ville-spotlight-list",
        role: "listbox",
        "aria-label": "Matching commands"
      });

      // Keyboard navigation hint footer
      const footerEl = new ville.html.Element("div", null, {
        class: "ville-spotlight-footer"
      });

      const hintsEl = new ville.html.Element("div", null, {
        class: "ville-spotlight-hints",
        "aria-hidden": "true"
      });
      hintsEl.add(new ville.html.Text("↑↓ Navigate  ·  ↵ Select  ·  ESC Close"));

      const countEl = new ville.html.Element("span", null, {
        class: "ville-spotlight-count",
        role: "status",
        "aria-live": "polite"
      });
      const countText = new ville.html.Text("0 results");
      countEl.add(countText);

      footerEl.add(hintsEl);
      footerEl.add(countEl);

      shell.add(searchBar);
      shell.add(listEl);
      shell.add(footerEl);

      this.getChildControl("pane").getContentElement().add(shell);

      this.__inputEl = inputEl;
      this.__clearBtnEl = clearBtn;
      this.__listEl = listEl;
      this.__countText = countText;
    },

    /** Toggles the Spotlight dialog open or closed. */
    toggle() {
      if (this.getOpened()) {
        this.close();
      } else {
        this.open();
      }
    },

    /** Focuses the command palette `<input type="search">` control. */
    focusSearch() {
      ville.html.Element.flush();
      const dom = this.__inputEl?.getDomElement?.();
      if (dom && typeof dom.focus === "function") {
        dom.focus();
      }
    },

    /**
     * Returns the current filtered (and limit-capped) list of action descriptors.
     *
     * @returns {Array<Object>}
     */
    getFilteredActions() {
      return (this.__filteredActions || []).slice();
    },

    /**
     * Moves active selection to the specified zero-based filtered index.
     *
     * @param {number} index Target filtered action index.
     */
    selectIndex(index) {
      const list = this.__filteredActions || [];
      if (list.length === 0) {
        return;
      }
      const clamped = Math.max(0, Math.min(Number(index) || 0, list.length - 1));
      this.setActiveIndex(clamped);
    },

    /** Moves active selection by `delta` (`+1` or `-1`), wrapping around and skipping disabled actions. */
    moveSelection(delta) {
      const list = this.__filteredActions || [];
      const len = list.length;
      if (len === 0) {
        return;
      }
      const step = delta >= 0 ? 1 : -1;
      let idx = this.getActiveIndex();
      for (let i = 0; i < len; i++) {
        idx = (idx + step + len) % len;
        if (!list[idx]?.disabled) {
          this.setActiveIndex(idx);
          return;
        }
      }
    },

    /**
     * Executes the action at `index` (or the currently active action when omitted),
     * fires `"selectAction"`, invokes `action.onClick(action)`, and closes if `closeOnSelect` is true.
     *
     * @param {number} [index] Optional filtered action index.
     * @returns {Object|null} The executed action descriptor, or `null` if none / disabled.
     */
    executeActiveAction(index) {
      const list = this.__filteredActions || [];
      const idx = index !== undefined ? Number(index) : this.getActiveIndex();
      const action = list[idx];
      if (!action || action.disabled) {
        return null;
      }
      const query = this.getQuery() || "";
      this.fireDataEvent("selectAction", { action, index: idx, query });
      if (typeof action.onClick === "function") {
        action.onClick(action);
      }
      if (this.getCloseOnSelect()) {
        this.close(String(action.id || action.label || ""));
      }
      return action;
    },

    /** @protected */
    _handleSearchKeyDown(nativeEvt) {
      if (!nativeEvt) {
        return;
      }
      const key = nativeEvt.key;
      if (key === "ArrowDown") {
        if (typeof nativeEvt.preventDefault === "function") nativeEvt.preventDefault();
        this.moveSelection(1);
      } else if (key === "ArrowUp") {
        if (typeof nativeEvt.preventDefault === "function") nativeEvt.preventDefault();
        this.moveSelection(-1);
      } else if (key === "Home") {
        if (typeof nativeEvt.preventDefault === "function") nativeEvt.preventDefault();
        this._selectFirstEnabled();
      } else if (key === "End") {
        if (typeof nativeEvt.preventDefault === "function") nativeEvt.preventDefault();
        this._selectLastEnabled();
      } else if (key === "Enter") {
        if (typeof nativeEvt.preventDefault === "function") nativeEvt.preventDefault();
        // IME composition safety (standard `isComposing` + Safari WebKit `keyCode === 229`)
        if (nativeEvt.isComposing || nativeEvt.keyCode === 229) {
          return;
        }
        this.executeActiveAction();
      } else if (key === "Escape" && this.getQuery()) {
        if (typeof nativeEvt.preventDefault === "function") nativeEvt.preventDefault();
        if (typeof nativeEvt.stopPropagation === "function") nativeEvt.stopPropagation();
        this.setQuery("");
      }
    },

    _selectFirstEnabled() {
      const list = this.__filteredActions || [];
      for (let i = 0; i < list.length; i++) {
        if (!list[i]?.disabled) {
          this.setActiveIndex(i);
          return;
        }
      }
    },

    _selectLastEnabled() {
      const list = this.__filteredActions || [];
      for (let i = list.length - 1; i >= 0; i--) {
        if (!list[i]?.disabled) {
          this.setActiveIndex(i);
          return;
        }
      }
    },

    _unbindShortcut() {
      if (
        this.__windowKeyHandler &&
        typeof window !== "undefined" &&
        window &&
        typeof window.removeEventListener === "function"
      ) {
        window.removeEventListener("keydown", this.__windowKeyHandler);
      }
      this.__windowKeyHandler = null;
    },

    _bindShortcut(shortcutStr) {
      this._unbindShortcut();
      const parsed = ville.ui.overlay.Spotlight.parseShortcut(shortcutStr);
      if (
        !parsed ||
        typeof window === "undefined" ||
        !window ||
        typeof window.addEventListener !== "function"
      ) {
        return;
      }

      const handler = (event) => {
        if (!event || !event.key) {
          return;
        }
        if (event.key.toLowerCase() !== parsed.key) {
          return;
        }
        if (parsed.mod) {
          if (!(event.metaKey || event.ctrlKey)) {
            return;
          }
        } else {
          if (Boolean(event.ctrlKey) !== parsed.ctrl) return;
          if (Boolean(event.metaKey) !== parsed.meta) return;
        }
        if (Boolean(event.altKey) !== parsed.alt) return;
        if (Boolean(event.shiftKey) !== parsed.shift) return;

        // Avoid hijacking single-key shortcuts (e.g. "/") while typing in an editable field
        const requiresMod = parsed.mod || parsed.ctrl || parsed.meta || parsed.alt;
        if (!requiresMod && event.target) {
          const tag = event.target.tagName;
          if (
            tag === "INPUT" ||
            tag === "TEXTAREA" ||
            tag === "SELECT" ||
            event.target.isContentEditable
          ) {
            return;
          }
        }

        if (typeof event.preventDefault === "function") {
          event.preventDefault();
        }
        this.toggle();
      };

      this.__windowKeyHandler = handler;
      window.addEventListener("keydown", handler);
    },

    _applyActions() {
      this._renderActions();
    },

    _applyQuery(value) {
      const str = value != null ? String(value) : "";
      if (this.__inputEl) {
        this.__inputEl.setAttribute("value", str);
        const dom = this.__inputEl.getDomElement();
        if (dom && dom.value !== str) {
          dom.value = str;
        }
      }
      if (this.__clearBtnEl) {
        this.__clearBtnEl.setStyle("display", str ? "inline-flex" : "none");
      }
      this.fireDataEvent("queryChange", str);
      this._renderActions();
    },

    _applyActiveIndex() {
      this._syncActiveOptionDom(true);
    },

    _applyPlaceholder(value) {
      if (this.__inputEl) {
        this.__inputEl.setAttribute("placeholder", value || "");
        ville.ui.core.Widget.scheduleFlush();
      }
    },

    _applyNothingFound() {
      if ((this.__filteredActions || []).length === 0) {
        this._renderActions();
      }
    },

    _applyShortcut(value) {
      this._bindShortcut(value);
    },

    _applyLimit() {
      this._renderActions();
    },

    _applyHighlightQuery() {
      this._syncHighlight();
    },

    _applySearchLabel(value) {
      const label = value || "Command palette";
      this.getContentElement().setAttribute("aria-label", label);
      if (this.__inputEl) {
        this.__inputEl.setAttribute("aria-label", label);
      }
      ville.ui.core.Widget.scheduleFlush();
    },

    _applyFilter() {
      this._renderActions();
    },

    _clearHighlight() {
      if (
        typeof ville !== "undefined" &&
        ville.ui?.core?.MDataView &&
        typeof ville.ui.core.MDataView.applyCssHighlight === "function"
      ) {
        ville.ui.core.MDataView.applyCssHighlight(null, "");
      }
    },

    _syncHighlight() {
      if (
        typeof ville === "undefined" ||
        !ville.ui?.core?.MDataView ||
        typeof ville.ui.core.MDataView.applyCssHighlight !== "function"
      ) {
        return;
      }
      if (!this.getHighlightQuery() || !this.getOpened()) {
        ville.ui.core.MDataView.applyCssHighlight(null, "");
        return;
      }
      ville.html.Element.flush();
      const listDom = this.__listEl?.getDomElement?.();
      ville.ui.core.MDataView.applyCssHighlight(listDom, this.getQuery() || "");
    },

    _syncActiveOptionDom(scrollIntoView) {
      const opts = this.__optionEls || [];
      const activeIdx = this.getActiveIndex();
      let activeId = null;

      for (let i = 0; i < opts.length; i++) {
        const isActive = i === activeIdx;
        opts[i].setAttribute("aria-selected", String(isActive));
        opts[i].setAttribute("data-active", isActive ? "true" : "false");
        if (isActive) {
          activeId = `${this.__listId}-opt-${i}`;
        }
      }

      if (this.__inputEl) {
        if (activeId) {
          this.__inputEl.setAttribute("aria-activedescendant", activeId);
        } else {
          this.__inputEl.removeAttribute("aria-activedescendant");
        }
      }

      ville.ui.core.Widget.scheduleFlush();

      if (scrollIntoView && opts[activeIdx]) {
        const dom = opts[activeIdx].getDomElement();
        if (dom && typeof dom.scrollIntoView === "function") {
          dom.scrollIntoView({ block: "nearest" });
        }
      }
    },

    _renderActions() {
      if (!this.__listEl) {
        return;
      }
      const rawActions = Array.isArray(this.getActions()) ? this.getActions() : [];
      const query = this.getQuery() || "";
      const filterFn = this.getFilter() || ville.ui.overlay.Spotlight.defaultFilter;
      const limit = Math.max(1, Number(this.getLimit()) || 50);

      const matched = filterFn(query, rawActions) || [];
      const capped = matched.slice(0, limit);
      this.__filteredActions = capped;
      this.__optionEls = [];
      this.__listEl.removeAll();

      // Update live count
      if (this.__countText) {
        const n = capped.length;
        this.__countText.setText(n === 1 ? "1 result" : `${n} results`);
      }

      if (capped.length === 0) {
        const emptyEl = new ville.html.Element("div", null, {
          class: "ville-spotlight-empty",
          role: "status",
          "aria-live": "polite"
        });
        emptyEl.add(new ville.html.Text(this.getNothingFound() || "No matching results"));
        this.__listEl.add(emptyEl);
        if (this.__inputEl) {
          this.__inputEl.removeAttribute("aria-activedescendant");
        }
        ville.ui.core.Widget.scheduleFlush();
        this._clearHighlight();
        return;
      }

      // Group actions while preserving flat keyboard-navigation indices
      const groupedOrder = [];
      const groupBuckets = new Map();
      for (let i = 0; i < capped.length; i++) {
        const gKey = capped[i]?.group ? String(capped[i].group) : "";
        if (!groupBuckets.has(gKey)) {
          groupBuckets.set(gKey, []);
          groupedOrder.push(gKey);
        }
        groupBuckets.get(gKey).push(capped[i]);
      }

      // Flatten in rendered group order so ArrowDown/ArrowUp matches visual top-to-bottom order
      const orderedFlat = [];
      for (let g = 0; g < groupedOrder.length; g++) {
        const bucket = groupBuckets.get(groupedOrder[g]);
        for (let j = 0; j < bucket.length; j++) {
          orderedFlat.push(bucket[j]);
        }
      }
      this.__filteredActions = orderedFlat;

      // Determine first enabled index
      let firstEnabled = 0;
      for (let i = 0; i < orderedFlat.length; i++) {
        if (!orderedFlat[i]?.disabled) {
          firstEnabled = i;
          break;
        }
      }
      if (this.getActiveIndex() !== firstEnabled) {
        this.setActiveIndex(firstEnabled);
      }

      let flatIndex = 0;
      for (let g = 0; g < groupedOrder.length; g++) {
        const groupName = groupedOrder[g];
        if (groupName) {
          const groupHeading = new ville.html.Element("div", null, {
            class: "ville-spotlight-group",
            role: "presentation"
          });
          groupHeading.add(new ville.html.Text(groupName));
          this.__listEl.add(groupHeading);
        }

        const bucket = groupBuckets.get(groupName);
        for (let j = 0; j < bucket.length; j++) {
          const action = bucket[j];
          const idx = flatIndex++;
          const isActive = idx === this.getActiveIndex();
          const optAttrs = {
            type: "button",
            id: `${this.__listId}-opt-${idx}`,
            class: "ville-spotlight-action",
            role: "option",
            "aria-selected": String(isActive),
            "data-active": isActive ? "true" : "false",
            "data-index": String(idx)
          };
          if (action.disabled) {
            optAttrs.disabled = "disabled";
            optAttrs["aria-disabled"] = "true";
          }

          const optEl = new ville.html.Element("button", null, optAttrs);

          if (action.icon) {
            const glyphEl = new ville.html.Element("span", null, {
              class: "ville-spotlight-action-icon",
              "aria-hidden": "true"
            });
            glyphEl.add(new ville.html.Text(String(action.icon)));
            optEl.add(glyphEl);
          }

          const bodyEl = new ville.html.Element("span", null, {
            class: "ville-spotlight-action-body"
          });
          const labelEl = new ville.html.Element("span", null, {
            class: "ville-spotlight-action-label"
          });
          labelEl.add(new ville.html.Text(String(action.label || action.title || action.id || "")));
          bodyEl.add(labelEl);

          if (action.description) {
            const descEl = new ville.html.Element("span", null, {
              class: "ville-spotlight-action-desc"
            });
            descEl.add(new ville.html.Text(String(action.description)));
            bodyEl.add(descEl);
          }
          optEl.add(bodyEl);

          if (action.badge || action.shortcut) {
            const metaEl = new ville.html.Element("span", null, {
              class: "ville-spotlight-action-meta"
            });
            if (action.badge) {
              const badgeEl = new ville.html.Element("span", null, {
                class: "ville-spotlight-action-badge"
              });
              badgeEl.add(new ville.html.Text(String(action.badge)));
              metaEl.add(badgeEl);
            }
            if (action.shortcut) {
              const kbdEl = new ville.html.Element("kbd", null, {
                class: "ville-spotlight-kbd"
              });
              kbdEl.add(new ville.html.Text(String(action.shortcut)));
              metaEl.add(kbdEl);
            }
            optEl.add(metaEl);
          }

          optEl.addListener("mouseenter", () => {
            if (!action.disabled && this.getActiveIndex() !== idx) {
              this.setActiveIndex(idx);
            }
          });
          optEl.addListener("click", () => {
            this.executeActiveAction(idx);
          });

          this.__optionEls.push(optEl);
          this.__listEl.add(optEl);
        }
      }

      this._syncActiveOptionDom(false);
      this._syncHighlight();
    }
  },

  destruct() {
    this._unbindShortcut();
    this._clearHighlight();
    this.__filteredActions = null;
    this.__optionEls = null;
    this.__inputEl = null;
    this.__clearBtnEl = null;
    this.__listEl = null;
    this.__countText = null;
  }
});

  }
  return globalThis.ville?.ui?.overlay?.Spotlight;
})();
export default Spotlight;
