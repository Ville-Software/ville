#!/usr/bin/env node
"use strict";
/**
 * tools/emit-pwa-assets.js — Zero-Dependency PWA Manifest & Service Worker Emitter
 * for Ville UI v1.0 (`Guadalupe`).
 *
 * Scans a static build directory (`outDir`) for web assets, emits a standards-compliant
 * `manifest.webmanifest`, computes a deterministic SHA-256 content hash for cache
 * versioning (`ville-pwa-<hash>`), and writes a clean, readable `sw.js` implementing:
 *  - `install`: precaches discovered shell assets
 *  - `message`: immediate update activation via `{ type: "SKIP_WAITING" }`
 *  - `activate`: purges outdated caches & calls `clients.claim()`
 *  - `fetch`: same-origin GET only; network-first for navigations with offline fallback,
 *    cache-first for static assets
 *
 * Programmatic usage:
 *   const { emitPwaAssets } = require("./tools/emit-pwa-assets.js");
 *   emitPwaAssets({ outDir: "dist", name: "My App" });
 *
 * CLI usage:
 *   node tools/emit-pwa-assets.js --dir dist --name "My App"
 */

const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

const PRECACHE_EXTENSIONS = new Set([
  ".html",
  ".css",
  ".js",
  ".mjs",
  ".svg",
  ".json",
  ".png",
  ".webmanifest"
]);

/**
 * Recursively collects static asset files under `rootDir` matching `PRECACHE_EXTENSIONS`,
 * skipping the generated Service Worker file itself and dot-prefixed entries.
 *
 * @param {string} rootDir Absolute directory to scan.
 * @param {{ excludeRelPaths?: Set<string>, extensions?: Set<string> }} [options={}]
 * @returns {Array<{ relPosix: string, fullPath: string }>} Deterministically sorted asset list.
 */
function collectStaticAssets(rootDir, options = {}) {
  const excludeRelPaths = options.excludeRelPaths || new Set();
  const extensions = options.extensions || PRECACHE_EXTENSIONS;
  const collected = [];

  function walk(currDir, relPrefix) {
    if (!fs.existsSync(currDir)) {
      return;
    }
    const entries = fs.readdirSync(currDir, { withFileTypes: true });
    for (const ent of entries) {
      if (ent.name.startsWith(".")) {
        continue;
      }
      const fullPath = path.join(currDir, ent.name);
      const relPosix = relPrefix ? `${relPrefix}/${ent.name}` : ent.name;
      if (ent.isDirectory()) {
        walk(fullPath, relPosix);
      } else if (ent.isFile()) {
        if (excludeRelPaths.has(relPosix)) {
          continue;
        }
        const ext = path.extname(ent.name).toLowerCase();
        if (extensions.has(ext)) {
          collected.push({ relPosix, fullPath });
        }
      }
    }
  }

  walk(rootDir, "");
  collected.sort((a, b) => a.relPosix.localeCompare(b.relPosix));
  return collected;
}

/**
 * Computes a short deterministic SHA-256 content hash over a sorted list of asset files.
 *
 * @param {Array<{ relPosix: string, fullPath: string }>} assets Sorted asset entries.
 * @param {number} [length=12] Hex digest prefix length.
 * @returns {string} Hex hash string.
 */
function computeContentHash(assets, length = 12) {
  const hash = crypto.createHash("sha256");
  for (const item of assets) {
    hash.update(item.relPosix);
    hash.update("\0");
    hash.update(fs.readFileSync(item.fullPath));
    hash.update("\0");
  }
  return hash.digest("hex").slice(0, length);
}

/**
 * Auto-detects icon candidates present in `outDir` when caller does not supply `icons`.
 *
 * @param {string} outDir Target directory.
 * @returns {Array<Object>} Manifest icon entries.
 */
