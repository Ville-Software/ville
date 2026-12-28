#!/usr/bin/env node
"use strict";
/**
 * Qooxdoo v7 & v8 Theme Tree-Shaker (`llms/qooxdoo-companion/qx-theme-shaker.js`)
 *
 * Zero runtime dependencies. Pure Node.js static analyzer & lean theme generator
 * for Qooxdoo `Appearance`, `Decoration`, `Font`, and `Color` themes (`qx.Theme.define`).
 *
 * Why this exists:
 *   `@qooxdoo/compiler` tree-shakes unused JS classes and `@asset` resources, but because
 *   theme entries live inside string-keyed maps, every build normally bundles 100% of a
 *   theme's appearances, decorations, fonts, and colors — even for widgets the app never uses.
 *
 * How it works (4-stage transitive closure):
 *   1. Scans application source (`--scan`) for referenced Qooxdoo widget classes,
 *      `appearance` properties, `setAppearance(...)`, `setDecorator(...)`, `setFont(...)`,
 *      and `setTextColor(...)` / `setBackgroundColor(...)` calls.
 *   2. Expands surviving `Appearance` entries transitively across child-control prefixes
 *      (`<key>/*`), `alias`, `include`, and dynamic prefix concatenations (`"cursor-" + x`).
 *   3. Traces surviving `Decoration` entries (plus decorator `include` chains).
 *   4. Traces surviving `Font` entries (plus `include` chains) and `Color` entries
 *      (including color-to-color aliases and Light/Dark paired color union).
 *
 * Usage:
 *   # 1. Safe read-only audit report (default)
 *   node qx-theme-shaker.js \
 *     --scan ./source/class/myapp \
 *     --appearance ./source/class/ville/theme/clean/Appearance.js \
 *     --decoration ./source/class/ville/theme/clean/Decoration.js \
 *     --font ./source/class/ville/theme/clean/Font.js \
 *     --color ./source/class/ville/theme/clean/Color.js \
 *     --color-dark ./source/class/ville/theme/clean/ColorDark.js \
 *     --analyze
 *
 *   # 2. Emit flattened lean theme files for production builds
 *   node qx-theme-shaker.js \
 *     --scan ./source/class/myapp \
 *     --appearance ./source/class/ville/theme/clean/Appearance.js \
 *     --decoration ./source/class/ville/theme/clean/Decoration.js \
 *     --font ./source/class/ville/theme/clean/Font.js \
 *     --color ./source/class/ville/theme/clean/Color.js \
 *     --color-dark ./source/class/ville/theme/clean/ColorDark.js \
 *     --namespace myapp.theme.lean \
 *     --safelist "custom-*,badge-*" \
 *     --emit ./source/class/myapp/theme/lean
 *
 * MIT License — Published as a free standalone community utility by Ville Software
 * (https://villeui.com/qooxdoo.html). Requires zero Ville UI runtime dependencies.
 */

const fs = require("fs");
const path = require("path");

/**
 * Built-in map of standard Qooxdoo v7/v8 widget classes -> root appearance keys.
 * Whenever a class is detected in app source, its appearance roots (and all `<root>/*`
 * child controls + alias/include targets) are preserved automatically.
 */
