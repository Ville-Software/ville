import { ville, qx } from "../../kernel.js";
import __dep_0 from "../../html/Element.js";
import __dep_1 from "../../html/Text.js";
import __dep_2 from "../core/Widget.js";
import __dep_3 from "../form/CopyButton.js";

export const Code = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0, __dep_1, __dep_2, __dep_3);
  if (!globalThis.ville?.ui?.typography?.Code) {
/**
 * Path B Semantic Code Snippet Primitive (`ville.ui.typography.Code` — v1.1 Sprint 1, `WAP-01`).
 *
 * Renders either:
 *  - **Inline mode (`block: false`, default):** A bare semantic `<code class="ville-code">` element
 *    with zero wrapper `<div>` overhead (`T2`).
 *  - **Block mode (`block: true`):** A semantic `<figure class="ville-code-block">` with an optional
 *    header bar (filename / language tag + integrated `ville.ui.form.CopyButton`) and a keyboard-focusable
 *    `<pre class="ville-code-pre" tabindex="0"><code>...</code></pre>` container (zero
 *    `scrollable-region-focusable` violations).
 *
 * Zero raw `.innerHTML =` (100% `ville.html.Text`), SSR-safe, and theme-adaptive across all 8 themes.
 *
 * @example
 * const inline = new ville.ui.typography.Code("npm install @villeui/core");
 * const snippet = new ville.ui.typography.Code("const btn = new Button('Save');", {
 *   block: true,
 *   language: "js",
 *   filename: "main.js",
 *   copyable: true
 * });
 */
ville.Class.define("ville.ui.typography.Code", {
  extend: ville.ui.core.Widget,

  /**
   * @param {string} [text=""] Source code text.
   * @param {Object|boolean|null} [options=null] Boolean shorthand for `block`, or `{ block, language, filename, copyable }`.
   */
  construct(text = "", options = null) {
    const opts =
      typeof options === "boolean"
        ? { block: options }
        : (options && typeof options === "object" ? options : {});

    this.__isBlock = Boolean(opts.block);
    this.__codeText = null;
    this.__headerEl = null;
    this.__metaText = null;
    this.__copyBtn = null;

    // @ts-ignore
    this.base(arguments);

    if (this.__isBlock) {
      this._buildBlockDom();
    } else {
      const textNode = new ville.html.Text("");
      this.getContentElement().add(textNode);
      this.__codeText = textNode;
    }

    if (opts.language != null) {
      this.setLanguage(String(opts.language));
    }
    if (opts.filename != null) {
      this.setFilename(String(opts.filename));
    }
    if (typeof opts.copyable === "boolean") {
      this.setCopyable(opts.copyable);
    } else if (this.__isBlock) {
      this._syncBlockHeader();
    }

    if (text != null) {
      this.setText(String(text));
    }
  },

  properties: {
    appearance: {
      refine: true,
      init: "code"
    },

    /** Plain source code string rendered safely via `ville.html.Text`. */
    text: {
      check: "String",
      init: "",
      apply: "_applyText",
      event: "changeText"
    },

    /** Optional language label (e.g. `"js"`, `"css"`, `"html"`, `"bash"`). */
    language: {
      check: "String",
      nullable: true,
      init: null,
      apply: "_applyMeta",
      event: "changeLanguage"
    },

    /** Optional filename caption shown in the block header bar. */
    filename: {
      check: "String",
      nullable: true,
      init: null,
      apply: "_applyMeta",
      event: "changeFilename"
    },

    /** Show integrated `CopyButton` in block mode (defaults to `true` in block mode). */
    copyable: {
      check: "Boolean",
      init: true,
      apply: "_applyCopyable",
      event: "changeCopyable"
    }
  },

  members: {
    /** @type {boolean} @private */
    __isBlock: false,
    /** @type {ville.html.Text|null} @private */
    __codeText: null,
    /** @type {ville.html.Element|null} @private */
    __headerEl: null,
    /** @type {ville.html.Text|null} @private */
    __metaText: null,
    /** @type {ville.ui.form.CopyButton|null} @private */
    __copyBtn: null,

    /**
     * Returns whether this instance renders as a `<figure>/<pre>` code block.
     *
     * @returns {boolean}
     */
    isBlock() {
      return this.__isBlock;
    },

    /**
     * Returns the internal `CopyButton` in block mode (if enabled), or `null`.
     *
     * @returns {ville.ui.form.CopyButton|null}
     */
    getCopyButton() {
      return this.__copyBtn;
    },

    /**
     * @returns {ville.html.Element}
     * @override
     */
    _createContentElement() {
      if (this.__isBlock) {
        return new ville.html.Element("figure", null, {
          class: "ville-code-block",
          "data-block": "true"
        });
      }
      return new ville.html.Element("code", null, {
        class: "ville-code"
      });
    },

    _buildBlockDom() {
      const rootEl = this.getContentElement();

      const headerEl = new ville.html.Element("figcaption", null, {
        class: "ville-code-header"
      });
      const metaEl = new ville.html.Element("span", null, {
        class: "ville-code-meta"
      });
      const metaText = new ville.html.Text("");
      metaEl.add(metaText);
      headerEl.add(metaEl);

      const copyBtn = new ville.ui.form.CopyButton(() => this.getText(), {
        variant: "subtle",
        size: "xs"
      });
      headerEl.add(copyBtn.getContentElement());

      const preEl = new ville.html.Element("pre", null, {
        class: "ville-code-pre",
        tabindex: "0"
      });
      const codeEl = new ville.html.Element("code", null, {
        class: "ville-code-content"
      });
      const codeText = new ville.html.Text("");
      codeEl.add(codeText);
      preEl.add(codeEl);

      rootEl.add(headerEl);
      rootEl.add(preEl);

      this.__headerEl = headerEl;
      this.__metaText = metaText;
      this.__copyBtn = copyBtn;
      this.__codeText = codeText;
    },

    _applyText(value) {
      if (this.__codeText) {
        this.__codeText.setText(value == null ? "" : String(value));
      }
      if (this.__copyBtn) {
        this.__copyBtn.setValue(value == null ? "" : String(value));
      }
    },

    _applyMeta() {
      const lang = this.getLanguage();
      this._setAttribute("data-language", lang || null);
      this._syncBlockHeader();
    },

    _applyCopyable() {
      this._syncBlockHeader();
    },

    _syncBlockHeader() {
      if (!this.__isBlock || !this.__headerEl) return;
      const filename = this.getFilename();
      const lang = this.getLanguage();
      const copyable = this.getCopyable();

      const metaLabel = filename || lang || "";
      if (this.__metaText) {
        this.__metaText.setText(metaLabel);
      }
      if (this.__copyBtn) {
        this.__copyBtn.getContentElement().setStyle("display", copyable ? "" : "none");
      }

      const showHeader = Boolean(metaLabel || copyable);
      this.__headerEl.setStyle("display", showHeader ? "" : "none");
    }
  },

  destruct() {
    if (this.__copyBtn && !this.__copyBtn.isDisposed()) {
      this.__copyBtn.dispose();
    }
    this.__copyBtn = null;
    this.__codeText = null;
    this.__headerEl = null;
    this.__metaText = null;
  }
});

  }
  return globalThis.ville?.ui?.typography?.Code;
})();
export default Code;
