import { ville, qx } from "../../kernel.js";
import __dep_0 from "../../html/Element.js";
import __dep_1 from "../../html/Text.js";
import __dep_2 from "../core/Widget.js";
import __dep_3 from "../icon/Default.js";

export const Timeline = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0, __dep_1, __dep_2, __dep_3);
  if (!globalThis.ville?.ui?.data?.Timeline) {
/**
 * Path B Semantic Chronological Timeline (`ville.ui.data.Timeline` — v1.1 Sprint 2, `WAP-01`).
 *
 * Renders an ordered HTML5 `<ol class="ville-timeline">` list of chronological events,
 * audit logs, or workflow history entries with status-colored bullets, optional icon glyphs,
 * native `<time>` stamps, nested widget content slots, and RTL-safe alignment
 * (`"left"`, `"right"`, `"alternate"`).
 *
 * @example
 * const tl = new ville.ui.data.Timeline([
 *   { title: "Build passed", timestamp: "10:04 AM", status: "completed" },
 *   { title: "Deploying to prod", timestamp: "10:06 AM", status: "active" },
 *   { title: "Smoke tests", status: "pending" }
 * ]);
 */
ville.Class.define("ville.ui.data.Timeline", {
  extend: ville.ui.core.Widget,

  /**
   * @param {Array<{title:string, description?:string, timestamp?:string, dateTime?:string, status?:string, icon?:string, content?:ville.ui.core.Widget|string}>|null} [items=null]
   * @param {Object|null} [options=null] Optional `{ active, align, reverse, lineVariant, bulletSize }`.
   */
  construct(items = null, options = null) {
    // @ts-ignore
    this.base(arguments);

    this.initAlign();
    this.initReverse();
    this.initLineVariant();
    this.initBulletSize();

    if (options && typeof options === "object") {
      if (typeof options.active === "number") this.setActive(options.active);
      if (options.align) this.setAlign(options.align);
      if (typeof options.reverse === "boolean") this.setReverse(options.reverse);
      if (options.lineVariant) this.setLineVariant(options.lineVariant);
      if (options.bulletSize) this.setBulletSize(options.bulletSize);
    }

    if (Array.isArray(items)) {
      this.setItems(items);
    }
  },

  properties: {
    appearance: {
      refine: true,
      init: "timeline"
    },

    /** Array of chronological timeline entry descriptors. */
    items: {
      check: "Array",
      nullable: true,
      init: null,
      apply: "_rebuild",
      event: "changeItems"
    },

    /** Optional 0-based active index: entries before it become `"completed"`, entry at index `"active"`. */
    active: {
      check: "Integer",
      nullable: true,
      init: null,
      apply: "_rebuild",
      event: "changeActive"
    },

    /** Bullet & connector alignment (`"left"`, `"right"`, `"alternate"`). */
    align: {
      check: ["left", "right", "alternate"],
      init: "left",
      themeable: true,
      apply: "_applyAlign",
      event: "changeAlign"
    },

    /** Reverse visual display order of entries (newest first). */
    reverse: {
      check: "Boolean",
      init: false,
      apply: "_rebuild",
      event: "changeReverse"
    },

    /** Connector line stroke style (`"solid"`, `"dashed"`, `"dotted"`). */
    lineVariant: {
      check: ["solid", "dashed", "dotted"],
      init: "solid",
      apply: "_applyLineVariant",
      event: "changeLineVariant"
    },

    /** Bullet indicator size (`"sm"`, `"md"`, `"lg"`). */
    bulletSize: {
      check: ["sm", "md", "lg"],
      init: "md",
      apply: "_applyBulletSize",
      event: "changeBulletSize"
    }
  },

  members: {
    /**
     * Returns a semantic HTML5 `<ol>` root element (`T2`).
     *
     * @returns {ville.html.Element}
     * @override
     */
    _createContentElement() {
      return new ville.html.Element("ol", null, {
        class: "ville-timeline"
      });
    },

    /**
     * Append a single entry descriptor and re-render the timeline.
     *
     * @param {Object} item Timeline entry descriptor.
     * @returns {this}
     */
    addItem(item) {
      if (!item || typeof item !== "object") return this;
      const next = Array.isArray(this.getItems()) ? this.getItems().slice() : [];
      next.push(item);
      this.setItems(next);
      return this;
    },

    _applyAlign(value) {
      this._setAttribute("data-align", value || "left");
    },

    _applyLineVariant(value) {
      this._setAttribute("data-line-variant", value || "solid");
    },

    _applyBulletSize(value) {
      this._setAttribute("data-bullet-size", value || "md");
    },

    /** @protected */
    _rebuild() {
      const rootEl = this.getContentElement();
      rootEl.removeAll();

      const raw = this.getItems();
      if (!Array.isArray(raw) || raw.length === 0) return;

      const activeIdx = this.getActive();
      const entries = raw.map((entry, idx) => ({ entry, originalIndex: idx }));
      if (this.getReverse()) {
        entries.reverse();
      }

      for (let i = 0; i < entries.length; i++) {
        const { entry, originalIndex } = entries[i];
        if (!entry || typeof entry !== "object") continue;

        let status = entry.status || "pending";
        if (!entry.status && typeof activeIdx === "number") {
          if (originalIndex < activeIdx) status = "completed";
          else if (originalIndex === activeIdx) status = "active";
          else status = "pending";
        }

        const liAttrs = {
          class: "ville-timeline-item",
          "data-status": status
        };
        if (status === "active") {
          liAttrs["aria-current"] = "step";
        }
        const li = new ville.html.Element("li", null, liAttrs);

        const rail = new ville.html.Element("div", null, {
          class: "ville-timeline-rail",
          "aria-hidden": "true"
        });
        const bullet = new ville.html.Element("span", null, {
          class: "ville-timeline-bullet"
        });
        if (entry.icon && ville.ui.icon && ville.ui.icon.Default) {
          const iconEl = ville.ui.icon.Default.createElement(entry.icon, {
            size: 13,
            useSprite: true
          });
          if (iconEl) {
            bullet.add(iconEl);
            bullet.setAttribute("data-has-icon", "true");
          }
        }
        rail.add(bullet);

        const body = new ville.html.Element("div", null, {
          class: "ville-timeline-body"
        });

        const header = new ville.html.Element("div", null, {
          class: "ville-timeline-header"
        });
        const titleEl = new ville.html.Element("div", null, {
          class: "ville-timeline-title"
        });
        titleEl.add(new ville.html.Text(entry.title != null ? String(entry.title) : ""));
        header.add(titleEl);

        if (entry.timestamp != null && entry.timestamp !== "") {
          const timeAttrs = { class: "ville-timeline-time" };
          if (entry.dateTime) {
            timeAttrs.datetime = String(entry.dateTime);
          }
          const timeEl = new ville.html.Element("time", null, timeAttrs);
          timeEl.add(new ville.html.Text(String(entry.timestamp)));
          header.add(timeEl);
        }
        body.add(header);

        if (entry.description != null && entry.description !== "") {
          const descEl = new ville.html.Element("p", null, {
            class: "ville-timeline-description"
          });
          descEl.add(new ville.html.Text(String(entry.description)));
          body.add(descEl);
        }

        if (entry.content != null) {
          const contentWrap = new ville.html.Element("div", null, {
            class: "ville-timeline-content"
          });
          if (typeof entry.content.getContentElement === "function") {
            contentWrap.add(entry.content.getContentElement());
          } else if (entry.content instanceof ville.html.Element) {
            contentWrap.add(entry.content);
          } else {
            contentWrap.add(new ville.html.Text(String(entry.content)));
          }
          body.add(contentWrap);
        }

        li.add(rail);
        li.add(body);
        rootEl.add(li);
      }

      ville.ui.core.Widget.scheduleFlush();
    }
  }
});

  }
  return globalThis.ville?.ui?.data?.Timeline;
})();
export default Timeline;