const QX_WIDGET_APPEARANCES = {
  // Core & Basic
  "qx.ui.core.Widget": ["widget"],
  "qx.ui.basic.Atom": ["atom", "label", "image"],
  "qx.ui.basic.Image": ["image"],
  "qx.ui.basic.Label": ["label"],
  "qx.ui.embed.Html": ["widget"],
  "qx.ui.embed.Iframe": ["iframe"],
  "qx.ui.embed.Canvas": ["widget"],
  "qx.ui.embed.ThemedIframe": ["iframe", "scrollarea", "scrollbar"],
  "qx.ui.indicator.ProgressBar": ["progressbar"],

  // Containers
  "qx.ui.container.Composite": ["widget"],
  "qx.ui.container.Scroll": ["scrollarea", "scrollbar"],
  "qx.ui.container.SlideBar": ["slidebar", "button"],
  "qx.ui.container.Stack": ["widget"],
  "qx.ui.container.Resizer": ["resizer"],
  "qx.ui.groupbox.GroupBox": ["groupbox"],
  "qx.ui.groupbox.CheckGroupBox": ["check-groupbox", "groupbox", "checkbox"],
  "qx.ui.groupbox.RadioGroupBox": ["radio-groupbox", "groupbox", "radiobutton"],
  "qx.ui.splitpane.Pane": ["splitpane"],
  "qx.ui.tabview.TabView": ["tabview", "slidebar"],
  "qx.ui.tabview.Page": ["tabview-page", "tabview"],

  // Forms
  "qx.ui.form.Button": ["button"],
  "qx.ui.form.HoverButton": ["hover-button", "button"],
  "qx.ui.form.RepeatButton": ["button"],
  "qx.ui.form.ToggleButton": ["toggle-button", "button"],
  "qx.ui.form.MenuButton": ["menubutton", "button", "menu"],
  "qx.ui.form.SplitButton": ["splitbutton", "splitbutton-menu", "button", "menu"],
  "qx.ui.form.CheckBox": ["checkbox"],
  "qx.ui.form.RadioButton": ["radiobutton"],
  "qx.ui.form.TextField": ["textfield"],
  "qx.ui.form.PasswordField": ["textfield"],
  "qx.ui.form.TextArea": ["textarea", "textfield"],
  "qx.ui.form.Spinner": ["spinner", "textfield"],
  "qx.ui.form.Slider": ["slider"],
  "qx.ui.form.List": ["list", "listitem", "group-item", "list-search-highlight", "scrollarea", "scrollbar"],
  "qx.ui.form.ListItem": ["listitem"],
  "qx.ui.form.SelectBox": ["selectbox", "selectbox-arrow-button", "list", "listitem", "list-search-highlight", "popup"],
  "qx.ui.form.ComboBox": ["combobox", "combobox-listitem", "textfield", "list", "listitem", "popup"],
  "qx.ui.form.DateField": ["datefield", "datechooser", "textfield", "popup"],
  "qx.ui.form.VirtualSelectBox": ["selectbox", "virtual-selectbox", "list", "listitem", "group-item", "popup"],
  "qx.ui.form.VirtualComboBox": ["combobox", "virtual-combobox", "combobox-listitem", "textfield", "list", "listitem", "popup"],
  "qx.ui.form.renderer.Single": ["form-renderer-label"],
  "qx.ui.form.renderer.Double": ["form-renderer-label"],
  "qx.ui.form.renderer.SinglePlaceholder": ["form-renderer-label"],

  // Menus & Toolbars
  "qx.ui.menu.Menu": ["menu", "menu-button", "menu-checkbox", "menu-radiobutton", "menu-separator"],
  "qx.ui.menu.Button": ["menu-button", "menu"],
  "qx.ui.menu.CheckBox": ["menu-checkbox", "menu"],
  "qx.ui.menu.RadioButton": ["menu-radiobutton", "menu"],
  "qx.ui.menu.Separator": ["menu-separator", "menu"],
  "qx.ui.menubar.MenuBar": ["menubar", "menubar-button"],
  "qx.ui.menubar.Button": ["menubar-button", "menubar", "menu"],
  "qx.ui.toolbar.ToolBar": ["toolbar", "toolbar-button", "toolbar-separator", "toolbar-part"],
  "qx.ui.toolbar.Button": ["toolbar-button", "toolbar"],
  "qx.ui.toolbar.CheckBox": ["toolbar-button", "toolbar"],
  "qx.ui.toolbar.RadioButton": ["toolbar-button", "toolbar"],
  "qx.ui.toolbar.MenuButton": ["toolbar-menubutton", "toolbar-button", "toolbar", "menu"],
  "qx.ui.toolbar.SplitButton": ["toolbar-splitbutton", "toolbar-button", "toolbar", "menu"],
  "qx.ui.toolbar.Separator": ["toolbar-separator", "toolbar"],
  "qx.ui.toolbar.Part": ["toolbar-part", "toolbar"],

  // Overlays & Windows
  "qx.ui.popup.Popup": ["popup"],
  "qx.ui.tooltip.ToolTip": ["tooltip", "tooltip-error", "popup"],
  "qx.ui.window.Window": ["window", "window-resize-frame"],
  "qx.ui.window.Desktop": ["window", "window-resize-frame"],

  // Controls
  "qx.ui.control.DateChooser": ["datechooser"],
  "qx.ui.control.ColorSelector": ["colorselector", "spinner", "textfield"],
  "qx.ui.control.ColorPopup": ["colorpopup", "colorselector", "popup"],

  // Lists, Trees & Tables
  "qx.ui.list.List": ["list", "listitem", "group-item", "virtual-list", "cell*", "column-layer", "scrollarea", "scrollbar"],
  "qx.ui.tree.Tree": ["tree", "tree-folder", "tree-file", "scrollarea", "scrollbar"],
  "qx.ui.tree.TreeFolder": ["tree-folder", "tree"],
  "qx.ui.tree.TreeFile": ["tree-file", "tree"],
  "qx.ui.tree.VirtualTree": ["virtual-tree*", "tree", "tree-folder", "tree-file", "cell*", "column-layer", "scrollarea", "scrollbar"],
  "qx.ui.treevirtual.TreeVirtual": ["treevirtual*", "table", "table-scroller", "table-header", "table-header-cell", "scrollbar"],
  "qx.ui.table.Table": [
    "table",
    "table-statusbar",
    "table-scroller",
    "table-header",
    "table-header-cell",
    "table-header-column-button",
    "table-editor-textfield",
    "table-editor-checkcell",
    "table-editor-selectbox",
    "table-editor-combobox",
    "table-column-reset-button",
    "scrollbar"
  ],
  "qx.ui.progressive.Progressive": ["progressive-*"]
};

const CORE_APPEARANCE_ROOTS = [
  "widget",
  "root",
  "label",
  "image",
  "atom",
  "popup",
  "tooltip",
  "tooltip-error",
  "move-frame",
  "resize-frame",
  "dragdrop-cursor"
];

const CORE_FONT_ROOTS = ["default", "bold"];

// ---------------------------------------------------------------------------
// 1. Minimal Zero-Dependency JS Lexer & Balanced Object-Literal Parser
// ---------------------------------------------------------------------------

function walkJsFiles(dir, excludeDirs = [], out = []) {
  if (!dir || !fs.existsSync(dir)) return out;
  const absDir = path.resolve(dir);
  for (const ex of excludeDirs) {
    if (absDir === ex || absDir.startsWith(ex + path.sep)) return out;
  }
  const stat = fs.statSync(absDir);
  if (stat.isFile()) {
    if (absDir.endsWith(".js")) out.push(absDir);
    return out;
  }
  for (const entry of fs.readdirSync(absDir)) {
    if (entry === "node_modules" || entry === ".git" || entry === "compiled") continue;
    const full = path.join(absDir, entry);
    const st = fs.statSync(full);
    if (st.isDirectory()) {
      walkJsFiles(full, excludeDirs, out);
    } else if (entry.endsWith(".js")) {
      out.push(full);
    }
  }
  return out;
}

/**
 * Tokenizes JS source while preserving exact start/end offsets.
 * Handles single/double/template strings, line comments, block comments,
 * identifiers, numbers, and punctuation cleanly.
 */
