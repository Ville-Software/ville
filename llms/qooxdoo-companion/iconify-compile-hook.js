#!/usr/bin/env node
"use strict";
/**
 * On-Demand Iconify Build Pipeline & `compile.js` Hook for Qooxdoo v7 & v8 Apps
 * (`llms/qooxdoo-companion/iconify-compile-hook.js`)
 *
 * Zero runtime dependencies. Requires only dev-time `@iconify/json`:
 *   npm install -D @iconify/json
 *
 * What it does:
 *   1. Scans `source/class/**\/*.js` for referenced Iconify icon tokens:
 *        - Resource URI form (for Button / Atom / Image):
 *            "<namespace>/icons/iconify/tabler-check.svg"
 *            "<namespace>/icons/iconify/fluent-settings-20-regular.svg"
 *        - Token form (in comments, maps, or CSS classes):
 *            "tabler:check", "lucide:search", "i-tabler-check"
 *   2. Resolves ONLY the referenced icons from local `node_modules/@iconify/json/json/<set>.json`.
 *   3. Emits crisp standalone `.svg` files into `source/resource/<namespace>/icons/iconify/`
 *      so `qx.ui.form.Button`, `qx.ui.basic.Image`, `qx.ui.menu.Button`, and `qx compile`'s
 *      resource analyzer pick them up natively — with zero repo bloat!
 *   4. Optionally emits a pure-CSS mask stylesheet (`source/resource/<namespace>/css/iconify.css`)
 *      for `qx.ui.embed.Html` or Appearance CSS classes (`.i-tabler-check`).
 *
 * Usage A — Inside your Qooxdoo v7/v8 `compile.js` (runs automatically during `qx compile`):
 *   const { syncQooxdooIconifyAssets } = require("./tools/iconify-compile-hook");
 *
 *   qx.Class.define("my.compile.CompilerApi", {
 *     extend: qx.tool.compiler.cli.api.CompilerApi,
 *     members: {
 *       async load() {
 *         syncQooxdooIconifyAssets({
 *           projectRoot: __dirname,
 *           namespace: "myapp", // matches Manifest.json provides.namespace
 *           emitCss: true
 *         });
 *         return super.load();
 *       }
 *     }
 *   });
 *   module.exports = { CompilerApi: my.compile.CompilerApi };
 *
 * Usage B — Standalone CLI (or npm `"prebuild"` script):
 *   node iconify-compile-hook.js --namespace myapp --css
 *   node iconify-compile-hook.js --namespace myapp --icons tabler:check,lucide:search
 *
 * MIT License — Published as a free standalone community utility by Ville Software
 * (https://villeui.com/qooxdoo.html). Requires zero Ville UI runtime dependencies.
 */

const fs = require("fs");
const path = require("path");

const KNOWN_COLLECTIONS = [
  "tabler",
  "lucide",
  "fluent",
  "carbon",
  "mdi",
  "ic",
  "heroicons",
  "ph",
  "ri",
  "bi"
];

function walkJsFiles(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir)) {
    const full = path.join(dir, entry);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) {
      walkJsFiles(full, out);
    } else if (entry.endsWith(".js")) {
      out.push(full);
    }
  }
  return out;
}

function parseIconToken(token, collections = KNOWN_COLLECTIONS) {
  if (!token) return null;
  const clean = String(token).trim();

  // Form 1: "<collection>:<name>" (e.g. "tabler:check")
  if (clean.includes(":")) {
    const [collection, name] = clean.split(":");
    if (collections.includes(collection) && name && /^[a-z0-9-]+$/i.test(name)) {
      return {
        collection,
        name,
        fileName: `${collection}-${name}.svg`,
        className: `i-${collection}-${name}`
      };
    }
    return null;
  }

  // Form 2: "i-<collection>-<name>" or "<collection>-<name>(.svg)"
  let rest = clean.replace(/\.svg$/i, "");
  if (rest.startsWith("i-")) rest = rest.slice(2);
  for (const col of collections) {
    if (rest.startsWith(`${col}-`)) {
      const name = rest.slice(col.length + 1);
      if (name && /^[a-z0-9-]+$/i.test(name)) {
        return {
          collection: col,
          name,
          fileName: `${col}-${name}.svg`,
          className: `i-${col}-${name}`
        };
      }
    }
  }
  return null;
}

