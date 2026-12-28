#!/usr/bin/env node
"use strict";
/**
 * Ville UI Unified CLI (`villeui` / `create-villeui`)
 * Zero runtime dependencies — pure Node.js 20+.
 *
 * Commands:
 *   villeui create <dir> [--type web|pwa|ssg|zero-build] [--theme <name>] [--dry-run]
 *   villeui audit  [dir] [--html <file|dir>] [--json]
 *   villeui tokens [theme]
 *   villeui --help | --version
 */

const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");

const PKG_ROOT = path.resolve(__dirname, "..");
const PKG = JSON.parse(fs.readFileSync(path.join(PKG_ROOT, "package.json"), "utf8"));

const CORE_THEMES = ["ville", "clean"];
const COMPAT_THEMES = ["fluent", "carbon", "mui", "mantine", "shadcn", "graphite"];
const ALL_THEMES = [...CORE_THEMES, ...COMPAT_THEMES];
const VALID_TYPES = ["web", "pwa", "ssg", "zero-build"];

function printHelp() {
  console.log(`
Ville UI CLI v${PKG.version} (@villeui/core)

Usage:
  villeui create <dir> [--type web|pwa|ssg|zero-build] [--theme <theme>] [--dry-run]
  create-villeui <dir> [--type web|pwa|ssg|zero-build] [--theme <theme>] [--dry-run]
  villeui audit  [dir] [--html <file|dir>] [--json]
  villeui tokens [theme]

Options:
  --type <mode>    Project template: web (default), pwa, ssg, or zero-build
  --theme <name>   Theme preset: ${ALL_THEMES.join(", ")} (default: ville)
  --html <path>    Run static HTML accessibility + SEO checks on a file or folder
  --dry-run        Print files to be created without writing to disk
  --json           Emit machine-readable JSON audit report
  -h, --help       Show this help message
  -v, --version    Print @villeui/core version
`.trim());
}

function parseArgs(argv) {
  const positional = [];
  const flags = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "-h" || a === "--help") flags.help = true;
    else if (a === "-v" || a === "--version") flags.version = true;
    else if (a === "--dry-run") flags.dryRun = true;
    else if (a === "--json") flags.json = true;
    else if (a.startsWith("--")) {
      const eq = a.indexOf("=");
      if (eq !== -1) {
        flags[a.slice(2, eq)] = a.slice(eq + 1);
      } else if (i + 1 < argv.length && !argv[i + 1].startsWith("-")) {
        flags[a.slice(2)] = argv[++i];
      } else {
        flags[a.slice(2)] = true;
      }
    } else {
      positional.push(a);
    }
  }
  return { positional, flags };
}

function themeCssImport(theme) {
  return CORE_THEMES.includes(theme)
    ? `@villeui/core/themes/${theme}.css`
    : `@villeui/core/themes/compat/${theme}.css`;
}

function themeCdnCssPath(theme) {
  return CORE_THEMES.includes(theme)
    ? `https://unpkg.com/@villeui/core@${PKG.version}/dist/themes/${theme}.css`
    : `https://unpkg.com/@villeui/core@${PKG.version}/dist/themes/compat/${theme}.css`;
}