function tokenizeJs(src) {
  const tokens = [];
  const n = src.length;
  let i = 0;

  while (i < n) {
    const ch = src[i];

    // Whitespace
    if (ch === " " || ch === "\t" || ch === "\r" || ch === "\n") {
      i++;
      continue;
    }

    // Line comment
    if (ch === "/" && src[i + 1] === "/") {
      i += 2;
      while (i < n && src[i] !== "\n") i++;
      continue;
    }

    // Block comment
    if (ch === "/" && src[i + 1] === "*") {
      i += 2;
      while (i < n && !(src[i] === "*" && src[i + 1] === "/")) i++;
      i += 2;
      continue;
    }

    // String literal ('...' or "...")
    if (ch === '"' || ch === "'") {
      const quote = ch;
      const start = i;
      i++;
      let value = "";
      while (i < n && src[i] !== quote) {
        if (src[i] === "\\") {
          i++;
          if (i < n) {
            const esc = src[i];
            if (esc === "n") value += "\n";
            else if (esc === "t") value += "\t";
            else if (esc === "r") value += "\r";
            else value += esc;
            i++;
          }
        } else {
          value += src[i++];
        }
      }
      i++; // closing quote
      tokens.push({ type: "string", value, start, end: i });
      continue;
    }

    // Template literal (`...`)
    if (ch === "`") {
      const start = i;
      i++;
      let value = "";
      let hasInterpolation = false;
      let depth = 0;
      while (i < n) {
        if (src[i] === "\\" && depth === 0) {
          i += 2;
          continue;
        }
        if (src[i] === "$" && src[i + 1] === "{") {
          hasInterpolation = true;
          depth++;
          i += 2;
          continue;
        }
        if (depth > 0) {
          if (src[i] === "{") depth++;
          else if (src[i] === "}") depth--;
          i++;
          continue;
        }
        if (src[i] === "`") {
          i++;
          break;
        }
        if (!hasInterpolation) value += src[i];
        i++;
      }
      tokens.push({
        type: hasInterpolation ? "template" : "string",
        value,
        prefix: value,
        start,
        end: i
      });
      continue;
    }

    // Identifier
    if (/[A-Za-z_$]/.test(ch)) {
      const start = i;
      i++;
      while (i < n && /[A-Za-z0-9_$]/.test(src[i])) i++;
      tokens.push({ type: "ident", value: src.slice(start, i), start, end: i });
      continue;
    }

    // Number
    if (/[0-9]/.test(ch)) {
      const start = i;
      i++;
      while (i < n && /[0-9.xXa-fA-FeE]/.test(src[i])) i++;
      tokens.push({ type: "number", value: src.slice(start, i), start, end: i });
      continue;
    }

    // Punctuation
    tokens.push({ type: "punct", value: ch, start: i, end: i + 1 });
    i++;
  }

  return tokens;
}

/**
 * Given tokens starting at an opening `{`, parses direct top-level key -> { key, keyRaw, valueSource, start, end }
 * entries inside that object literal.
 */
function parseObjectLiteralEntries(src, tokens, openBraceIdx) {
  const entries = new Map();
  let i = openBraceIdx + 1;
  const len = tokens.length;

  while (i < len) {
    const tok = tokens[i];
    if (tok.type === "punct" && tok.value === "}") {
      return { entries, closeIdx: i };
    }
    if (tok.type === "punct" && tok.value === ",") {
      i++;
      continue;
    }

    // Read property key (string, ident, or number)
    if (tok.type !== "string" && tok.type !== "ident" && tok.type !== "number") {
      i++;
      continue;
    }

    const key = tok.value;
    const keyStart = tok.start;
    const keyRaw = src.slice(tok.start, tok.end);
    let j = i + 1;

    // Handle ES6 method shorthand like `boot() { ... }`
    if (j < len && tokens[j].type === "punct" && tokens[j].value === "(") {
      let parenDepth = 1;
      j++;
      while (j < len && parenDepth > 0) {
        if (tokens[j].type === "punct" && tokens[j].value === "(") parenDepth++;
        else if (tokens[j].type === "punct" && tokens[j].value === ")") parenDepth--;
        j++;
      }
      if (j < len && tokens[j].type === "punct" && tokens[j].value === "{") {
        let braceDepth = 1;
        j++;
        while (j < len && braceDepth > 0) {
          if (tokens[j].type === "punct" && tokens[j].value === "{") braceDepth++;
          else if (tokens[j].type === "punct" && tokens[j].value === "}") braceDepth--;
          j++;
        }
        entries.set(key, {
          key,
          keyRaw,
          shorthandMethod: true,
          rawEntry: src.slice(keyStart, tokens[j - 1].end),
          valueSource: src.slice(keyStart, tokens[j - 1].end),
          start: keyStart,
          end: tokens[j - 1].end
        });
        i = j;
        continue;
      }
    }

    // Standard `key : value`
    if (j >= len || tokens[j].type !== "punct" || tokens[j].value !== ":") {
      i++;
      continue;
    }

    const valStartIdx = j + 1;
    const valStartOffset = tokens[valStartIdx] ? tokens[valStartIdx].start : tokens[j].end;
    let k = valStartIdx;
    let braceD = 0;
    let bracketD = 0;
    let parenD = 0;

    while (k < len) {
      const t = tokens[k];
      if (t.type === "punct") {
        if (t.value === "{") braceD++;
        else if (t.value === "}") {
          if (braceD === 0 && bracketD === 0 && parenD === 0) break;
          braceD--;
        } else if (t.value === "[") bracketD++;
        else if (t.value === "]") bracketD--;
        else if (t.value === "(") parenD++;
        else if (t.value === ")") parenD--;
        else if (t.value === "," && braceD === 0 && bracketD === 0 && parenD === 0) break;
      }
      k++;
    }

    const valEndOffset = tokens[k - 1] ? tokens[k - 1].end : valStartOffset;
    const valueSource = src.slice(valStartOffset, valEndOffset).trim();

    entries.set(key, {
      key,
      keyRaw,
      shorthandMethod: false,
      rawEntry: `${keyRaw} : ${valueSource}`,
      valueSource,
      valueStartIdx: valStartIdx,
      valueEndIdx: k - 1,
      start: keyStart,
      end: valEndOffset
    });

    i = k;
  }

  return { entries, closeIdx: len - 1 };
}

