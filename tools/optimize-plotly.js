#!/usr/bin/env node
"use strict";
/**
 * tools/optimize-plotly.js — Tier 1 Official Partial-Bundle Plotly.js Optimizer (`STRAT-EXT-02`)
 *
 * Resolves the smallest official zero-dependency Plotly.js partial bundle
 * (`basic`, `cartesian`, `geo`, `gl3d`, `gl2d`, `map`, `finance`, `strict`, or `full`)
 * for a Ville UI application during compile/build, honoring:
 *   1. Environment variables (highest precedence):
 *        - VILLE_PLOTLY_BUNDLE=auto|basic|cartesian|geo|gl3d|gl2d|map|finance|strict|full
 *        - VILLE_PLOTLY_TRACES=scatter,bar,pie
 *        - VILLE_PLOTLY_SOURCE=hybrid|local|cdn
 *        - VILLE_PLOTLY_VERSION=2.35.2
 *   2. Project config (`villeui.config.json` -> `externals.plotly` or `plotly.config.json`)
 *   3. Automatic source trace scan (`mode: "auto"`)
 *
 * Emits `qx.$$environment` keys (`ville.plotly.bundle`, `ville.plotly.localUrl`,
 * `ville.plotly.cdnUrl`, `ville.plotly.source`, `ville.plotly.traces`) so runtime
 * chart loaders never hardcode full `plotly.min.js` URLs.
 */

const fs = require("fs");
const path = require("path");

const DEFAULT_PLOTLY_VERSION = "2.35.2";

/**
 * Official Plotly.js Tier 1 partial bundles ordered from smallest to largest.
 * Each has a zero-dependency npm package (`plotly.js-<name>-dist-min`) and
 * official CDN URL (`https://cdn.plot.ly/plotly-<name>-<version>.min.js`).
 */
const PARTIAL_BUNDLES = [
  {
    name: "basic",
    npmPackage: "plotly.js-basic-dist-min",
    traces: new Set(["scatter", "bar", "pie"])
  },
  {
    name: "finance",
    npmPackage: "plotly.js-finance-dist-min",
    traces: new Set([
      "bar", "candlestick", "funnel", "funnelarea", "histogram",
      "indicator", "ohlc", "pie", "scatter", "waterfall"
    ])
  },
  {
    name: "geo",
    npmPackage: "plotly.js-geo-dist-min",
    traces: new Set(["choropleth", "scatter", "scattergeo"])
  },
  {
    name: "cartesian",
    npmPackage: "plotly.js-cartesian-dist-min",
    traces: new Set([
      "bar", "box", "contour", "heatmap", "histogram",
      "histogram2d", "histogram2dcontour", "image", "pie",
      "scatter", "scatterternary", "violin"
    ])
  },
  {
    name: "gl3d",
    npmPackage: "plotly.js-gl3d-dist-min",
    traces: new Set([
      "cone", "isosurface", "mesh3d", "scatter", "scatter3d",
      "streamtube", "surface", "volume"
    ])
  },
  {
    name: "map",
    npmPackage: "plotly.js-map-dist-min",
    traces: new Set(["choroplethmap", "densitymap", "scatter", "scattermap"])
  },
  {
    name: "gl2d",
    npmPackage: "plotly.js-gl2d-dist-min",
    traces: new Set(["parcoords", "scatter", "scattergl", "splom", "heatmapgl", "pointcloud"])
  },
  {
    name: "strict",
    npmPackage: "plotly.js-strict-dist-min",
    traces: null // all traces, CSP-strict (no Function constructors)
  },
  {
    name: "full",
    npmPackage: "plotly.js-dist-min",
    traces: null // all traces
  }
];

const KNOWN_TRACE_TYPES = new Set([
  "scatter", "bar", "pie", "box", "violin", "histogram", "histogram2d",
  "histogram2dcontour", "contour", "heatmap", "image", "scatterternary",
  "candlestick", "ohlc", "waterfall", "funnel", "funnelarea", "indicator",
  "choropleth", "scattergeo", "choroplethmap", "densitymap", "scattermap",
  "scatter3d", "surface", "mesh3d", "cone", "streamtube", "volume", "isosurface",
  "scattergl", "splom", "parcoords", "parcats", "sankey", "sunburst", "treemap",
  "icicle", "scatterpolar", "scatterpolargl", "barpolar", "carpet",
  "contourcarpet", "scattercarpet", "table"
]);

function readProjectPlotlyConfig(projectRoot) {
  const villeCfgPath = path.join(projectRoot, "villeui.config.json");
  if (fs.existsSync(villeCfgPath)) {
    try {
      const cfg = JSON.parse(fs.readFileSync(villeCfgPath, "utf8"));
      if (cfg && cfg.externals && cfg.externals.plotly) {
        return cfg.externals.plotly;
      }
    } catch (_) {}
  }
  const standalonePath = path.join(projectRoot, "plotly.config.json");
  if (fs.existsSync(standalonePath)) {
    try {
      return JSON.parse(fs.readFileSync(standalonePath, "utf8"));
    } catch (_) {}
  }
  return {};
}

