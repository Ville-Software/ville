/**
 * tools/build-core-package.js — @villeui/core v1.0.0 ESM / CJS / SSR / NativeScript / CSS Package Builder
 * (`STRAT-BUILD-06`, `STRAT-BRAIN-01`, `STRAT-NATIVE-01`, `ATTN-04`, `ATTN-09` — v1.0 Guadalupe)
 *
 * Packages all pure Path B `ville.*` classes from `source/class/ville/**` and
 * `compiled/source/transpiled/ville/**` (topologically ordered via load dependencies
 * and standalone source header inspection) into a clean, side-effect-safe `dist/`
 * distribution ready for Vite 6+, Turbopack, Laravel 13 + Inertia v3, Node SSR, and NativeScript V8:
 *  - `dist/kernel.mjs` & `dist/kernel.cjs` & `dist/kernel.d.ts` (`@villeui/core/kernel`)
 *  - `dist/index.mjs` & `dist/index.cjs` & `dist/index.d.ts` (`@villeui/core`)
 *  - `dist/ssr.mjs` & `dist/ssr.cjs` & `dist/ssr.d.ts` (`@villeui/core/ssr`)
 *  - `dist/nativescript.mjs` & `dist/nativescript.cjs` & `dist/nativescript.d.ts` (`@villeui/core/nativescript`)
 *  - `dist/villeui.css`, `dist/themes/{ville,clean}.css`, and `dist/themes/compat/{fluent,carbon,mui,mantine,shadcn,graphite}.css`
 */

const fs = require("fs");
const path = require("path");
const { runModernWebGuidanceCheck } = require("./check-modern-web-guidance.js");
const { stripCommentsAndStrings } = require("./vite-plugin-villeui.js");

let lightningcss = null;
try {
  lightningcss = require("lightningcss");
} catch (_) {}

let esbuild = null;
try {
  esbuild = require("esbuild");
} catch (_) {}

/**
 * 2-Tier Theme Architecture (Locked 2026-12-19):
 *  - Tier 1 (`CORE_THEMES`): First-party pure MIT Ville Software themes (`ville`, `clean`).
 *  - Tier 2 (`COMPAT_THEMES`): Optional ecosystem compatibility themes emitted under
 *    `dist/themes/compat/*` (with `graphite` as the trademark-safe desktop workspace name
 *    for Obsidian-compatible plugin surfaces, plus non-breaking v1.0 legacy paths in `dist/themes/*`).
 */
const CORE_THEMES = ["ville", "clean"];
const COMPAT_THEMES = ["fluent", "carbon", "mui", "mantine", "shadcn", "obsidian"];
const COMPAT_ALIAS_MAP = { obsidian: "graphite" };
const VENDORS = [...CORE_THEMES, ...COMPAT_THEMES];

/**
 * Curated top-level named exports exposed from `@villeui/core` alongside `{ ville, qx }`.
 */