/**
 * Parses a Qooxdoo theme file (`qx.Theme.define("...", { ... })`) and extracts
 * header JSDoc comments, theme name, extend/boot/aliases, and the primary section map
 * (`appearances`, `decorations`, `fonts`, or `colors`).
 */
function parseQooxdooThemeFile(filePath, sectionKey) {
  const src = fs.readFileSync(filePath, "utf8");
  const tokens = tokenizeJs(src);

  // Extract leading JSDoc header (preserves @asset, @require, @external hints)
  const docMatch = src.match(/\/\*\*[\s\S]*?\*\//);
  const jsdocHeader = docMatch ? docMatch[0] : "";

  // Locate `qx.Theme.define("Name", { ... })`
  let defineIdx = -1;
  for (let i = 0; i < tokens.length - 4; i++) {
    if (
      tokens[i].type === "ident" &&
      (tokens[i].value === "qx" || tokens[i].value === "ville") &&
      tokens[i + 1].value === "." &&
      tokens[i + 2].value === "Theme" &&
      tokens[i + 3].value === "." &&
      tokens[i + 4].value === "define"
    ) {
      defineIdx = i;
      break;
    }
  }
  if (defineIdx === -1) {
    throw new Error(`Could not locate qx.Theme.define(...) in ${filePath}`);
  }

  let themeName = null;
  let rootBraceIdx = -1;
  for (let i = defineIdx + 5; i < tokens.length; i++) {
    if (!themeName && tokens[i].type === "string") {
      themeName = tokens[i].value;
    } else if (tokens[i].type === "punct" && tokens[i].value === "{") {
      rootBraceIdx = i;
      break;
    }
  }
  if (rootBraceIdx === -1) {
    throw new Error(`Could not locate theme body object in ${filePath}`);
  }

  const rootParsed = parseObjectLiteralEntries(src, tokens, rootBraceIdx);
  const sectionEntry = rootParsed.entries.get(sectionKey);
  if (!sectionEntry) {
    throw new Error(`Section "${sectionKey}" not found in ${filePath}`);
  }

  // Locate opening `{` of the section map
  let mapBraceIdx = -1;
  for (let i = sectionEntry.valueStartIdx; i <= sectionEntry.valueEndIdx; i++) {
    if (tokens[i].type === "punct" && tokens[i].value === "{") {
      mapBraceIdx = i;
      break;
    }
  }
  const sectionParsed = parseObjectLiteralEntries(src, tokens, mapBraceIdx);

  return {
    filePath,
    themeName,
    sectionKey,
    rawBytes: Buffer.byteLength(src, "utf8"),
    jsdocHeader,
    extendSource: rootParsed.entries.get("extend")?.valueSource || null,
    bootEntry: rootParsed.entries.get("boot") || null,
    aliasesEntry: rootParsed.entries.get("aliases") || null,
    entries: sectionParsed.entries
  };
}

// ---------------------------------------------------------------------------
// 2. Application Source Scanner & Dependency Closure Engine
// ---------------------------------------------------------------------------

function globToRegex(pattern) {
  const escaped = String(pattern)
    .trim()
    .replace(/[.+^${}()|[\]\\]/g, "\\$&")
    .replace(/\*/g, ".*");
  return new RegExp(`^${escaped}$`);
}

function collectStringLiteralsAndPrefixes(codeSource) {
  const tokens = tokenizeJs(codeSource);
  const strings = new Set();
  const prefixes = new Set();

  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    if (t.type === "string") {
      strings.add(t.value);
      // Detect dynamic string concatenation like `"cursor-" + icon` or `"button-" + state`
      const next = tokens[i + 1];
      if (next && next.type === "punct" && next.value === "+" && t.value.length >= 2) {
        prefixes.add(t.value);
      }
    } else if (t.type === "template" && t.prefix && t.prefix.length >= 2) {
      prefixes.add(t.prefix);
    }
  }

  return { strings, prefixes };
}