function scanSourceForPlotlyTraces(jsFiles) {
  const detected = new Set();
  const typeRe = /\btype\s*:\s*["']([a-z0-9]+)["']/g;

  for (const file of jsFiles) {
    if (!fs.existsSync(file)) continue;
    const raw = fs.readFileSync(file, "utf8");
    if (!/Plotly\.(?:react|newPlot|plot|addTraces)\b/.test(raw)) continue;
    const stripped = raw
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .replace(/\/\/.*$/gm, "");
    let m;
    typeRe.lastIndex = 0;
    while ((m = typeRe.exec(stripped)) !== null) {
      const candidate = m[1];
      if (KNOWN_TRACE_TYPES.has(candidate)) {
        detected.add(candidate);
      }
    }
  }
  return Array.from(detected).toSorted();
}

function selectSmallestPartialBundle(traces) {
  if (!traces || traces.length === 0) {
    return PARTIAL_BUNDLES.find((b) => b.name === "basic");
  }
  for (const bundle of PARTIAL_BUNDLES) {
    if (bundle.traces === null) return bundle;
    if (traces.every((t) => bundle.traces.has(t))) {
      return bundle;
    }
  }
  return PARTIAL_BUNDLES.find((b) => b.name === "full");
}

function getPlotlyCdnUrl(bundleName, version = DEFAULT_PLOTLY_VERSION) {
  if (bundleName === "full") {
    return `https://cdn.plot.ly/plotly-${version}.min.js`;
  }
  return `https://cdn.plot.ly/plotly-${bundleName}-${version}.min.js`;
}

function resolvePlotlyOptimization({
  projectRoot = process.cwd(),
  jsFiles = [],
  env = process.env,
  localResourcePrefix = "../resource/villeuiapp/js"
} = {}) {
  const fileCfg = readProjectPlotlyConfig(projectRoot);

  const version = env.VILLE_PLOTLY_VERSION || fileCfg.version || DEFAULT_PLOTLY_VERSION;
  const source = env.VILLE_PLOTLY_SOURCE || fileCfg.source || "hybrid";
  const explicitTraces = env.VILLE_PLOTLY_TRACES
    ? env.VILLE_PLOTLY_TRACES.split(",").map((s) => s.trim()).filter(Boolean)
    : Array.isArray(fileCfg.traces)
    ? fileCfg.traces
    : null;

  const detectedTraces = explicitTraces || scanSourceForPlotlyTraces(jsFiles);
  const requestedBundle = (
    env.VILLE_PLOTLY_BUNDLE ||
    (fileCfg.mode === "partial" ? fileCfg.bundle : null) ||
    fileCfg.bundle ||
    "auto"
  ).toLowerCase();

  let selected;
  const warnings = [];

  if (requestedBundle === "auto") {
    selected = selectSmallestPartialBundle(detectedTraces);
  } else {
    selected = PARTIAL_BUNDLES.find((b) => b.name === requestedBundle);
    if (!selected) {
      warnings.push(
        `Unknown Plotly bundle "${requestedBundle}"; falling back to auto-selected partial bundle.`
      );
      selected = selectSmallestPartialBundle(detectedTraces);
    } else if (selected.traces) {
      const missing = detectedTraces.filter((t) => !selected.traces.has(t));
      if (missing.length > 0) {
        warnings.push(
          `Explicit Plotly bundle "${selected.name}" is missing detected trace(s): ${missing.join(", ")}.`
        );
      }
    }
  }

  const localFilename =
    selected.name === "full"
      ? "plotly.min.js"
      : `plotly-${selected.name}.min.js`;

  return {
    bundle: selected.name,
    npmPackage: selected.npmPackage,
    version,
    source,
    traces: detectedTraces,
    localFilename,
    localUrl: `${localResourcePrefix}/${localFilename}`,
    cdnUrl: getPlotlyCdnUrl(selected.name, version),
    warnings,
    environment: {
      "ville.plotly.bundle": selected.name,
      "ville.plotly.version": version,
      "ville.plotly.source": source,
      "ville.plotly.localUrl": `${localResourcePrefix}/${localFilename}`,
      "ville.plotly.cdnUrl": getPlotlyCdnUrl(selected.name, version)
    }
  };
}

module.exports = {
  PARTIAL_BUNDLES,
  scanSourceForPlotlyTraces,
  selectSmallestPartialBundle,
  getPlotlyCdnUrl,
  resolvePlotlyOptimization
};