const NAMED_EXPORT_MAP = {
  // Core, Router, Data, IO & NativeScript Bridge
  Router: "ville.core.Router",
  Pwa: "ville.core.Pwa",
  WorkerClient: "ville.core.WorkerClient",
  PartLoader: "ville.io.PartLoader",
  Transport: "ville.io.Transport",
  DataArray: "ville.data.Array",
  DataAdapter: "ville.data.DataAdapter",
  DuckDBService: "ville.data.DuckDBService",
  FetchStore: "ville.data.store.Fetch",
  FormController: "ville.data.controller.Form",
  ObjectController: "ville.data.controller.Object",
  ListController: "ville.data.controller.List",
  TreeController: "ville.data.controller.Tree",
  LocaleManager: "ville.locale.Manager",
  JsonMarshal: "ville.data.marshal.Json",
  Serializer: "ville.html.Serializer",
  Hydrator: "ville.html.Hydrator",
  HtmlElement: "ville.html.Element",
  HtmlInput: "ville.html.Input",
  HtmlText: "ville.html.Text",
  NativeElement: "ville.native.Element",
  XPath: "ville.dom.XPath",
  ThemeMeta: "ville.ui.theme.manager.Meta",

  // Core Vessels & Layouts
  Widget: "ville.ui.core.Widget",
  Box: "ville.ui.core.Box",
  Paper: "ville.ui.core.Paper",
  Divider: "ville.ui.core.Divider",
  Spacer: "ville.ui.core.Spacer",
  AppShell: "ville.ui.layout.AppShell",
  HBox: "ville.ui.layout.HBox",
  VBox: "ville.ui.layout.VBox",
  HGroup: "ville.ui.layout.HGroup",
  VStack: "ville.ui.layout.VStack",
  Grid: "ville.ui.layout.Grid",
  SimpleGrid: "ville.ui.layout.SimpleGrid",
  Flex: "ville.ui.layout.Flex",
  Center: "ville.ui.layout.Center",
  Container: "ville.ui.layout.Container",
  Dock: "ville.ui.layout.Dock",
  Flow: "ville.ui.layout.Flow",
  Grow: "ville.ui.layout.Grow",
  AspectRatio: "ville.ui.layout.AspectRatio",
  OverflowList: "ville.ui.layout.OverflowList",

  // Typography, Basic, Container, Data Display & Feedback
  Label: "ville.ui.basic.Label",
  Image: "ville.ui.basic.Image",
  Icon: "ville.ui.basic.Icon",
  Avatar: "ville.ui.basic.Avatar",
  AvatarGroup: "ville.ui.basic.AvatarGroup",
  Card: "ville.ui.container.Card",
  Carousel: "ville.ui.container.Carousel",
  Alert: "ville.ui.feedback.Alert",
  EmptyState: "ville.ui.feedback.EmptyState",
  Result: "ville.ui.feedback.Result",
  InlineRoot: "ville.ui.root.Inline",
  Title: "ville.ui.typography.Title",
  Text: "ville.ui.typography.Text",
  Typography: "ville.ui.typography.Typography",
  Kbd: "ville.ui.typography.Kbd",
  Code: "ville.ui.typography.Code",
  DataList: "ville.ui.data.DataList",
  Statistic: "ville.ui.data.Statistic",
  Timeline: "ville.ui.data.Timeline",
  MediaItem: "ville.ui.data.MediaItem",

  // Forms, Buttons & Controls
  Form: "ville.ui.form.Form",
  Validator: "ville.ui.form.Validator",
  FormLabel: "ville.ui.form.Label",
  SingleFormRenderer: "ville.ui.form.renderer.Single",
  FieldSet: "ville.ui.form.FieldSet",
  FieldError: "ville.ui.form.FieldError",
  Button: "ville.ui.form.Button",
  ButtonGroup: "ville.ui.form.ButtonGroup",
  ToggleButtonGroup: "ville.ui.form.ToggleButtonGroup",
  CloseButton: "ville.ui.form.CloseButton",
  CopyButton: "ville.ui.form.CopyButton",
  ToggleButton: "ville.ui.form.ToggleButton",
  ActionIcon: "ville.ui.form.ActionIcon",
  ToggleActionIcon: "ville.ui.form.ToggleActionIcon",
  MenuButton: "ville.ui.form.MenuButton",
  SplitButton: "ville.ui.form.SplitButton",
  InputGroup: "ville.ui.form.InputGroup",
  TextField: "ville.ui.form.TextField",
  SearchField: "ville.ui.form.SearchField",
  SegmentedControl: "ville.ui.form.SegmentedControl",
  PasswordField: "ville.ui.form.PasswordField",
  PasswordStrength: "ville.ui.form.PasswordStrength",
  PinInput: "ville.ui.form.PinInput",
  Rating: "ville.ui.form.Rating",
  Editable: "ville.ui.form.Editable",
  TagsInput: "ville.ui.form.TagsInput",
  TextArea: "ville.ui.form.TextArea",
  Spinner: "ville.ui.form.Spinner",
  Slider: "ville.ui.form.Slider",
  CheckBox: "ville.ui.form.CheckBox",
  Switch: "ville.ui.form.Switch",
  RadioButton: "ville.ui.form.RadioButton",
  RadioGroup: "ville.ui.form.RadioGroup",
  RadioButtonGroup: "ville.ui.form.RadioButtonGroup",
  NativeSelect: "ville.ui.form.NativeSelect",
  SelectBox: "ville.ui.form.SelectBox",
  CheckedSelectBox: "ville.ui.form.CheckedSelectBox",
  CheckedList: "ville.ui.form.CheckedList",
  ComboBox: "ville.ui.form.ComboBox",
  DateField: "ville.ui.form.DateField",
  DateRangePicker: "ville.ui.form.DateRangePicker",
  TimeField: "ville.ui.form.TimeField",
  TreeSelect: "ville.ui.form.TreeSelect",
  DateChooser: "ville.ui.control.DateChooser",
  FileUpload: "ville.ui.form.FileUpload",
  ListItem: "ville.ui.form.ListItem",
  Tag: "ville.ui.form.Tag",

  // Navigation, Menus, Tabs, Disclosures, Overlays & Indicators
  Anchor: "ville.ui.navigation.Anchor",
  Breadcrumbs: "ville.ui.navigation.Breadcrumbs",
  Burger: "ville.ui.navigation.Burger",
  NavLink: "ville.ui.navigation.NavLink",
  NavigationMenu: "ville.ui.navigation.NavigationMenu",
  Pagination: "ville.ui.navigation.Pagination",
  Stepper: "ville.ui.navigation.Stepper",
  Menu: "ville.ui.menu.Menu",
  ToolBar: "ville.ui.toolbar.ToolBar",
  TabView: "ville.ui.tabview.TabView",
  TabPage: "ville.ui.tabview.Page",
  Disclosure: "ville.ui.disclosure.Disclosure",
  Accordion: "ville.ui.disclosure.Accordion",
  Modal: "ville.ui.overlay.Modal",
  AlertDialog: "ville.ui.overlay.AlertDialog",
  LightBox: "ville.ui.overlay.LightBox",
  Spotlight: "ville.ui.overlay.Spotlight",
  Window: "ville.ui.overlay.Window",
  Drawer: "ville.ui.overlay.Drawer",
  Sheet: "ville.ui.overlay.Sheet",
  Popup: "ville.ui.overlay.Popup",
  HoverCard: "ville.ui.overlay.HoverCard",
  Popconfirm: "ville.ui.overlay.Popconfirm",
  ActionBar: "ville.ui.overlay.ActionBar",
  FormWizard: "ville.ui.overlay.FormWizard",
  ToolTip: "ville.ui.overlay.ToolTip",
  Notification: "ville.ui.overlay.Notification",
  Badge: "ville.ui.indicator.Badge",
  Loader: "ville.ui.indicator.Loader",
  Skeleton: "ville.ui.indicator.Skeleton",
  ProgressBar: "ville.ui.indicator.ProgressBar",
  RingProgress: "ville.ui.indicator.RingProgress",
  Meter: "ville.ui.indicator.Meter",

  // Data Views (List, Tree, Table & Models)
  SimpleList: "ville.ui.list.SimpleList",
  List: "ville.ui.list.List",
  Tree: "ville.ui.tree.Tree",
  TreeFolder: "ville.ui.tree.TreeFolder",
  TreeFile: "ville.ui.tree.TreeFile",
  SimpleTable: "ville.ui.table.SimpleTable",
  Table: "ville.ui.table.Table",
  SimpleTableModel: "ville.ui.table.model.Simple",
  FilteredTableModel: "ville.ui.table.model.Filtered",
  RemoteTableModel: "ville.ui.table.model.Remote",
  TableSelectionModel: "ville.ui.table.selection.Model",
  BasicColumnModel: "ville.ui.table.columnmodel.Basic",
  ResizeColumnModel: "ville.ui.table.columnmodel.Resize"
};

function walkVilleClassDir(dir, prefix = "ville", out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      walkVilleClassDir(full, `${prefix}.${ent.name}`, out);
    } else if (ent.name.endsWith(".js")) {
      const base = ent.name.slice(0, -3);
      const clsName = `${prefix}.${base}`;
      if (clsName !== "ville.core.Kernel") {
        out.push(clsName);
      }
    }
  }
  return out;
}

/**
 * Extracts `extend`, `include`, and `implement` metadata directly from a raw
 * `source/class/ville/**` file when it is not yet listed in `compiled/source/db.json`
 * (enabling 100% standalone `@qooxdoo/compiler`-free builds — `STRAT-BRAIN-01`).
 */