function scanAppUsage(scanDirs, excludeDirs, knownAppearances, knownDecorators, knownFonts, knownColors) {
  const files = [];
  for (const dir of scanDirs) {
    walkJsFiles(dir, excludeDirs, files);
  }

  const detectedWidgets = new Set();
  const appearanceRoots = new Set(CORE_APPEARANCE_ROOTS);
  const appearancePrefixes = new Set();
  const directDecorators = new Set();
  const directFonts = new Set(CORE_FONT_ROOTS);
  const directColors = new Set();
  const dynamicWarnings = [];

  const widgetClassNames = Object.keys(QX_WIDGET_APPEARANCES);

  for (const file of files) {
    const src = fs.readFileSync(file, "utf8");
    const tokens = tokenizeJs(src);

    // 1. Detect referenced Qooxdoo widget classes
    for (const cls of widgetClassNames) {
      if (src.includes(cls)) {
        detectedWidgets.add(cls);
        for (const appKey of QX_WIDGET_APPEARANCES[cls]) {
          appearanceRoots.add(appKey);
        }
      }
    }

    // 2. Detect explicit setAppearance / setDecorator / setFont / setTextColor / setBackgroundColor
    //    and property declarations `appearance : { ..., init : "..." }` or `appearance : "..."`
    for (let i = 0; i < tokens.length; i++) {
      const tok = tokens[i];

      // Property literal `appearance : "..."` or `appearance : { init : "..." }`
      if ((tok.type === "ident" || tok.type === "string") && tok.value === "appearance") {
        if (tokens[i + 1]?.value === ":") {
          const valTok = tokens[i + 2];
          if (valTok?.type === "string") {
            appearanceRoots.add(valTok.value);
          } else if (valTok?.type === "punct" && valTok.value === "{") {
            const parsedProp = parseObjectLiteralEntries(src, tokens, i + 2);
            const initEntry = parsedProp.entries.get("init");
            if (initEntry) {
              const { strings, prefixes } = collectStringLiteralsAndPrefixes(initEntry.valueSource);
              for (const s of strings) appearanceRoots.add(s);
              for (const p of prefixes) appearancePrefixes.add(p);
            }
          }
        }
      }

      // Direct setter calls: setAppearance(...), setDecorator(...), setFont(...), setTextColor(...), setBackgroundColor(...)
      if (
        tok.type === "ident" &&
        (tok.value === "setAppearance" ||
          tok.value === "setDecorator" ||
          tok.value === "setFont" ||
          tok.value === "setTextColor" ||
          tok.value === "setBackgroundColor") &&
        tokens[i + 1]?.value === "("
      ) {
        let depth = 1;
        let j = i + 2;
        const argTokens = [];
        while (j < tokens.length && depth > 0) {
          if (tokens[j].value === "(") depth++;
          else if (tokens[j].value === ")") depth--;
          if (depth > 0) argTokens.push(tokens[j]);
          j++;
        }
        const argStrs = argTokens.filter((t) => t.type === "string").map((t) => t.value);
        const argTemplates = argTokens.filter((t) => t.type === "template").map((t) => t.prefix);

        if (tok.value === "setAppearance") {
          for (const s of argStrs) appearanceRoots.add(s);
          for (const p of argTemplates) {
            if (p && p.length >= 2) appearancePrefixes.add(p);
          }
          if (argStrs.length === 0 && argTemplates.length === 0 && argTokens.length > 0) {
            const lineNum = src.slice(0, tok.start).split("\n").length;
            dynamicWarnings.push({
              file,
              line: lineNum,
              call: `setAppearance(${src.slice(argTokens[0].start, argTokens[argTokens.length - 1].end).trim()})`
            });
          }
        } else if (tok.value === "setDecorator") {
          for (const s of argStrs) if (knownDecorators.has(s)) directDecorators.add(s);
        } else if (tok.value === "setFont") {
          for (const s of argStrs) if (knownFonts.has(s)) directFonts.add(s);
        } else {
          for (const s of argStrs) if (knownColors.has(s)) directColors.add(s);
        }
      }

      // General property config keys inside `.set({ decorator: "...", font: "...", textColor: "...", backgroundColor: "..." })`
      if (tok.type === "ident" && tokens[i + 1]?.value === ":" && tokens[i + 2]?.type === "string") {
        const val = tokens[i + 2].value;
        if (tok.value === "decorator" && knownDecorators.has(val)) directDecorators.add(val);
        else if (tok.value === "font" && knownFonts.has(val)) directFonts.add(val);
        else if (
          (tok.value === "textColor" || tok.value === "backgroundColor" || tok.value === "color") &&
          knownColors.has(val)
        ) {
          directColors.add(val);
        }
      }
    }

    // 3. Also catch custom app appearances referenced as string literals matching known appearances
    //    when explicitly used via `set({ appearance: ... })` already handled above.
  }

  // Filter appearanceRoots against knownAppearances only for reporting; keep prefixes too
  return {
    scannedFileCount: files.length,
    detectedWidgets: Array.from(detectedWidgets).sort(),
    appearanceRoots,
    appearancePrefixes,
    directDecorators,
    directFonts,
    directColors,
    dynamicWarnings
  };
}

/**
 * Runs 4-stage transitive graph closure across Appearance -> Decoration -> Font -> Color.
 */