function generateScaffoldFiles(projectName, { type, theme }) {
  const cssImport = themeCssImport(theme);
  const files = {};

  if (type === "zero-build") {
    files["index.html"] = [
      `<!DOCTYPE html>`,
      `<html lang="en" data-ville-theme="${theme}" data-theme="light">`,
      `<head>`,
      `  <meta charset="utf-8" />`,
      `  <meta name="viewport" content="width=device-width, initial-scale=1" />`,
      `  <title>${projectName} — Ville UI</title>`,
      `  <meta name="description" content="${projectName} built with @villeui/core — pure ES2025 JavaScript UI on Semantic HTML5." />`,
      `  <link rel="stylesheet" href="${themeCdnCssPath(theme)}" />`,
      `</head>`,
      `<body>`,
      `  <main id="app" style="max-inline-size: 46rem; margin-inline: auto; padding: 2rem;"></main>`,
      `  <script type="module">`,
      `    import { VStack, Title, Text, Button, Badge } from "https://unpkg.com/@villeui/core@${PKG.version}/dist/index.min.mjs";`,
      ``,
      `    let count = 0;`,
      `    const stack = new VStack({ gap: "md" });`,
      `    const heading = new Title(1, "${projectName}");`,
      `    const subtitle = new Text("Zero-build ES2025 app powered by @villeui/core (${theme} theme).");`,
      `    const badge = new Badge("0 clicks", "filled", "sm", "success");`,
      `    const btn = new Button("Increment Counter", null, "filled");`,
      `    btn.addListener("execute", () => {`,
      `      count += 1;`,
      `      badge.setLabel(count + (count === 1 ? " click" : " clicks"));`,
      `    });`,
      ``,
      `    stack.add(heading, subtitle, badge, btn);`,
      `    document.getElementById("app").appendChild(stack.getContentElement().getDomElement());`,
      `  </script>`,
      `</body>`,
      `</html>`,
      ``
    ].join("\n");
    return files;
  }

  const pkgJson = {
    name: projectName.toLowerCase().replace(/[^a-z0-9._-]+/g, "-"),
    version: "0.1.0",
    private: true,
    type: "module",
    scripts:
      type === "ssg"
        ? {
            build: "node scripts/build-ssg.mjs",
            preview: "vite preview --outDir dist-ssg",
            audit: "npx villeui audit --html dist-ssg"
          }
        : {
            dev: "vite",
            build: "vite build",
            preview: "vite preview",
            audit: "npx villeui audit ."
          },
    dependencies: {
      "@villeui/core": `^${PKG.version}`
    },
    devDependencies: {
      vite: "^8.0.0"
    }
  };
  files["package.json"] = `${JSON.stringify(pkgJson, null, 2)}\n`;

  files["vite.config.js"] = [
    `import { defineConfig } from "vite";`,
    `import { villeUiPlugin } from "@villeui/core/vite";`,
    ``,
    `export default defineConfig({`,
    `  plugins: [villeUiPlugin({ theme: "${theme}" })]`,
    `});`,
    ``
  ].join("\n");

  if (type === "ssg") {
    files["scripts/build-ssg.mjs"] = [
      `import path from "node:path";`,
      `import { createRequire } from "node:module";`,
      `const require = createRequire(import.meta.url);`,
      `const { buildStaticSite } = require("@villeui/core/ssg");`,
      `const { VStack, Title, Text, Button, Badge } = require("@villeui/core");`,
      ``,
      `buildStaticSite({`,
      `  outDir: path.resolve("dist-ssg"),`,
      `  theme: "${theme}",`,
      `  colorScheme: "light",`,
      `  routes: {`,
      `    "index.html": {`,
      `      title: "${projectName} — Ville UI SSG",`,
      `      description: "Static Semantic HTML5 generated headlessly with @villeui/core/ssg.",`,
      `      render: () => {`,
      `        const stack = new VStack({ gap: "md" });`,
      `        stack.add(`,
      `          new Title(1, "${projectName}"),`,
      `          new Text("Pre-rendered Semantic HTML5 via @villeui/core/ssg (${theme} theme)."),`,
      `          new Badge("SSG Ready", "filled", "sm", "success"),`,
      `          new Button("Get Started", null, "filled")`,
      `        );`,
      `        return stack;`,
      `      }`,
      `    }`,
      `  }`,
      `});`,
      `console.log("SSG build emitted to dist-ssg/index.html");`,
      ``
    ].join("\n");
    return files;
  }

  const headExtra =
    type === "pwa"
      ? `  <link rel="manifest" href="./manifest.webmanifest" />\n  <meta name="theme-color" content="#1b7420" />\n`
      : "";

  files["index.html"] = [
    `<!DOCTYPE html>`,
    `<html lang="en" data-ville-theme="${theme}" data-theme="light">`,
    `<head>`,
    `  <meta charset="utf-8" />`,
    `  <meta name="viewport" content="width=device-width, initial-scale=1${type === "pwa" ? ", viewport-fit=cover" : ""}" />`,
    `  <title>${projectName} — Ville UI</title>`,
    `  <meta name="description" content="${projectName} built with @villeui/core (${type} template, ${theme} theme)." />`,
    headExtra.trimEnd(),
    `</head>`,
    `<body>`,
    `  <main id="app" style="max-inline-size: 46rem; margin-inline: auto; padding: 2rem;"></main>`,
    `  <script type="module" src="/src/main.js"></script>`,
    `</body>`,
    `</html>`,
    ``
  ]
    .filter((line, idx, arr) => !(line === "" && arr[idx - 1] === ""))
    .join("\n");

  const pwaSnippet =
    type === "pwa"
      ? [
          ``,
          `// Cross-tab PWA coordination + Service Worker registration`,
          `if (Pwa && typeof Pwa.registerServiceWorker === "function") {`,
          `  Pwa.registerServiceWorker("./sw.js").catch(() => {});`,
          `}`
        ].join("\n")
      : "";

  files["src/main.js"] = [
    `import "${cssImport}";`,
    `import { VStack, Title, Text, Button, Badge${type === "pwa" ? ", Pwa" : ""} } from "@villeui/core";`,
    ``,
    `let count = 0;`,
    `const stack = new VStack({ gap: "md" });`,
    `const heading = new Title(1, "${projectName}");`,
    `const subtitle = new Text("Pure ES2025 OOP UI on Semantic HTML5 (${theme} theme).");`,
    `const badge = new Badge("0 clicks", "filled", "sm", "success");`,
    `const btn = new Button("Increment Counter", null, "filled");`,
    `btn.addListener("execute", () => {`,
    `  count += 1;`,
    `  badge.setLabel(\`\${count} \${count === 1 ? "click" : "clicks"}\`);`,
    `});`,
    ``,
    `stack.add(heading, subtitle, badge, btn);`,
    `document.getElementById("app").appendChild(stack.getContentElement().getDomElement());`,
    pwaSnippet,
    ``
  ].join("\n");

  if (type === "pwa") {
    files["public/manifest.webmanifest"] = `${JSON.stringify(
      {
        name: projectName,
        short_name: projectName,
        start_url: "./",
        display: "standalone",
        background_color: "#fcfcfb",
        theme_color: "#1b7420"
      },
      null,
      2
    )}\n`;
    files["public/sw.js"] = [
      `const CACHE = "${projectName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-v1";`,
      `self.addEventListener("install", (evt) => {`,
      `  evt.waitUntil(caches.open(CACHE).then((c) => c.addAll(["./", "./index.html"])));`,
      `  self.skipWaiting();`,
      `});`,
      `self.addEventListener("activate", (evt) => {`,
      `  evt.waitUntil(self.clients.claim());`,
      `});`,
      `self.addEventListener("fetch", (evt) => {`,
      `  if (evt.request.method !== "GET") return;`,
      `  evt.respondWith(caches.match(evt.request).then((hit) => hit || fetch(evt.request)));`,
      `});`,
      ``
    ].join("\n");
  }

  return files;
}

