import { ville, qx } from "../../kernel.js";
import __dep_0 from "../../html/Text.js";
import __dep_1 from "../../locale/MTranslation.js";
import __dep_2 from "../core/Box.js";
import __dep_3 from "./IStringForm.js";

export const Label = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0, __dep_1, __dep_2, __dep_3);
  if (!globalThis.ville?.ui?.form?.Label) {
/**
 * Mode 3 CSS-driven form `<label>` container widget (`ville.ui.form.Label`).
 *
 * Extends `ville.ui.core.Box` (with `MChildrenHandling`) to support HTML `<label>`
 * implicit control nesting (e.g., `label.add(input)`) alongside explicit `htmlFor`
 * association, rendering its text safely via `ville.html.Text` so nested children are
 * never overwritten by `innerHTML`.
 *
 * @example
 * // 1. Implicit nesting (<label>Email <input /></label>)
 * const label = new ville.ui.form.Label("Email");
 * label.add(new ville.ui.form.TextInput());
 *
 * // 2. Trailing label (<label><input type="checkbox" /> Remember me</label>)
 * const checkLabel = new ville.ui.form.Label("Remember me");
 * checkLabel.setLabelPosition("after");
 * checkLabel.add(checkbox);
 */
ville.Class.define("ville.ui.form.Label", {
  extend: ville.ui.core.Box,
  implement: [ville.ui.form.IStringForm],

  /**
   * Creates a new form Label container.
   *
   * @param {string|qx.locale.LocalizedString|null} [text] Initial label text.
   * @param {string|null} [htmlFor] Optional target input `id` for the `for` attribute.
   */
  construct(text, htmlFor) {
    this.base(arguments, "label");

    this.initSize();

    if (text != null) {
      this.setValue(text);
    }

    if (htmlFor != null) {
      this.setHtmlFor(htmlFor);
    }

    if (ville.core.Environment.get("ville.dynlocale")) {
      this.__changeLocaleLabelListenerId =
        ville.locale.MTranslation.addChangeLocaleListener(
          this._onChangeLocale,
          this
        );
    }
  },

  properties: {
    /**
     * Appearance selector ID resolved against the active theme (defaults to `"form-label"`).
     */
    appearance: {
      refine: true,
      init: "form-label"
    },

    /**
     * Typography size scale (`"xs"`–`"xl"`). Synchronizes the mutually exclusive
     * `"size-<value>"` widget state for the active Appearance theme.
     */
    size: {
      init: "xs",
      check: ["xs", "sm", "md", "lg", "xl"],
      apply: "_applySize",
      nullable: true,
      themeable: true,
      event: "changeSize"
    },

    /**
     * Plain-text label caption rendered via `ville.html.Text`.
     * Accepts standard strings or `qx.locale.LocalizedString` instances.
     *
     * @type {string|qx.locale.LocalizedString|null}
     */
    value: {
      check(value) {
        return ville.lang.Type.isString(value);
      },
      apply: "_applyValue",
      event: "changeValue",
      nullable: true
    },

    /**
     * Target form control `id` assigned to the native HTML `for` attribute.
     */
    htmlFor: {
      check: "String",
      apply: "_applyHtmlFor",
      nullable: true,
      event: "changeHtmlFor"
    },

    /**
     * Position of the label's text node relative to nested child widgets
     * (`"before"` inserts text at index `0`; `"after"` appends text after children).
     */
    labelPosition: {
      init: "before",
      check: ["before", "after"],
      apply: "_applyLabelPosition",
      event: "changeLabelPosition"
    }
  },

  members: {
    /** @type {ville.html.Text|null} @private */
    __textNode: null,

    /** @type {string|null} @private */
    __changeLocaleLabelListenerId: null,

    /**
     * Property apply handler for `size`. Synchronizes `"size-<value>"` so the
     * active Appearance theme applies engine-specific attributes or tokens.
     *
     * @param {"xs"|"sm"|"md"|"lg"|"xl"|null} value New size token.
     * @param {"xs"|"sm"|"md"|"lg"|"xl"|null} old Previous size token.
     * @protected
     */
    _applySize(value, old) {
      this._syncModifierState("size", value, old);
    },

    /**
     * Property apply handler for `htmlFor`. Sets or removes the HTML `for` attribute.
     *
     * @param {string|null} value Target element ID.
     * @protected
     */
    _applyHtmlFor(value) {
      if (value) {
        this.setAttribute("for", value);
      } else {
        this.removeAttribute("for");
      }
    },

    /**
     * Property apply handler for `labelPosition`. Repositions the internal
     * `ville.html.Text` node before or after nested child widgets.
     *
     * @param {"before"|"after"} value New text placement.
     * @protected
     */
    _applyLabelPosition(value) {
      if (!this.__textNode || !this.__textNode.getParent()) {
        return;
      }

      const contentEl = this.getContentElement();
      contentEl.remove(this.__textNode);

      if (value === "after") {
        contentEl.add(this.__textNode);
      } else {
        contentEl.addAt(this.__textNode, 0);
      }
    },

    /**
     * Re-translates and flushes the active `qx.locale.LocalizedString` when the
     * application locale changes, preserving the underlying `LocalizedString`
     * reference in `value` for subsequent locale switches.
     *
     * @param {qx.event.type.Data} e Locale change event.
     * @protected
     */
    _onChangeLocale: ville.core.Environment.select("ville.dynlocale", {
      true(e) {
        const content = this.getValue();
        if (content && content.translate) {
          this._applyValue(content);
        }
      },

      false: null
    }),

    /**
     * Property apply handler for `value`. Updates the label's `ville.html.Text`
     * node safely without disturbing nested child widgets.
     *
     * @param {string|qx.locale.LocalizedString|null} value New label text.
     * @protected
     */
    _applyValue: ville.core.Environment.select("ville.dynlocale", {
      true(value) {
        const resolved = value && value.translate ? value.translate() : value;
        this.__setTextContent(resolved != null ? String(resolved) : "");
      },
      false(value) {
        this.__setTextContent(value != null ? String(value) : "");
      }
    }),

    /**
     * Creates, updates, or detaches the internal `ville.html.Text` node.
     *
     * @param {string} text Escaped plain-text content to render.
     * @private
     */
    __setTextContent(text) {
      const contentEl = this.getContentElement();

      if (text !== "") {
        if (!this.__textNode) {
          this.__textNode = new ville.html.Text(text);
          if (this.getLabelPosition() === "after") {
            contentEl.add(this.__textNode);
          } else {
            contentEl.addAt(this.__textNode, 0);
          }
        } else {
          this.__textNode.setText(text);
          if (!this.__textNode.getParent()) {
            if (this.getLabelPosition() === "after") {
              contentEl.add(this.__textNode);
            } else {
              contentEl.addAt(this.__textNode, 0);
            }
          }
        }
      } else if (this.__textNode && this.__textNode.getParent()) {
        contentEl.remove(this.__textNode);
      }
    }
  },

  /**
   * Unregisters the locale change listener and disposes the internal `ville.html.Text` node.
   */
  destruct() {
    if (ville.core.Environment.get("ville.dynlocale") && this.__changeLocaleLabelListenerId) {
      ville.locale.MTranslation.removeChangeLocaleListenerById(
        this.__changeLocaleLabelListenerId
      );
      this.__changeLocaleLabelListenerId = null;
    }

    if (this.__textNode) {
      this.__textNode.dispose();
      this.__textNode = null;
    }
  }
});

  }
  return globalThis.ville?.ui?.form?.Label;
})();
export default Label;