function analyzeQooxdooThemes(options) {
  const appearanceTheme = parseQooxdooThemeFile(options.appearancePath, "appearances");
  const decorationTheme = parseQooxdooThemeFile(options.decorationPath, "decorations");
  const fontTheme = parseQooxdooThemeFile(options.fontPath, "fonts");
  const colorTheme = parseQooxdooThemeFile(options.colorPath, "colors");
  const colorDarkTheme = options.colorDarkPath
    ? parseQooxdooThemeFile(options.colorDarkPath, "colors")
    : null;

  const knownAppearances = new Set(appearanceTheme.entries.keys());
  const knownDecorators = new Set(decorationTheme.entries.keys());
  const knownFonts = new Set(fontTheme.entries.keys());
  const knownColors = new Set([
    ...colorTheme.entries.keys(),
    ...(colorDarkTheme ? colorDarkTheme.entries.keys() : [])
  ]);

  const excludeDirs = [
    path.dirname(path.resolve(options.appearancePath)),
    path.dirname(path.resolve(options.decorationPath)),
    path.dirname(path.resolve(options.fontPath)),
    path.dirname(path.resolve(options.colorPath))
  ];
  if (options.colorDarkPath) excludeDirs.push(path.dirname(path.resolve(options.colorDarkPath)));

  const usage = scanAppUsage(
    options.scanDirs || [],
    excludeDirs,
    knownAppearances,
    knownDecorators,
    knownFonts,
    knownColors
  );

  const safelistRegexes = (options.safelist || []).map(globToRegex);

  // ---- STAGE 1: Transitive Appearance Closure ----
  const keptAppearances = new Set();
  const appQueue = [];

  function keepAppearance(key) {
    if (!knownAppearances.has(key) || keptAppearances.has(key)) return;
    keptAppearances.add(key);
    appQueue.push(key);
  }

  for (const root of usage.appearanceRoots) {
    if (root.includes("*")) {
      const rx = globToRegex(root);
      for (const k of knownAppearances) {
        if (rx.test(k)) keepAppearance(k);
      }
      continue;
    }
    keepAppearance(root);
    // Keep all child-control keys under `<root>/*`
    const childPrefix = `${root}/`;
    for (const k of knownAppearances) {
      if (k.startsWith(childPrefix)) keepAppearance(k);
    }
  }

  for (const prefix of usage.appearancePrefixes) {
    for (const k of knownAppearances) {
      if (k.startsWith(prefix)) keepAppearance(k);
    }
  }

  for (const k of knownAppearances) {
    if (safelistRegexes.some((rx) => rx.test(k))) {
      keepAppearance(k);
    }
  }

  // Fixed-point expansion of alias, include, child prefixes, and style references
  while (appQueue.length > 0) {
    const currentKey = appQueue.shift();
    const entry = appearanceTheme.entries.get(currentKey);
    if (!entry) continue;

    // Keep child-control keys `<currentKey>/*`
    const prefix = `${currentKey}/`;
    for (const k of knownAppearances) {
      if (k.startsWith(prefix)) keepAppearance(k);
    }

    // If currentKey is a child control `a/b/c`, keep parent `a` and fallback tail `c` if defined
    if (currentKey.includes("/")) {
      const parts = currentKey.split("/");
      keepAppearance(parts[0]);
      if (parts.length > 1) keepAppearance(parts[parts.length - 1]);
    }

    // Case A: Simple string alias (`"atom/label" : "label"`)
    const { strings, prefixes } = collectStringLiteralsAndPrefixes(entry.valueSource);
    const trimmed = entry.valueSource.trim();
    if (/^["'][^"']+["']$/.test(trimmed)) {
      const aliasTarget = trimmed.slice(1, -1);
      keepAppearance(aliasTarget);
    } else {
      // Parse object keys `alias`, `include`, `base` inside the appearance entry
      const entryTokens = tokenizeJs(entry.valueSource);
      const openIdx = entryTokens.findIndex((t) => t.type === "punct" && t.value === "{");
      if (openIdx !== -1) {
        const sub = parseObjectLiteralEntries(entry.valueSource, entryTokens, openIdx);
        for (const refField of ["alias", "include"]) {
          const ref = sub.entries.get(refField);
          if (ref) {
            const refInfo = collectStringLiteralsAndPrefixes(ref.valueSource);
            for (const s of refInfo.strings) keepAppearance(s);
          }
        }
      }
      // Keep any prefix-concatenated appearance keys if referenced
      for (const p of prefixes) {
        for (const k of knownAppearances) {
          if (k.startsWith(p)) keepAppearance(k);
        }
      }
    }
  }

  // ---- STAGE 2: Transitive Decoration Closure ----
  const keptDecorators = new Set();
  const decQueue = [];

  function keepDecorator(key) {
    if (!knownDecorators.has(key) || keptDecorators.has(key)) return;
    keptDecorators.add(key);
    decQueue.push(key);
  }

  for (const d of usage.directDecorators) keepDecorator(d);
  for (const d of knownDecorators) {
    if (safelistRegexes.some((rx) => rx.test(d))) keepDecorator(d);
  }

  for (const appKey of keptAppearances) {
    const entry = appearanceTheme.entries.get(appKey);
    const { strings, prefixes } = collectStringLiteralsAndPrefixes(entry.valueSource);
    for (const s of strings) {
      if (knownDecorators.has(s)) keepDecorator(s);
    }
    for (const p of prefixes) {
      for (const d of knownDecorators) {
        if (d.startsWith(p)) keepDecorator(d);
      }
    }
  }

  while (decQueue.length > 0) {
    const decKey = decQueue.shift();
    const entry = decorationTheme.entries.get(decKey);
    if (!entry) continue;
    const { strings } = collectStringLiteralsAndPrefixes(entry.valueSource);
    for (const s of strings) {
      if (knownDecorators.has(s)) keepDecorator(s);
    }
  }

  // ---- STAGE 3: Transitive Font Closure ----
  const keptFonts = new Set();
  const fontQueue = [];

  function keepFont(key) {
    if (!knownFonts.has(key) || keptFonts.has(key)) return;
    keptFonts.add(key);
    fontQueue.push(key);
  }

  for (const f of usage.directFonts) keepFont(f);
  for (const f of knownFonts) {
    if (safelistRegexes.some((rx) => rx.test(f))) keepFont(f);
  }

  for (const appKey of keptAppearances) {
    const entry = appearanceTheme.entries.get(appKey);
    const { strings } = collectStringLiteralsAndPrefixes(entry.valueSource);
    for (const s of strings) {
      if (knownFonts.has(s)) keepFont(s);
    }
  }

  while (fontQueue.length > 0) {
    const fontKey = fontQueue.shift();
    const entry = fontTheme.entries.get(fontKey);
    if (!entry) continue;
    const { strings } = collectStringLiteralsAndPrefixes(entry.valueSource);
    for (const s of strings) {
      if (knownFonts.has(s)) keepFont(s);
    }
  }

  // ---- STAGE 4: Transitive Color Closure (Union across Light & Dark) ----
  const keptColors = new Set();
  const colorQueue = [];

  function keepColor(key) {
    if (!knownColors.has(key) || keptColors.has(key)) return;
    keptColors.add(key);
    colorQueue.push(key);
  }

  for (const c of usage.directColors) keepColor(c);
  for (const c of knownColors) {
    if (safelistRegexes.some((rx) => rx.test(c))) keepColor(c);
  }

  // Runtime table/progressive color keys read directly inside Qooxdoo renderer classes
  if (keptAppearances.has("table")) {
    for (const c of knownColors) {
      if (c.startsWith("table-")) keepColor(c);
    }
  }
  if (Array.from(keptAppearances).some((k) => k.startsWith("progressive-"))) {
    for (const c of knownColors) {
      if (c.startsWith("progressive-")) keepColor(c);
    }
  }

  // Scan all kept Appearances, Decorations, and Fonts for Color keys
  for (const [themeObj, keptSet] of [
    [appearanceTheme, keptAppearances],
    [decorationTheme, keptDecorators],
    [fontTheme, keptFonts]
  ]) {
    for (const key of keptSet) {
      const entry = themeObj.entries.get(key);
      if (!entry) continue;
      const { strings, prefixes } = collectStringLiteralsAndPrefixes(entry.valueSource);
      for (const s of strings) {
        if (knownColors.has(s)) keepColor(s);
      }
      for (const p of prefixes) {
        for (const c of knownColors) {
          if (c.startsWith(p)) keepColor(c);
        }
      }
    }
  }

  // Color-to-color aliases (across both Light and Dark definitions)
  while (colorQueue.length > 0) {
    const cKey = colorQueue.shift();
    for (const ct of [colorTheme, colorDarkTheme]) {
      if (!ct) continue;
      const entry = ct.entries.get(cKey);
      if (!entry) continue;
      const { strings } = collectStringLiteralsAndPrefixes(entry.valueSource);
      for (const s of strings) {
        if (knownColors.has(s)) keepColor(s);
      }
    }
  }

  // Build stats & pruned entry lists
  function buildSectionStats(themeObj, keptSet) {
    const total = themeObj.entries.size;
    const kept = [];
    const pruned = [];
    let keptBytes = 0;
    let totalEntryBytes = 0;

    for (const [k, entry] of themeObj.entries.entries()) {
      const sz = Buffer.byteLength(entry.rawEntry, "utf8");
      totalEntryBytes += sz;
      if (keptSet.has(k)) {
        kept.push(k);
        keptBytes += sz;
      } else {
        pruned.push(k);
      }
    }

    const prunedPct = total === 0 ? 0 : Math.round(((total - kept.length) / total) * 1000) / 10;
    return {
      themeName: themeObj.themeName,
      total,
      keptCount: kept.length,
      prunedCount: pruned.length,
      prunedPct,
      totalEntryBytes,
      keptEntryBytes: keptBytes,
      savedBytes: totalEntryBytes - keptBytes,
      kept,
      pruned
    };
  }

  const stats = {
    appearances: buildSectionStats(appearanceTheme, keptAppearances),
    decorations: buildSectionStats(decorationTheme, keptDecorators),
    fonts: buildSectionStats(fontTheme, keptFonts),
    colors: buildSectionStats(colorTheme, keptColors),
    colorsDark: colorDarkTheme ? buildSectionStats(colorDarkTheme, keptColors) : null
  };

  return {
    usage,
    themes: {
      appearanceTheme,
      decorationTheme,
      fontTheme,
      colorTheme,
      colorDarkTheme
    },
    keptSets: {
      appearances: keptAppearances,
      decorations: keptDecorators,
      fonts: keptFonts,
      colors: keptColors
    },
    stats
  };
}

