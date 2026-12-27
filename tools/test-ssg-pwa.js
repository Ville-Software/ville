#!/usr/bin/env node
"use strict";
/**
 * Ville UI v1.0 (`Guadalupe`) Track 2A SSG + PWA Verification Suite
 * (`tools/test-ssg-pwa.js`).
 *
 * Headless Node.js `assert` suite verifying:
 *  1. `ville.core.Pwa`: TrustedTypes `createScriptURL` routing, `registerServiceWorker`
 *     lifecycle (`onOfflineReady`, `onUpdate`, `SKIP_WAITING`, `unregister`, headless fallback),
 *     `isStandalone`, `onInstallPrompt`, `setAppProfile`, and `createCrossTabChannel`.
 *  2. `ville.html.Hydrator`: `markIsland()` SSR attribute serialization + `hydrateIsland()`
 *     and `hydrateAll()` in-place DOM adoption via `useElement()` with zero `createElement`
 *     duplication and live event listener attachment.
 *  3. `tools/emit-pwa-assets.js`: valid `manifest.webmanifest` + SHA-256 content-hashed `sw.js`.
 *  4. `tools/build-ssg-site.js`: `renderStaticPage()` & `buildStaticSite()` emitting static
 *     HTML routes, theme CSS, `manifest.webmanifest`, and `sw.js` precaching all emitted routes.
 */

const assert = require("assert");
const fs = require("fs");
const os = require("os");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");

/**
 * Safely overrides properties on `globalThis` (including read-only getters like Node 22+
 * `globalThis.navigator`) and returns a cleanup function that restores exact descriptors.
 *
 * @param {Record<string, any>} overrides
 * @returns {() => void}
 */
function patchGlobals(overrides) {
  const saved = new Map();
  for (const [key, value] of Object.entries(overrides)) {
    const desc = Object.getOwnPropertyDescriptor(globalThis, key);
    saved.set(key, desc || null);
    if (value === undefined) {
      try {
        delete globalThis[key];
      } catch (_) {
        Object.defineProperty(globalThis, key, {
          value: undefined,
          configurable: true,
          writable: true
        });
      }
    } else {
      Object.defineProperty(globalThis, key, {
        value,
        configurable: true,
        writable: true
      });
    }
  }
  return () => {
    for (const [key, desc] of saved.entries()) {
      if (desc) {
        Object.defineProperty(globalThis, key, desc);
      } else {
        delete globalThis[key];
      }
    }
  };
}

function camelToKebab(str) {
  return str.replace(/[A-Z]/g, (ch) => "-" + ch.toLowerCase());
}

/**
 * Lightweight headless Mock DOM Element tracking `addEventListener`, attributes,
 * `dataset`, inline styles, and child nodes for Hydrator contract verification.
 */
class MockElement {
  constructor(tagName, initialAttrs = {}) {
    this.nodeName = String(tagName || "div").toUpperCase();
    this.nodeType = 1;
    this.isConnected = false;
    this.open = false;
    this.parentNode = null;
    this.childNodes = [];
    this._attrs = new Map();
    this._styles = new Map();
    this._listeners = new Map();

    const self = this;
    this.style = {
      display: "",
      setProperty(prop, val) {
        self._styles.set(prop, String(val));
        if (prop === "display") this.display = String(val);
      },
      removeProperty(prop) {
        self._styles.delete(prop);
        if (prop === "display") this.display = "";
      },
      getPropertyValue(prop) {
        return self._styles.get(prop) || "";
      }
    };

    this.dataset = new Proxy(
      {},
      {
        get(_, prop) {
          if (typeof prop !== "string") return undefined;
          const attrName = "data-" + camelToKebab(prop);
          return self._attrs.has(attrName) ? self._attrs.get(attrName) : undefined;
        },
        set(_, prop, val) {
          if (typeof prop !== "string") return true;
          const attrName = "data-" + camelToKebab(prop);
          self._attrs.set(attrName, String(val));
          return true;
        },
        deleteProperty(_, prop) {
          if (typeof prop === "string") {
            self._attrs.delete("data-" + camelToKebab(prop));
          }
          return true;
        }
      }
    );

    for (const [k, v] of Object.entries(initialAttrs)) {
      if (v !== null && v !== undefined) {
        this.setAttribute(k, String(v));
      }
    }
  }

  get id() {
    return this._attrs.get("id") || "";
  }

  set id(val) {
    this.setAttribute("id", val);
  }

  get className() {
    return this._attrs.get("class") || "";
  }

  set className(val) {
    this.setAttribute("class", val);
  }

  getAttribute(key) {
    return this._attrs.has(key) ? this._attrs.get(key) : null;
  }

  setAttribute(key, val) {
    this._attrs.set(key, String(val));
  }

  removeAttribute(key) {
    this._attrs.delete(key);
  }

