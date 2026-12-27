import { ville, qx } from "../kernel.js";
import __dep_0 from "./MTranslation.js";

export const Manager = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0);
  if (!globalThis.ville?.locale?.Manager) {
/**
 * Zero-CLDR `Intl`-backed Localization Manager Singleton (`ville.locale.Manager` / `qx.locale.Manager` — `STRAT-BUILD-01`).
 *
 * Provides 100% drop-in compatibility for Qooxdoo applications that call
 * `qx.locale.Manager.getInstance().setLocale(...)`, `addTranslation(...)`,
 * `getLanguage()`, `getTerritory()`, `getAvailableLocales()`, `localize()`,
 * `addListener("changeLocale", ...)`, or static `qx.locale.Manager.tr(...)` / `marktr(...)`,
 * while delegating all pluralization and formatting to our lightweight `Intl`-powered
 * `ville.locale.MTranslation` engine.
 */
ville.Class.define("ville.locale.Manager", {
  type: "singleton",
  extend: ville.core.Object,
  include: [ville.locale.MTranslation],

  construct() {
    // @ts-ignore
    this.base(arguments);

    const activeLocale = ville.locale.MTranslation.getLocale() || "en-US";
    this.initLocale();
    if (this.getLocale() !== activeLocale) {
      this.setLocale(activeLocale);
    }

    this.__mTransListenerId = ville.locale.MTranslation.addChangeLocaleListener(
      (e) => {
        const nextLoc = e.getData();
        if (this.getLocale() !== nextLoc) {
          this.setLocale(nextLoc);
        }
      },
      this
    );
  },

  statics: {
    /**
     * Static translation helper (`qx.locale.Manager.tr(messageId, ...args)`).
     *
     * @param {string} messageId Message identifier to translate.
     * @param {...*} varargs Positional arguments (`%1`, `%2`, ...).
     * @returns {string}
     */
    tr(messageId, ...varargs) {
      return ville.locale.MTranslation.translate(messageId, varargs);
    },

    /**
     * Static singular/plural translation helper (`qx.locale.Manager.trn(singular, plural, count, ...args)`).
     *
     * @param {string} singularMessageId
     * @param {string} pluralMessageId
     * @param {number} count
     * @param {...*} varargs
     * @returns {string}
     */
    trn(singularMessageId, pluralMessageId, count, ...varargs) {
      return ville.locale.MTranslation.translatePlural(
        singularMessageId,
        pluralMessageId,
        count,
        varargs
      );
    },

    /**
     * Static context-hinted translation helper (`qx.locale.Manager.trc(hint, messageId, ...args)`).
     *
     * @param {string} hint
     * @param {string} messageId
     * @param {...*} varargs
     * @returns {string}
     */
    trc(hint, messageId, ...varargs) {
      return ville.locale.MTranslation.translate(messageId, varargs);
    },

    /**
     * Static context-hinted singular/plural translation helper (`qx.locale.Manager.trnc(...)`).
     *
     * @param {string} hint
     * @param {string} singularMessageId
     * @param {string} pluralMessageId
     * @param {number} count
     * @param {...*} varargs
     * @returns {string}
     */
    trnc(hint, singularMessageId, pluralMessageId, count, ...varargs) {
      return ville.locale.MTranslation.translatePlural(
        singularMessageId,
        pluralMessageId,
        count,
        varargs
      );
    },

    /**
     * Marks a string for translation extraction without translating immediately.
     *
     * @param {string} messageId
     * @returns {string}
     */
    marktr(messageId) {
      return messageId;
    }
  },

  properties: {
    /**
     * Active BCP 47 or POSIX locale tag (e.g., `"en-US"`, `"de-DE"`, `"es_MX"`).
     */
    locale: {
      check: "String",
      init: "en-US",
      apply: "_applyLocale",
      event: "changeLocale"
    }
  },

  members: {
    /** @type {string|null} @private */
    __mTransListenerId: null,

    /**
     * Synchronizes `ville.locale.MTranslation` whenever `Manager.getInstance().setLocale()` is called.
     *
     * @param {string} value New locale tag.
     * @protected
     */
    _applyLocale(value) {
      if (value && ville.locale.MTranslation.getLocale() !== value) {
        ville.locale.MTranslation.setLocale(value);
      }
    },

    /**
     * Resets the active locale to the browser default (`navigator.language` or `"en-US"`).
     */
    resetLocale() {
      const defaultLoc =
        typeof navigator !== "undefined" && navigator.language
          ? navigator.language
          : "en-US";
      this.setLocale(defaultLoc);
    },

    /**
     * Extracts the ISO 639 language code from the current `locale` (e.g., `"en"` from `"en-US"` or `"en_US"`).
     *
     * @returns {string}
     */
    getLanguage() {
      const loc = this.getLocale() || "en";
      return loc.split(/[-_]/)[0].toLowerCase();
    },

    /**
     * Extracts the ISO 3166 territory/region code from the current `locale` (e.g., `"US"` from `"en-US"`), or `""`.
     *
     * @returns {string}
     */
    getTerritory() {
      const loc = this.getLocale() || "";
      const parts = loc.split(/[-_]/);
      return parts.length > 1 ? parts[1].toUpperCase() : "";
    },

    /**
     * Registers a map of translation strings for a given locale tag.
     *
     * @param {string} languageCode Locale tag (e.g., `"en"`, `"de"`, `"es-MX"`).
     * @param {Object<string, string>} translationMap Dictionary mapping `messageId` to translated template.
     */
    addTranslation(languageCode, translationMap) {
      ville.locale.MTranslation.addTranslation(languageCode, translationMap);
    },

    /**
     * Returns an array of all registered locale codes in the translation catalog.
     *
     * @returns {string[]}
     */
    getAvailableLocales() {
      const catalogKeys =
        typeof ville.locale.MTranslation.getCatalogLocales === "function"
          ? ville.locale.MTranslation.getCatalogLocales()
          : Object.keys(ville.locale.MTranslation.__catalogs || {});
      const qxTrans = globalThis.qx?.$$translations || {};
      const set = new Set([
        this.getLocale(),
        ...catalogKeys,
        ...Object.keys(qxTrans)
      ]);
      return Array.from(set).filter(Boolean);
    },

    /**
     * Translates `messageId` with positional `args` under an optional explicit `locale` override.
     *
     * @param {string} messageId
     * @param {Array<*>} [args=[]]
     * @param {string} [locale]
     * @returns {string}
     */
    localize(messageId, args = [], locale) {
      return ville.locale.MTranslation.translate(messageId, args, locale);
    }
  },

  destruct() {
    if (this.__mTransListenerId) {
      ville.locale.MTranslation.removeChangeLocaleListenerById(
        this.__mTransListenerId
      );
      this.__mTransListenerId = null;
    }
  }
});

  }
  return globalThis.ville?.locale?.Manager;
})();
export default Manager;