// ---------------------------------------------------------------------------
// 3. Flattened Lean Theme Emitter
// ---------------------------------------------------------------------------

function emitThemeFileSource(themeObj, newClassName, keptSet) {
  const lines = [];
  lines.push("/* Generated by qx-theme-shaker.js (do not edit by hand) */");
  if (themeObj.jsdocHeader) {
    lines.push(themeObj.jsdocHeader);
  }
  lines.push(`qx.Theme.define("${newClassName}",`);
  lines.push("{");

  if (themeObj.bootEntry) {
    lines.push("  " + themeObj.bootEntry.rawEntry + ",");
    lines.push("");
  }

  if (themeObj.aliasesEntry) {
    lines.push("  " + themeObj.aliasesEntry.rawEntry + ",");
    lines.push("");
  }

  lines.push(`  ${themeObj.sectionKey} :`);
  lines.push("  {");

  const keptEntries = [];
  for (const [k, entry] of themeObj.entries.entries()) {
    if (keptSet.has(k)) {
      keptEntries.push(entry);
    }
  }

  for (let i = 0; i < keptEntries.length; i++) {
    const comma = i < keptEntries.length - 1 ? "," : "";
    lines.push(`    ${keptEntries[i].rawEntry}${comma}`);
  }

  lines.push("  }");
  lines.push("});");
  lines.push("");
  return lines.join("\n");
}

function emitMetaThemeSource(metaClassName, ns, colorClassName, iconClass = "qx.theme.icon.Tango") {
  return [
    "/* Generated by qx-theme-shaker.js (do not edit by hand) */",
    `qx.Theme.define("${metaClassName}",`,
    "{",
    "  meta :",
    "  {",
    `    appearance : ${ns}.Appearance,`,
    `    color : ${ns}.${colorClassName},`,
    `    decoration : ${ns}.Decoration,`,
    `    font : ${ns}.Font,`,
    `    icon : ${iconClass}`,
    "  }",
    "});",
    ""
  ].join("\n");
}

function emitLeanQooxdooThemes(analysis, outDir, targetNamespace) {
  const absOut = path.resolve(outDir);
  fs.mkdirSync(absOut, { recursive: true });
  const ns = targetNamespace || "app.theme.lean";

  const outputs = [
    {
      file: path.join(absOut, "Appearance.js"),
      content: emitThemeFileSource(
        analysis.themes.appearanceTheme,
        `${ns}.Appearance`,
        analysis.keptSets.appearances
      )
    },
    {
      file: path.join(absOut, "Decoration.js"),
      content: emitThemeFileSource(
        analysis.themes.decorationTheme,
        `${ns}.Decoration`,
        analysis.keptSets.decorations
      )
    },
    {
      file: path.join(absOut, "Font.js"),
      content: emitThemeFileSource(
        analysis.themes.fontTheme,
        `${ns}.Font`,
        analysis.keptSets.fonts
      )
    },
    {
      file: path.join(absOut, "Color.js"),
      content: emitThemeFileSource(
        analysis.themes.colorTheme,
        `${ns}.Color`,
        analysis.keptSets.colors
      )
    },
    {
      file: path.join(absOut, "Theme.js"),
      content: emitMetaThemeSource(`${ns}.Theme`, ns, "Color")
    }
  ];

  if (analysis.themes.colorDarkTheme) {
    outputs.push({
      file: path.join(absOut, "ColorDark.js"),
      content: emitThemeFileSource(
        analysis.themes.colorDarkTheme,
        `${ns}.ColorDark`,
        analysis.keptSets.colors
      )
    });
    outputs.push({
      file: path.join(absOut, "ThemeDark.js"),
      content: emitMetaThemeSource(`${ns}.ThemeDark`, ns, "ColorDark")
    });
  }

  for (const item of outputs) {
    fs.writeFileSync(item.file, item.content, "utf8");
  }

  return outputs.map((o) => ({
    file: o.file,
    bytes: Buffer.byteLength(o.content, "utf8")
  }));
}