  appendChild(child) {
    if (child) {
      if (child.nodeName === "#DOCUMENT-FRAGMENT") {
        for (const sub of child.childNodes.slice()) {
          this.appendChild(sub);
        }
        child.childNodes.length = 0;
        return child;
      }
      child.parentNode = this;
      child.isConnected = this.isConnected;
      this.childNodes.push(child);
    }
    return child;
  }

  insertBefore(child, ref) {
    if (!ref) return this.appendChild(child);
    const idx = this.childNodes.indexOf(ref);
    if (idx === -1) return this.appendChild(child);
    child.parentNode = this;
    child.isConnected = this.isConnected;
    this.childNodes.splice(idx, 0, child);
    return child;
  }

  showModal() {
    this.open = true;
    this.setAttribute("open", "");
  }

  close(val) {
    this.open = false;
    if (val !== undefined) this.returnValue = String(val);
    this.removeAttribute("open");
    this.dispatchEvent({ type: "close", target: this });
  }

  removeChild(child) {
    const idx = this.childNodes.indexOf(child);
    if (idx !== -1) {
      this.childNodes.splice(idx, 1);
      child.parentNode = null;
    }
    return child;
  }

  addEventListener(type, fn, capture = false) {
    const key = `${type}|${Boolean(capture)}`;
    if (!this._listeners.has(key)) {
      this._listeners.set(key, new Set());
    }
    this._listeners.get(key).add(fn);
  }

  removeEventListener(type, fn, capture = false) {
    const key = `${type}|${Boolean(capture)}`;
    const set = this._listeners.get(key);
    if (set) {
      set.delete(fn);
    }
  }

  dispatchEvent(evt) {
    const type = (evt && typeof evt.type === "string" && evt.type) || "click";
    const eventObj =
      evt && typeof evt.preventDefault === "function"
        ? evt
        : Object.assign(
            {
              type,
              target: this,
              preventDefault() {},
              stopPropagation() {}
            },
            evt,
            { type }
          );
    for (const capture of [true, false]) {
      const set = this._listeners.get(`${type}|${capture}`);
      if (set) {
        for (const fn of Array.from(set)) {
          fn(eventObj);
        }
      }
    }
    return true;
  }
}

function createMockDocument(elements = []) {
  const bodyEl = new MockElement("body");
  bodyEl.isConnected = true;
  const docEl = new MockElement("html");
  docEl.isConnected = true;
  const doc = {
    createElementCalls: 0,
    createTextNodeCalls: 0,
    documentElement: docEl,
    body: bodyEl,
    elements: elements.slice(),
    register(el) {
      el.isConnected = true;
      this.elements.push(el);
      return el;
    },
    createElement(tag) {
      this.createElementCalls += 1;
      return new MockElement(tag);
    },
    createDocumentFragment() {
      return new MockElement("#document-fragment");
    },
    createTextNode(text) {
      this.createTextNodeCalls += 1;
      return {
        nodeName: "#text",
        nodeType: 3,
        nodeValue: String(text || ""),
        parentNode: null,
        isConnected: true
      };
    },
    getElementById(id) {
      for (const el of this.elements) {
        if (el.getAttribute("id") === id) {
          return el;
        }
      }
      return null;
    },
    querySelectorAll(selector) {
      if (selector === "[data-ville-island]") {
        return this.elements.filter((el) => el.getAttribute("data-ville-island") !== null);
      }
      return [];
    }
  };
  return doc;
}

