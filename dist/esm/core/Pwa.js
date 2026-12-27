import { ville, qx } from "../kernel.js";

export const Pwa = /*#__PURE__*/ (() => {
  if (!globalThis.ville?.core?.Pwa) {
/**
 * Progressive Web App (PWA) Runtime Utilities (`ville.core.Pwa`).
 *
 * Zero-dependency, Baseline <= 2025 static helper class providing:
 *  1. Trusted-Types-compliant Service Worker registration & update lifecycle
 *     (`registerServiceWorker`, `STRAT-SEC-01`).
 *  2. Standalone / Window Controls Overlay display-mode detection (`isStandalone`).
 *  3. Deferred `beforeinstallprompt` capture with deterministic disposal (`onInstallPrompt`).
 *  4. Document-root app shell profile switching (`setAppProfile` -> `data-ville-app-type`
 *     matching `source/resource/ville/css/mechanics/pwa-shell.css`).
 *  5. Cross-tab `BroadcastChannel` messaging with graceful headless fallback
 *     (`createCrossTabChannel`).
 *  6. Cross-tab Web Locks critical-section coordination (`withLock`).
 *
 * Every method feature-detects browser APIs so it executes safely in headless Node.js
 * SSR/SSG environments and pre-PWA browsers.
 *
 * @ignore(BroadcastChannel)
 * @ignore(navigator)
 * @ignore(window)
 * @ignore(document)
 */
ville.Class.define("ville.core.Pwa", {
  type: "static",

  statics: {
    /**
     * Registers a Service Worker script URL through `ville.core.TrustedTypes.createScriptURL`
     * (when available), wires `updatefound` lifecycle callbacks, and returns an ergonomic
     * handle to apply waiting updates or unregister.
     *
     * Safely resolves to `{ unsupported: true, registration: null, applyUpdate, unregister }`
     * when `navigator.serviceWorker` is unavailable (e.g., Node.js SSR or unsupported contexts).
     *
     * @param {string} [swUrl="./sw.js"] Service Worker script URL.
     * @param {{
     *   scope?: string,
     *   type?: "classic"|"module",
     *   updateViaCache?: "imports"|"all"|"none",
     *   onUpdate?: (registration: ServiceWorkerRegistration) => void,
     *   onOfflineReady?: (registration: ServiceWorkerRegistration) => void,
     *   onControllerChange?: (event: Event) => void
     * }} [options={}] Registration and lifecycle callback options.
     * @returns {Promise<{
     *   unsupported: boolean,
     *   registration: ServiceWorkerRegistration|null,
     *   applyUpdate: () => boolean,
     *   unregister: () => Promise<boolean>
     * }>}
     */
    async registerServiceWorker(swUrl = "./sw.js", options = {}) {
      const opts = options || {};
      const swContainer =
        typeof navigator !== "undefined" && navigator ? navigator.serviceWorker : null;

      if (!swContainer || typeof swContainer.register !== "function") {
        return {
          unsupported: true,
          registration: null,
          applyUpdate() {
            return false;
          },
          unregister() {
            return Promise.resolve(false);
          }
        };
      }

      const trustedUrl =
        typeof ville !== "undefined" &&
        ville.core &&
        ville.core.TrustedTypes &&
        typeof ville.core.TrustedTypes.createScriptURL === "function"
          ? ville.core.TrustedTypes.createScriptURL(swUrl)
          : swUrl;

      const regOptions = {
        scope: opts.scope || "./"
      };
      if (opts.type) {
        regOptions.type = opts.type;
      }
      if (opts.updateViaCache) {
        regOptions.updateViaCache = opts.updateViaCache;
      }

      const registration = await swContainer.register(trustedUrl, regOptions);

      if (
        registration &&
        registration.waiting &&
        typeof opts.onUpdate === "function"
      ) {
        opts.onUpdate(registration);
      }

      if (registration && typeof registration.addEventListener === "function") {
        registration.addEventListener("updatefound", () => {
          const installing = registration.installing;
          if (!installing) {
            return;
          }

          const handleInstalled = () => {
            if (installing.state !== "installed") {
              return;
            }
            const hasController = Boolean(
              swContainer.controller || (registration.active && registration.waiting)
            );
            if (hasController) {
              if (typeof opts.onUpdate === "function") {
                opts.onUpdate(registration);
              }
            } else if (typeof opts.onOfflineReady === "function") {
              opts.onOfflineReady(registration);
            }
          };

          if (installing.state === "installed") {
            handleInstalled();
          } else if (typeof installing.addEventListener === "function") {
            installing.addEventListener("statechange", handleInstalled);
          }
        });
      }

      if (
        typeof opts.onControllerChange === "function" &&
        typeof swContainer.addEventListener === "function"
      ) {
        swContainer.addEventListener("controllerchange", opts.onControllerChange);
      }

      return {
        unsupported: false,
        registration,

        /**
         * Signals a waiting Service Worker to activate immediately via
         * `postMessage({ type: "SKIP_WAITING" })`.
         *
         * @returns {boolean} `true` if a waiting worker was signaled.
         */
        applyUpdate() {
          const waiting = registration && registration.waiting;
          if (waiting && typeof waiting.postMessage === "function") {
            waiting.postMessage({ type: "SKIP_WAITING" });
            return true;
          }
          return false;
        },

        /**
         * Unregisters the active Service Worker registration.
         *
         * @returns {Promise<boolean>}
         */
        unregister() {
          if (registration && typeof registration.unregister === "function") {
            return registration.unregister();
          }
          return Promise.resolve(false);
        }
      };
    },

    /**
     * Returns `true` when the application is running in an installed standalone
     * PWA window (`display-mode: standalone`, `display-mode: window-controls-overlay`,
     * or iOS `navigator.standalone === true`). Safe in Node.js (returns `false`).
     *
     * @returns {boolean}
     */
    isStandalone() {
      if (typeof window !== "undefined" && window && typeof window.matchMedia === "function") {
        const standaloneMatch = window.matchMedia("(display-mode: standalone)");
        if (standaloneMatch && standaloneMatch.matches) {
          return true;
        }
        const wcoMatch = window.matchMedia("(display-mode: window-controls-overlay)");
        if (wcoMatch && wcoMatch.matches) {
          return true;
        }
      }
      if (typeof navigator !== "undefined" && navigator && navigator.standalone === true) {
        return true;
      }
      return false;
    },

    /**
     * Subscribes to the browser's `beforeinstallprompt` event, prevents the default
     * mini-infobar, and passes `{ prompt(), userChoice, event }` to `callback`.
     *
     * @param {(deferred: { prompt: () => Promise<any>, userChoice: Promise<any>, event: Event }) => void} callback
     *   Handler invoked when the browser signals installability.
     * @returns {() => void} Cleanup function that detaches the event listener.
     */
    onInstallPrompt(callback) {
      if (
        typeof callback !== "function" ||
        typeof window === "undefined" ||
        !window ||
        typeof window.addEventListener !== "function"
      ) {
        return () => {};
      }

      const handler = (event) => {
        if (event && typeof event.preventDefault === "function") {
          event.preventDefault();
        }
        callback({
          event,
          prompt() {
            return event && typeof event.prompt === "function"
              ? event.prompt()
              : Promise.resolve();
          },
          get userChoice() {
            return event && event.userChoice
              ? event.userChoice
              : Promise.resolve({ outcome: "dismissed" });
          }
        });
      };

      window.addEventListener("beforeinstallprompt", handler);

      let disposed = false;
      return () => {
        if (disposed) {
          return;
        }
        disposed = true;
        if (typeof window !== "undefined" && window && typeof window.removeEventListener === "function") {
          window.removeEventListener("beforeinstallprompt", handler);
        }
      };
    },

    /**
     * Sets the document root app profile (`document.documentElement.dataset.villeAppType`)
     * to `"pwa"` or `"web"`, toggling the viewport-locked desktop/PWA shell rules in
     * `source/resource/ville/css/mechanics/pwa-shell.css`. Safe in Node.js.
     *
     * @param {"pwa"|"web"} [profile="pwa"] Target app shell profile.
     * @returns {"pwa"|"web"} The normalized profile value.
     */
    setAppProfile(profile = "pwa") {
      const normalized = profile === "web" ? "web" : "pwa";
      if (typeof document === "undefined" || !document || !document.documentElement) {
        return normalized;
      }
      const root = document.documentElement;
      if (root.dataset) {
        root.dataset.villeAppType = normalized;
      } else if (typeof root.setAttribute === "function") {
        root.setAttribute("data-ville-app-type", normalized);
      }
      return normalized;
    },

    /**
     * Creates a lightweight cross-tab / cross-window synchronization channel backed by
     * `BroadcastChannel`, with a graceful no-op fallback when `BroadcastChannel` is unavailable.
     *
     * @param {string} [name="ville-pwa"] Channel name shared across same-origin browsing contexts.
     * @returns {{
     *   name: string,
     *   supported: boolean,
     *   post: (data: any) => void,
     *   onMessage: (fn: (data: any, event?: MessageEvent) => void) => (() => void),
     *   dispose: () => void
     * }}
     */
    createCrossTabChannel(name = "ville-pwa") {
      const channelName = String(name || "ville-pwa");
      if (typeof BroadcastChannel === "undefined") {
        return {
          name: channelName,
          supported: false,
          post() {},
          onMessage() {
            return () => {};
          },
          dispose() {}
        };
      }

      const channel = new BroadcastChannel(channelName);
      const listeners = new Set();
      let disposed = false;

      return {
        name: channelName,
        supported: true,

        /**
         * Broadcasts a structured-cloneable payload to other listening tabs/windows.
         *
         * @param {*} data Payload to broadcast.
         */
        post(data) {
          if (!disposed && channel && typeof channel.postMessage === "function") {
            channel.postMessage(data);
          }
        },

        /**
         * Registers a callback for incoming messages on this channel.
         *
         * @param {(data: any, event?: MessageEvent) => void} fn Message handler.
         * @returns {() => void} Unsubscribe function for this listener.
         */
        onMessage(fn) {
          if (disposed || typeof fn !== "function") {
            return () => {};
          }
          const listener = (event) => {
            if (!disposed) {
              fn(event ? event.data : undefined, event);
            }
          };
          listeners.add(listener);
          if (typeof channel.addEventListener === "function") {
            channel.addEventListener("message", listener);
          }
          return () => {
            if (listeners.has(listener)) {
              listeners.delete(listener);
              if (typeof channel.removeEventListener === "function") {
                channel.removeEventListener("message", listener);
              }
            }
          };
        },

        /**
         * Detaches all listeners and closes the underlying `BroadcastChannel`.
         */
        dispose() {
          if (disposed) {
            return;
          }
          disposed = true;
          if (typeof channel.removeEventListener === "function") {
            for (const listener of listeners) {
              channel.removeEventListener("message", listener);
            }
          }
          listeners.clear();
          if (typeof channel.close === "function") {
            channel.close();
          }
        }
      };
    },

    /**
     * Acquires a named Web Lock (`navigator.locks.request`) to serialize cross-tab
     * critical sections (such as IndexedDB / OPFS writes, token refreshes, or
     * offline sync queues), with a graceful direct-execution fallback when the
     * Web Locks API is unavailable (e.g., headless Node.js SSR or restricted contexts).
     *
     * @param {string} name Lock resource identifier shared across same-origin tabs/workers.
     * @param {(lock: { name: string, mode: string }|null) => any|Promise<any>} callback
     *   Sync or async work executed while the lock is held. Receives `null` when
     *   `ifAvailable: true` cannot immediately acquire the lock or in headless fallback mode.
     * @param {{
     *   mode?: "exclusive"|"shared",
     *   ifAvailable?: boolean,
     *   steal?: boolean,
     *   signal?: AbortSignal
     * }} [options={}] Web Locks request options.
     * @returns {Promise<*>} Resolves with the callback's return value.
     */
    async withLock(name, callback, options = {}) {
      if (typeof callback !== "function") {
        throw new TypeError("ville.core.Pwa.withLock() requires a callback function.");
      }
      const lockName = String(name || "ville-lock");
      const opts = options || {};
      const lockManager =
        typeof navigator !== "undefined" && navigator ? navigator.locks : null;

      if (!lockManager || typeof lockManager.request !== "function") {
        return await callback(null);
      }

      const reqOptions = {};
      if (opts.mode === "shared" || opts.mode === "exclusive") {
        reqOptions.mode = opts.mode;
      }
      if (opts.ifAvailable === true) {
        reqOptions.ifAvailable = true;
      }
      if (opts.steal === true) {
        reqOptions.steal = true;
      }
      if (opts.signal) {
        reqOptions.signal = opts.signal;
      }

      return await lockManager.request(lockName, reqOptions, callback);
    }
  }
});

  }
  return globalThis.ville?.core?.Pwa;
})();
export default Pwa;