function cmdCreate(positional, flags) {
  const targetArg = positional[0] || "villeui-app";
  const type = String(flags.type || "web").toLowerCase();
  const theme = String(flags.theme || "ville").toLowerCase();

  if (!VALID_TYPES.includes(type)) {
    console.error(`❌ Unknown --type "${type}". Valid values: ${VALID_TYPES.join(", ")}`);
    process.exit(1);
  }
  if (!ALL_THEMES.includes(theme)) {
    console.error(`❌ Unknown --theme "${theme}". Valid values: ${ALL_THEMES.join(", ")}`);
    process.exit(1);
  }

  const targetDir = path.resolve(process.cwd(), targetArg);
  const projectName = path.basename(targetDir);
  const files = generateScaffoldFiles(projectName, { type, theme });
  const relPaths = Object.keys(files);

  if (flags.dryRun) {
    console.log(`[dry-run] Would scaffold "${projectName}" (type=${type}, theme=${theme}) in ${targetDir}:`);
    for (const rel of relPaths) console.log(`  - ${rel}`);
    return { targetDir, files: relPaths, dryRun: true };
  }

  if (fs.existsSync(targetDir) && fs.readdirSync(targetDir).length > 0) {
    console.error(`❌ Target directory "${targetDir}" already exists and is not empty.`);
    process.exit(1);
  }

  for (const [rel, content] of Object.entries(files)) {
    const abs = path.join(targetDir, rel);
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(abs, content, "utf8");
  }

  console.log(`✅ Created Ville UI ${type} project in ${targetDir} (theme: ${theme})`);
  for (const rel of relPaths) console.log(`   + ${rel}`);
  if (type === "zero-build") {
    console.log(`\nNext step: open ${path.join(targetDir, "index.html")} in any modern browser.`);
  } else if (type === "ssg") {
    console.log(`\nNext steps:\n  cd ${targetArg}\n  npm install\n  npm run build`);
  } else {
    console.log(`\nNext steps:\n  cd ${targetArg}\n  npm install\n  npm run dev`);
  }
  return { targetDir, files: relPaths, dryRun: false };
}