async function testPwaUtilities(core) {
  const Pwa = core.Pwa || core.ville.core.Pwa;
  const TrustedTypes = core.ville.core.TrustedTypes;
  assert.ok(Pwa, "ville.core.Pwa is exposed on @villeui/core");

  // 1a. Headless / unsupported fallbacks
  const restoreHeadless = patchGlobals({
    window: undefined,
    document: undefined,
    navigator: {},
    BroadcastChannel: undefined
  });
  try {
    const unsupportedRes = await Pwa.registerServiceWorker("./sw.js");
    assert.strictEqual(unsupportedRes.unsupported, true, "registerServiceWorker reports unsupported in headless Node");
    assert.strictEqual(unsupportedRes.applyUpdate(), false, "unsupported applyUpdate returns false");
    assert.strictEqual(await unsupportedRes.unregister(), false, "unsupported unregister resolves false");
    assert.strictEqual(Pwa.isStandalone(), false, "isStandalone returns false in Node");
    assert.strictEqual(Pwa.setAppProfile("pwa"), "pwa", "setAppProfile is safe without document");

    const noopDispose = Pwa.onInstallPrompt(() => {});
    assert.strictEqual(typeof noopDispose, "function", "onInstallPrompt returns dispose function in Node");
    noopDispose();

    const noopCh = Pwa.createCrossTabChannel("headless-chan");
    assert.strictEqual(noopCh.supported, false, "createCrossTabChannel reports unsupported without BroadcastChannel");
    const unsub = noopCh.onMessage(() => {});
    noopCh.post({ hello: true });
    unsub();
    noopCh.dispose();

    let headlessLockArg = "unset";
    const headlessLockVal = await Pwa.withLock("headless-sync", async (lock) => {
      headlessLockArg = lock;
      return "fallback-ok";
    });
    assert.strictEqual(headlessLockArg, null, "withLock passes null lock in headless fallback");
    assert.strictEqual(headlessLockVal, "fallback-ok", "withLock resolves callback value in headless fallback");

    let threwBadCallback = false;
    try {
      await Pwa.withLock("bad-cb", null);
    } catch (err) {
      threwBadCallback = err instanceof TypeError;
    }
    assert.strictEqual(threwBadCallback, true, "withLock rejects non-function callback with TypeError");
  } finally {
    restoreHeadless();
  }

  // 1b. TrustedTypes.createScriptURL + ServiceWorker lifecycle (first install & update/SKIP_WAITING)
  const ttCalls = [];
  const origCreateScriptURL = TrustedTypes.createScriptURL;
  TrustedTypes.createScriptURL = (url) => {
    ttCalls.push(url);
    return origCreateScriptURL.call(TrustedTypes, url);
  };

  let registeredArgs = null;
  let unregistered = false;
  const postedToWaiting = [];

  function makeEventEmitter() {
    const map = new Map();
    return {
      addEventListener(type, fn) {
        if (!map.has(type)) map.set(type, new Set());
        map.get(type).add(fn);
      },
      removeEventListener(type, fn) {
        if (map.has(type)) map.get(type).delete(fn);
      },
      emit(type, evt = {}) {
        const set = map.get(type);
        if (set) {
          for (const fn of Array.from(set)) fn(evt);
        }
      }
    };
  }

  const swEvents = makeEventEmitter();
  const mockSwContainer = {
    controller: null,
    addEventListener: swEvents.addEventListener,
    removeEventListener: swEvents.removeEventListener,
    async register(url, opts) {
      registeredArgs = { url, opts };
      return mockReg;
    }
  };

  const regEvents = makeEventEmitter();
  const mockReg = {
    active: null,
    waiting: null,
    installing: null,
    addEventListener: regEvents.addEventListener,
    removeEventListener: regEvents.removeEventListener,
    async unregister() {
      unregistered = true;
      return true;
    }
  };

  const winEvents = makeEventEmitter();
  let activeDisplayMode = "";
  const mockWindow = {
    addEventListener: winEvents.addEventListener,
    removeEventListener: winEvents.removeEventListener,
    matchMedia(query) {
      return {
        matches:
          (activeDisplayMode === "standalone" && query === "(display-mode: standalone)") ||
          (activeDisplayMode === "wco" && query === "(display-mode: window-controls-overlay)")
      };
    }
  };
  const mockDoc = createMockDocument();

  // In-memory BroadcastChannel bus for cross-tab verification
  const busChannels = new Map();
  class MockBroadcastChannel {
    constructor(name) {
      this.name = name;
      this.closed = false;
      this._emitter = makeEventEmitter();
      if (!busChannels.has(name)) busChannels.set(name, new Set());
      busChannels.get(name).add(this);
    }
    addEventListener(type, fn) {
      this._emitter.addEventListener(type, fn);
    }
    removeEventListener(type, fn) {
      this._emitter.removeEventListener(type, fn);
    }
    postMessage(data) {
      if (this.closed) return;
      const peers = busChannels.get(this.name) || new Set();
      for (const peer of peers) {
        if (peer !== this && !peer.closed) {
          peer._emitter.emit("message", { data });
        }
      }
    }
    close() {
      this.closed = true;
      const peers = busChannels.get(this.name);
      if (peers) peers.delete(this);
    }
  }

  const heldLocks = new Set();
  const lockCalls = [];
  const mockLocks = {
    async request(name, optsOrCb, maybeCb) {
      const opts = typeof optsOrCb === "function" ? {} : optsOrCb || {};
      const cb = typeof optsOrCb === "function" ? optsOrCb : maybeCb;
      const mode = opts.mode === "shared" ? "shared" : "exclusive";
      lockCalls.push({ name, opts: Object.assign({}, opts) });
      if (opts.ifAvailable && heldLocks.has(name) && mode === "exclusive") {
        return await cb(null);
      }
      heldLocks.add(name);
      try {
        return await cb({ name, mode });
      } finally {
        heldLocks.delete(name);
      }
    }
  };

  const mockNav = {
    serviceWorker: mockSwContainer,
    locks: mockLocks,
    standalone: false
  };

  const restoreMocked = patchGlobals({
    navigator: mockNav,
    window: mockWindow,
    document: mockDoc,
    BroadcastChannel: MockBroadcastChannel
  });

  try {
    // First-install lifecycle -> onOfflineReady
    let offlineReadyCount = 0;
    let updateCount = 0;
    const handle = await Pwa.registerServiceWorker("./sw.js", {
      scope: "/app/",
      onOfflineReady: () => {
        offlineReadyCount += 1;
      },
      onUpdate: () => {
        updateCount += 1;
      }
    });

    assert.strictEqual(handle.unsupported, false);
    assert.strictEqual(handle.registration, mockReg);
    assert.deepStrictEqual(ttCalls, ["./sw.js"], "registerServiceWorker routes swUrl through TrustedTypes.createScriptURL");
    assert.strictEqual(registeredArgs.url, "./sw.js");
    assert.deepStrictEqual(registeredArgs.opts, { scope: "/app/" });

    const firstWorkerEvents = makeEventEmitter();
    const firstWorker = {
      state: "installing",
      addEventListener: firstWorkerEvents.addEventListener
    };
    mockReg.installing = firstWorker;
    regEvents.emit("updatefound");
    firstWorker.state = "installed";
    firstWorkerEvents.emit("statechange");
    assert.strictEqual(offlineReadyCount, 1, "onOfflineReady fires on initial SW install");
    assert.strictEqual(updateCount, 0, "onUpdate does not fire on initial SW install");

    // Subsequent update lifecycle -> onUpdate + applyUpdate() -> SKIP_WAITING
    mockSwContainer.controller = { state: "activated" };
    const nextWorkerEvents = makeEventEmitter();
    const nextWorker = {
      state: "installing",
      addEventListener: nextWorkerEvents.addEventListener,
      postMessage(msg) {
        postedToWaiting.push(msg);
      }
    };
    mockReg.installing = nextWorker;
    regEvents.emit("updatefound");
    nextWorker.state = "installed";
    mockReg.waiting = nextWorker;
    nextWorkerEvents.emit("statechange");

    assert.strictEqual(updateCount, 1, "onUpdate fires when waiting worker installs over existing controller");
    assert.strictEqual(handle.applyUpdate(), true, "applyUpdate returns true when waiting worker exists");
    assert.deepStrictEqual(postedToWaiting, [{ type: "SKIP_WAITING" }], "applyUpdate sends SKIP_WAITING message");
    assert.strictEqual(await handle.unregister(), true, "unregister delegates to registration.unregister()");
    assert.strictEqual(unregistered, true);

    // Unsafe script URL blocked by TrustedTypes
    let rejectedUnsafe = false;
    try {
      await Pwa.registerServiceWorker("javascript:alert(1)");
    } catch (err) {
      rejectedUnsafe = err instanceof TypeError;
    }
    assert.strictEqual(rejectedUnsafe, true, "registerServiceWorker rejects unsafe javascript: URL via TrustedTypes");

    // isStandalone
    assert.strictEqual(Pwa.isStandalone(), false);
    activeDisplayMode = "standalone";
    assert.strictEqual(Pwa.isStandalone(), true, "isStandalone detects display-mode: standalone");
    activeDisplayMode = "wco";
    assert.strictEqual(Pwa.isStandalone(), true, "isStandalone detects display-mode: window-controls-overlay");
    activeDisplayMode = "";
    mockNav.standalone = true;
    assert.strictEqual(Pwa.isStandalone(), true, "isStandalone detects iOS navigator.standalone");
    mockNav.standalone = false;

    // onInstallPrompt
    let prevented = false;
    let prompted = false;
    let installPromptCalls = 0;
    let resolvedChoice = null;
    const disposePrompt = Pwa.onInstallPrompt(async (deferred) => {
      installPromptCalls += 1;
      await deferred.prompt();
      resolvedChoice = await deferred.userChoice;
    });
    winEvents.emit("beforeinstallprompt", {
      preventDefault() {
        prevented = true;
      },
      prompt() {
        prompted = true;
        return Promise.resolve();
      },
      userChoice: Promise.resolve({ outcome: "accepted" })
    });
    await Promise.resolve();
    await Promise.resolve();
    assert.strictEqual(prevented, true, "onInstallPrompt calls preventDefault()");
    assert.strictEqual(prompted, true, "onInstallPrompt exposes prompt()");
    assert.deepStrictEqual(resolvedChoice, { outcome: "accepted" }, "onInstallPrompt exposes userChoice");
    disposePrompt();
    winEvents.emit("beforeinstallprompt", { preventDefault() {} });
    assert.strictEqual(installPromptCalls, 1, "onInstallPrompt cleanup detaches listener");

    // setAppProfile
    Pwa.setAppProfile("pwa");
    assert.strictEqual(
      mockDoc.documentElement.dataset.villeAppType,
      "pwa",
      "setAppProfile('pwa') sets data-ville-app-type='pwa'"
    );
    Pwa.setAppProfile("web");
    assert.strictEqual(
      mockDoc.documentElement.dataset.villeAppType,
      "web",
      "setAppProfile('web') sets data-ville-app-type='web'"
    );

    // createCrossTabChannel
    const received = [];
    const chA = Pwa.createCrossTabChannel("ville-sync");
    const chB = Pwa.createCrossTabChannel("ville-sync");
    assert.strictEqual(chA.supported, true);
    const unsubB = chB.onMessage((data) => received.push(data));
    chA.post({ type: "THEME_CHANGED", theme: "clean" });
    assert.deepStrictEqual(received, [{ type: "THEME_CHANGED", theme: "clean" }]);
    unsubB();
    chA.post({ type: "IGNORED" });
    assert.strictEqual(received.length, 1, "onMessage unsubscribe stops message delivery");
    chA.dispose();
    chB.dispose();

    // withLock (Web Locks API)
    const lockRes = await Pwa.withLock(
      "ville-idb-sync",
      async (lock) => {
        assert.deepStrictEqual(lock, { name: "ville-idb-sync", mode: "exclusive" });
        // Nested ifAvailable check while exclusive lock is held -> receives null
        const contended = await Pwa.withLock(
          "ville-idb-sync",
          (innerLock) => (innerLock === null ? "busy" : "acquired"),
          { ifAvailable: true }
        );
        assert.strictEqual(contended, "busy", "withLock honors ifAvailable contention");
        return "synced-ok";
      }
    );
    assert.strictEqual(lockRes, "synced-ok", "withLock returns callback result");

    const sharedRes = await Pwa.withLock(
      "ville-cache-read",
      (lock) => lock.mode,
      { mode: "shared" }
    );
    assert.strictEqual(sharedRes, "shared", "withLock forwards mode: 'shared'");
    assert.strictEqual(lockCalls.length, 3, "withLock delegated all 3 requests to navigator.locks.request");
  } finally {
    TrustedTypes.createScriptURL = origCreateScriptURL;
    TrustedTypes.reset();
    restoreMocked();
  }

  console.log("✅ [1/4] ville.core.Pwa: TrustedTypes SW registration, lifecycle, standalone, install prompt, app profile, BroadcastChannel & Web Locks verified.");
}