function detectDefaultIcons(outDir) {
  const icons = [];
  const candidates = [
    { rel: "assets/villeui_logo.svg", type: "image/svg+xml", sizes: "any" },
    { rel: "assets/icon.svg", type: "image/svg+xml", sizes: "any" },
    { rel: "icon.svg", type: "image/svg+xml", sizes: "any" },
    { rel: "assets/icon-192.png", type: "image/png", sizes: "192x192" },
    { rel: "assets/icon-512.png", type: "image/png", sizes: "512x512" }
  ];
  for (const cand of candidates) {
    if (fs.existsSync(path.join(outDir, cand.rel))) {
      icons.push({
        src: `./${cand.rel}`,
        sizes: cand.sizes,
        type: cand.type,
        purpose: "any"
      });
    }
  }
  return icons;
}

/**
 * Builds a standards-compliant Web App Manifest object.
 *
 * @param {Object} options Manifest configuration options.
 * @param {string} outDir Target output directory (used for optional icon auto-detection).
 * @returns {Object} Web App Manifest JSON object.
 */
function buildWebManifest(options = {}, outDir = "") {
  const name = String(options.name || "Ville UI App");
  const shortName = String(
    options.short_name || options.shortName || (name.length > 12 ? name.slice(0, 12).trim() : name)
  );
  const description = String(options.description || "");
  const startUrl = String(options.start_url || options.startUrl || "./");
  const scope = String(options.scope || "./");
  const display = String(options.display || "standalone");
  const displayOverride = Array.isArray(options.display_override || options.displayOverride)
    ? options.display_override || options.displayOverride
    : ["window-controls-overlay", "standalone"];
  const themeColor = String(options.theme_color || options.themeColor || "#16a34a");
  const backgroundColor = String(options.background_color || options.backgroundColor || "#ffffff");
  const icons = Array.isArray(options.icons)
    ? options.icons
    : outDir
    ? detectDefaultIcons(outDir)
    : [];

  return {
    name,
    short_name: shortName,
    description,
    start_url: startUrl,
    scope,
    display,
    display_override: displayOverride,
    theme_color: themeColor,
    background_color: backgroundColor,
    icons
  };
}

/**
 * Generates clean, readable Service Worker (`sw.js`) source implementing precaching,
 * `SKIP_WAITING` activation, stale cache purging, and offline-resilient routing.
 *
 * @param {{
 *   cacheName: string,
 *   cachePrefix: string,
 *   precacheAssets: string[],
 *   offlineFallback: string
 * }} config
 * @returns {string} Service Worker JavaScript source.
 */