function parseRawSourceClassInfo(srcText) {
  const stripped = srcText
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\/\/.*$/gm, "");
  const info = { dependsOn: {} };
  const extMatch = stripped.match(/\bextend\s*:\s*([a-zA-Z0-9_.]+)/);
  if (extMatch) {
    info.extends = extMatch[1].replace(/^qx\./, "ville.");
  }
  const incMatch = stripped.match(/\binclude\s*:\s*(?:\[([^\]]*)\]|([a-zA-Z0-9_.]+))/);
  if (incMatch) {
    const rawInc = incMatch[1] !== undefined ? incMatch[1] : incMatch[2];
    info.include = rawInc
      .split(",")
      .map((s) => s.trim().replace(/^qx\./, "ville."))
      .filter(Boolean);
  }
  const impMatch = stripped.match(/\bimplement\s*:\s*(?:\[([^\]]*)\]|([a-zA-Z0-9_.]+))/);
  if (impMatch) {
    const rawImp = impMatch[1] !== undefined ? impMatch[1] : impMatch[2];
    info.implement = rawImp
      .split(",")
      .map((s) => s.trim().replace(/^qx\./, "ville."))
      .filter(Boolean);
  }
  const appRefs = stripped.matchAll(/\bappearance\s*:\s*(ville\.[a-zA-Z0-9_.]+)/g);
  for (const m of appRefs) {
    info.dependsOn[m[1]] = { load: true };
  }
  return info;
}

function replaceBalancedSuperCalls(src, patternRe, buildReplacement) {
  let out = "";
  let lastIdx = 0;
  patternRe.lastIndex = 0;
  let match;
  while ((match = patternRe.exec(src)) !== null) {
    const openParenIdx = patternRe.lastIndex - 1;
    let depth = 1;
    let i = openParenIdx + 1;
    let inStr = null;
    while (i < src.length && depth > 0) {
      const ch = src[i];
      if (inStr) {
        if (ch === "\\") i++;
        else if (ch === inStr) inStr = null;
      } else {
        if (ch === '"' || ch === "'" || ch === "`") inStr = ch;
        else if (ch === "(") depth++;
        else if (ch === ")") depth--;
      }
      i++;
    }
    if (depth === 0) {
      const innerArgs = src.slice(openParenIdx + 1, i - 1).trim();
      out += src.slice(lastIdx, match.index) + buildReplacement(match, innerArgs);
      lastIdx = i;
      patternRe.lastIndex = i;
    }
  }
  out += src.slice(lastIdx);
  return out;
}

function transpileRawVilleSource(srcText) {
  const stripped = srcText
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\/\/.*$/gm, "");
  const extMatch = stripped.match(/\bextend\s*:\s*([a-zA-Z0-9_.]+)/);
  const superClass = extMatch ? extMatch[1] : "ville.core.Object";

  let res = replaceBalancedSuperCalls(
    srcText,
    /\bsuper\.([a-zA-Z0-9_$]+)\s*\(/g,
    (m, innerArgs) =>
      innerArgs.length > 0
        ? `${superClass}.prototype.${m[1]}.call(this, ${innerArgs})`
        : `${superClass}.prototype.${m[1]}.call(this)`
  );
  res = replaceBalancedSuperCalls(
    res,
    /\bsuper\s*\(/g,
    (_m, innerArgs) =>
      innerArgs.length > 0
        ? `${superClass}.call(this, ${innerArgs})`
        : `${superClass}.call(this)`
  );
  return res;
}

function sortVilleClassesTopologically(allClasses, classInfoMap) {
  const classSet = new Set(allClasses);
  const visited = new Set();
  const visiting = new Set();
  const ordered = [];

  function visit(cls) {
    if (visited.has(cls) || !classSet.has(cls)) return;
    if (visiting.has(cls)) return;
    visiting.add(cls);

    const info = classInfoMap[cls] || {};
    const deps = new Set();

    if (info.extends && classSet.has(info.extends)) {
      deps.add(info.extends);
    }
    for (const inc of info.include || []) {
      if (classSet.has(inc)) deps.add(inc);
    }
    for (const imp of info.implement || []) {
      if (classSet.has(imp)) deps.add(imp);
    }
    if (info.dependsOn) {
      for (const [depName, meta] of Object.entries(info.dependsOn)) {
        if (meta && meta.load && classSet.has(depName)) {
          deps.add(depName);
        }
      }
    }

    for (const d of deps) {
      visit(d);
    }

    visiting.delete(cls);
    visited.add(cls);
    ordered.push(cls);
  }

  const priorityOrder = allClasses.toSorted((a, b) => {
    const score = (n) =>
      n.startsWith("ville.lang.") || n.startsWith("ville.util.")
        ? 0
        : n.startsWith("ville.core.") || n.startsWith("ville.event.")
        ? 1
        : n.startsWith("ville.data.") ||
          n.startsWith("ville.html.") ||
          n.startsWith("ville.native.")
        ? 2
        : n.startsWith("ville.theme.") || n.startsWith("ville.ui.theme.")
        ? 3
        : n.startsWith("ville.ui.core.")
        ? 4
        : 5;
    return score(a) - score(b) || a.localeCompare(b);
  });

  for (const cls of priorityOrder) {
    visit(cls);
  }

  return ordered;
}

function resolveThemeVendorInputs(cwd, vendor) {
  const mechanicsDir = path.resolve(cwd, "source/resource/ville/css/mechanics");
  const mechanicsFiles = [
    "properties.css",
    "popover.css",
    "dialog.css",
    "pwa-shell.css",
    "icons.css"
  ]
    .map((f) => path.join(mechanicsDir, f))
    .filter((f) => fs.existsSync(f));

  let mapPath;
  let stylesRoot;

  if (vendor === "mantine") {
    mapPath = path.resolve(cwd, "source/resource/ville/mantine-map.json");
    const localMantine = path.resolve(cwd, "source/resource/mantine/core/styles");
    stylesRoot = fs.existsSync(localMantine)
      ? localMantine
      : path.resolve(cwd, "node_modules/@mantine/core/styles");
  } else {
    mapPath = path.resolve(cwd, `source/resource/ville/${vendor}-map.json`);
    stylesRoot = path.resolve(cwd, `source/resource/ville/css/vendors/${vendor}`);
  }

  const vendorFiles = [];
  if (fs.existsSync(mapPath) && fs.existsSync(stylesRoot)) {
    const mapJson = JSON.parse(fs.readFileSync(mapPath, "utf8"));
    const orderList = mapJson.order || [];
    const allRel = new Set(orderList);
    for (const v of Object.values(mapJson.map || {})) {
      if (Array.isArray(v)) v.forEach((f) => allRel.add(f));
      else if (v) allRel.add(v);
    }
    const sorted = Array.from(allRel).sort((a, b) => {
      const ia = orderList.indexOf(a);
      const ib = orderList.indexOf(b);
      return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib);
    });
    for (const rel of sorted) {
      const full = path.join(stylesRoot, rel);
      if (fs.existsSync(full)) vendorFiles.push(full);
    }
  }

  return [...mechanicsFiles, ...vendorFiles];
}