async function testHydrator(core) {
  const Hydrator = core.Hydrator || core.ville.html.Hydrator;
  const Serializer = core.Serializer || core.ville.html.Serializer;
  const { Button, Widget } = core;

  assert.ok(Hydrator, "ville.html.Hydrator is exposed on @villeui/core");

  // 2a. markIsland() emits deterministic id + data-ville-island + data-ville-props in Serializer
  Hydrator.resetIslandCounter();
  const ssrBtn = new Button("Deploy");
  const returned = Hydrator.markIsland(ssrBtn, "deploy-cta", { env: "prod", retries: 2 });
  assert.strictEqual(returned, ssrBtn, "markIsland returns widget for chaining");
  const serialized = Serializer.serialize(ssrBtn);
  assert.ok(
    serialized.includes('id="ville-island-deploy-cta-1"'),
    `Expected deterministic id in serialized HTML, got: ${serialized}`
  );
  assert.ok(
    serialized.includes('data-ville-island="deploy-cta"'),
    "Serialized island includes data-ville-island attribute"
  );
  assert.ok(
    serialized.includes('data-ville-props="{&quot;env&quot;:&quot;prod&quot;,&quot;retries&quot;:2}"'),
    "Serialized island includes escaped JSON data-ville-props attribute"
  );
  ssrBtn.dispose();

  // Preserve explicit domId when already assigned
  const explicitBtn = new Button("Custom");
  explicitBtn.setDomId("explicit-island-id");
  Hydrator.markIsland(explicitBtn, "custom-btn");
  const explicitHtml = Serializer.serialize(explicitBtn);
  assert.ok(explicitHtml.includes('id="explicit-island-id"'), "markIsland preserves explicit domId");
  explicitBtn.dispose();

  // 2b. hydrateIsland() & hydrateAll() bind in place via useElement() with ZERO createElement calls
  const mockDoc = createMockDocument();
  const restoreDom = patchGlobals({ document: mockDoc });

  const widgetsToDispose = [];
  try {
    // Unmounted factory (`() => new Button(...)`) adopted onto existing SSR button node
    const staticBtn = mockDoc.register(
      new MockElement("button", {
        id: "cta-hydrate",
        type: "button",
        class: "ssr-preserved-class"
      })
    );
    staticBtn.appendChild({
      nodeName: "#text",
      nodeType: 3,
      nodeValue: "Save",
      parentNode: staticBtn,
      isConnected: true
    });

    mockDoc.createElementCalls = 0;
    const hydratedBtn = Hydrator.hydrateIsland("cta-hydrate", () => new Button("Save"));
    widgetsToDispose.push(hydratedBtn);

    assert.ok(hydratedBtn, "hydrateIsland returned hydrated Button");
    assert.strictEqual(
      hydratedBtn.getContentElement().getDomElement(),
      staticBtn,
      "hydrateIsland preserves exact static DOM element reference"
    );
    assert.strictEqual(
      staticBtn.getAttribute("data-ville-hydrated"),
      "true",
      "hydrateIsland marks data-ville-hydrated='true'"
    );
    assert.ok(
      (staticBtn.getAttribute("class") || "").includes("ssr-preserved-class"),
      "hydrateIsland preserves pre-existing SSR CSS classes"
    );

    let executed = 0;
    hydratedBtn.addListener("execute", () => {
      executed += 1;
    });
    staticBtn.dispatchEvent({ type: "click", target: staticBtn });
    assert.strictEqual(executed, 1, "Hydrated Button fires 'execute' on native DOM click");

    // Factory using existingDomId directly (`(id) => new Widget(id)`)
    const staticWidgetEl = mockDoc.register(new MockElement("div", { id: "direct-widget" }));
    const hydratedWidget = Hydrator.hydrateIsland("direct-widget", (id) => new Widget(id));
    widgetsToDispose.push(hydratedWidget);
    assert.strictEqual(
      hydratedWidget.getContentElement().getDomElement(),
      staticWidgetEl,
      "hydrateIsland supports factories passing existingDomId directly"
    );
    assert.strictEqual(staticWidgetEl.getAttribute("data-ville-hydrated"), "true");

    // Missing node returns null gracefully
    assert.strictEqual(
      Hydrator.hydrateIsland("does-not-exist", () => new Button("Ghost")),
      null,
      "hydrateIsland returns null when node is not found"
    );

    // hydrateAll() discovers [data-ville-island] elements, parses JSON props, returns Map
    const islandA = mockDoc.register(
      new MockElement("button", {
        id: "island-action",
        "data-ville-island": "action-btn",
        "data-ville-props": JSON.stringify({ label: "Launch", count: 7 })
      })
    );
    const islandB = mockDoc.register(
      new MockElement("button", {
        id: "island-secondary",
        "data-ville-island": "secondary-btn"
      })
    );

    let receivedProps = null;
    const hydratedMap = Hydrator.hydrateAll(
      {
        "action-btn": (id, node, props) => {
          assert.strictEqual(id, "island-action");
          assert.strictEqual(node, islandA);
          receivedProps = props;
          const b = new Button(props.label);
          widgetsToDispose.push(b);
          return b;
        },
        "secondary-btn": () => {
          const b = new Button("Secondary");
          widgetsToDispose.push(b);
          return b;
        }
      },
      mockDoc
    );

    assert.ok(hydratedMap instanceof Map, "hydrateAll returns a Map");
    assert.strictEqual(hydratedMap.size, 2, "hydrateAll hydrates both matching islands");
    assert.deepStrictEqual(receivedProps, { label: "Launch", count: 7 }, "hydrateAll parses JSON data-ville-props");
    assert.strictEqual(hydratedMap.get("island-action").getContentElement().getDomElement(), islandA);
    assert.strictEqual(hydratedMap.get("island-secondary").getContentElement().getDomElement(), islandB);
    assert.strictEqual(islandA.getAttribute("data-ville-hydrated"), "true");
    assert.strictEqual(islandB.getAttribute("data-ville-hydrated"), "true");

    let secondaryClicks = 0;
    hydratedMap.get("island-secondary").addListener("execute", () => {
      secondaryClicks += 1;
    });
    islandB.dispatchEvent({ type: "click", target: islandB });
    assert.strictEqual(secondaryClicks, 1, "hydrateAll attaches live listeners to hydrated islands");

    // Flush any queued microtasks and confirm ZERO createElement calls occurred
    await Promise.resolve();
    await Promise.resolve();
    assert.strictEqual(
      mockDoc.createElementCalls,
      0,
      `Expected 0 document.createElement calls during hydration, observed ${mockDoc.createElementCalls}`
    );

    // Standalone Spotlight/Modal mounted on a hydrated page without an Application root
    const Spotlight = core.Spotlight || core.ville.ui.overlay.Spotlight;
    const standaloneSpot = new Spotlight(
      [
        { id: "alpha", label: "Alpha Command", group: "Docs" },
        { id: "beta", label: "Beta Traceability", group: "Architecture" }
      ],
      { shortcut: null }
    );
    widgetsToDispose.push(standaloneSpot);
    standaloneSpot.open();
    const spotDom = standaloneSpot.getContentElement().getDomElement();
    assert.ok(spotDom, "Standalone Spotlight materializes <dialog> DOM element without an Application root");
    assert.strictEqual(spotDom.parentNode, mockDoc.body, "Standalone Spotlight appends <dialog> to document.body");
    assert.strictEqual(spotDom.open, true, "Standalone Spotlight calls native showModal()");
    assert.strictEqual(standaloneSpot.getContentElement().isRoot(), true, "Standalone Spotlight promotes itself to virtual root");
    standaloneSpot.setQuery("beta");
    await Promise.resolve();
    assert.strictEqual(standaloneSpot.getFilteredActions().length, 1, "Standalone Spotlight filters live on hydrated pages");
    standaloneSpot.close();
    assert.strictEqual(spotDom.open, false, "Standalone Spotlight closes cleanly");
  } finally {
    for (const w of widgetsToDispose) {
      if (w && typeof w.dispose === "function" && !w.isDisposed()) {
        w.dispose();
      }
    }
    restoreDom();
  }

  console.log("✅ [2/4] ville.html.Hydrator: markIsland(), hydrateIsland(), hydrateAll() verified with 0 createElement duplications.");
}