function buildServiceWorkerSource({
  cacheName,
  cachePrefix,
  precacheAssets,
  offlineFallback
}) {
  const assetListJson = JSON.stringify(precacheAssets, null, 2);
  return [
    `/*`,
    ` * Generated by @villeui/core emit-pwa-assets.js`,
    ` * Cache Version: ${cacheName} (${precacheAssets.length} precached asset(s))`,
    ` */`,
    ``,
    `const CACHE_NAME = ${JSON.stringify(cacheName)};`,
    `const CACHE_PREFIX = ${JSON.stringify(`${cachePrefix}-`)};`,
    `const OFFLINE_FALLBACK = ${JSON.stringify(offlineFallback)};`,
    `const PRECACHE_ASSETS = ${assetListJson};`,
    ``,
    `self.addEventListener("install", (event) => {`,
    `  event.waitUntil(`,
    `    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_ASSETS))`,
    `  );`,
    `});`,
    ``,
    `self.addEventListener("message", (event) => {`,
    `  if (event && event.data && event.data.type === "SKIP_WAITING") {`,
    `    self.skipWaiting();`,
    `  }`,
    `});`,
    ``,
    `self.addEventListener("activate", (event) => {`,
    `  event.waitUntil(`,
    `    caches`,
    `      .keys()`,
    `      .then((keys) =>`,
    `        Promise.all(`,
    `          keys`,
    `            .filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)`,
    `            .map((key) => caches.delete(key))`,
    `        )`,
    `      )`,
    `      .then(() => self.clients.claim())`,
    `  );`,
    `});`,
    ``,
    `self.addEventListener("fetch", (event) => {`,
    `  const { request } = event;`,
    `  if (!request || request.method !== "GET") {`,
    `    return;`,
    `  }`,
    ``,
    `  const url = new URL(request.url);`,
    `  if (url.origin !== self.location.origin) {`,
    `    return;`,
    `  }`,
    ``,
    `  // Network-first with cached fallback for HTML document navigations`,
    `  if (request.mode === "navigate") {`,
    `    event.respondWith(`,
    `      fetch(request)`,
    `        .then((response) => {`,
    `          if (response && response.ok && response.type === "basic") {`,
    `            const copy = response.clone();`,
    `            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));`,
    `          }`,
    `          return response;`,
    `        })`,
    `        .catch(async () => {`,
    `          const cached = await caches.match(request, { ignoreSearch: true });`,
    `          if (cached) {`,
    `            return cached;`,
    `          }`,
    `          if (url.pathname.endsWith("/")) {`,
    `            const dirIndex = await caches.match(`,
    `              new URL("index.html", request.url).href,`,
    `              { ignoreSearch: true }`,
    `            );`,
    `            if (dirIndex) {`,
    `              return dirIndex;`,
    `            }`,
    `          }`,
    `          const fallback = await caches.match(OFFLINE_FALLBACK, { ignoreSearch: true });`,
    `          if (fallback) {`,
    `            return fallback;`,
    `          }`,
    `          return new Response("Offline", {`,
    `            status: 503,`,
    `            statusText: "Service Unavailable",`,
    `            headers: { "Content-Type": "text/plain; charset=utf-8" }`,
    `          });`,
    `        })`,
    `    );`,
    `    return;`,
    `  }`,
    ``,
    `  // Cache-first with network fallback for static assets`,
    `  event.respondWith(`,
    `    caches.match(request, { ignoreSearch: true }).then((cached) => {`,
    `      if (cached) {`,
    `        return cached;`,
    `      }`,
    `      return fetch(request)`,
    `        .then((response) => {`,
    `          if (response && response.ok && response.type === "basic") {`,
    `            const copy = response.clone();`,
    `            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));`,
    `          }`,
    `          return response;`,
    `        })`,
    `        .catch(`,
    `          () =>`,
    `            new Response("", {`,
    `              status: 504,`,
    `              statusText: "Offline"`,
    `            })`,
    `        );`,
    `    })`,
    `  );`,
    `});`,
    ``
  ].join("\n");
}

/**
 * Emits `manifest.webmanifest` and content-hashed `sw.js` into `options.outDir` (or `options.dir`).
 *
 * @param {{
 *   outDir?: string,
 *   dir?: string,
 *   name?: string,
 *   shortName?: string,
 *   short_name?: string,
 *   description?: string,
 *   startUrl?: string,
 *   start_url?: string,
 *   scope?: string,
 *   display?: string,
 *   displayOverride?: string[],
 *   display_override?: string[],
 *   themeColor?: string,
 *   theme_color?: string,
 *   backgroundColor?: string,
 *   background_color?: string,
 *   icons?: Array<Object>,
 *   manifestFilename?: string,
 *   swFilename?: string,
 *   cachePrefix?: string,
 *   offlineFallback?: string,
 *   extraPrecache?: string[]
 * }} [options={}]
 * @returns {{
 *   outDir: string,
 *   manifestPath: string,
 *   swPath: string,
 *   cacheName: string,
 *   hash: string,
 *   precacheAssets: string[],
 *   manifest: Object
 * }}
 */
