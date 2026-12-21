"use strict";
/**
 * tools/turbopack-loader-villeui.js — `@villeui/core/turbopack` Ambient QxDX Loader
 *
 * Standards-compliant Webpack 5 / Next.js Turbopack loader that reuses the exact
 * bundler-agnostic `transformQxSource()` engine from `vite-plugin-villeui.js` to
 * enable zero-import Qooxdoo / Ville UI authoring (`qx.Class.define`, ambient
 * `ville.*` / `<app>.*` namespaces, optional Qooxdoo v7 `super()`) inside
 * Turbopack (`next.config.mjs -> turbopack.rules`) and Webpack 5 projects.
 *
 * Note: Standard ES Module usage (`import { Button } from "@villeui/core"`) works
 * natively in Turbopack and Webpack 5 with zero loader configuration via
 * `dist/esm/package.json` (`"sideEffects": ["./kernel.js"]`).
 *
 * Usage (`next.config.mjs`):
 *   export default {
 *     turbopack: {
 *       rules: {
 *         "*.js": {
 *           loaders: [
 *             {
 *               loader: "@villeui/core/turbopack",
 *               options: {
 *                 classRoots: ["source/class"],
 *                 compatQx7Super: true
 *               }
 *             }
 *           ]
 *         }
 *       }
 *     }
 *   };
 */

const path = require("path");
const {
  transformQxSource,
  loadCoreManifest,
  loadQxClassMap,
  walkLocalClassRoots
} = require("./vite-plugin-villeui.js");

const CORE_ROOT = path.resolve(__dirname, "..");

let cachedManifest = null;
let cachedQxMap = null;

function getManifest() {
  if (!cachedManifest) cachedManifest = loadCoreManifest();
  return cachedManifest;
}

function getQxMap() {
  if (!cachedQxMap) cachedQxMap = loadQxClassMap();
  return cachedQxMap;
}

/**
 * Webpack / Turbopack loader function.
 *
 * @param {string} source Raw JS source code
 * @returns {string} Transformed ESM source code (or original source if untouched)
 */
function villeuiTurbopackLoader(source) {
  const options = typeof this.getOptions === "function" ? this.getOptions() || {} : {};
  const {
    classRoots = ["source/class"],
    compatQx7Super = true,
    sovereignNamespace = null,
    excludeClasses = [],
    usePackageSpecifiers = true
  } = options;

  const resourcePath = this.resourcePath || "";
  if (!resourcePath) return source;

  const normalizedPath = resourcePath.replace(/\\/g, "/");
  if (
    (!normalizedPath.endsWith(".js") && !normalizedPath.endsWith(".mjs")) ||
    normalizedPath.includes("/node_modules/") ||
    normalizedPath.startsWith(path.join(CORE_ROOT, "dist").replace(/\\/g, "/"))
  ) {
    return source;
  }

  const rootDir = options.rootDir || this.rootContext || process.cwd();
  const absClassRoots = classRoots.map((r) => path.resolve(rootDir, r).replace(/\\/g, "/"));
  const inClassRoot = absClassRoots.some((r) => normalizedPath.startsWith(r + "/"));
  if (!inClassRoot) {
    return source;
  }

  const manifest = getManifest();
  const qxMap = getQxMap();
  const localClasses = walkLocalClassRoots(rootDir, classRoots);

  const transformed = transformQxSource(source, resourcePath, {
    coreClasses: manifest.classes,
    qxMap,
    localClasses,
    sovereignNamespace,
    compatQx7Super,
    usePackageSpecifiers,
    excludeClasses: new Set(excludeClasses)
  });

  return transformed || source;
}

module.exports = villeuiTurbopackLoader;
module.exports.default = villeuiTurbopackLoader;
