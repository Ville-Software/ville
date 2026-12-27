import { ville, qx } from "../kernel.js";
import __dep_0 from "./Element.js";

export const Hydrator = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0);
  if (!globalThis.ville?.html?.Hydrator) {
/**
 * Progressive Islands Hydrator (`ville.html.Hydrator`) for SSR & SSG pages
 * emitted by `ville.html.Serializer` (`@villeui/core/ssr`).
 *
 * Marks widgets with deterministic island metadata (`markIsland`) prior to
 * server/static serialization and progressively binds live `ville.ui.core.Widget`
 * instances onto existing static DOM nodes (`hydrateIsland`, `hydrateAll`) via
 * `ville.html.Element#useElement()` — preserving existing DOM node identity with
 * zero node duplication and attaching buffered native DOM listeners in place.
 *
 * @ignore(document)
 */
ville.Class.define("ville.html.Hydrator", {
  type: "static",

  statics: {
    /**
     * Monotonic counter used to assign deterministic fallback island IDs during SSR/SSG.
     *
     * @type {number}
     * @private
     */
    __islandCounter: 0,

    /**
     * Resets the internal island ID counter (useful for deterministic per-request SSR passes).
     */
    resetIslandCounter() {
      ville.html.Hydrator.__islandCounter = 0;
    },

    /**
     * Marks a `ville.ui.core.Widget` (or `ville.html.Element`) as an interactive hydration
     * island prior to SSR/SSG serialization by assigning:
     *  - a deterministic `id` (preserving any existing `domId` / `id` attribute),
     *  - `data-ville-island="<islandName>"`, and
     *  - optional JSON-serialized `data-ville-props`.
     *
     * @param {any} widget Target widget or `ville.html.Element`.
     * @param {string} islandName Registry key matched during `hydrateAll()`.
     * @param {Object|Array|string|number|boolean|null} [props=null] Optional JSON-serializable hydration props.
     * @returns {any} The marked `widget` for fluent chaining.
     */
    markIsland(widget, islandName, props = null) {
      if (!widget || !islandName) {
        return widget || null;
      }

      const el =
        typeof widget.getContentElement === "function"
          ? widget.getContentElement()
          : widget;

      if (!el || typeof el.setAttribute !== "function") {
        return widget;
      }

      let domId =
        (typeof widget.getDomId === "function" && widget.getDomId()) ||
        (typeof el.getAttribute === "function" && el.getAttribute("id")) ||
        null;

      if (!domId) {
        const slug =
          String(islandName)
            .toLowerCase()
            .replace(/[^a-z0-9_-]+/g, "-")
            .replace(/^-+|-+$/g, "") || "island";
        ville.html.Hydrator.__islandCounter += 1;
        domId = `ville-island-${slug}-${ville.html.Hydrator.__islandCounter}`;
        if (typeof widget.setDomId === "function") {
          widget.setDomId(domId);
        } else {
          el.setAttribute("id", domId);
        }
      } else if (typeof el.getAttribute === "function" && !el.getAttribute("id")) {
        el.setAttribute("id", domId);
      }

      el.setAttribute("data-ville-island", String(islandName));

      if (props !== null && props !== undefined) {
        el.setAttribute("data-ville-props", JSON.stringify(props));
      }

      return widget;
    },

    /**
     * Recursively adopts matching child DOM nodes already rendered by SSR/SSG so
     * nested widgets and text nodes bind in place without `document.createElement`.
     *
     * @param {any} vNode Virtual `ville.html.Node` parent already bound to `domNode`.
     * @param {Node} domNode Existing live DOM node.
     * @private
     */
    __adoptChildren(vNode, domNode) {
      if (!vNode || !domNode) {
        return;
      }
      const vChildren =
        typeof vNode.getChildren === "function" ? vNode.getChildren() : null;
      const domChildren = domNode.childNodes;
      if (!vChildren || !vChildren.length || !domChildren || !domChildren.length) {
        return;
      }

      let domCursor = 0;
      for (let i = 0; i < vChildren.length; i++) {
        const vChild = vChildren[i];
        if (
          !vChild ||
          (typeof vChild.getDomElement === "function" && vChild.getDomElement())
        ) {
          continue;
        }

        const expectedName =
          typeof vChild.getNodeName === "function"
            ? String(vChild.getNodeName() || "").toLowerCase()
            : "";

        let matched = null;
        for (let j = domCursor; j < domChildren.length; j++) {
          const candidate = domChildren[j];
          if (!candidate || candidate.$$elementObject) {
            continue;
          }
          const candName = String(candidate.nodeName || "").toLowerCase();
          if (expectedName === "#text") {
            if (candidate.nodeType === 3 || candName === "#text") {
              matched = candidate;
              domCursor = j + 1;
              break;
            }
          } else if (candName === expectedName) {
            matched = candidate;
            domCursor = j + 1;
            break;
          }
        }

        if (!matched) {
          continue;
        }

        if (expectedName === "#text") {
          if (typeof vChild._connectDomNode === "function") {
            vChild._connectDomNode(matched);
          }
        } else if (typeof vChild.useElement === "function") {
          ville.html.Hydrator.__preserveExistingClasses(vChild, matched);
          vChild.useElement(matched);
          ville.html.Hydrator.__adoptChildren(vChild, matched);
        }
      }
    },

    /**
     * Preserves any SSR-rendered CSS classes already present on `domNode` inside
     * `vEl`'s buffered class list so appearance sync does not erase static classes.
     *
     * @param {any} vEl Virtual `ville.html.Element`.
     * @param {Element} domNode Existing live DOM element.
     * @private
     */
    __preserveExistingClasses(vEl, domNode) {
      if (!vEl || !domNode || typeof vEl.addClass !== "function") {
        return;
      }
      const existingClass =
        (typeof domNode.getAttribute === "function" && domNode.getAttribute("class")) ||
        (typeof domNode.className === "string" ? domNode.className : "");
      if (existingClass && existingClass.trim()) {
        vEl.addClass(existingClass);
      }
    },

    /**
     * Synchronizes appearance and flushes pending attribute/style mutations onto an
     * adopted subtree without triggering `document.createElement` on unmounted children.
     *
     * @param {any} target Root hydrated widget or virtual node.
     * @private
     */
    __syncAdoptedSubtree(target) {
      if (!target || typeof target !== "object") {
        return;
      }

      if (typeof target.syncAppearance === "function" && !target.isDisposed?.()) {
        target.syncAppearance();
      }

      const vEl =
        typeof target.getContentElement === "function"
          ? target.getContentElement()
          : target;

      if (vEl && typeof vEl.getDomElement === "function" && vEl.getDomElement()) {
        if (typeof vEl._syncData === "function") {
          vEl._syncData();
        }
        if (
          !vEl._modifiedChildren &&
          typeof vEl.toHashCode === "function" &&
          ville.html &&
          ville.html.Element &&
          ville.html.Element._modified
        ) {
          delete ville.html.Element._modified[vEl.toHashCode()];
        }
      }

      const children =
        vEl && typeof vEl.getChildren === "function" ? vEl.getChildren() : null;
      if (children && children.length > 0) {
        for (let i = 0; i < children.length; i++) {
          const child = children[i];
          if (!child) {
            continue;
          }
          const ownerWidget = child._qxObject;
          if (ownerWidget && ownerWidget !== target) {
            ville.html.Hydrator.__syncAdoptedSubtree(ownerWidget);
          } else if (typeof child.getDomElement === "function" && child.getDomElement()) {
            ville.html.Hydrator.__syncAdoptedSubtree(child);
          }
        }
      }
    },

    /**
     * Hydrates a single static/SSR DOM node with a live `ville.ui.core.Widget` instance
     * created by `widgetFactory(existingDomId, staticNode, props)` without replacing or
     * duplicating the existing DOM element.
     *
     * @param {string|Element} domIdOrEl Existing DOM element ID string or DOM element reference.
     * @param {(existingDomId: string|null, staticNode: Element, props?: any) => any} widgetFactory
     *   Factory creating the widget for this island.
     * @param {{ props?: any, syncAppearance?: boolean, force?: boolean }} [options={}] Hydration options.
     * @returns {any|null} The hydrated widget instance, or `null` if the target node was not found.
     */
    hydrateIsland(domIdOrEl, widgetFactory, options = {}) {
      if (!domIdOrEl || typeof widgetFactory !== "function") {
        return null;
      }

      const opts = options || {};
      let staticNode = null;
      let existingDomId = null;

      if (typeof domIdOrEl === "string") {
        existingDomId = domIdOrEl;
        if (typeof document !== "undefined" && document && typeof document.getElementById === "function") {
          staticNode = document.getElementById(domIdOrEl);
        }
      } else if (typeof domIdOrEl === "object") {
        staticNode = domIdOrEl;
        existingDomId =
          (typeof staticNode.getAttribute === "function" && staticNode.getAttribute("id")) ||
          staticNode.id ||
          null;
      }

      if (!staticNode) {
        return null;
      }

      // Return existing live widget idempotently if already hydrated
      if (
        !opts.force &&
        staticNode.$$qxObject &&
        typeof staticNode.$$qxObject.isDisposed === "function" &&
        !staticNode.$$qxObject.isDisposed()
      ) {
        return staticNode.$$qxObject;
      }

      const widget = widgetFactory(existingDomId, staticNode, opts.props);
      if (!widget) {
        return null;
      }

      const el =
        typeof widget.getContentElement === "function"
          ? widget.getContentElement()
          : widget;

      if (el && typeof el.getDomElement === "function") {
        const currentDom = el.getDomElement();
        if (!currentDom) {
          ville.html.Hydrator.__preserveExistingClasses(el, staticNode);
          if (typeof el.useElement === "function") {
            el.useElement(staticNode);
          }
        } else if (currentDom === staticNode) {
          ville.html.Hydrator.__preserveExistingClasses(el, staticNode);
        }

        // Adopt matching SSR child nodes without calling document.createElement
        if (el.getDomElement() === staticNode) {
          ville.html.Hydrator.__adoptChildren(el, staticNode);
        }

        // Mark standalone hydrated island as a root so subsequent mutations flush cleanly
        if (
          typeof el.setRoot === "function" &&
          typeof el.isInRoot === "function" &&
          !el.isInRoot() &&
          (typeof el.getParent !== "function" || !el.getParent())
        ) {
          el.setRoot(true);
        }
      }

      if (opts.syncAppearance !== false) {
        ville.html.Hydrator.__syncAdoptedSubtree(widget);
      }

      if (el && typeof el.setAttribute === "function") {
        el.setAttribute("data-ville-hydrated", "true", true);
      } else if (typeof staticNode.setAttribute === "function") {
        staticNode.setAttribute("data-ville-hydrated", "true");
      }

      return widget;
    },

    /**
     * Scans `[data-ville-island]` elements under `root` (defaults to `document`),
     * resolves each element's `data-ville-island` name against `registry`, parses
     * optional JSON props from `data-ville-props`, hydrates each matching island via
     * `hydrateIsland()`, and returns a `Map` of `{ domId -> widget }`.
     *
     * @param {Record<string, (existingDomId: string|null, staticNode: Element, props?: any) => any>} registry
     *   Map of island names to widget factory functions.
     * @param {Document|Element} [root] Root DOM container to scan (defaults to `document`).
     * @returns {Map<string, any>} Map keyed by DOM `id` to hydrated widget instances.
     */
    hydrateAll(registry, root) {
      const hydrated = new Map();
      if (!registry || typeof registry !== "object") {
        return hydrated;
      }

      const scope =
        root || (typeof document !== "undefined" ? document : null);
      if (!scope || typeof scope.querySelectorAll !== "function") {
        return hydrated;
      }

      const nodes = scope.querySelectorAll("[data-ville-island]");
      for (let i = 0; i < nodes.length; i++) {
        const node = nodes[i];
        if (!node) {
          continue;
        }

        const islandName =
          (node.dataset && node.dataset.villeIsland) ||
          (typeof node.getAttribute === "function" && node.getAttribute("data-ville-island")) ||
          null;

        if (!islandName) {
          continue;
        }

        const factory = registry[islandName];
        if (typeof factory !== "function") {
          continue;
        }

        const rawProps =
          node.dataset && node.dataset.villeProps !== undefined
            ? node.dataset.villeProps
            : typeof node.getAttribute === "function"
            ? node.getAttribute("data-ville-props")
            : null;

        let props = null;
        if (rawProps !== null && rawProps !== undefined && rawProps !== "") {
          try {
            props = JSON.parse(rawProps);
          } catch (err) {
            if (typeof console !== "undefined" && typeof console.warn === "function") {
              console.warn(
                `ville.html.Hydrator: Invalid JSON in data-ville-props for island "${islandName}":`,
                err
              );
            }
          }
        }

        const widget = ville.html.Hydrator.hydrateIsland(node, factory, { props });
        if (!widget) {
          continue;
        }

        let domId =
          (typeof node.getAttribute === "function" && node.getAttribute("id")) ||
          node.id ||
          null;
        if (!domId && typeof widget.getDomId === "function") {
          domId = widget.getDomId();
        }
        if (!domId) {
          domId = `${islandName}#${i}`;
        }

        hydrated.set(domId, widget);
      }

      return hydrated;
    }
  }
});

  }
  return globalThis.ville?.html?.Hydrator;
})();
export default Hydrator;