function emitPwaAssets(options = {}) {
  const outDir = path.resolve(options.outDir || options.dir || "dist");
  fs.mkdirSync(outDir, { recursive: true });

  const manifestFilename = String(options.manifestFilename || "manifest.webmanifest");
  const swFilename = String(options.swFilename || "sw.js");
  const cachePrefix = String(options.cachePrefix || "ville-pwa").replace(/-+$/, "");

  // 1. Emit manifest.webmanifest first so it is included in asset discovery & content hash
  const manifest = buildWebManifest(options, outDir);
  const manifestPath = path.join(outDir, manifestFilename);
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + "\n", "utf8");

  // 2. Discover all static assets under outDir (excluding sw.js itself)
  const discovered = collectStaticAssets(outDir, {
    excludeRelPaths: new Set([swFilename])
  });

  // 3. Compute deterministic short SHA-256 content hash for cache versioning
  const hash = computeContentHash(discovered, 12);
  const cacheName = `${cachePrefix}-${hash}`;

  const assetUrlSet = new Set(discovered.map((a) => `./${a.relPosix}`));
  if (Array.isArray(options.extraPrecache)) {
    for (const extra of options.extraPrecache) {
      if (typeof extra === "string" && extra.trim()) {
        assetUrlSet.add(extra.trim());
      }
    }
  }
  const precacheAssets = Array.from(assetUrlSet);

  const defaultFallback = assetUrlSet.has("./index.html")
    ? "./index.html"
    : manifest.start_url || "./";
  const offlineFallback = String(options.offlineFallback || defaultFallback);

  // 4. Emit Service Worker (`sw.js`)
  const swSource = buildServiceWorkerSource({
    cacheName,
    cachePrefix,
    precacheAssets,
    offlineFallback
  });
  const swPath = path.join(outDir, swFilename);
  fs.writeFileSync(swPath, swSource, "utf8");

  return {
    outDir,
    manifestPath,
    swPath,
    cacheName,
    hash,
    precacheAssets,
    manifest
  };
}

/**
 * Parses CLI flags for `node tools/emit-pwa-assets.js`.
 *
 * @param {string[]} [argv=process.argv.slice(2)]
 * @returns {Object} Parsed options bag.
 */
function parseCliArgs(argv = process.argv.slice(2)) {
  const opts = {};
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    const next = argv[i + 1];
    if (arg === "--help" || arg === "-h") {
      opts.help = true;
    } else if ((arg === "--dir" || arg === "--out" || arg === "-d") && next) {
      opts.outDir = next;
      i++;
    } else if (arg === "--name" && next) {
      opts.name = next;
      i++;
    } else if ((arg === "--short-name" || arg === "--shortName") && next) {
      opts.shortName = next;
      i++;
    } else if (arg === "--description" && next) {
      opts.description = next;
      i++;
    } else if ((arg === "--start-url" || arg === "--startUrl") && next) {
      opts.startUrl = next;
      i++;
    } else if (arg === "--scope" && next) {
      opts.scope = next;
      i++;
    } else if ((arg === "--theme-color" || arg === "--themeColor") && next) {
      opts.themeColor = next;
      i++;
    } else if ((arg === "--background-color" || arg === "--backgroundColor") && next) {
      opts.backgroundColor = next;
      i++;
    } else if ((arg === "--cache-prefix" || arg === "--cachePrefix") && next) {
      opts.cachePrefix = next;
      i++;
    } else if ((arg === "--offline-fallback" || arg === "--offlineFallback") && next) {
      opts.offlineFallback = next;
      i++;
    }
  }
  return opts;
}

if (require.main === module) {
  const cliOpts = parseCliArgs(process.argv.slice(2));
  if (cliOpts.help) {
    console.log(
      [
        "Usage: node tools/emit-pwa-assets.js [options]",
        "",
        "Options:",
        "  --dir, --out, -d <path>      Target static build directory (default: dist)",
        "  --name <string>              Web App Manifest name",
        "  --short-name <string>        Web App Manifest short_name",
        "  --description <string>       Web App Manifest description",
        "  --start-url <url>            Start URL (default: ./)",
        "  --scope <url>                PWA scope (default: ./)",
        "  --theme-color <hex>          Theme color (default: #16a34a)",
        "  --background-color <hex>     Background color (default: #ffffff)",
        "  --cache-prefix <prefix>      Service Worker cache prefix (default: ville-pwa)",
        "  --offline-fallback <url>     Offline navigation fallback URL"
      ].join("\n")
    );
    process.exit(0);
  }
  const result = emitPwaAssets(cliOpts);
  console.log(
    `✅ [PWA] Emitted ${path.basename(result.manifestPath)} & ${path.basename(result.swPath)} (${result.cacheName}, ${result.precacheAssets.length} precached asset(s)) in ${result.outDir}`
  );
}

module.exports = {
  emitPwaAssets,
  collectStaticAssets,
  computeContentHash,
  buildWebManifest,
  buildServiceWorkerSource,
  parseCliArgs
};