function scanSourceForIcons(scanDir, collections = KNOWN_COLLECTIONS) {
  const files = walkJsFiles(scanDir);
  const colAlt = collections.join("|");
  const tokenRegex = new RegExp(
    `(?:icons/iconify/(?:${colAlt})-[a-z0-9-]+\\.svg|\\bi-(?:${colAlt})-[a-z0-9-]+\\b|\\b(?:${colAlt}):[a-z0-9-]+\\b)`,
    "g"
  );
  const found = new Map();

  for (const file of files) {
    const content = fs.readFileSync(file, "utf8");
    const matches = content.match(tokenRegex) || [];
    for (const raw of matches) {
      const normalized = raw.includes("icons/iconify/")
        ? raw.slice(raw.lastIndexOf("/") + 1)
        : raw;
      const parsed = parseIconToken(normalized, collections);
      if (parsed) {
        found.set(`${parsed.collection}:${parsed.name}`, parsed);
      }
    }
  }
  return Array.from(found.values());
}

function loadCollection(iconifyJsonDir, collection, cache) {
  if (cache.has(collection)) return cache.get(collection);
  const filePath = path.join(iconifyJsonDir, `${collection}.json`);
  if (!fs.existsSync(filePath)) {
    cache.set(collection, null);
    return null;
  }
  const data = JSON.parse(fs.readFileSync(filePath, "utf8"));
  cache.set(collection, data);
  return data;
}

function resolveIconSvg(iconifyJsonDir, collection, name, cache, color = "currentColor") {
  const data = loadCollection(iconifyJsonDir, collection, cache);
  if (!data) return null;

  let icon = data.icons && data.icons[name];
  if (!icon && data.aliases && data.aliases[name]) {
    icon = data.icons && data.icons[data.aliases[name].parent];
  }
  if (!icon) return null;

  const width = icon.width || data.width || 24;
  const height = icon.height || data.height || 24;
  const body = String(icon.body || "").replace(/currentColor/g, color);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">${body}</svg>`;
}

