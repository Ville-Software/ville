import { ville, qx } from "../../kernel.js";
import __dep_0 from "../../html/Element.js";
import __dep_1 from "../../html/Text.js";
import __dep_2 from "../core/Widget.js";
import __dep_3 from "../icon/Default.js";

export const Carousel = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0, __dep_1, __dep_2, __dep_3);
  if (!globalThis.ville?.ui?.container?.Carousel) {
/**
 * Path B Browser-Native CSS Scroll Snap Carousel (`ville.ui.container.Carousel` — v1.1 Sprint 2, `WAP-01`).
 *
 * Built directly on native scrolling and CSS Scroll Snap (`T1`), following Modern Web Guidance
 * and WCAG 2.2.2 Pause/Stop/Hide:
 *  - Named `<section aria-roledescription="carousel">` region
 *  - Native `<button type="button">` Previous / Next controls (before track in DOM order)
 *    with focus redirection if an end control becomes disabled in finite mode
 *  - Explicit WCAG 2.2.2 Pause/Play toggle whenever `autoplay > 0`, auto-pausing on hover,
 *    keyboard focus, and `prefers-reduced-motion: reduce`
 *  - Natively scrollable snap track (`tabindex="0"`, `overscroll-behavior-x: contain`,
 *    `scroll-snap-type: x mandatory`, `scroll-behavior: smooth` gated by `prefers-reduced-motion`)
 *  - Per-slide `role="group"`, `aria-roledescription="slide"`, `aria-label="N of M"`
 *  - Visually hidden polite live status region announcing `"Slide N of M"` after user navigation
 *  - Marker `<nav>` with 24×24px WCAG 2.5.8 hit targets and non-color-only active shape (`aria-current="true"`)
 *  - Feature-detected `scrollend` (Baseline 2025) with debounced `scroll` fallback
 *
 * @example
 * const carousel = new ville.ui.container.Carousel({ accessibleLabel: "Featured releases" });
 * carousel.addSlide(card1);
 * carousel.addSlide(card2);
 * carousel.addSlide(card3);
 */
ville.Class.define("ville.ui.container.Carousel", {
  extend: ville.ui.core.Widget,

  /**
   * @param {Object|null} [options=null] Optional `{ accessibleLabel, orientation, loop, showControls, showIndicators, slidesPerView, gap, autoplay }`.
   */
  construct(options = null) {
    // @ts-ignore
    this.base(arguments);

    this.__slides = [];
    this.__slideWrappers = [];
    this.__markerBtns = [];
    this.__autoplayTimerId = null;
    this.__scrollDebounceId = null;
    this.__hoverOrFocusPaused = false;
    this.__userInteracted = false;
    this.__scrollBound = false;

    const rootEl = this.getContentElement();

    // 1. Controls bar (kept before track in DOM order per accessibility best practice)
    const controlsEl = new ville.html.Element("div", null, {
      class: "ville-carousel-controls"
    });

    const prevBtn = new ville.html.Element("button", null, {
      type: "button",
      class: "ville-carousel-btn",
      "data-direction": "previous",
      "aria-label": "Previous slide"
    });
    this._setButtonGlyph(prevBtn, "CHEVRON_LEFT", "‹");
    prevBtn.addListener("click", () => {
      this.__userInteracted = true;
      this.prev();
    });

    const nextBtn = new ville.html.Element("button", null, {
      type: "button",
      class: "ville-carousel-btn",
      "data-direction": "next",
      "aria-label": "Next slide"
    });
    this._setButtonGlyph(nextBtn, "CHEVRON_RIGHT", "›");
    nextBtn.addListener("click", () => {
      this.__userInteracted = true;
      this.next();
    });

    const playPauseBtn = new ville.html.Element("button", null, {
      type: "button",
      class: "ville-carousel-playpause",
      "aria-label": "Pause slide rotation",
      "aria-pressed": "false"
    });
    this._setButtonGlyph(playPauseBtn, "PAUSE", "❚❚");
    playPauseBtn.setStyle("display", "none");
    playPauseBtn.addListener("click", () => {
      this.togglePlay();
    });

    controlsEl.add(prevBtn);
    controlsEl.add(nextBtn);
    controlsEl.add(playPauseBtn);

    // 2. Natively scrollable CSS Scroll Snap track
    const trackEl = new ville.html.Element("div", null, {
      class: "ville-carousel-track",
      tabindex: "0",
      role: "group",
      "aria-label": "Slides"
    });

    // 3. Visually hidden polite live region (stays empty on initial load)
    const statusEl = new ville.html.Element("p", null, {
      class: "ville-sr-only",
      role: "status",
      "aria-live": "polite"
    });
    const statusText = new ville.html.Text("");
    statusEl.add(statusText);

    // 4. Direct slide marker navigation
    const markersNav = new ville.html.Element("nav", null, {
      class: "ville-carousel-markers",
      "aria-label": "Choose a slide"
    });

    rootEl.add(controlsEl);
    rootEl.add(trackEl);
    rootEl.add(statusEl);
    rootEl.add(markersNav);

    // Pause autoplay while user hovers or focuses inside the carousel
    rootEl.addListener("mouseenter", () => {
      this.__hoverOrFocusPaused = true;
      this._stopAutoplayTimer();
    });
    rootEl.addListener("mouseleave", () => {
      this.__hoverOrFocusPaused = false;
      this._syncAutoplayTimer();
    });
    rootEl.addListener("focusin", () => {
      this.__hoverOrFocusPaused = true;
      this._stopAutoplayTimer();
    });
    rootEl.addListener("focusout", () => {
      this.__hoverOrFocusPaused = false;
      this._syncAutoplayTimer();
    });
    rootEl.addListener("appear", () => {
      this._bindTrackScrollSync();
    });

    this.__controlsEl = controlsEl;
    this.__prevBtn = prevBtn;
    this.__nextBtn = nextBtn;
    this.__playPauseBtn = playPauseBtn;
    this.__trackEl = trackEl;
    this.__statusText = statusText;
    this.__markersNav = markersNav;

    this.initOrientation();
    this.initLoop();
    this.initShowControls();
    this.initShowIndicators();
    this.initSlidesPerView();
    this.initGap();
    this.initAccessibleLabel();

    const opts = options && typeof options === "object" ? options : {};
    if (opts.accessibleLabel) this.setAccessibleLabel(String(opts.accessibleLabel));
    if (opts.orientation) this.setOrientation(opts.orientation);
    if (typeof opts.loop === "boolean") this.setLoop(opts.loop);
    if (typeof opts.showControls === "boolean") this.setShowControls(opts.showControls);
    if (typeof opts.showIndicators === "boolean") this.setShowIndicators(opts.showIndicators);
    if (typeof opts.slidesPerView === "number") this.setSlidesPerView(opts.slidesPerView);
    if (opts.gap != null) this.setGap(String(opts.gap));
    if (typeof opts.autoplay === "number") this.setAutoplay(opts.autoplay);

    this._syncControlsAndMarkers(false);
  },

  events: {
    /** Fired when the active slide index changes. Data: `{ index, count }`. */
    slideChange: "ville.event.type.Data"
  },

  properties: {
    appearance: {
      refine: true,
      init: "carousel"
    },

    /** Zero-based index of the active slide. */
    activeIndex: {
      check: "Integer",
      init: 0,
      apply: "_applyActiveIndex",
      event: "changeActiveIndex"
    },

    /** Scroll axis (`"horizontal"` or `"vertical"`). */
    orientation: {
      check: ["horizontal", "vertical"],
      init: "horizontal",
      apply: "_applyOrientation",
      event: "changeOrientation"
    },

    /** Wrap navigation seamlessly between first and last slides. */
    loop: {
      check: "Boolean",
      init: true,
      apply: "_syncControlsAndMarkers",
      event: "changeLoop"
    },

    /** Show Previous / Next navigation buttons. */
    showControls: {
      check: "Boolean",
      init: true,
      apply: "_applyShowControls",
      event: "changeShowControls"
    },

    /** Show slide marker dot buttons beneath the track. */
    showIndicators: {
      check: "Boolean",
      init: true,
      apply: "_applyShowIndicators",
      event: "changeShowIndicators"
    },

    /** Number of slides visible simultaneously in the track (`>= 1`). */
    slidesPerView: {
      check: "Number",
      init: 1,
      apply: "_applySlidesPerView",
      event: "changeSlidesPerView"
    },

    /** CSS gap between slides (e.g. `"0px"`, `"1rem"`). */
    gap: {
      check: "String",
      init: "0px",
      apply: "_applyGap",
      event: "changeGap"
    },

    /** Autoplay interval in milliseconds (`0` disables automatic rotation). */
    autoplay: {
      check: "Integer",
      init: 0,
      apply: "_applyAutoplay",
      event: "changeAutoplay"
    },

    /** Whether autoplay rotation is manually paused by the user. */
    paused: {
      check: "Boolean",
      init: false,
      apply: "_applyPaused",
      event: "changePaused"
    },

    /** Accessible section label (`aria-label`). */
    accessibleLabel: {
      check: "String",
      init: "Carousel",
      apply: "_applyAccessibleLabel",
      event: "changeAccessibleLabel"
    }
  },

  members: {
    /** @type {ville.ui.core.Widget[]} @private */
    __slides: null,
    /** @type {ville.html.Element[]} @private */
    __slideWrappers: null,
    /** @type {ville.html.Element[]} @private */
    __markerBtns: null,
    /** @type {ville.html.Element|null} @private */
    __controlsEl: null,
    /** @type {ville.html.Element|null} @private */
    __prevBtn: null,
    /** @type {ville.html.Element|null} @private */
    __nextBtn: null,
    /** @type {ville.html.Element|null} @private */
    __playPauseBtn: null,
    /** @type {ville.html.Element|null} @private */
    __trackEl: null,
    /** @type {ville.html.Text|null} @private */
    __statusText: null,
    /** @type {ville.html.Element|null} @private */
    __markersNav: null,
    /** @type {ReturnType<typeof setInterval>|null} @private */
    __autoplayTimerId: null,
    /** @type {ReturnType<typeof setTimeout>|null} @private */
    __scrollDebounceId: null,
    /** @type {boolean} @private */
    __hoverOrFocusPaused: false,
    /** @type {boolean} @private */
    __userInteracted: false,
    /** @type {boolean} @private */
    __scrollBound: false,

    /**
     * Returns `<section class="ville-carousel" aria-roledescription="carousel">`.
     *
     * @returns {ville.html.Element}
     * @override
     */
    _createContentElement() {
      return new ville.html.Element("section", null, {
        class: "ville-carousel",
        "aria-roledescription": "carousel",
        "aria-label": "Carousel"
      });
    },

    /**
     * Append a slide widget to the carousel track.
     *
     * @param {ville.ui.core.Widget|ville.html.Element} widget Slide content.
     * @param {string|null} [markerLabel=null] Optional custom accessible name for the slide's marker button.
     * @returns {this}
     */
    addSlide(widget, markerLabel = null) {
      if (!widget || !this.__trackEl) return this;
      const wrapper = new ville.html.Element("div", null, {
        class: "ville-carousel-slide",
        role: "group",
        "aria-roledescription": "slide"
      });
      if (markerLabel) {
        wrapper.setAttribute("data-marker-name", String(markerLabel));
      }
      if (typeof widget.getContentElement === "function") {
        wrapper.add(widget.getContentElement());
      } else {
        wrapper.add(widget);
      }
      this.__slides.push(widget);
      this.__slideWrappers.push(wrapper);
      this.__trackEl.add(wrapper);

      this._rebuildSlideMetadataAndMarkers();
      this._syncControlsAndMarkers(false);
      this._syncAutoplayTimer();
      return this;
    },

    /**
     * Ergonomic alias for `addSlide(...)`, supporting variadic slide widgets.
     *
     * @param {...(ville.ui.core.Widget|ville.html.Element)} slides
     * @returns {this}
     */
    add(...slides) {
      for (const s of slides) {
        this.addSlide(s);
      }
      return this;
    },

    /**
     * Remove a slide widget from the carousel track.
     *
     * @param {ville.ui.core.Widget|ville.html.Element} widget Slide to remove.
     * @returns {this}
     */
    removeSlide(widget) {
      const idx = this.__slides.indexOf(widget);
      if (idx === -1) return this;
      const wrapper = this.__slideWrappers[idx];
      this.__slides.splice(idx, 1);
      this.__slideWrappers.splice(idx, 1);
      if (wrapper && this.__trackEl) {
        this.__trackEl.remove(wrapper);
      }
      const nextIdx = Math.min(this.getActiveIndex(), Math.max(0, this.__slides.length - 1));
      this._rebuildSlideMetadataAndMarkers();
      if (nextIdx !== this.getActiveIndex()) {
        this.setActiveIndex(nextIdx);
      } else {
        this._syncControlsAndMarkers(false);
      }
      return this;
    },

    /**
     * Returns a shallow copy of the current slide list.
     *
     * @returns {Array<ville.ui.core.Widget|ville.html.Element>}
     */
    getSlides() {
      return this.__slides ? this.__slides.slice() : [];
    },

    /**
     * Navigate to a specific 0-based slide index (wrapping if `loop` is `true`).
     *
     * @param {number} index Target slide index.
     * @returns {this}
     */
    goTo(index) {
      const count = this.__slides ? this.__slides.length : 0;
      if (count === 0) return this;
      let target = Math.floor(Number(index) || 0);
      if (this.getLoop()) {
        target = ((target % count) + count) % count;
      } else {
        target = Math.max(0, Math.min(count - 1, target));
      }
      this.__userInteracted = true;
      if (target === this.getActiveIndex()) {
        this._scrollToSlide(target);
        return this;
      }
      this.setActiveIndex(target);
      return this;
    },

    /** Advance to the next slide. */
    next() {
      const count = this.__slides ? this.__slides.length : 0;
      if (count === 0) return this;
      return this.goTo(this.getActiveIndex() + 1);
    },

    /** Navigate to the previous slide. */
    prev() {
      const count = this.__slides ? this.__slides.length : 0;
      if (count === 0) return this;
      return this.goTo(this.getActiveIndex() - 1);
    },

    /** Resume autoplay rotation. */
    play() {
      this.setPaused(false);
      return this;
    },

    /** Pause autoplay rotation (WCAG 2.2.2). */
    pause() {
      this.setPaused(true);
      return this;
    },

    /** Toggle autoplay paused state. */
    togglePlay() {
      this.setPaused(!this.getPaused());
      return this;
    },

    _setButtonGlyph(btnEl, glyphKey, fallbackText) {
      btnEl.removeAll();
      if (ville.ui.icon && ville.ui.icon.Default) {
        const iconEl = ville.ui.icon.Default.createElement(glyphKey, {
          size: 16,
          useSprite: true
        });
        if (iconEl) {
          btnEl.add(iconEl);
          return;
        }
      }
      btnEl.add(new ville.html.Text(fallbackText));
    },

    _applyAccessibleLabel(value) {
      this._setAttribute("aria-label", value || "Carousel");
    },

    _applyOrientation(value) {
      this._setAttribute("data-orientation", value || "horizontal");
    },

    _applyShowControls(value) {
      if (this.__prevBtn && this.__nextBtn) {
        const disp = value ? "" : "none";
        this.__prevBtn.setStyle("display", disp);
        this.__nextBtn.setStyle("display", disp);
      }
    },

    _applyShowIndicators(value) {
      if (this.__markersNav) {
        this.__markersNav.setStyle("display", value ? "" : "none");
      }
    },

    _applySlidesPerView(value) {
      const n = Math.max(1, Number(value) || 1);
      if (this.__trackEl) {
        this.__trackEl.setStyle("--ville-carousel-slide-size", `${(100 / n).toFixed(4)}%`);
      }
    },

    _applyGap(value) {
      if (this.__trackEl) {
        this.__trackEl.setStyle("--ville-carousel-gap", value || "0px");
      }
    },

    _applyAutoplay(ms) {
      const enabled = typeof ms === "number" && ms > 0;
      if (this.__playPauseBtn) {
        this.__playPauseBtn.setStyle("display", enabled ? "" : "none");
      }
      this._syncAutoplayTimer();
    },

    _applyPaused(isPaused) {
      if (this.__playPauseBtn) {
        this.__playPauseBtn.setAttribute("aria-pressed", isPaused ? "true" : "false");
        this.__playPauseBtn.setAttribute(
          "aria-label",
          isPaused ? "Start slide rotation" : "Pause slide rotation"
        );
        this._setButtonGlyph(
          this.__playPauseBtn,
          isPaused ? "PLAY" : "PAUSE",
          isPaused ? "▶" : "❚❚"
        );
      }
      this._syncAutoplayTimer();
    },

    _applyActiveIndex(value) {
      const count = this.__slides ? this.__slides.length : 0;
      this._scrollToSlide(value);
      this._syncControlsAndMarkers(this.__userInteracted);
      this.fireDataEvent("slideChange", { index: value, count });
    },

    _rebuildSlideMetadataAndMarkers() {
      if (!this.__markersNav) return;
      this.__markersNav.removeAll();
      this.__markerBtns = [];

      const count = this.__slideWrappers.length;
      for (let i = 0; i < count; i++) {
        const wrapper = this.__slideWrappers[i];
        wrapper.setAttribute("data-index", String(i));
        wrapper.setAttribute("aria-label", `${i + 1} of ${count}`);

        const customName = wrapper.getAttribute("data-marker-name");
        const markerBtn = new ville.html.Element("button", null, {
          type: "button",
          class: "ville-carousel-marker",
          "aria-label": customName || `Go to slide ${i + 1}`,
          "aria-current": i === this.getActiveIndex() ? "true" : "false"
        });
        const targetIndex = i;
        markerBtn.addListener("click", () => {
          this.__userInteracted = true;
          this.goTo(targetIndex);
        });
        this.__markerBtns.push(markerBtn);
        this.__markersNav.add(markerBtn);
      }
      ville.ui.core.Widget.scheduleFlush();
    },

    _syncControlsAndMarkers(announce) {
      const count = this.__slides ? this.__slides.length : 0;
      const idx = Math.max(0, Math.min(Math.max(0, count - 1), this.getActiveIndex()));
      const loop = this.getLoop();

      const disablePrev = count <= 1 || (!loop && idx <= 0);
      const disableNext = count <= 1 || (!loop && idx >= count - 1);

      // Focus redirection per accessibility guidance when active button becomes disabled
      if (typeof document !== "undefined") {
        const prevDom = this.__prevBtn ? this.__prevBtn.getDomElement() : null;
        const nextDom = this.__nextBtn ? this.__nextBtn.getDomElement() : null;
        if (disablePrev && prevDom && document.activeElement === prevDom && nextDom && !disableNext) {
          nextDom.focus();
        } else if (disableNext && nextDom && document.activeElement === nextDom && prevDom && !disablePrev) {
          prevDom.focus();
        }
      }

      if (this.__prevBtn) {
        this.__prevBtn.setAttribute("disabled", disablePrev ? true : null);
      }
      if (this.__nextBtn) {
        this.__nextBtn.setAttribute("disabled", disableNext ? true : null);
      }

      for (let i = 0; i < this.__markerBtns.length; i++) {
        this.__markerBtns[i].setAttribute("aria-current", i === idx ? "true" : "false");
      }

      if (announce && count > 0 && this.__statusText) {
        this.__statusText.setText(`Slide ${idx + 1} of ${count}`);
      }
      ville.ui.core.Widget.scheduleFlush();
    },

    _scrollToSlide(index) {
      if (typeof window === "undefined" || !this.__trackEl) return;
      const trackDom = this.__trackEl.getDomElement();
      const wrapper = this.__slideWrappers[index];
      const slideDom = wrapper ? wrapper.getDomElement() : null;
      if (!trackDom || !slideDom || typeof trackDom.scrollTo !== "function") return;

      const reduced =
        typeof window.matchMedia === "function" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const behavior = reduced ? "auto" : "smooth";

      if (this.getOrientation() === "vertical") {
        trackDom.scrollTo({ top: slideDom.offsetTop, behavior });
      } else {
        trackDom.scrollTo({ left: slideDom.offsetLeft, behavior });
      }
    },

    _bindTrackScrollSync() {
      if (this.__scrollBound || typeof window === "undefined" || !this.__trackEl) return;
      const trackDom = this.__trackEl.getDomElement();
      if (!trackDom) return;
      this.__scrollBound = true;

      const handleSettled = () => {
        if (this.isDisposed() || !this.__slideWrappers || this.__slideWrappers.length === 0) return;
        const vertical = this.getOrientation() === "vertical";
        const scrollPos = vertical ? trackDom.scrollTop : trackDom.scrollLeft;
        let nearest = 0;
        let minDist = Infinity;
        for (let i = 0; i < this.__slideWrappers.length; i++) {
          const dom = this.__slideWrappers[i].getDomElement();
          if (!dom) continue;
          const pos = vertical ? dom.offsetTop : dom.offsetLeft;
          const dist = Math.abs(pos - scrollPos);
          if (dist < minDist) {
            minDist = dist;
            nearest = i;
          }
        }
        if (nearest !== this.getActiveIndex()) {
          this.__userInteracted = true;
          this.setActiveIndex(nearest);
        }
      };

      if ("onscrollend" in window) {
        trackDom.addEventListener("scrollend", handleSettled, { passive: true });
      } else {
        trackDom.addEventListener(
          "scroll",
          () => {
            if (this.__scrollDebounceId !== null) clearTimeout(this.__scrollDebounceId);
            this.__scrollDebounceId = setTimeout(handleSettled, 120);
          },
          { passive: true }
        );
      }
    },

    _syncAutoplayTimer() {
      this._stopAutoplayTimer();
      const ms = this.getAutoplay();
      if (
        typeof window === "undefined" ||
        !ms ||
        ms <= 0 ||
        this.getPaused() ||
        this.__hoverOrFocusPaused ||
        !this.__slides ||
        this.__slides.length < 2
      ) {
        return;
      }
      const reduced =
        typeof window.matchMedia === "function" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced) return;

      this.__autoplayTimerId = setInterval(() => {
        if (this.isDisposed()) {
          this._stopAutoplayTimer();
          return;
        }
        this.next();
      }, ms);
    },

    _stopAutoplayTimer() {
      if (this.__autoplayTimerId !== null) {
        clearInterval(this.__autoplayTimerId);
        this.__autoplayTimerId = null;
      }
    }
  },

  destruct() {
    this._stopAutoplayTimer();
    if (this.__scrollDebounceId !== null) {
      clearTimeout(this.__scrollDebounceId);
      this.__scrollDebounceId = null;
    }
    this.__slides = null;
    this.__slideWrappers = null;
    this.__markerBtns = null;
    this.__controlsEl = null;
    this.__prevBtn = null;
    this.__nextBtn = null;
    this.__playPauseBtn = null;
    this.__trackEl = null;
    this.__statusText = null;
    this.__markersNav = null;
  }
});

  }
  return globalThis.ville?.ui?.container?.Carousel;
})();
export default Carousel;
