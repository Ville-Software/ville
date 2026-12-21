"use strict";
/**
 * tools/vite-plugin-villeui.js — `@villeui/core/vite` Ambient QxDX & Tree-Shaking Plugin
 *
 * Bridges classic zero-import Qooxdoo / Ville UI authoring (`qx.Class.define`,
 * ambient `ville.*` / `qx.*` / `<app>.*` namespaces, optional Qooxdoo v7 `super()`)
 * directly into standard Vite / Rollup / Rolldown ESM bundling with automatic
 * per-class tree-shaking, HMR, and source maps.
 *
 * Usage (`vite.config.js`):
 *   import villeui from "@villeui/core/vite";
 *   export default {
 *     plugins: [
 *       villeui({
 *         theme: "ville",
 *         classRoots: ["source/class"],
 *         compatQx7Super: true
 *       })
 *     ]
 *   };
 */

const fs = require("fs");
const path = require("path");

const CORE_ROOT = path.resolve(__dirname, "..");
const MANIFEST_PATH = path.join(CORE_ROOT, "dist/esm/manifest.json");
const QX_MAP_PATH = path.join(CORE_ROOT, "llms/migration/QX7_TO_VILLEUI_CLASS_MAP.json");

function loadCoreManifest() {
  if (!fs.existsSync(MANIFEST_PATH)) {
    throw new Error(
      `[@villeui/core/vite] Missing ${MANIFEST_PATH}. Run "npm run build:core" in @villeui/core first.`
    );
  }
  return JSON.parse(fs.readFileSync(MANIFEST_PATH, "utf8"));
}

function loadQxClassMap() {
  if (!fs.existsSync(QX_MAP_PATH)) return {};
  try {
    const raw = JSON.parse(fs.readFileSync(QX_MAP_PATH, "utf8"));
    const out = {};
    for (const [qxName, entry] of Object.entries(raw.classes || {})) {
      const target = typeof entry === "string" ? entry : entry && entry.target;
      if (target) out[qxName] = target;
    }
    return out;
  } catch (_) {
    return {};
  }
}

function walkLocalClassRoots(rootDir, classRoots = []) {
  const localMap = new Map();
  for (const relRoot of classRoots) {
    const absRoot = path.resolve(rootDir, relRoot);
    if (!fs.existsSync(absRoot)) continue;
    const walk = (dir) => {
      for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, ent.name);
        if (ent.isDirectory()) {
          walk(full);
        } else if (ent.name.endsWith(".js") && ent.name !== "__init__.js") {
          const rel = path.relative(absRoot, full).replace(/\\/g, "/");
          const clsName = rel.replace(/\.js$/, "").replace(/\//g, ".");
          localMap.set(clsName, full);
        }
      }
    };
    walk(absRoot);
  }
  return localMap;
}

/**
 * Lexer-safe transform converting Qooxdoo v7 object-literal `super(...)` /
 * `super.method(...)` calls inside `qx.Class.define` / `ville.Class.define`
 * files into native strict-mode `this.base(arguments, ...)` calls.
 * Skips files using native ES6 `class X extends Y` syntax.
 */