function testEmitPwaAssets() {
  const { emitPwaAssets } = require(path.join(ROOT, "tools/emit-pwa-assets.js"));
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "ville-pwa-assets-"));

  try {
    fs.mkdirSync(path.join(tmpDir, "assets"), { recursive: true });
    fs.writeFileSync(path.join(tmpDir, "index.html"), "<!DOCTYPE html><html><body>Hi</body></html>", "utf8");
    fs.writeFileSync(path.join(tmpDir, "assets/app.css"), "body { color: green; }", "utf8");
    fs.writeFileSync(path.join(tmpDir, "assets/app.js"), "console.log('ready');", "utf8");

    const res1 = emitPwaAssets({
      outDir: tmpDir,
      name: "Ville Demo App",
      shortName: "VilleDemo",
      description: "Offline-capable Ville UI PWA",
      themeColor: "#16a34a",
      backgroundColor: "#ffffff"
    });

    assert.ok(fs.existsSync(res1.manifestPath), "manifest.webmanifest created");
    assert.ok(fs.existsSync(res1.swPath), "sw.js created");

    const manifest = JSON.parse(fs.readFileSync(res1.manifestPath, "utf8"));
    assert.strictEqual(manifest.name, "Ville Demo App");
    assert.strictEqual(manifest.short_name, "VilleDemo");
    assert.strictEqual(manifest.display, "standalone");
    assert.deepStrictEqual(manifest.display_override, ["window-controls-overlay", "standalone"]);
    assert.strictEqual(manifest.theme_color, "#16a34a");
    assert.ok(Array.isArray(manifest.icons), "manifest.icons is an array");

    const swText = fs.readFileSync(res1.swPath, "utf8");
    assert.ok(res1.cacheName.startsWith("ville-pwa-") && res1.hash.length === 12, "SHA-256 cache name generated");
    assert.ok(swText.includes(res1.cacheName), "sw.js embeds versioned CACHE_NAME");
    assert.ok(swText.includes("SKIP_WAITING"), "sw.js handles SKIP_WAITING message");
    assert.ok(swText.includes("clients.claim()"), "sw.js claims clients on activate");
    assert.ok(swText.includes('request.mode === "navigate"'), "sw.js uses network-first for navigations");
    assert.ok(res1.precacheAssets.includes("./index.html"), "precache includes ./index.html");
    assert.ok(res1.precacheAssets.includes("./assets/app.css"), "precache includes ./assets/app.css");
    assert.ok(res1.precacheAssets.includes("./assets/app.js"), "precache includes ./assets/app.js");
    assert.ok(res1.precacheAssets.includes("./manifest.webmanifest"), "precache includes ./manifest.webmanifest");
    assert.strictEqual(res1.precacheAssets.includes("./sw.js"), false, "sw.js is not self-precached");

    // Verify content hash stability & invalidation on asset change
    const res2 = emitPwaAssets({
      outDir: tmpDir,
      name: "Ville Demo App",
      shortName: "VilleDemo",
      description: "Offline-capable Ville UI PWA",
      themeColor: "#16a34a",
      backgroundColor: "#ffffff"
    });
    assert.strictEqual(res2.hash, res1.hash, "Identical inputs produce identical SHA-256 cache hash");

    fs.writeFileSync(path.join(tmpDir, "assets/app.css"), "body { color: #16a34a; }", "utf8");
    const res3 = emitPwaAssets({
      outDir: tmpDir,
      name: "Ville Demo App",
      shortName: "VilleDemo",
      description: "Offline-capable Ville UI PWA",
      themeColor: "#16a34a",
      backgroundColor: "#ffffff"
    });
    assert.notStrictEqual(res3.hash, res1.hash, "Mutating static asset invalidates SHA-256 cache hash");
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }

  console.log("✅ [3/4] tools/emit-pwa-assets.js: manifest.webmanifest & content-hashed sw.js verified.");
}