function buildStandaloneThemeCss(cwd, distDir) {
  const themesDir = path.join(distDir, "themes");
  const compatDir = path.join(themesDir, "compat");
  fs.mkdirSync(themesDir, { recursive: true });
  fs.mkdirSync(compatDir, { recursive: true });
  const emitted = [];

  for (const vendor of VENDORS) {
    const inputs = resolveThemeVendorInputs(cwd, vendor);
    const outPath = path.join(themesDir, `${vendor}.css`);
    const tmpEntry = path.join(cwd, `.temp-core-theme-${vendor}.css`);
    const imports = inputs.map((p) => `@import "${p.replace(/\\/g, "/")}";`).join("\n");
    fs.writeFileSync(tmpEntry, `${imports}\n`, "utf8");
    try {
      let cssOut;
      if (lightningcss && typeof lightningcss.bundle === "function") {
        const { code } = lightningcss.bundle({
          filename: tmpEntry,
          minify: true
        });
        cssOut = code;
      } else {
        cssOut = inputs.map((p) => fs.readFileSync(p, "utf8")).join("\n\n");
      }
      fs.writeFileSync(outPath, cssOut);
      if (CORE_THEMES.includes(vendor)) {
        emitted.push(`themes/${vendor}.css`);
      } else {
        const compatName = COMPAT_ALIAS_MAP[vendor] || vendor;
        fs.writeFileSync(path.join(compatDir, `${compatName}.css`), cssOut);
        if (compatName !== vendor) {
          fs.writeFileSync(path.join(themesDir, `${compatName}.css`), cssOut);
        }
        emitted.push(`themes/compat/${compatName}.css`);
      }
    } finally {
      if (fs.existsSync(tmpEntry)) fs.unlinkSync(tmpEntry);
    }
  }

  fs.copyFileSync(
    path.join(themesDir, "ville.css"),
    path.join(distDir, "villeui.css")
  );
  return emitted;
}