function transformQx7SuperCalls(src) {
  if (!/\bsuper\b/.test(src) || /\bclass\s+[a-zA-Z0-9_$]+\s+extends\b/.test(src)) {
    return src;
  }
  let out = "";
  let i = 0;
  const n = src.length;
  while (i < n) {
    const ch = src[i];
    const nxt = src[i + 1] || "";
    if (ch === "/" && nxt === "/") {
      const end = src.indexOf("\n", i);
      const stop = end === -1 ? n : end;
      out += src.slice(i, stop);
      i = stop;
      continue;
    }
    if (ch === "/" && nxt === "*") {
      const end = src.indexOf("*/", i + 2);
      const stop = end === -1 ? n : end + 2;
      out += src.slice(i, stop);
      i = stop;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === "`") {
      let j = i + 1;
      while (j < n) {
        if (src[j] === "\\") {
          j += 2;
          continue;
        }
        if (src[j] === ch) {
          j++;
          break;
        }
        j++;
      }
      out += src.slice(i, j);
      i = j;
      continue;
    }
    if (
      src.startsWith("super", i) &&
      (i === 0 || !/[a-zA-Z0-9_$.]/.test(src[i - 1])) &&
      (i + 5 >= n || !/[a-zA-Z0-9_$]/.test(src[i + 5]))
    ) {
      const rest = src.slice(i + 5);
      const m = rest.match(/^\s*(?:\.\s*[a-zA-Z0-9_$]+)?\s*\(/);
      if (m) {
        const openParen = i + 5 + m[0].length - 1;
        let depth = 1;
        let j = openParen + 1;
        while (j < n && depth > 0) {
          const c = src[j];
          const c2 = src[j + 1] || "";
          if (c === "/" && c2 === "/") {
            const nl = src.indexOf("\n", j);
            j = nl === -1 ? n : nl + 1;
            continue;
          }
          if (c === "/" && c2 === "*") {
            const ec = src.indexOf("*/", j + 2);
            j = ec === -1 ? n : ec + 2;
            continue;
          }
          if (c === '"' || c === "'" || c === "`") {
            j++;
            while (j < n) {
              if (src[j] === "\\") {
                j += 2;
                continue;
              }
              if (src[j] === c) {
                j++;
                break;
              }
              j++;
            }
            continue;
          }
          if (c === "(") depth++;
          else if (c === ")") depth--;
          j++;
        }
        if (depth === 0) {
          const inner = src.slice(openParen + 1, j - 1).trim();
          out += inner ? `this.base(arguments, ${inner})` : `this.base(arguments)`;
          i = j;
          continue;
        }
      }
    }
    out += ch;
    i++;
  }
  return out;
}

/**
 * Lexer-aware stripper for JS comments, strings, template literals, and RegExp
 * literals (prevents `//` inside URLs or backticks inside `/\`([^\`]+)\`/g`
 * regex literals from corrupting ambient class scanning).
 * Preserves `${...}` expressions inside template literals so embedded class
 * references are still discovered!
 */
const REGEX_PREV_KEYWORDS = new Set([
  "return",
  "case",
  "throw",
  "in",
  "of",
  "typeof",
  "void",
  "delete",
  "yield",
  "await",
  "else",
  "do",
  "new"
]);

function stripCommentsAndStrings(src) {
  let out = "";
  let i = 0;
  const n = src.length;
  let lastNonWsChar = "";
  let lastWord = "";

  const canStartRegex = () => {
    if (!lastNonWsChar) return true;
    if ("([{:;,=!?&|+-*~%^<>".includes(lastNonWsChar)) return true;
    if (REGEX_PREV_KEYWORDS.has(lastWord)) return true;
    return false;
  };

  const skipTemplate = () => {
    // src[i] === '`'
    out += '""';
    i++;
    while (i < n) {
      const ch = src[i];
      if (ch === "\\") {
        i += 2;
        continue;
      }
      if (ch === "$" && src[i + 1] === "{") {
        out += " ";
        i += 2;
        let depth = 1;
        let exprStart = i;
        while (i < n && depth > 0) {
          const c = src[i];
          if (c === "\\") { i += 2; continue; }
          if (c === '"' || c === "'") {
            const q = c; i++;
            while (i < n) { if (src[i] === "\\") i += 2; else if (src[i] === q) { i++; break; } else i++; }
            continue;
          }
          if (c === "`") {
            i++;
            while (i < n) { if (src[i] === "\\") i += 2; else if (src[i] === "`") { i++; break; } else i++; }
            continue;
          }
          if (c === "{") depth++;
          else if (c === "}") depth--;
          i++;
        }
        out += stripCommentsAndStrings(src.slice(exprStart, i - 1)) + " ";
        continue;
      }
      if (ch === "`") {
        i++;
        break;
      }
      i++;
    }
    lastNonWsChar = '"';
    lastWord = "";
  };

  while (i < n) {
    const ch = src[i];
    const nxt = src[i + 1] || "";

    // Line comment
    if (ch === "/" && nxt === "/") {
      const end = src.indexOf("\n", i + 2);
      i = end === -1 ? n : end;
      out += " ";
      continue;
    }
    // Block comment
    if (ch === "/" && nxt === "*") {
      const end = src.indexOf("*/", i + 2);
      i = end === -1 ? n : end + 2;
      out += " ";
      continue;
    }
    // RegExp literal
    if (ch === "/" && canStartRegex()) {
      let j = i + 1;
      let inClass = false;
      let closed = false;
      while (j < n && src[j] !== "\n") {
        if (src[j] === "\\") {
          j += 2;
          continue;
        }
        if (src[j] === "[") inClass = true;
        else if (src[j] === "]") inClass = false;
        else if (src[j] === "/" && !inClass) {
          j++;
          while (j < n && /[a-z]/i.test(src[j])) j++;
          closed = true;
          break;
        }
        j++;
      }
      if (closed) {
        out += " /_/ ";
        i = j;
        lastNonWsChar = "/";
        lastWord = "";
        continue;
      }
    }
    // Single or double quoted string
    if (ch === '"' || ch === "'") {
      let j = i + 1;
      while (j < n) {
        if (src[j] === "\\") {
          j += 2;
          continue;
        }
        if (src[j] === ch) {
          j++;
          break;
        }
        j++;
      }
      out += '""';
      i = j;
      lastNonWsChar = '"';
      lastWord = "";
      continue;
    }
    // Template literal
    if (ch === "`") {
      skipTemplate();
      continue;
    }
    // Track identifier words for regex keyword detection
    if (/[a-zA-Z_$]/.test(ch)) {
      let j = i + 1;
      while (j < n && /[a-zA-Z0-9_$]/.test(src[j])) j++;
      const word = src.slice(i, j);
      out += word;
      lastWord = word;
      lastNonWsChar = word[word.length - 1];
      i = j;
      continue;
    }
    if (!/\s/.test(ch)) {
      lastNonWsChar = ch;
      lastWord = "";
    }
    out += ch;
    i++;
  }
  return out;
}

/**
 * Transforms an ambient Qooxdoo / Ville UI `.js` source file into standard ESM
 * with explicit tree-shakeable imports for every referenced `@villeui/core` and
 * local app class.
 */
function transformQxSource(code, id, ctx) {
  const {
    coreClasses,
    qxMap,
    localClasses,
    sovereignNamespace,
    compatQx7Super = true,
    usePackageSpecifiers = false,
    excludeClasses = new Set()
  } = ctx;

  let transformed = compatQx7Super ? transformQx7SuperCalls(code) : code;
  const stripped = stripCommentsAndStrings(transformed);

  // Detect own defined class name so we never self-import
  const selfDefMatch = stripped.match(
    /\b(?:qx|ville)\.(?:Class|Mixin|Interface|Theme)\.define\s*\(\s*["']([^"']+)["']/
  );
  const selfName = selfDefMatch ? selfDefMatch[1] : null;
  const usesQxOrVille = /\b(?:qx|ville)\b/.test(stripped) || Boolean(selfName);
  if (!usesQxOrVille && (!localClasses || localClasses.size === 0)) {
    return null;
  }

  // Collect all dotted identifiers
  const coreDeps = new Set();
  const localDeps = new Set();
  const identRe = /\b[a-zA-Z_$][a-zA-Z0-9_$]*(?:\.[a-zA-Z_$][a-zA-Z0-9_$]*)+/g;
  let m;
  while ((m = identRe.exec(stripped)) !== null) {
    let cand = m[0];
    if (sovereignNamespace && cand.startsWith(`${sovereignNamespace}.`)) {
      cand = "ville." + cand.slice(sovereignNamespace.length + 1);
    }

    // Check qx.* alias map first
    if (cand.startsWith("qx.")) {
      const qxParts = cand.split(".");
      while (qxParts.length >= 2) {
        const joinedQx = qxParts.join(".");
        if (qxMap[joinedQx] && coreClasses[qxMap[joinedQx]]) {
          cand = qxMap[joinedQx];
          break;
        }
        const directVille = "ville." + joinedQx.slice(3);
        if (coreClasses[directVille]) {
          cand = directVille;
          break;
        }
        qxParts.pop();
      }
    }

    // Match against core manifest
    if (cand.startsWith("ville.")) {
      const parts = cand.split(".");
      while (parts.length >= 2) {
        const joined = parts.join(".");
        if (coreClasses[joined] && joined !== selfName && !excludeClasses.has(joined)) {
          coreDeps.add(joined);
          break;
        }
        parts.pop();
      }
      continue;
    }

    // Match against local app classes
    if (localClasses && localClasses.size > 0) {
      const parts = cand.split(".");
      while (parts.length >= 2) {
        const joined = parts.join(".");
        const targetFile = localClasses.get(joined);
        if (
          targetFile &&
          joined !== selfName &&
          path.resolve(targetFile) !== path.resolve(id) &&
          !excludeClasses.has(joined)
        ) {
          localDeps.add(joined);
          break;
        }
        parts.pop();
      }
    }
  }

  const importLines = [];
  const keepIdents = [];

  if (usesQxOrVille || coreDeps.size > 0) {
    const kernelSpec = usePackageSpecifiers
      ? "@villeui/core/kernel"
      : path.join(CORE_ROOT, "dist/esm/kernel.js").replace(/\\/g, "/");
    importLines.push(`import { ville, qx } from "${kernelSpec}";`);
    keepIdents.push("ville", "qx");
  }

  let idx = 0;
  for (const dep of Array.from(coreDeps).sort()) {
    const relMod = coreClasses[dep];
    const spec = usePackageSpecifiers
      ? `@villeui/core/esm/${relMod.replace(/\.js$/, "")}`
      : path.join(CORE_ROOT, "dist/esm", relMod).replace(/\\/g, "/");
    const ident = `__vdep_${idx++}`;
    importLines.push(`import ${ident} from "${spec}";`);
    keepIdents.push(ident);
  }

  for (const dep of Array.from(localDeps).sort()) {
    const absTarget = localClasses.get(dep);
    let relSpec = path.relative(path.dirname(id), absTarget).replace(/\\/g, "/");
    if (!relSpec.startsWith(".")) relSpec = "./" + relSpec;
    importLines.push(`import "${relSpec}";`);
  }

  if (importLines.length === 0 && transformed === code) {
    return null;
  }

  const preamble = [
    ...importLines,
    keepIdents.length > 0 ? `qx.$$keep(${keepIdents.join(", ")});` : ""
  ]
    .filter(Boolean)
    .join("\n");

  const suffix = selfName
    ? `\nexport default globalThis.${selfName.split(".").join("?.")};\n`
    : "";

  return `${preamble}\n${transformed}${suffix}`;
}

const COMPAT_THEME_NAMES = new Set(["fluent", "carbon", "mui", "mantine", "shadcn", "graphite"]);

function resolveThemePaths(themeName) {
  const raw = String(themeName || "").trim().replace(/^compat\//, "");
  const normalized = raw === "obsidian" ? "graphite" : raw;
  const isCompat = COMPAT_THEME_NAMES.has(normalized);
  const sub = isCompat ? `compat/${normalized}` : normalized;
  return {
    themeJs: path.join(CORE_ROOT, `dist/esm/themes/${sub}.js`).replace(/\\/g, "/"),
    themeCss: path.join(CORE_ROOT, `dist/themes/${sub}.css`).replace(/\\/g, "/")
  };
}

/**
 * Vite / Rollup / Rolldown plugin factory for `@villeui/core`.
 *
 * @param {Object} [options]
 * @param {string|null} [options.theme="ville"] Active theme to expose via `virtual:villeui-theme` (null to disable).
 * @param {string[]} [options.classRoots=["source/class"]] Local directories containing ambient Qooxdoo/Ville UI classes.
 * @param {boolean} [options.compatQx7Super=true] Transform legacy Qooxdoo v7 `super()` calls inside `qx.Class.define`.
 * @param {string|null} [options.sovereignNamespace=null] Optional custom namespace alias (e.g. `"ks"`).
 * @param {Record<string, any>} [options.environment={}] Extra `qx.$$environment` flags injected by `virtual:villeui-env`.
 * @param {string[]} [options.excludeClasses=[]] Class names to skip auto-importing (e.g. lazy-loaded route pages).
 */
function villeuiPlugin(options = {}) {
  const {
    theme = "ville",
    classRoots = ["source/class"],
    compatQx7Super = true,
    sovereignNamespace = null,
    environment = {},
    excludeClasses = []
  } = options;

  const VIRTUAL_THEME_ID = "virtual:villeui-theme";
  const RESOLVED_THEME_ID = "\0" + VIRTUAL_THEME_ID;
  const VIRTUAL_ENV_ID = "virtual:villeui-env";
  const RESOLVED_ENV_ID = "\0" + VIRTUAL_ENV_ID;

  let projectRoot = process.cwd();
  let coreManifest = null;
  let qxMap = null;
  let localClasses = new Map();
  let absClassRoots = [];
  const excludeSet = new Set(excludeClasses);

  function refreshLocalClasses() {
    localClasses = walkLocalClassRoots(projectRoot, classRoots);
    absClassRoots = classRoots.map((r) => path.resolve(projectRoot, r));
  }

  return {
    name: "vite-plugin-villeui",
    enforce: "pre",

    configResolved(config) {
      projectRoot = config.root || process.cwd();
      coreManifest = loadCoreManifest();
      qxMap = loadQxClassMap();
      refreshLocalClasses();
    },

    buildStart() {
      if (!coreManifest) coreManifest = loadCoreManifest();
      if (!qxMap) qxMap = loadQxClassMap();
      refreshLocalClasses();
    },

    resolveId(source) {
      if (source === VIRTUAL_THEME_ID) return RESOLVED_THEME_ID;
      if (source === VIRTUAL_ENV_ID) return RESOLVED_ENV_ID;
      return null;
    },

    load(id) {
      if (id === RESOLVED_ENV_ID) {
        const kernelPath = path.join(CORE_ROOT, "dist/esm/kernel.js").replace(/\\/g, "/");
        return [
          `import { qx } from "${kernelPath}";`,
          `qx.$$environment = Object.assign(qx.$$environment || {}, ${JSON.stringify(environment)});`,
          `export default qx.$$environment;`
        ].join("\n");
      }
      if (id === RESOLVED_THEME_ID) {
        if (!theme) return `export default null;\n`;
        const { themeJs, themeCss } = resolveThemePaths(theme);
        const metaJs = path
          .join(CORE_ROOT, "dist/esm/ui/theme/manager/Meta.js")
          .replace(/\\/g, "/");
        return [
          `import "${themeCss}";`,
          `import Theme from "${themeJs}";`,
          `import Meta from "${metaJs}";`,
          `if (Meta && Theme) Meta.getInstance().setTheme(Theme);`,
          `export { Theme };`,
          `export default Theme;`
        ].join("\n");
      }
      return null;
    },

    transform(code, id) {
      const cleanId = id.split("?")[0];
      const normalizedId = cleanId.replace(/\\/g, "/");
      if (!normalizedId.endsWith(".js") && !normalizedId.endsWith(".mjs")) return null;
      if (
        normalizedId.includes("/node_modules/") ||
        normalizedId.startsWith(path.join(CORE_ROOT, "dist").replace(/\\/g, "/"))
      ) {
        return null;
      }

      const inClassRoot = absClassRoots.some((r) => {
        const normRoot = r.replace(/\\/g, "/");
        return normalizedId.startsWith(normRoot + "/");
      });
      if (!inClassRoot) return null;

      if (!coreManifest) coreManifest = loadCoreManifest();
      if (!qxMap) qxMap = loadQxClassMap();

      const out = transformQxSource(code, cleanId, {
        coreClasses: coreManifest.classes,
        qxMap,
        localClasses,
        sovereignNamespace,
        compatQx7Super,
        usePackageSpecifiers: false,
        excludeClasses: excludeSet
      });

      return out ? { code: out, map: null } : null;
    }
  };
}

module.exports = villeuiPlugin;
module.exports.default = villeuiPlugin;
module.exports.transformQxSource = transformQxSource;
module.exports.transformQx7SuperCalls = transformQx7SuperCalls;
module.exports.stripCommentsAndStrings = stripCommentsAndStrings;
module.exports.loadCoreManifest = loadCoreManifest;
module.exports.loadQxClassMap = loadQxClassMap;
module.exports.walkLocalClassRoots = walkLocalClassRoots;
module.exports.resolveThemePaths = resolveThemePaths;