function encodeSvgForCss(svg) {
  return svg
    .replace(/"/g, "'")
    .replace(/%/g, "%25")
    .replace(/#/g, "%23")
    .replace(/\{/g, "%7B")
    .replace(/\}/g, "%7D")
    .replace(/</g, "%3C")
    .replace(/>/g, "%3E");
}

function writeIfChanged(filePath, nextContent) {
  if (fs.existsSync(filePath)) {
    const prev = fs.readFileSync(filePath, "utf8");
    if (prev === nextContent) return false;
  }
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, nextContent, "utf8");
  return true;
}

/**
 * Syncs referenced Iconify SVGs (and optional pure-CSS mask sheet) for a Qooxdoo project.
 *
 * @param {object} options
 * @param {string} [options.projectRoot=process.cwd()] - Path to Qooxdoo repo root
 * @param {string} [options.namespace="myapp"] - Qooxdoo namespace from Manifest.json
 * @param {string} [options.scanDir] - Directory to scan (defaults to `<projectRoot>/source/class`)
 * @param {string[]} [options.extraIcons=[]] - Explicit icon tokens (e.g. `["tabler:check"]`)
 * @param {string} [options.svgColor="currentColor"] - Fill/stroke color substituted into emitted SVGs
 * @param {boolean} [options.emitCss=false] - Also emit `source/resource/<ns>/css/iconify.css`
 * @param {boolean} [options.quiet=false] - Suppress console summary
 * @returns {{ resolved: string[], written: number, missing: string[], outDir: string, cssPath: string|null }}
 */
function syncQooxdooIconifyAssets(options = {}) {
  const projectRoot = path.resolve(options.projectRoot || process.cwd());
  const namespace = String(options.namespace || "myapp").replace(/\./g, "/");
  const scanDir = options.scanDir
    ? path.resolve(projectRoot, options.scanDir)
    : path.join(projectRoot, "source/class");
  const iconifyJsonDir = path.join(projectRoot, "node_modules/@iconify/json/json");
  const outDir = path.join(projectRoot, "source/resource", namespace, "icons/iconify");
  const cssPath = options.emitCss
    ? path.join(projectRoot, "source/resource", namespace, "css/iconify.css")
    : null;

  if (!fs.existsSync(iconifyJsonDir)) {
    if (!options.quiet) {
      console.warn(
        "[iconify-compile-hook] @iconify/json not found in node_modules. Run: npm install -D @iconify/json"
      );
    }
    return { resolved: [], written: 0, missing: [], outDir, cssPath };
  }

  const allMap = new Map();
  for (const spec of scanSourceForIcons(scanDir)) {
    allMap.set(`${spec.collection}:${spec.name}`, spec);
  }
  for (const raw of options.extraIcons || []) {
    const parsed = parseIconToken(raw);
    if (parsed) allMap.set(`${parsed.collection}:${parsed.name}`, parsed);
  }

  const cache = new Map();
  const resolved = [];
  const missing = [];
  const cssLines = [
    "/* Generated on-demand by iconify-compile-hook.js (do not edit by hand) */",
    "[class^=\"i-\"], [class*=\" i-\"] {",
    "  display: inline-block;",
    "  width: 1em;",
    "  height: 1em;",
    "  vertical-align: -0.125em;",
    "  background-color: currentColor;",
    "  -webkit-mask-image: var(--qx-icon-svg);",
    "  mask-image: var(--qx-icon-svg);",
    "  -webkit-mask-repeat: no-repeat;",
    "  mask-repeat: no-repeat;",
    "  -webkit-mask-size: 100% 100%;",
    "  mask-size: 100% 100%;",
    "}",
    ""
  ];

  let written = 0;
  for (const spec of allMap.values()) {
    const svg = resolveIconSvg(
      iconifyJsonDir,
      spec.collection,
      spec.name,
      cache,
      options.svgColor || "currentColor"
    );
    if (!svg) {
      missing.push(`${spec.collection}:${spec.name}`);
      continue;
    }

    const destFile = path.join(outDir, spec.fileName);
    if (writeIfChanged(destFile, svg + "\n")) {
      written += 1;
    }

    if (cssPath) {
      const cssSvg = resolveIconSvg(iconifyJsonDir, spec.collection, spec.name, cache, "currentColor");
      cssLines.push(
        `.${spec.className} {`,
        `  --qx-icon-svg: url("data:image/svg+xml;utf8,${encodeSvgForCss(cssSvg)}");`,
        "}",
        ""
      );
    }

    resolved.push(`${spec.collection}:${spec.name}`);
  }

  if (cssPath && resolved.length > 0) {
    writeIfChanged(cssPath, cssLines.join("\n"));
  }

  if (!options.quiet) {
    console.log(
      `[iconify-compile-hook] Synced ${resolved.length} icon(s) (${written} updated) -> ${path.relative(projectRoot, outDir)}`
    );
    if (missing.length > 0) {
      console.warn(`[iconify-compile-hook] Unresolved tokens: ${missing.join(", ")}`);
    }
  }

  return { resolved, written, missing, outDir, cssPath };
}

if (require.main === module) {
  const args = process.argv.slice(2);
  let namespace = "myapp";
  let scanDir;
  let emitCss = false;
  let svgColor = "currentColor";
  const extraIcons = [];

  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--namespace" && args[i + 1]) {
      namespace = args[++i];
    } else if (args[i] === "--scan" && args[i + 1]) {
      scanDir = args[++i];
    } else if (args[i] === "--icons" && args[i + 1]) {
      extraIcons.push(...args[++i].split(","));
    } else if (args[i] === "--color" && args[i + 1]) {
      svgColor = args[++i];
    } else if (args[i] === "--css") {
      emitCss = true;
    }
  }

  syncQooxdooIconifyAssets({
    projectRoot: process.cwd(),
    namespace,
    scanDir,
    extraIcons,
    svgColor,
    emitCss
  });
}

module.exports = {
  KNOWN_COLLECTIONS,
  parseIconToken,
  scanSourceForIcons,
  syncQooxdooIconifyAssets
};
