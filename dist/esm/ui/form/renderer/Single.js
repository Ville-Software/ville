import { ville, qx } from "../../../kernel.js";
import __dep_0 from "../../core/Box.js";
import __dep_1 from "./Abstract.js";

export const Single = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0, __dep_1);
  if (!globalThis.ville?.ui?.form?.renderer?.Single) {
/**
 * Canonical Single-Column Semantic Form Renderer (`ville.ui.form.renderer.Single`).
 *
 * Concrete Path B counterpart to Qooxdoo's `qx.ui.form.renderer.Single` built on
 * {@link ville.ui.form.renderer.Abstract}:
 *  - Renders a semantic `<form novalidate>` vertical stack (`VStack`).
 *  - Wires `<label for="...">` to every field via `ville.ui.form.Label` (supporting
 *    `options.rightAccessory`, `options.hideLabel`, and reactive `<small role="alert">`
 *    validation feedback).
 *  - Groups action buttons in a `.ville-form-actions` container supporting `"start"`,
 *    `"end"`, and `"stretch"` (full-width auth-card buttons) alignments, automatically
 *    marking the first button `type="submit"` and secondary buttons `type="button"`.
 *  - Supports an optional hidden `autocomplete="username"` input (`autocompleteUsername`)
 *    for password-only forms (e.g., Confirm Password / Update Password) to satisfy
 *    browser password-manager accessibility heuristics.
 */
ville.Class.define("ville.ui.form.renderer.Single", {
  extend: ville.ui.form.renderer.Abstract,

  /**
   * @param {ville.ui.form.Form} form The form instance to render.
   * @param {{ gap?: "xs"|"sm"|"md"|"lg"|"xl", buttonAlign?: "start"|"end"|"stretch", autocompleteUsername?: string|null }} [options]
   */
  construct(form, options = null) {
    this.base(arguments, form);

    this.addClass("ville-form-single");

    const opts = options || {};
    if (opts.gap) {
      this.setGap(opts.gap);
    }
    if (opts.buttonAlign) {
      this.setButtonAlign(opts.buttonAlign);
    }
    if (opts.autocompleteUsername != null) {
      this.setAutocompleteUsername(opts.autocompleteUsername);
    }
  },

  properties: {
    /**
     * Alignment of the button actions row (`"start"`, `"end"`, or `"stretch"` for full-width buttons).
     */
    buttonAlign: {
      check: ["start", "end", "stretch"],
      init: "start",
      apply: "_applyButtonAlign"
    },

    /**
     * Optional username/email value rendered in a hidden `<input autocomplete="username">`
     * element inside password-only forms for password-manager accessibility.
     */
    autocompleteUsername: {
      check: "String",
      nullable: true,
      init: null,
      apply: "_applyAutocompleteUsername"
    }
  },

  members: {
    /** @type {ville.ui.core.Box|null} @protected */
    _actionsContainer: null,

    /** @type {ville.ui.core.Box|null} @protected */
    _usernameField: null,

    /**
     * @override
     * @protected
     */
    _render() {
      this._actionsContainer = null;
      this._usernameField = null;
      this._syncAutocompleteUsername(this.getAutocompleteUsername());
      this.base(arguments);
    },

    /**
     * Adds an action button into the grouped `.ville-form-actions` row.
     *
     * @override
     * @param {ville.ui.form.Button} button
     * @param {Object|null} [options]
     */
    addButton(button, options) {
      if (!this._actionsContainer) {
        this._actionsContainer = new ville.ui.core.Box("div");
        this._actionsContainer.addClass("ville-form-actions");
        this._actionsContainer.setAttribute(
          "data-align",
          this.getButtonAlign() || "start"
        );
        this._add(this._actionsContainer);
      }

      const btnType =
        (options && options.type) ||
        (this._buttonCount === 0 ? "submit" : "button");
      this._buttonCount++;

      if (button && typeof button.setAttribute === "function") {
        button.setAttribute("type", btnType);
      }
      if (this.getButtonAlign() === "stretch" && button && typeof button.addClass === "function") {
        button.addClass("ville-form-btn-full");
      }

      this._actionsContainer.add(button);
    },

    _applyButtonAlign(value) {
      const align = value || "start";
      if (!this._actionsContainer) return;

      this._actionsContainer.setAttribute("data-align", align);
      const children =
        typeof this._actionsContainer.getChildren === "function"
          ? this._actionsContainer.getChildren()
          : [];
      for (let i = 0; i < children.length; i++) {
        const child = children[i];
        if (!child) continue;
        if (align === "stretch" && typeof child.addClass === "function") {
          child.addClass("ville-form-btn-full");
        } else if (typeof child.removeClass === "function") {
          child.removeClass("ville-form-btn-full");
        }
      }
    },

    _applyAutocompleteUsername(value) {
      this._syncAutocompleteUsername(value);
    },

    /**
     * Inserts, updates, or removes the hidden `autocomplete="username"` field
     * at the top of the `<form>` for password-only forms.
     *
     * @param {string|null} value Username or email string.
     * @protected
     */
    _syncAutocompleteUsername(value) {
      if (value == null || value === "") {
        if (this._usernameField) {
          this._remove(this._usernameField);
          this._usernameField.dispose();
          this._usernameField = null;
        }
        return;
      }

      if (!this._usernameField) {
        const input = new ville.ui.core.Box("input");
        input.getContentElement().setAttributes({
          type: "text",
          id: `ville-form-username-${this.toHashCode()}`,
          name: "username",
          autocomplete: "username",
          value: String(value),
          readonly: "readonly",
          tabindex: "-1",
          "aria-hidden": "true",
          hidden: "hidden"
        });
        this._usernameField = input;
        this._addAt(input, 0);
      } else {
        this._usernameField.getContentElement().setAttribute("value", String(value));
      }
    }
  }
});

  }
  return globalThis.ville?.ui?.form?.renderer?.Single;
})();
export default Single;