function inferDtcgType(name, value) {
  const n = name.toLowerCase();
  const v = value.trim();
  if (/^var\(/i.test(v)) {
    if (/(shadow)/i.test(n)) return "shadow";
    if (/(radius|spacing|width|height|gap|size|offset)/i.test(n) && !/font-size/i.test(n)) return "dimension";
    if (/(font-sans|font-mono|font-display|font-family|fontfamily)/i.test(n)) return "fontFamily";
    if (/(duration)/i.test(n)) return "duration";
    return "color";
  }
  if (/^(#[0-9a-f]{3,8}|oklch\(|rgb\(|rgba\(|hsl\(|hsla\(|color-mix\(|light-dark\(|transparent$)/i.test(v)) {
    return "color";
  }
  if (/(shadow)/i.test(n)) return "shadow";
  if (/(font-sans|font-mono|font-display|font-family|fontfamily)/i.test(n)) return "fontFamily";
  if (/^cubic-bezier\(/i.test(v)) return "cubicBezier";
  if (/^\d+(?:\.\d+)?(ms|s)$/.test(v) || /(duration)/i.test(n)) return "duration";
  if (/^-?\d*(?:\.\d+)?(px|rem|em|vh|vw|dvh|ch|%)$/.test(v)) return "dimension";
  if (/^-?\d+(?:\.\d+)?$/.test(v)) return "number";
  return "other";
}

function parseCssCustomPropsByScheme(cssText) {
  const cleaned = String(cssText || "").replace(/\/\*[\s\S]*?\*\//g, "");
  const light = {};
  const dark = {};

  // Match simple rule blocks (handles @media (prefers-color-scheme: dark) wrappers too)
  const blockRe = /([^{}@][^{}]*)\{([^{}]+)\}/g;
  let m;
  while ((m = blockRe.exec(cleaned)) !== null) {
    const selector = m[1].trim();
    const body = m[2];
    const preceding = cleaned.slice(Math.max(0, m.index - 120), m.index);
    const isDark =
      /prefers-color-scheme\s*:\s*dark/i.test(preceding) ||
      /(?:^|[\s,.[])(?:dark|theme-dark)(?:[\s,.\]]|$)|color-scheme\s*=\s*["']?dark|data-theme\s*=\s*["']?dark/i.test(selector);
    const target = isDark ? dark : light;

    const declRe = /(--[a-zA-Z0-9_-]+)\s*:\s*([^;]+);/g;
    let d;
    while ((d = declRe.exec(body)) !== null) {
      const propName = d[1].trim();
      const rawVal = d[2].replace(/\s+/g, " ").trim();
      const key = propName.replace(/^--/, "");
      const tokenType = inferDtcgType(key, rawVal);
      const entry = {
        $value: rawVal,
        $extensions: { "com.villesoftware.cssVar": propName }
      };
      if (tokenType !== "other") {
        entry.$type = tokenType;
      }
      target[key] = entry;
    }
  }
  return { light, dark };
}

function buildDtcgThemeTokens(cwd, distDir, pkgVersion) {
  const tokensDir = path.join(distDir, "tokens");
  fs.mkdirSync(tokensDir, { recursive: true });
  const catalog = [];

  for (const vendor of VENDORS) {
    const publicName = COMPAT_ALIAS_MAP[vendor] || vendor;
    const isCore = CORE_THEMES.includes(vendor);
    let tokenFiles = [];

    if (vendor === "mantine") {
      const localVars = path.resolve(cwd, "source/resource/mantine/core/styles/default-css-variables.css");
      const nmVars = path.resolve(cwd, "node_modules/@mantine/core/styles/default-css-variables.css");
      if (fs.existsSync(localVars)) tokenFiles.push(localVars);
      else if (fs.existsSync(nmVars)) tokenFiles.push(nmVars);
      else tokenFiles = resolveThemeVendorInputs(cwd, vendor).filter((f) => f.endsWith(".css"));
    } else {
      const tokPath = path.resolve(cwd, `source/resource/ville/css/vendors/${vendor}/tokens.css`);
      if (fs.existsSync(tokPath)) tokenFiles.push(tokPath);
    }

    const cssCombined = tokenFiles.map((f) => fs.readFileSync(f, "utf8")).join("\n\n");
    const { light, dark } = parseCssCustomPropsByScheme(cssCombined);

    const dtcgDoc = {
      $schema: "https://tr.designtokens.org/format/",
      $description: `Ville UI v${pkgVersion} — W3C DTCG Design Tokens for the "${publicName}" theme (${isCore ? "Tier 1 First-Party MIT" : "Tier 2 Ecosystem Compatibility"}).`,
      $extensions: {
        "com.villesoftware.villeui": {
          theme: publicName,
          tier: isCore ? "core" : "compat",
          cssImport: isCore ? `@villeui/core/themes/${publicName}.css` : `@villeui/core/themes/compat/${publicName}.css`,
          version: pkgVersion
        }
      },
      light,
      dark
    };

    const outFile = path.join(tokensDir, `${publicName}.tokens.json`);
    fs.writeFileSync(outFile, `${JSON.stringify(dtcgDoc, null, 2)}\n`, "utf8");
    catalog.push({
      theme: publicName,
      tier: isCore ? "core" : "compat",
      file: `tokens/${publicName}.tokens.json`,
      lightTokens: Object.keys(light).length,
      darkTokens: Object.keys(dark).length
    });
  }

  fs.writeFileSync(
    path.join(tokensDir, "index.json"),
    `${JSON.stringify({ format: "W3C-DTCG", version: pkgVersion, themes: catalog }, null, 2)}\n`,
    "utf8"
  );
  return catalog;
}

function buildCorePackage() {
  const cwd = process.cwd();
  const distDir = path.resolve(cwd, "dist");
  fs.mkdirSync(distDir, { recursive: true });

  const pkgJson = JSON.parse(
    fs.readFileSync(path.resolve(cwd, "package.json"), "utf8")
  );
  const pkgVersion = pkgJson.version || "1.0.0";

  const kernelSrcPath = path.resolve(cwd, "source/resource/ville/core/ville-kernel.js");
  const dbPath = path.resolve(cwd, "compiled/source/db.json");
  const transpiledDir = path.resolve(cwd, "compiled/source/transpiled");
  const sourceClassDir = path.resolve(cwd, "source/class");

  if (!fs.existsSync(kernelSrcPath)) {
    throw new Error(`Missing kernel at ${kernelSrcPath}`);
  }

  const kernelCodeRaw = fs.readFileSync(kernelSrcPath, "utf8");
  const kernelCodeEsm = kernelCodeRaw.replace(
    /\n\s*if\s*\(\s*typeof\s+module\s*!==\s*"undefined"\s*&&\s*module\.exports\s*\)\s*\{[\s\S]*?\n\s*\}\n/,
    "\n"
  );
  const db = fs.existsSync(dbPath)
    ? JSON.parse(fs.readFileSync(dbPath, "utf8"))
    : { classInfo: {} };
  const classInfoMap = Object.assign({}, db.classInfo || {});

  const transpiledClasses = walkVilleClassDir(path.join(transpiledDir, "ville"));
  const rawSourceClasses = walkVilleClassDir(path.join(sourceClassDir, "ville"));
  const allVilleClasses = Array.from(
    new Set([...transpiledClasses, ...rawSourceClasses])
  );

  for (const clsName of allVilleClasses) {
    if (!classInfoMap[clsName]) {
      const rawPath = path.join(sourceClassDir, clsName.replace(/\./g, "/") + ".js");
      if (fs.existsSync(rawPath)) {
        classInfoMap[clsName] = parseRawSourceClassInfo(
          fs.readFileSync(rawPath, "utf8")
        );
      }
    }
  }

  const orderedClasses = sortVilleClassesTopologically(
    allVilleClasses,
    classInfoMap
  );

  // 1. Standalone Kernel (`dist/kernel.mjs` & `dist/kernel.cjs` & `dist/kernel.d.ts`)
  const makeKernelPreamble = (kSrc) =>
    [
      `/* @villeui/core/kernel v${pkgVersion} — Zero-qx.* ES2025 OOP & Reactive-Property Kernel */`,
      `(function () {`,
      `  var g = typeof globalThis !== "undefined" ? globalThis : window;`,
      `  g.qx = g.qx || {};`,
      `  g.ville = g.ville || {};`,
      `  g.qx.$$environment = Object.assign({`,
      `    "qx.dynlocale": false,`,
      `    "qx.dyntheme": false,`,
      `    "ville.cssLayout": true,`,
      `    "ville.cssEngine": "ville",`,
      `    "ville.kernel.qxAliases": true`,
      `  }, g.qx.$$environment || {});`,
      `  g.qx.$$resources = g.qx.$$resources || {};`,
      `})();`,
      kSrc
    ].join("\n");

  const kernelPreambleEsm = makeKernelPreamble(kernelCodeEsm);
  const kernelPreambleCjs = makeKernelPreamble(kernelCodeRaw);

  const kernelEsm = `${kernelPreambleEsm}\nconst __ville = globalThis.ville;\nconst __qx = globalThis.qx;\nconst TrustedTypes = __ville.core.TrustedTypes;\nexport { __ville as ville, __qx as qx, TrustedTypes };\nexport default __ville;\n`;
  const kernelCjs = `${kernelPreambleCjs}\nmodule.exports = { ville: globalThis.ville, qx: globalThis.qx, default: globalThis.ville };\n`;

  fs.writeFileSync(path.join(distDir, "kernel.mjs"), kernelEsm, "utf8");
  fs.writeFileSync(path.join(distDir, "kernel.cjs"), kernelCjs, "utf8");
  fs.writeFileSync(
    path.join(distDir, "kernel.d.ts"),
    `export declare const ville: any;\nexport declare const qx: any;\nexport default ville;\n`,
    "utf8"
  );

  // 2. Full @villeui/core Library (`dist/index.mjs`, `dist/index.min.mjs`, `dist/index.cjs` & `dist/index.d.ts`)
  //    All 257 source files in `source/class/ville/**` are pure browser-valid ES2025 JS (0 transpilation).
  const rawSourceMap = new Map();
  const classChunks = [];
  for (const clsName of orderedClasses) {
    const rawSourceFile = path.join(sourceClassDir, clsName.replace(/\./g, "/") + ".js");
    if (fs.existsSync(rawSourceFile)) {
      const rawSrc = fs.readFileSync(rawSourceFile, "utf8");
      rawSourceMap.set(clsName, rawSrc);
      classChunks.push(`/* === ${clsName} === */\n${rawSrc}`);
    }
  }

  const getPathExpr = (dotPath) => {
    const parts = dotPath.split(".");
    return `globalThis.${parts[0]}?.${parts.slice(1).join("?.")}`;
  };

  const namedConstLines = [];
  const namedExportNames = [];
  const dtsExportLines = [];

  for (const [exportName, dotPath] of Object.entries(NAMED_EXPORT_MAP)) {
    namedConstLines.push(`const ${exportName} = ${getPathExpr(dotPath)};`);
    namedExportNames.push(exportName);
    dtsExportLines.push(`export declare const ${exportName}: any;`);
  }

  const makeCoreBody = (preamble) =>
    [
      `/* @villeui/core v${pkgVersion} — ${orderedClasses.length} Pure Path B Classes (0 qx.* files, Zero-Transpile ES2025) */`,
      preamble,
      ...classChunks,
      `const __ville = globalThis.ville;`,
      `const __qx = globalThis.qx;`,
      ...namedConstLines
    ].join("\n\n");

  const indexEsm = `${makeCoreBody(kernelPreambleEsm)}\n\nexport { __ville as ville, __qx as qx, ${namedExportNames.join(", ")} };\nexport default __ville;\n`;
  const indexCjs = `${makeCoreBody(kernelPreambleCjs)}\n\nmodule.exports = { ville: __ville, qx: __qx, default: __ville, ${namedExportNames.join(", ")} };\n`;

  fs.writeFileSync(path.join(distDir, "index.mjs"), indexEsm, "utf8");
  fs.writeFileSync(path.join(distDir, "index.cjs"), indexCjs, "utf8");
  fs.writeFileSync(
    path.join(distDir, "index.d.ts"),
    [
      `export declare const ville: any;`,
      `export declare const qx: any;`,
      ...dtsExportLines,
      `export default ville;`,
      ``
    ].join("\n"),
    "utf8"
  );

  // 2b. Gear 1 Minified Drop-In Bundles + Source Maps (`dist/index.min.mjs`, `dist/kernel.min.mjs`)
  const emitMinifiedEsm = (srcFile, outFile) => {
    if (!esbuild) return false;
    const res = esbuild.buildSync({
      entryPoints: [srcFile],
      outfile: outFile,
      bundle: false,
      minify: true,
      sourcemap: true,
      format: "esm",
      target: "es2022",
      legalComments: "none"
    });
    return res && (!res.errors || res.errors.length === 0);
  };
  const minifiedOk =
    emitMinifiedEsm(path.join(distDir, "index.mjs"), path.join(distDir, "index.min.mjs")) &&
    emitMinifiedEsm(path.join(distDir, "kernel.mjs"), path.join(distDir, "kernel.min.mjs"));

  // 2c. Gear 2 Modular Tree-Shakeable ESM Tree (`dist/esm/**`)
  const esmDir = path.join(distDir, "esm");
  fs.rmSync(esmDir, { recursive: true, force: true });
  fs.mkdirSync(esmDir, { recursive: true });

  // Emit dist/esm/package.json with explicit "sideEffects" so Turbopack and Webpack 5
  // (which inspect the nearest package.json) preserve barrel tree-shaking across dist/esm/**
  fs.writeFileSync(
    path.join(esmDir, "package.json"),
    JSON.stringify({ type: "module", sideEffects: ["./kernel.js"] }, null, 2) + "\n",
    "utf8"
  );

  // Idempotent kernel ESM module
  const esmKernelSrc = [
    `/* @villeui/core/kernel v${pkgVersion} — Idempotent Tree-Shakeable ESM Kernel */`,
    `if (!globalThis.ville || !globalThis.ville.Class) {`,
    kernelPreambleEsm,
    `}`,
    `globalThis.qx.$$keep = globalThis.qx.$$keep || function () {};`,
    `export const ville = globalThis.ville;`,
    `export const qx = globalThis.qx;`,
    `export const TrustedTypes = globalThis.ville.core.TrustedTypes;`,
    `export const PartLoader = globalThis.ville.io.PartLoader;`,
    `export const DataArray = globalThis.ville.data.Array;`,
    `export default ville;`,
    ``
  ].join("\n");
  fs.writeFileSync(path.join(esmDir, "kernel.js"), esmKernelSrc, "utf8");

  const classSet = new Set(orderedClasses);
  const SOFT_OPTIONAL_DEPS = new Set(["ville.native.Element"]);
  const CYCLE_BREAK_EDGES = {
    "ville.html.Node": new Set(["ville.html.Element", "ville.html.Text"]),
    "ville.html.Text": new Set(["ville.html.Element"])
  };
  const EXTRA_REQUIRED_DEPS = {
    "ville.html.Element": ["ville.html.Text"]
  };

  function classNameToEsmRel(clsName) {
    // ville.ui.form.Button -> ui/form/Button.js
    return clsName.replace(/^ville\./, "").replace(/\./g, "/") + ".js";
  }

  function extractEsmDeps(clsName, rawSrc) {
    const stripped = stripCommentsAndStrings(rawSrc);
    const deps = new Set(EXTRA_REQUIRED_DEPS[clsName] || []);
    const refRe = /\b(?:ville|qx)\.[a-zA-Z0-9_]+(?:\.[a-zA-Z0-9_]+)+/g;
    let m;
    while ((m = refRe.exec(stripped)) !== null) {
      let cand = m[0];
      if (cand.startsWith("qx.")) cand = "ville." + cand.slice(3);
      const parts = cand.split(".");
      while (parts.length >= 2) {
        const joined = parts.join(".");
        if (
          classSet.has(joined) &&
          joined !== clsName &&
          !SOFT_OPTIONAL_DEPS.has(joined) &&
          !(CYCLE_BREAK_EDGES[clsName] && CYCLE_BREAK_EDGES[clsName].has(joined))
        ) {
          deps.add(joined);
          break;
        }
        parts.pop();
      }
    }
    return Array.from(deps).sort();
  }

  const esmManifest = {};
  for (const clsName of orderedClasses) {
    const rawSrc = rawSourceMap.get(clsName);
    if (!rawSrc) continue;
    const relPath = classNameToEsmRel(clsName);
    esmManifest[clsName] = relPath;
    const outPath = path.join(esmDir, relPath);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });

    const fromDir = path.posix.dirname(relPath);
    const toRel = (targetRel) => {
      let r = path.posix.relative(fromDir, targetRel);
      if (!r.startsWith(".")) r = "./" + r;
      return r;
    };

    const depClasses = extractEsmDeps(clsName, rawSrc);
    const shortName = clsName.split(".").pop();
    const safeExportName = /^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(shortName) ? shortName : "DefaultExport";

    const importLines = [`import { ville, qx } from "${toRel("kernel.js")}";`];
    const depIdents = [];
    depClasses.forEach((depCls, idx) => {
      const ident = `__dep_${idx}`;
      depIdents.push(ident);
      importLines.push(`import ${ident} from "${toRel(classNameToEsmRel(depCls))}";`);
    });

    const keepDepsLine = depIdents.length > 0 ? `  qx.$$keep(${depIdents.join(", ")});\n` : "";
    const resolvedExpr = getPathExpr(clsName);
    const modSrc = [
      ...importLines,
      ``,
      `export const ${safeExportName} = /*#__PURE__*/ (() => {`,
      keepDepsLine + `  if (!${resolvedExpr}) {`,
      rawSrc,
      `  }`,
      `  return ${resolvedExpr};`,
      `})();`,
      `export default ${safeExportName};`,
      ``
    ].join("\n");

    fs.writeFileSync(outPath, modSrc, "utf8");
  }

  // Per-theme convenience ESM barrels:
  // Tier 1 core (`dist/esm/themes/{ville,clean}.js`) + Tier 2 compat (`dist/esm/themes/compat/*.js`)
  fs.mkdirSync(path.join(esmDir, "themes"), { recursive: true });
  fs.mkdirSync(path.join(esmDir, "themes", "compat"), { recursive: true });
  for (const vendor of VENDORS) {
    const themeCls = `ville.theme.${vendor}.Theme`;
    const appCls = `ville.theme.${vendor}.Appearance`;
    if (classSet.has(themeCls)) {
      const lines = [
        `export { Theme, default } from "../theme/${vendor}/Theme.js";`
      ];
      if (classSet.has(appCls)) {
        lines.push(`export { Appearance } from "../theme/${vendor}/Appearance.js";`);
      }
      if (vendor === "clean") {
        if (classSet.has("ville.theme.clean.Classic")) {
          lines.push(`export { Classic } from "../theme/clean/Classic.js";`);
        }
        if (classSet.has("ville.theme.clean.Raised")) {
          lines.push(`export { Raised } from "../theme/clean/Raised.js";`);
        }
      }
      fs.writeFileSync(path.join(esmDir, "themes", `${vendor}.js`), lines.join("\n") + "\n", "utf8");
      if (COMPAT_THEMES.includes(vendor)) {
        const compatName = COMPAT_ALIAS_MAP[vendor] || vendor;
        const compatLines = [
          `export { Theme, default } from "../../theme/${vendor}/Theme.js";`
        ];
        if (classSet.has(appCls)) {
          compatLines.push(`export { Appearance } from "../../theme/${vendor}/Appearance.js";`);
        }
        fs.writeFileSync(path.join(esmDir, "themes", "compat", `${compatName}.js`), compatLines.join("\n") + "\n", "utf8");
        if (compatName !== vendor) {
          fs.writeFileSync(path.join(esmDir, "themes", `${compatName}.js`), lines.join("\n") + "\n", "utf8");
        }
      }
    }
  }

  // Tree-shakeable root ESM barrel (`dist/esm/index.js`)
  const barrelLines = [
    `/* @villeui/core v${pkgVersion} — Modular Tree-Shakeable ESM Entrypoint */`,
    `export { ville, qx, TrustedTypes, PartLoader, DataArray, default } from "./kernel.js";`
  ];
  for (const [exportName, dotPath] of Object.entries(NAMED_EXPORT_MAP)) {
    if (!classSet.has(dotPath)) continue;
    const shortName = dotPath.split(".").pop();
    const relMod = "./" + classNameToEsmRel(dotPath);
    if (shortName === exportName) {
      barrelLines.push(`export { ${shortName} } from "${relMod}";`);
    } else {
      barrelLines.push(`export { ${shortName} as ${exportName} } from "${relMod}";`);
    }
  }
  fs.writeFileSync(path.join(esmDir, "index.js"), barrelLines.join("\n") + "\n", "utf8");

  // Machine-readable ESM manifest for `@villeui/core/vite`
  fs.writeFileSync(
    path.join(esmDir, "manifest.json"),
    JSON.stringify({ version: pkgVersion, totalClasses: Object.keys(esmManifest).length, classes: esmManifest }, null, 2) + "\n",
    "utf8"
  );

  // 3. Dedicated Node / Inertia v3 SSR Entry (`dist/ssr.mjs` & `dist/ssr.cjs` & `dist/ssr.d.ts`)
  const ssrEsm = [
    `import { ville, qx, Serializer, Hydrator } from "./index.mjs";`,
    ``,
    `export function renderToString(rootOrFactory, options = {}) {`,
    `  const target = typeof rootOrFactory === "function" ? rootOrFactory() : rootOrFactory;`,
    `  if (!target) return "";`,
    `  if (!Serializer || typeof Serializer.serialize !== "function") {`,
    `    throw new Error("ville.html.Serializer is not available in @villeui/core/ssr.");`,
    `  }`,
    `  return Serializer.serialize(target, options);`,
    `}`,
    ``,
    `export { ville, qx, Serializer, Hydrator };`,
    `export default { ville, qx, Serializer, Hydrator, renderToString };`,
    ``
  ].join("\n");

  const ssrCjs = [
    `const core = require("./index.cjs");`,
    `function renderToString(rootOrFactory, options = {}) {`,
    `  const target = typeof rootOrFactory === "function" ? rootOrFactory() : rootOrFactory;`,
    `  if (!target) return "";`,
    `  if (!core.Serializer || typeof core.Serializer.serialize !== "function") {`,
    `    throw new Error("ville.html.Serializer is not available in @villeui/core/ssr.");`,
    `  }`,
    `  return core.Serializer.serialize(target, options);`,
    `}`,
    `module.exports = {`,
    `  ville: core.ville,`,
    `  qx: core.qx,`,
    `  Serializer: core.Serializer,`,
    `  Hydrator: core.Hydrator,`,
    `  renderToString,`,
    `  default: { ville: core.ville, qx: core.qx, Serializer: core.Serializer, Hydrator: core.Hydrator, renderToString }`,
    `};`,
    ``
  ].join("\n");

  fs.writeFileSync(path.join(distDir, "ssr.mjs"), ssrEsm, "utf8");
  fs.writeFileSync(path.join(distDir, "ssr.cjs"), ssrCjs, "utf8");
  fs.writeFileSync(
    path.join(distDir, "ssr.d.ts"),
    [
      `/// <reference path="./index.d.ts" />`,
      `export declare const ville: any;`,
      `export declare const qx: any;`,
      `export declare const Serializer: any;`,
      `export declare const Hydrator: any;`,
      `export declare function renderToString(rootOrFactory: any, options?: Record<string, any>): string;`,
      ``
    ].join("\n"),
    "utf8"
  );

  // 4. Dedicated NativeScript iOS & Android Entry (`dist/nativescript.{mjs,cjs,d.ts}` — `STRAT-NATIVE-01`)
  const nsEsm = [
    `import * as core from "./index.mjs";`,
    `const { NativeElement } = core;`,
    ``,
    `export function enableNativeScriptMode(nsCoreModule) {`,
    `  if (NativeElement && typeof NativeElement.registerNativeScriptCore === "function") {`,
    `    NativeElement.registerNativeScriptCore(nsCoreModule);`,
    `  }`,
    `  return NativeElement;`,
    `}`,
    ``,
    `export function renderNativeTree(rootOrFactory, options = {}) {`,
    `  if (!NativeElement || typeof NativeElement.renderNativeTree !== "function") {`,
    `    throw new Error("ville.native.Element is not available in @villeui/core/nativescript.");`,
    `  }`,
    `  return NativeElement.renderNativeTree(rootOrFactory, options);`,
    `}`,
    ``,
    `export * from "./index.mjs";`,
    `export default { ...core, enableNativeScriptMode, renderNativeTree };`,
    ``
  ].join("\n");

  const nsCjs = [
    `const core = require("./index.cjs");`,
    `function enableNativeScriptMode(nsCoreModule) {`,
    `  if (core.NativeElement && typeof core.NativeElement.registerNativeScriptCore === "function") {`,
    `    core.NativeElement.registerNativeScriptCore(nsCoreModule);`,
    `  }`,
    `  return core.NativeElement;`,
    `}`,
    `function renderNativeTree(rootOrFactory, options = {}) {`,
    `  if (!core.NativeElement || typeof core.NativeElement.renderNativeTree !== "function") {`,
    `    throw new Error("ville.native.Element is not available in @villeui/core/nativescript.");`,
    `  }`,
    `  return core.NativeElement.renderNativeTree(rootOrFactory, options);`,
    `}`,
    `module.exports = Object.assign({}, core, {`,
    `  enableNativeScriptMode,`,
    `  renderNativeTree,`,
    `  default: Object.assign({}, core, { enableNativeScriptMode, renderNativeTree })`,
    `});`,
    ``
  ].join("\n");

  fs.writeFileSync(path.join(distDir, "nativescript.mjs"), nsEsm, "utf8");
  fs.writeFileSync(path.join(distDir, "nativescript.cjs"), nsCjs, "utf8");
  fs.writeFileSync(
    path.join(distDir, "nativescript.d.ts"),
    [
      `export * from "./index.d.ts";`,
      `export declare const NativeElement: any;`,
      `export declare function enableNativeScriptMode(nsCoreModule?: any): any;`,
      `export declare function renderNativeTree(rootOrFactory: any, options?: Record<string, any>): any;`,
      ``
    ].join("\n"),
    "utf8"
  );

  // 5. Standalone 8-Theme CSS Stylesheets (`dist/villeui.css`, `dist/themes/*.css` & `dist/themes/compat/*.css`)
  const emittedThemes = buildStandaloneThemeCss(cwd, distDir);

  // 6. W3C DTCG Design Tokens Export across all 8 Themes (`dist/tokens/*.tokens.json`)
  const emittedTokens = buildDtcgThemeTokens(cwd, distDir, pkgVersion);

  console.log(
    `✅ [@villeui/core v${pkgVersion}] Built dist/{index,kernel,ssr,nativescript}.{mjs,cjs,d.ts} + Gear 1 minified (${minifiedOk ? "esbuild + sourcemaps" : "unminified"}) + Gear 2 dist/esm/** (${orderedClasses.length} modular Path B classes, 0 qx.* files)`
  );
  console.log(
    `✅ [@villeui/core v${pkgVersion}] Built dist/villeui.css & ${emittedThemes.length} standalone vendor stylesheets (${emittedThemes.join(", ")})`
  );
  console.log(
    `✅ [@villeui/core v${pkgVersion}] Exported ${emittedTokens.length} W3C DTCG token manifests (dist/tokens/*.tokens.json)`
  );
}

if (require.main === module) {
  buildCorePackage();
  runModernWebGuidanceCheck(process.cwd(), { label: "@villeui/core (ville)" });
}

module.exports = { buildCorePackage };