function testBuildStaticSite(core) {
  const { renderStaticPage, buildStaticSite } = require(path.join(ROOT, "tools/build-ssg-site.js"));
  const { Box, Title, Button } = core;
  const Hydrator = core.Hydrator || core.ville.html.Hydrator;

  // Verify renderStaticPage standalone output
  const pageHtml = renderStaticPage({
    title: "Standalone Page",
    description: "Test page",
    lang: "en",
    bodyHtml: "<main>Hello</main>",
    cssHref: "./assets/villeui.css",
    theme: "ville",
    appType: "pwa",
    manifestHref: "./manifest.webmanifest",
    hydrateScript: "./hydrate.js"
  });
  assert.ok(pageHtml.startsWith("<!DOCTYPE html>"), "renderStaticPage emits HTML5 doctype");
  assert.ok(pageHtml.includes('data-ville-theme="ville"'));
  assert.ok(pageHtml.includes('data-ville-app-type="pwa"'));
  assert.ok(pageHtml.includes('<link rel="stylesheet" href="./assets/villeui.css">'));
  assert.ok(pageHtml.includes('<link rel="manifest" href="./manifest.webmanifest">'));
  assert.ok(pageHtml.includes('<script type="module" src="./hydrate.js"></script>'));

  // Verify buildStaticSite end-to-end with routes + PWA + hydration hook
  const tmpOutDir = fs.mkdtempSync(path.join(os.tmpdir(), "ville-ssg-site-"));
  try {
    Hydrator.resetIslandCounter();
    const res = buildStaticSite({
      outDir: tmpOutDir,
      theme: "ville",
      hydrateScript: "./hydrate.js",
      pwa: { name: "Test SSG" },
      routes: {
        "/": {
          title: "Test Home",
          description: "Home page description",
          render: () => {
            const main = new Box("main");
            main.add(
              new Title(1, "Guadalupe SSG"),
              Hydrator.markIsland(new Button("Subscribe"), "subscribe-btn", { plan: "lts" })
            );
            return main;
          }
        },
        "/about": {
          title: "About Test",
          description: "About page description",
          render: () => {
            const main = new Box("main");
            main.add(new Title(1, "About Ville UI"));
            return main;
          }
        }
      }
    });

    assert.deepStrictEqual(res.pages, ["index.html", "about/index.html"]);
    assert.ok(fs.existsSync(path.join(tmpOutDir, "index.html")), "root index.html emitted");
    assert.ok(fs.existsSync(path.join(tmpOutDir, "about/index.html")), "nested about/index.html emitted");
    assert.ok(fs.existsSync(path.join(tmpOutDir, "assets/villeui.css")), "theme CSS emitted");
    assert.ok(fs.existsSync(path.join(tmpOutDir, "manifest.webmanifest")), "manifest.webmanifest emitted");
    assert.ok(fs.existsSync(path.join(tmpOutDir, "sw.js")), "sw.js emitted");

    const homeHtml = fs.readFileSync(path.join(tmpOutDir, "index.html"), "utf8");
    assert.ok(homeHtml.includes("<title>Test Home</title>"));
    assert.ok(homeHtml.includes('data-ville-app-type="pwa"'));
    assert.ok(homeHtml.includes('<link rel="manifest" href="./manifest.webmanifest">'));
    assert.ok(homeHtml.includes('<script type="module" src="./hydrate.js"></script>'));
    assert.ok(homeHtml.includes('data-ville-island="subscribe-btn"'), "SSR output includes marked island");

    const aboutHtml = fs.readFileSync(path.join(tmpOutDir, "about/index.html"), "utf8");
    assert.ok(aboutHtml.includes("<title>About Test</title>"));
    assert.ok(aboutHtml.includes('<link rel="stylesheet" href="../assets/villeui.css">'));
    assert.ok(aboutHtml.includes('<link rel="manifest" href="../manifest.webmanifest">'));
    assert.ok(aboutHtml.includes('<script type="module" src="../hydrate.js"></script>'));

    const manifest = JSON.parse(fs.readFileSync(path.join(tmpOutDir, "manifest.webmanifest"), "utf8"));
    assert.strictEqual(manifest.name, "Test SSG");

    const swSrc = fs.readFileSync(path.join(tmpOutDir, "sw.js"), "utf8");
    assert.ok(swSrc.includes('"./index.html"'), "sw.js precaches emitted root route");
    assert.ok(swSrc.includes('"./about/index.html"'), "sw.js precaches emitted nested route");
    assert.ok(swSrc.includes('"./assets/villeui.css"'), "sw.js precaches emitted theme CSS");
    assert.ok(swSrc.includes('"./manifest.webmanifest"'), "sw.js precaches emitted manifest");
  } finally {
    fs.rmSync(tmpOutDir, { recursive: true, force: true });
  }

  console.log("✅ [4/4] tools/build-ssg-site.js: renderStaticPage() & buildStaticSite() (+ PWA precaching) verified.");
}

async function runSsgPwaTests() {
  console.log("======================================================================");
  console.log("🚀 VILLE UI v1.0.0 — TRACK 2A (SSG + PWA + HYDRATOR) VERIFICATION");
  console.log("======================================================================");

  const core = require(path.join(ROOT, "dist/index.cjs"));
  await testPwaUtilities(core);
  await testHydrator(core);
  testEmitPwaAssets();
  testBuildStaticSite(core);

  console.log("----------------------------------------------------------------------");
  console.log("✅ ALL 4/4 SSG + PWA + HYDRATOR TEST SUITES PASSED.");
}

if (require.main === module) {
  runSsgPwaTests().catch((err) => {
    console.error("❌ Track 2A SSG + PWA verification failed:", err);
    process.exit(1);
  });
}

module.exports = { runSsgPwaTests };
