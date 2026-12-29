import { ville, qx } from "../../kernel.js";
import __dep_0 from "../../html/Element.js";
import __dep_1 from "../../html/Text.js";
import __dep_2 from "../core/Widget.js";

export const Kbd = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0, __dep_1, __dep_2);
  if (!globalThis.ville?.ui?.typography?.Kbd) {
/**
 * Path B Semantic Keyboard Shortcut Primitive (`ville.ui.typography.Kbd` — v1.1 Sprint 1, `WAP-01`).
 *
 * Renders a native HTML5 `<kbd class="ville-kbd">` keycap for a single key (`new Kbd("⌘K")`)
 * or nested semantic `<kbd><kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>P</kbd></kbd>` shortcut
 * sequences via `keys` or `Kbd.combo(["Ctrl", "K"])`.
 *
 * Zero wrapper `<div>` soup, zero raw `.innerHTML =`, SSR-safe, and theme-adaptive via
 * `data-size` modifiers (`WAP-02`).
 *
 * @example
 * const key = new ville.ui.typography.Kbd("Esc");
 * const combo = ville.ui.typography.Kbd.combo(["⌘", "K"], " ");
 */
ville.Class.define("ville.ui.typography.Kbd", {
  extend: ville.ui.core.Widget,

  statics: {
    /**
     * Convenience factory for a multi-key shortcut sequence.
     *
     * @param {string[]} keys Ordered list of keycap labels (e.g. `["Ctrl", "Shift", "P"]`).
     * @param {string} [separator="+"] Visual separator placed between nested `<kbd>` chips.
     * @param {"xs"|"sm"|"md"|"lg"} [size="sm"] Size scale.
     * @returns {ville.ui.typography.Kbd}
     */
    combo(keys, separator = "+", size = "sm") {
      const kbd = new ville.ui.typography.Kbd(null, size);
      kbd.setSeparator(separator);
      kbd.setKeys(Array.isArray(keys) ? keys : []);
      return kbd;
    }
  },

  /**
   * @param {string|string[]|null} [textOrKeys=null] Single keycap string or array of shortcut keys.
   * @param {"xs"|"sm"|"md"|"lg"} [size="sm"] Keycap size scale.
   */
  construct(textOrKeys = null, size = "sm") {
    // @ts-ignore
    this.base(arguments);

    this.initSize();
    if (size) {
      this.setSize(size);
    }

    if (Array.isArray(textOrKeys)) {
      this.setKeys(textOrKeys);
    } else if (textOrKeys != null) {
      this.setText(String(textOrKeys));
    }
  },

  properties: {
    appearance: {
      refine: true,
      init: "kbd"
    },

    /** Single keycap label (used when `keys` is null/empty). */
    text: {
      check: "String",
      nullable: true,
      init: null,
      apply: "_syncContent",
      event: "changeText"
    },

    /** Ordered shortcut sequence rendered as nested `<kbd>` chips. */
    keys: {
      check: "Array",
      nullable: true,
      init: null,
      apply: "_syncContent",
      event: "changeKeys"
    },

    /** Separator text placed between keycaps in combo mode (e.g. `"+"` or `" "`). */
    separator: {
      check: "String",
      init: "+",
      apply: "_syncContent",
      event: "changeSeparator"
    },

    /** Keycap typography and padding scale (`"xs"`, `"sm"`, `"md"`, `"lg"`). */
    size: {
      check: ["xs", "sm", "md", "lg"],
      init: "sm",
      themeable: true,
      apply: "_applySize",
      event: "changeSize"
    }
  },

  members: {
    /**
     * Returns a bare native `<kbd>` root element (`T2` Semantic HTML5 & Flat DOM).
     *
     * @returns {ville.html.Element}
     * @override
     */
    _createContentElement() {
      return new ville.html.Element("kbd", null, {
        class: "ville-kbd"
      });
    },

    _applySize(value, old) {
      this._setAttribute("data-size", value || "sm");
      this._syncModifierState("size", value, old);
    },

    _syncContent() {
      const el = this.getContentElement();
      el.removeAll();

      const keys = this.getKeys();
      if (Array.isArray(keys) && keys.length > 0) {
        el.setAttribute("data-combo", "true");
        const sep = this.getSeparator();
        for (let i = 0; i < keys.length; i++) {
          if (i > 0 && sep != null && sep !== "") {
            const sepEl = new ville.html.Element("span", null, {
              class: "ville-kbd-sep",
              "aria-hidden": "true"
            });
            sepEl.add(new ville.html.Text(sep));
            el.add(sepEl);
          }
          const chip = new ville.html.Element("kbd", null, {
            class: "ville-kbd-chip"
          });
          chip.add(new ville.html.Text(String(keys[i])));
          el.add(chip);
        }
        return;
      }

      el.removeAttribute("data-combo");
      const text = this.getText();
      if (text != null && text !== "") {
        el.add(new ville.html.Text(text));
      }
    }
  }
});

  }
  return globalThis.ville?.ui?.typography?.Kbd;
})();
export default Kbd;