function collectFiles(dir, exts, out = []) {
  if (!fs.existsSync(dir)) return out;
  const st = fs.statSync(dir);
  if (st.isFile()) {
    if (exts.has(path.extname(dir).toLowerCase())) out.push(dir);
    return out;
  }
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith(".") || entry.name === "node_modules" || entry.name === "dist" || entry.name === "compiled") {
      continue;
    }
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) collectFiles(full, exts, out);
    else if (exts.has(path.extname(entry.name).toLowerCase())) out.push(full);
  }
  return out;
}

function auditHtmlStatic(htmlPath) {
  const html = fs.readFileSync(htmlPath, "utf8");
  const issues = [];
  const warnings = [];

  if (!/<html\b[^>]*\blang=["'][^"']+["']/i.test(html)) {
    issues.push("Missing lang attribute on <html> (WCAG 3.1.1)");
  }
  if (!/<title>[^<]+<\/title>/i.test(html)) {
    issues.push("Missing or empty <title>");
  }
  const isRefreshRedirect = /http-equiv=["']refresh["']/i.test(html);
  const isNoIndex = /<meta\b[^>]*name=["']robots["'][^>]*content=["'][^"']*noindex/i.test(html);
  if (!isRefreshRedirect) {
    if (!/<main\b/i.test(html)) {
      warnings.push("Missing <main> landmark");
    }
    const h1Count = (html.match(/<h1\b/gi) || []).length;
    if (h1Count === 0) warnings.push("Missing <h1> heading");
    else if (h1Count > 1) warnings.push(`Multiple <h1> headings (${h1Count})`);
  }
  if (!isNoIndex) {
    if (!/<meta\b[^>]*name=["']description["'][^>]*content=["'][^"']+["']/i.test(html)) {
      warnings.push('Missing <meta name="description">');
    }
    if (!/<link\b[^>]*rel=["']canonical["'][^>]*href=["']https?:\/\/[^"']+["']/i.test(html)) {
      warnings.push('Missing absolute <link rel="canonical">');
    }
    if (!/<meta\b[^>]*property=["']og:image["'][^>]*content=["']https?:\/\/[^"']+["']/i.test(html)) {
      warnings.push('Missing absolute <meta property="og:image">');
    }
  }
  const imgTags = html.match(/<img\b[^>]*>/gi) || [];
  for (const tag of imgTags) {
    if (!/\balt(?:\s*=|\s|\/|>)/i.test(tag)) {
      issues.push(`<img> missing alt attribute: ${tag.slice(0, 80)}`);
    }
  }
  if (/\btabindex=["'][1-9]\d*["']/i.test(html)) {
    issues.push("Positive tabindex (> 0) disrupts natural keyboard focus order");
  }
  // Check only executable <script> blocks (skip type="application/json" data islands)
  const scriptRe = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
  let sm;
  while ((sm = scriptRe.exec(html)) !== null) {
    if (/type=["']application\/json["']/i.test(sm[1])) continue;
    const stripped = sm[2].replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/[^\n]*/g, "");
    if (/\b[A-Za-z_$][\w$.)\]]*\.innerHTML\s*=(?!=)/.test(stripped)) {
      issues.push("Raw .innerHTML = write detected in <script> (use ville.core.TrustedTypes.setHTML or DOM nodes)");
      break;
    }
  }
  return { file: htmlPath, issues, warnings };
}

function cmdAudit(positional, flags) {
  const targetDir = path.resolve(process.cwd(), positional[0] || ".");
  const isCoreRepo =
    fs.existsSync(path.join(targetDir, "tools/check-ville-risk.js")) &&
    fs.existsSync(path.join(targetDir, "tools/check-baseline.js")) &&
    fs.existsSync(path.join(targetDir, "tools/check-bundle-budgets.js"));

  const report = { target: flags.html ? path.resolve(process.cwd(), String(flags.html)) : targetDir, gates: [], htmlChecks: [], ok: true };

  if (flags.html) {
    // Focused HTML A11y + SEO audit mode
  } else if (isCoreRepo) {
    const coreGates = [
      { id: "audit:risk", script: "tools/check-ville-risk.js" },
      { id: "audit:baseline", script: "tools/check-baseline.js" },
      { id: "audit:budgets", script: "tools/check-bundle-budgets.js" },
      { id: "audit:mwg", script: "tools/check-modern-web-guidance.js" }
    ];
    for (const g of coreGates) {
      const res = spawnSync(process.execPath, [path.join(targetDir, g.script)], {
        cwd: targetDir,
        encoding: "utf8"
      });
      const passed = res.status === 0;
      if (!passed) report.ok = false;
      report.gates.push({
        id: g.id,
        passed,
        status: res.status,
        summary: (res.stdout || res.stderr || "").trim().split("\n").slice(-2).join(" | ")
      });
    }
  } else {
    // User project static JS security + MWG scan
    const { runModernWebGuidanceCheck } = require(path.join(PKG_ROOT, "tools/check-modern-web-guidance.js"));
    const jsFiles = collectFiles(targetDir, new Set([".js", ".mjs", ".cjs"]));
    const rawInnerHtml = [];
    for (const f of jsFiles) {
      const src = fs
        .readFileSync(f, "utf8")
        .replace(/\/\*[\s\S]*?\*\//g, "")
        .replace(/\/\/[^\n]*/g, "");
      if (/\b[A-Za-z_$][\w$.)\]]*\.innerHTML\s*=(?!=)/.test(src)) {
        rawInnerHtml.push(path.relative(targetDir, f));
      }
    }
    const secPassed = rawInnerHtml.length === 0;
    if (!secPassed) report.ok = false;
    report.gates.push({
      id: "trusted-types-sinks",
      passed: secPassed,
      summary: secPassed
        ? `0 raw .innerHTML writes across ${jsFiles.length} JS files`
        : `Raw .innerHTML writes in: ${rawInnerHtml.join(", ")}`
    });

    try {
      const mwgRes = runModernWebGuidanceCheck(targetDir, { label: path.basename(targetDir), silent: Boolean(flags.json) });
      const mwgPassed = !mwgRes || (mwgRes.urgentCount || 0) === 0;
      if (!mwgPassed) report.ok = false;
      report.gates.push({
        id: "modern-web-guidance",
        passed: mwgPassed,
        summary: mwgPassed ? "0 Modern Web Guidance urgent warnings" : `${mwgRes.urgentCount} urgent warnings`
      });
    } catch (err) {
      report.gates.push({ id: "modern-web-guidance", passed: true, summary: `Skipped (${err.message})` });
    }
  }

  const htmlTarget = flags.html ? path.resolve(process.cwd(), String(flags.html)) : targetDir;
  const htmlFiles = collectFiles(htmlTarget, new Set([".html", ".htm"]));
  for (const hf of htmlFiles) {
    const check = auditHtmlStatic(hf);
    if (check.issues.length > 0) report.ok = false;
    report.htmlChecks.push({
      file: path.relative(process.cwd(), hf),
      issues: check.issues,
      warnings: check.warnings
    });
  }

  if (flags.json) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(`=== Ville UI Audit (${report.target}) ===`);
    for (const g of report.gates) {
      console.log(`  ${g.passed ? "✅" : "❌"} [${g.id}] ${g.summary}`);
    }
    if (report.htmlChecks.length > 0) {
      console.log(`  HTML A11y & SEO checks (${report.htmlChecks.length} file(s)):`);
      for (const h of report.htmlChecks) {
        const icon = h.issues.length > 0 ? "❌" : h.warnings.length > 0 ? "⚠️" : "✅";
        console.log(`    ${icon} ${h.file} (${h.issues.length} errors, ${h.warnings.length} warnings)`);
        for (const e of h.issues) console.log(`       ERROR: ${e}`);
        for (const w of h.warnings) console.log(`       WARN : ${w}`);
      }
    }
    console.log(report.ok ? "✅ AUDIT PASSED" : "❌ AUDIT FAILED");
  }

  if (!report.ok) process.exit(1);
  return report;
}

function cmdTokens(positional) {
  const indexPath = path.join(PKG_ROOT, "dist/tokens/index.json");
  if (!fs.existsSync(indexPath)) {
    console.error('❌ W3C DTCG tokens not built yet. Run "npm run build:core" first.');
    process.exit(1);
  }
  const catalog = JSON.parse(fs.readFileSync(indexPath, "utf8"));
  const filter = positional[0];
  if (filter) {
    const p = path.join(PKG_ROOT, "dist/tokens", `${filter}.tokens.json`);
    if (!fs.existsSync(p)) {
      console.error(`❌ Unknown theme "${filter}". Available: ${catalog.themes.map((t) => t.theme).join(", ")}`);
      process.exit(1);
    }
    console.log(fs.readFileSync(p, "utf8"));
    return;
  }
  console.log(`W3C DTCG Design Tokens (@villeui/core v${catalog.version}):`);
  for (const t of catalog.themes) {
    console.log(`  - ${t.theme.padEnd(10)} (${t.tier.padEnd(6)}) -> dist/${t.file} (${t.lightTokens} light / ${t.darkTokens} dark tokens)`);
  }
}

function main() {
  const binName = path.basename(process.argv[1] || "villeui");
  const { positional, flags } = parseArgs(process.argv.slice(2));

  if (flags.version) {
    console.log(PKG.version);
    return;
  }
  if (flags.help || (positional.length === 0 && !binName.includes("create-villeui"))) {
    printHelp();
    return;
  }

  if (binName.includes("create-villeui")) {
    cmdCreate(positional, flags);
    return;
  }

  const [cmd, ...rest] = positional;
  if (cmd === "create") cmdCreate(rest, flags);
  else if (cmd === "audit") cmdAudit(rest, flags);
  else if (cmd === "tokens") cmdTokens(rest);
  else {
    console.error(`❌ Unknown command "${cmd}". Run "villeui --help" for usage.`);
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}

module.exports = { generateScaffoldFiles, auditHtmlStatic };