// ---------------------------------------------------------------------------
// 4. CLI Entrypoint
// ---------------------------------------------------------------------------

function formatKb(bytes) {
  return `${(bytes / 1024).toFixed(1)} KB`;
}

function printReport(analysis, emittedFiles = null) {
  const { usage, stats } = analysis;
  const rows = [
    ["Appearances", stats.appearances],
    ["Decorations", stats.decorations],
    ["Fonts", stats.fonts],
    ["Colors (Light)", stats.colors]
  ];
  if (stats.colorsDark) rows.push(["Colors (Dark)", stats.colorsDark]);

  let totalRaw = 0;
  let totalKept = 0;

  console.log("======================================================================");
  console.log("🌳 QOOXDOO THEME TREE-SHAKER REPORT (qx-theme-shaker.js)");
  console.log("======================================================================");
  console.log(`Scanned App Files : ${usage.scannedFileCount}`);
  console.log(`Detected Widgets  : ${usage.detectedWidgets.length}`);
  console.log("----------------------------------------------------------------------");
  for (const [label, st] of rows) {
    totalRaw += st.totalEntryBytes;
    totalKept += st.keptEntryBytes;
    const padLabel = label.padEnd(16);
    console.log(
      `${padLabel}  kept ${String(st.keptCount).padStart(3)} / ${String(st.total).padEnd(3)} ` +
        `(pruned ${String(st.prunedCount).padStart(3)}, -${String(st.prunedPct).padStart(4)}%)  ` +
        `${formatKb(st.totalEntryBytes)} -> ${formatKb(st.keptEntryBytes)}`
    );
  }
  const totalSavedPct = totalRaw === 0 ? 0 : (((totalRaw - totalKept) / totalRaw) * 100).toFixed(1);
  console.log("----------------------------------------------------------------------");
  console.log(
    `TOTAL THEME DATA  ${formatKb(totalRaw)} -> ${formatKb(totalKept)} (saved ${formatKb(totalRaw - totalKept)}, -${totalSavedPct}%)`
  );

  if (usage.dynamicWarnings.length > 0) {
    console.log("----------------------------------------------------------------------");
    console.log(`⚠️  Dynamic Appearance Warnings (${usage.dynamicWarnings.length}) — add to --safelist if needed:`);
    for (const w of usage.dynamicWarnings.slice(0, 15)) {
      console.log(`   - ${path.relative(process.cwd(), w.file)}:${w.line}  ${w.call}`);
    }
  } else {
    console.log("✅ 0 unresolvable dynamic setAppearance(...) expressions detected.");
  }

  if (emittedFiles) {
    console.log("----------------------------------------------------------------------");
    console.log(`✅ Emitted ${emittedFiles.length} lean theme file(s):`);
    for (const ef of emittedFiles) {
      console.log(`   - ${path.relative(process.cwd(), ef.file)} (${formatKb(ef.bytes)})`);
    }
  }
  console.log("======================================================================");
}

if (require.main === module) {
  const args = process.argv.slice(2);
  const opts = {
    scanDirs: [],
    appearancePath: null,
    decorationPath: null,
    fontPath: null,
    colorPath: null,
    colorDarkPath: null,
    safelist: [],
    emitDir: null,
    namespace: "app.theme.lean",
    json: false
  };

  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === "--scan" && args[i + 1]) opts.scanDirs.push(args[++i]);
    else if (a === "--appearance" && args[i + 1]) opts.appearancePath = args[++i];
    else if (a === "--decoration" && args[i + 1]) opts.decorationPath = args[++i];
    else if (a === "--font" && args[i + 1]) opts.fontPath = args[++i];
    else if (a === "--color" && args[i + 1]) opts.colorPath = args[++i];
    else if (a === "--color-dark" && args[i + 1]) opts.colorDarkPath = args[++i];
    else if (a === "--safelist" && args[i + 1]) {
      opts.safelist.push(...args[++i].split(",").map((s) => s.trim()).filter(Boolean));
    } else if (a === "--emit" && args[i + 1]) opts.emitDir = args[++i];
    else if (a === "--namespace" && args[i + 1]) opts.namespace = args[++i];
    else if (a === "--json") opts.json = true;
  }

  if (!opts.appearancePath || !opts.decorationPath || !opts.fontPath || !opts.colorPath) {
    console.error(
      "Usage: node qx-theme-shaker.js --scan <dir> --appearance <file> --decoration <file> --font <file> --color <file> [--color-dark <file>] [--safelist \"a,b-*\"] [--emit <outDir>] [--namespace <pkg>] [--json]"
    );
    process.exit(1);
  }

  const analysis = analyzeQooxdooThemes(opts);
  const emitted = opts.emitDir
    ? emitLeanQooxdooThemes(analysis, opts.emitDir, opts.namespace)
    : null;

  if (opts.json) {
    console.log(
      JSON.stringify(
        {
          scannedFileCount: analysis.usage.scannedFileCount,
          detectedWidgets: analysis.usage.detectedWidgets,
          dynamicWarnings: analysis.usage.dynamicWarnings,
          stats: analysis.stats,
          emitted
        },
        null,
        2
      )
    );
  } else {
    printReport(analysis, emitted);
  }
}

module.exports = {
  QX_WIDGET_APPEARANCES,
  parseQooxdooThemeFile,
  analyzeQooxdooThemes,
  emitLeanQooxdooThemes
};
