import { ville, qx } from "../../kernel.js";
import __dep_0 from "../../html/Element.js";
import __dep_1 from "../../html/Text.js";
import __dep_2 from "../core/Widget.js";
import __dep_3 from "./Modal.js";

export const LightBox = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0, __dep_1, __dep_2, __dep_3);
  if (!globalThis.ville?.ui?.overlay?.LightBox) {
/**
 * Path B Full-Screen & Contained Editorial Media LightBox (`ville.ui.overlay.LightBox`).
 *
 * Extends `ville.ui.overlay.Modal` on native HTML5 `<dialog>` in `#top-layer` with
 * zero z-index hacks, native focus trapping, `Escape` dismissal, keyboard `ArrowLeft` /
 * `ArrowRight` / `Home` / `End` navigation, and two layout modes:
 *   - `"fullscreen"` (default): 100dvw × 100dvh edge-to-edge editorial hero lightbox
 *     (top-right pill Close, bottom-left headline/copy/CTA over a dark gradient scrim,
 *     bottom-right circular Prev/Next controls).
 *   - `"contained"`: Centered rounded gallery modal (`92dvw × 88dvh`).
 *
 * Zero raw HTML string injection, 100% SSR-safe via `ville.html.Element` & `ville.html.Text`.
 */
ville.Class.define("ville.ui.overlay.LightBox", {
  extend: ville.ui.overlay.Modal,

  /**
   * @param {Array<Object>} [slides=[]] Slide items:
   *   `{ img, alt, kicker, title, description, credit, ctaLabel, ctaHref }`.
   * @param {"fullscreen"|"contained"} [mode="fullscreen"] LightBox presentation mode.
   */
  construct(slides = [], mode = "fullscreen") {
    // @ts-ignore
    this.base(arguments, null);

    const el = this.getContentElement();
    el.addClass("ville-lightbox");
    el.setAttribute("aria-roledescription", "lightbox");

    // LightBox renders its own top-right pill Close & full-bleed stage
    this.setShowCloseButton(false);
    const defaultHeader = this.getChildControl("header", true);
    if (defaultHeader) {
      defaultHeader.exclude();
    }
    const defaultPane = this.getChildControl("pane", true);
    if (defaultPane) {
      defaultPane.addClass("ville-lightbox-pane");
    }

    this.__buildStage();

    el.addListener("keydown", (e) => {
      const nativeEvt = e?.getNativeEvent ? e.getNativeEvent() : e;
      const key = nativeEvt?.key;
      if (key === "ArrowLeft") {
        this.prev();
      } else if (key === "ArrowRight") {
        this.next();
      } else if (key === "Home") {
        this.goTo(0);
      } else if (key === "End") {
        const list = this.getSlides() || [];
        if (list.length > 0) {
          this.goTo(list.length - 1);
        }
      }
    });

    this.setMode(mode || "fullscreen");
    this.initCloseLabel();
    this.initShowCounter();
    this.initShowDots();
    if (Array.isArray(slides) && slides.length > 0) {
      this.setSlides(slides);
    } else {
      this._renderSlide();
    }
  },

  events: {
    /** Fired when the active slide changes; data is `{ index, slide }`. */
    slideChange: "ville.event.type.Data"
  },

  properties: {
    appearance: {
      refine: true,
      init: "lightbox"
    },

    /** Array of slide objects `{ img, alt, kicker, title, description, credit, ctaLabel, ctaHref }`. */
    slides: {
      check: "Array",
      init: null,
      nullable: true,
      apply: "_applySlides",
      event: "changeSlides"
    },

    /** Zero-based index of the currently displayed slide. */
    activeIndex: {
      check: "Integer",
      init: 0,
      apply: "_applyActiveIndex",
      event: "changeActiveIndex"
    },

    /** Presentation mode: `"fullscreen"` (100dvw × 100dvh hero) or `"contained"`. */
    mode: {
      check: ["fullscreen", "contained"],
      init: "fullscreen",
      themeable: true,
      apply: "_applyMode",
      event: "changeMode"
    },

    /** Whether Prev/Next wraps around at the ends of the slide list. */
    loop: {
      check: "Boolean",
      init: true
    },

    /** Label displayed on the top-right pill close button. */
    closeLabel: {
      check: "String",
      init: "Close",
      apply: "_applyCloseLabel"
    },

    /** Whether to display the top-left `1 / N` slide counter badge. */
    showCounter: {
      check: "Boolean",
      init: true,
      apply: "_applyShowCounter"
    },

    /** Whether to display clickable dot indicators in the bottom-right nav bar. */
    showDots: {
      check: "Boolean",
      init: true,
      apply: "_applyShowDots"
    }
  },

  members: {
    __stageEl: null,
    __imgEl: null,
    __counterEl: null,
    __counterText: null,
    __closeBtnEl: null,
    __closeBtnText: null,
    __kickerEl: null,
    __kickerText: null,
    __titleEl: null,
    __titleText: null,
    __descEl: null,
    __descText: null,
    __creditEl: null,
    __creditText: null,
    __ctaEl: null,
    __ctaText: null,
    __dotsEl: null,
    __prevBtnEl: null,
    __nextBtnEl: null,

    __buildStage() {
      const stage = new ville.html.Element("div", null, {
        class: "ville-lightbox-stage"
      });

      // Full-bleed background media + gradient scrim
      const img = new ville.html.Element("img", null, {
        class: "ville-lightbox-img",
        alt: ""
      });
      stage.add(img);

      const scrim = new ville.html.Element("div", null, {
        class: "ville-lightbox-scrim",
        "aria-hidden": "true"
      });
      stage.add(scrim);

      // Top bar: slide counter (left) + white pill Close button (right)
      const topbar = new ville.html.Element("div", null, {
        class: "ville-lightbox-topbar"
      });

      const counter = new ville.html.Element("span", null, {
        class: "ville-lightbox-counter",
        "aria-live": "polite"
      });
      const counterText = new ville.html.Text("0 / 0");
      counter.add(counterText);

      const closeBtn = new ville.html.Element("button", null, {
        type: "button",
        class: "ville-lightbox-close",
        "aria-label": "Close lightbox"
      });
      const closeBtnText = new ville.html.Text("Close");
      closeBtn.add(closeBtnText);
      closeBtn.addListener("click", () => this.close());

      topbar.add(counter);
      topbar.add(closeBtn);
      stage.add(topbar);

      // Bottom editorial overlay: copy + CTA (left) and dots + circular arrows (right)
      const bottom = new ville.html.Element("div", null, {
        class: "ville-lightbox-bottom"
      });

      const copy = new ville.html.Element("div", null, {
        class: "ville-lightbox-copy"
      });

      const kicker = new ville.html.Element("div", null, {
        class: "ville-lightbox-kicker"
      });
      const kickerText = new ville.html.Text("");
      kicker.add(kickerText);

      const title = new ville.html.Element("h2", null, {
        class: "ville-lightbox-title"
      });
      const titleText = new ville.html.Text("");
      title.add(titleText);

      const desc = new ville.html.Element("p", null, {
        class: "ville-lightbox-desc"
      });
      const descText = new ville.html.Text("");
      desc.add(descText);

      const credit = new ville.html.Element("p", null, {
        class: "ville-lightbox-credit"
      });
      const creditText = new ville.html.Text("");
      credit.add(creditText);

      const cta = new ville.html.Element("a", null, {
        class: "ville-lightbox-cta",
        target: "_blank",
        rel: "noopener"
      });
      const ctaText = new ville.html.Text("");
      cta.add(ctaText);

      copy.add(kicker);
      copy.add(title);
      copy.add(desc);
      copy.add(credit);
      copy.add(cta);

      const controls = new ville.html.Element("div", null, {
        class: "ville-lightbox-controls"
      });

      const dots = new ville.html.Element("div", null, {
        class: "ville-lightbox-dots",
        role: "tablist",
        "aria-label": "Select slide"
      });

      const arrows = new ville.html.Element("div", null, {
        class: "ville-lightbox-arrows"
      });

      const prevBtn = new ville.html.Element("button", null, {
        type: "button",
        class: "ville-lightbox-arrow",
        "aria-label": "Previous slide"
      });
      prevBtn.add(new ville.html.Text("←"));
      prevBtn.addListener("click", () => this.prev());

      const nextBtn = new ville.html.Element("button", null, {
        type: "button",
        class: "ville-lightbox-arrow",
        "aria-label": "Next slide"
      });
      nextBtn.add(new ville.html.Text("→"));
      nextBtn.addListener("click", () => this.next());

      arrows.add(prevBtn);
      arrows.add(nextBtn);
      controls.add(dots);
      controls.add(arrows);
      bottom.add(copy);
      bottom.add(controls);
      stage.add(bottom);

      this.getChildControl("pane").getContentElement().add(stage);

      this.__stageEl = stage;
      this.__imgEl = img;
      this.__counterEl = counter;
      this.__counterText = counterText;
      this.__closeBtnEl = closeBtn;
      this.__closeBtnText = closeBtnText;
      this.__kickerEl = kicker;
      this.__kickerText = kickerText;
      this.__titleEl = title;
      this.__titleText = titleText;
      this.__descEl = desc;
      this.__descText = descText;
      this.__creditEl = credit;
      this.__creditText = creditText;
      this.__ctaEl = cta;
      this.__ctaText = ctaText;
      this.__dotsEl = dots;
      this.__prevBtnEl = prevBtn;
      this.__nextBtnEl = nextBtn;
    },

    /** Returns the currently active slide object, or `null` if empty. */
    getCurrentSlide() {
      const list = this.getSlides();
      if (!Array.isArray(list) || list.length === 0) {
        return null;
      }
      const idx = Math.max(0, Math.min(this.getActiveIndex(), list.length - 1));
      return list[idx] || null;
    },

    /** Advances to the next slide (wraps if `loop` is true). */
    next() {
      const list = this.getSlides();
      if (!Array.isArray(list) || list.length <= 1) {
        return;
      }
      const cur = this.getActiveIndex();
      if (cur + 1 < list.length) {
        this.setActiveIndex(cur + 1);
      } else if (this.getLoop()) {
        this.setActiveIndex(0);
      }
    },

    /** Moves to the previous slide (wraps if `loop` is true). */
    prev() {
      const list = this.getSlides();
      if (!Array.isArray(list) || list.length <= 1) {
        return;
      }
      const cur = this.getActiveIndex();
      if (cur - 1 >= 0) {
        this.setActiveIndex(cur - 1);
      } else if (this.getLoop()) {
        this.setActiveIndex(list.length - 1);
      }
    },

    /** Navigates directly to a specific zero-based slide index. */
    goTo(index) {
      const list = this.getSlides();
      if (!Array.isArray(list) || list.length === 0) {
        return;
      }
      const clamped = Math.max(0, Math.min(Number(index) || 0, list.length - 1));
      this.setActiveIndex(clamped);
    },

    /** Opens the lightbox, optionally jumping directly to a slide index. */
    openAt(index) {
      if (index !== undefined && index !== null) {
        this.goTo(index);
      }
      this.open();
    },

    _applySlides() {
      this._rebuildDots();
      const list = this.getSlides() || [];
      if (this.getActiveIndex() >= list.length && list.length > 0) {
        this.setActiveIndex(0);
      } else {
        this._renderSlide();
      }
    },

    _applyActiveIndex(value) {
      this._renderSlide();
      const slide = this.getCurrentSlide();
      if (slide) {
        this.fireDataEvent("slideChange", { index: value, slide });
      }
    },

    _applyMode(value, old) {
      this._syncModifierState("mode", value, old);
      const el = this.getContentElement();
      if (el) {
        el.setAttribute("data-mode", value || "fullscreen");
      }
    },

    _applyCloseLabel(value) {
      if (this.__closeBtnText) {
        this.__closeBtnText.setText(value || "Close");
        ville.ui.core.Widget.scheduleFlush();
      }
    },

    _applyShowCounter(value) {
      if (this.__counterEl) {
        this.__counterEl.setAttribute("data-hidden", value ? null : "true");
        ville.ui.core.Widget.scheduleFlush();
      }
    },

    _applyShowDots(value) {
      if (this.__dotsEl) {
        this.__dotsEl.setAttribute("data-hidden", value ? null : "true");
        ville.ui.core.Widget.scheduleFlush();
      }
    },

    _rebuildDots() {
      if (!this.__dotsEl) {
        return;
      }
      this.__dotsEl.removeAll();
      const list = this.getSlides() || [];
      list.forEach((slide, i) => {
        const dot = new ville.html.Element("button", null, {
          type: "button",
          class: "ville-lightbox-dot",
          role: "tab",
          "aria-label": `Slide ${i + 1}${slide?.title ? `: ${slide.title}` : ""}`,
          "aria-selected": String(i === this.getActiveIndex())
        });
        dot.addListener("click", () => this.goTo(i));
        this.__dotsEl.add(dot);
      });
    },

    _renderSlide() {
      if (!this.__imgEl) {
        return;
      }
      const list = this.getSlides() || [];
      const total = list.length;
      const idx = total > 0 ? Math.max(0, Math.min(this.getActiveIndex(), total - 1)) : 0;
      const slide = total > 0 ? list[idx] : null;

      if (slide) {
        this.__imgEl.setAttribute("src", slide.img || "");
        this.__imgEl.setAttribute("alt", slide.alt || slide.title || "");
        this.__counterText.setText(`${idx + 1} / ${total}`);

        this.__kickerText.setText(slide.kicker || "");
        this.__kickerEl.setAttribute("data-empty", slide.kicker ? null : "true");

        this.__titleText.setText(slide.title || "");
        this.__titleEl.setAttribute("data-empty", slide.title ? null : "true");

        const descStr = slide.description || slide.fact || "";
        this.__descText.setText(descStr);
        this.__descEl.setAttribute("data-empty", descStr ? null : "true");

        this.__creditText.setText(slide.credit || "");
        this.__creditEl.setAttribute("data-empty", slide.credit ? null : "true");

        if (slide.ctaLabel && slide.ctaHref) {
          this.__ctaText.setText(slide.ctaLabel);
          this.__ctaEl.setAttribute("href", slide.ctaHref);
          this.__ctaEl.setAttribute("data-empty", null);
        } else {
          this.__ctaText.setText("");
          this.__ctaEl.removeAttribute("href");
          this.__ctaEl.setAttribute("data-empty", "true");
        }
      } else {
        this.__imgEl.setAttribute("src", "");
        this.__imgEl.setAttribute("alt", "");
        this.__counterText.setText("0 / 0");
        this.__kickerText.setText("");
        this.__titleText.setText("");
        this.__descText.setText("");
        this.__creditText.setText("");
        this.__ctaText.setText("");
        this.__ctaEl.setAttribute("data-empty", "true");
      }

      const dotChildren = this.__dotsEl.getChildren ? this.__dotsEl.getChildren() : [];
      dotChildren.forEach((dot, i) => {
        dot.setAttribute("aria-selected", String(i === idx));
      });

      const disableNav = total <= 1;
      this.__prevBtnEl.setAttribute("disabled", disableNav ? "disabled" : null);
      this.__nextBtnEl.setAttribute("disabled", disableNav ? "disabled" : null);
      ville.ui.core.Widget.scheduleFlush();
    }
  },

  destruct() {
    this.__stageEl = null;
    this.__imgEl = null;
    this.__counterEl = null;
    this.__counterText = null;
    this.__closeBtnEl = null;
    this.__closeBtnText = null;
    this.__kickerEl = null;
    this.__kickerText = null;
    this.__titleEl = null;
    this.__titleText = null;
    this.__descEl = null;
    this.__descText = null;
    this.__creditEl = null;
    this.__creditText = null;
    this.__ctaEl = null;
    this.__ctaText = null;
    this.__dotsEl = null;
    this.__prevBtnEl = null;
    this.__nextBtnEl = null;
  }
});

  }
  return globalThis.ville?.ui?.overlay?.LightBox;
})();
export default LightBox;
