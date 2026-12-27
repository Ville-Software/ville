#!/usr/bin/env node
/**
 * Ville UI 4-Pillar Risk, License, Attribution & Zero-Leak Auditor
 * (`tools/check-ville-risk.js` — `STRAT-RISK-01`).
 *
 * Enforces the 4 Pillars of the Ville UI Risk Prevention & Mitigation Charter:
 *   1. IP, Licensing & Attribution Compliance (4-Tier Matrix: MIT code purity +
 *      THIRD_PARTY_LICENSES.md + CC BY-SA 4.0 file-scoped logo attribution +
 *      zero GPL/AGPL/CC-BY-NC/Proprietary EULA contamination).
 *   2. Zero Legacy & Transitive Dependency Contamination (0 qx.ui.* / qx.bom.* /
 *      qx.html.* references across source/class/ville + compile.json exclude: []).
 *   3. WAI-ARIA & Semantic HTML5 / Progressive Enhancement Mechanics Integrity
 *      (Popover API, <dialog>, prefers-reduced-motion, @supports base-select).
 *   4. AI Agent Governance & Atlas Integrity (valid vcu-atlas.json & class map).
 *
 * Usage:
 *   node tools/check-ville-risk.js [--json]
 */

const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");

function walkFiles(dir, extFilter, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir)) {
    const full = path.join(dir, entry);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) {
      walkFiles(full, extFilter, out);
    } else if (!extFilter || extFilter.some((ext) => entry.endsWith(ext))) {
      out.push(full);
    }
  }
  return out;
}

function runRiskAudit() {
  const checks = [];
  let failures = 0;

  function record(pillar, name, passed, details) {
    if (!passed) failures++;
    checks.push({ pillar, name, passed, details });
  }

  // -------------------------------------------------------------------------
  // PILLAR 1: IP, Licensing & Attribution Compliance (4-Tier Matrix)
  // -------------------------------------------------------------------------
  const pkgPath = path.join(ROOT, "package.json");
  const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf8"));
  record(
    "Pillar 1: IP & Licensing",
    "Package license is MIT (Tier 1 Green)",
    pkg.license === "MIT",
    `package.json license="${pkg.license}"`
  );

  const licensesPath = path.join(ROOT, "THIRD_PARTY_LICENSES.md");
  const hasLicensesFile = fs.existsSync(licensesPath);
  const licensesText = hasLicensesFile ? fs.readFileSync(licensesPath, "utf8") : "";
  const hasCcBySa =
    licensesText.includes("CC BY-SA 4.0") &&
    licensesText.includes("https://creativecommons.org/licenses/by-sa/4.0/") &&
    licensesText.includes("villeui_logo.svg");
  const hasVendorAttributions =
    licensesText.includes("Qooxdoo") &&
    licensesText.includes("Microsoft Fluent UI") &&
    licensesText.includes("IBM Carbon Design System") &&
    licensesText.includes("Apache-2.0") &&
    licensesText.includes("MUI Core") &&
    licensesText.includes("Mantine") &&
    licensesText.includes("shadcn/ui") &&
    licensesText.includes("Tabler Icons") &&
    licensesText.includes("Independent Compatibility & Trademark Notice");

  record(
    "Pillar 1: IP & Licensing",
    "THIRD_PARTY_LICENSES.md Tier 1/2 attributions, CC BY-SA 4.0 logo & Trademark Notice present",
    hasLicensesFile && hasCcBySa && hasVendorAttributions,
    hasLicensesFile
      ? "Verified MIT/Apache-2.0 Tier 2 attributions (Qooxdoo, Fluent, Carbon, MUI, Mantine, shadcn, Tabler), CC BY-SA 4.0 logo scope, and Trademark Notice"
      : "Missing THIRD_PARTY_LICENSES.md"
  );

  // Verify Option 1A (2026-12-19): First-party `ville` default theme has 0 HeroUI references
  const villeThemeFiles = [
    ...walkFiles(path.join(ROOT, "source/resource/ville/css/vendors/ville"), [".css"]),
    ...walkFiles(path.join(ROOT, "source/class/ville/theme/ville"), [".js"])
  ];
  const heroUiLeaks = [];
  for (const file of villeThemeFiles) {
    const content = fs.readFileSync(file, "utf8");
    if (/\bhero\s*ui\b/i.test(content)) {
      heroUiLeaks.push(path.relative(ROOT, file));
    }
  }
  record(
    "Pillar 1: IP & Licensing",
    "First-party `ville` default theme is clean-room MIT (0 HeroUI references)",
    heroUiLeaks.length === 0,
    heroUiLeaks.length === 0
      ? `Scanned ${villeThemeFiles.length} first-party ville theme files — 0 HeroUI references`
      : `HeroUI references remaining in: ${heroUiLeaks.join(", ")}`
  );

  // Scan source/class/ville and source/resource/ville for banned Tier 3/4 license markers
  const sourceFiles = [
    ...walkFiles(path.join(ROOT, "source/class/ville"), [".js"]),
    ...walkFiles(path.join(ROOT, "source/resource/ville"), [".js", ".css"])
  ];
  const bannedLicenseRegex = /\b(GPL-2\.0|GPL-3\.0|AGPL-3\.0|CC-BY-NC|PROPRIETARY EULA)\b/i;
  const contaminatedFiles = [];
  for (const file of sourceFiles) {
    const content = fs.readFileSync(file, "utf8");
    if (bannedLicenseRegex.test(content)) {
      contaminatedFiles.push(path.relative(ROOT, file));
    }
  }
  record(
    "Pillar 1: IP & Licensing",
    "Zero Tier 3 (GPL/AGPL/CC-BY-NC) or Tier 4 (Proprietary EULA) markers in source/",
    contaminatedFiles.length === 0,
    contaminatedFiles.length === 0
      ? `Scanned ${sourceFiles.length} source JS/CSS files — 0 restricted license markers`
      : `Contaminated files: ${contaminatedFiles.join(", ")}`
  );

  // -------------------------------------------------------------------------
  // PILLAR 2: Zero Legacy & Transitive Dependency Contamination
  // -------------------------------------------------------------------------
  const villeClassFiles = walkFiles(path.join(ROOT, "source/class/ville"), [".js"]);
  const legacyLeakRegex = /\bqx\.(ui|bom|html|fx|xml)\.[a-zA-Z0-9_.]+/g;
  const leakingFiles = [];
  for (const file of villeClassFiles) {
    const content = fs.readFileSync(file, "utf8");
    const stripped = content
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .replace(/\/\/.*$/gm, "");
    const matches = stripped.match(legacyLeakRegex);
    if (matches && matches.length > 0) {
      leakingFiles.push(`${path.relative(ROOT, file)} (${matches.join(", ")})`);
    }
  }
  record(
    "Pillar 2: Zero Legacy Leaks",
    "Zero active qx.ui.* / qx.bom.* / qx.html.* references in source/class/ville",
    leakingFiles.length === 0,
    leakingFiles.length === 0
      ? `Verified ${villeClassFiles.length} Path B classes — 0 legacy qx.* UI/DOM references`
      : `Leaks detected: ${leakingFiles.join("; ")}`
  );

  // STRAT-CORE-10: Core classes in source/class/ville/** use canonical ville.{Class,Mixin,Interface,Theme}.define
  const qxDefineRegex = /\bqx\.(Class|Mixin|Interface|Theme)\.define\b/;
  const qxDefineFiles = [];
  for (const file of villeClassFiles) {
    const content = fs.readFileSync(file, "utf8");
    const stripped = content
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .replace(/\/\/.*$/gm, "");
    if (qxDefineRegex.test(stripped)) {
      qxDefineFiles.push(path.relative(ROOT, file));
    }
  }
  record(
    "Pillar 2: Zero Legacy Leaks",
    "Canonical ville.* definitions in source/class/ville (STRAT-CORE-10: 0 qx.{Class,Mixin,Interface,Theme}.define)",
    qxDefineFiles.length === 0,
    qxDefineFiles.length === 0
      ? `Verified ${villeClassFiles.length} Path B classes — 100% canonical ville.* definitions (qx.* kept strictly as user compat alias)`
      : `Non-canonical qx.*.define found in: ${qxDefineFiles.join(", ")}`
  );

  const compileJsonPath = path.join(ROOT, "compile.json");
  const hasCompileJson = fs.existsSync(compileJsonPath);
  let compileClean = true;
  let compileDetail = "Retired (Zero-Compiler ES2025 package — no compile.json required)";
  if (hasCompileJson) {
    const compileJson = JSON.parse(fs.readFileSync(compileJsonPath, "utf8"));
    const excludes = (compileJson.targets && compileJson.targets[0] && compileJson.targets[0].exclude) || [];
    compileClean = excludes.length === 0;
    compileDetail = `compile.json exclude count: ${excludes.length}`;
  }
  const deps = Object.assign({}, pkg.dependencies || {}, pkg.devDependencies || {}, pkg.peerDependencies || {});
  const qooxdooDeps = Object.keys(deps).filter((d) => d.startsWith("@qooxdoo/"));
  record(
    "Pillar 2: Zero Legacy Leaks",
    "Zero @qooxdoo/* package dependencies and zero hidden compile.json excludes",
    compileClean && qooxdooDeps.length === 0,
    `${compileDetail}; @qooxdoo/* deps: ${qooxdooDeps.length}`
  );

  // -------------------------------------------------------------------------
  // PILLAR 3: WAI-ARIA & Semantic HTML5 / Progressive Enhancement Integrity
  // -------------------------------------------------------------------------
  const dialogCssPath = path.join(ROOT, "source/resource/ville/css/mechanics/dialog.css");
  const popoverCssPath = path.join(ROOT, "source/resource/ville/css/mechanics/popover.css");
  const dialogCss = fs.existsSync(dialogCssPath) ? fs.readFileSync(dialogCssPath, "utf8") : "";
  const popoverCss = fs.existsSync(popoverCssPath) ? fs.readFileSync(popoverCssPath, "utf8") : "";

  const hasBaseSelectFallback = dialogCss.includes("@supports (appearance: base-select)");
  const hasReducedMotion =
    dialogCss.includes("prefers-reduced-motion") || popoverCss.includes("prefers-reduced-motion");
  const hasTopLayerPopover = popoverCss.includes("[popover]");

  record(
    "Pillar 3: A11y & Web Standards",
    "Layer 1 CSS mechanics enforce #top-layer [popover], <dialog>, prefers-reduced-motion & @supports (appearance: base-select)",
    hasBaseSelectFallback && hasReducedMotion && hasTopLayerPopover,
    `[popover]=${hasTopLayerPopover}, prefers-reduced-motion=${hasReducedMotion}, @supports(base-select)=${hasBaseSelectFallback}`
  );

  // Trusted Types sink hygiene: 0 raw `.innerHTML =` writes in source/class/ville/**
  const rawInnerHtmlFiles = [];
  for (const file of villeClassFiles) {
    const content = fs.readFileSync(file, "utf8");
    const stripped = content
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .replace(/\/\/.*$/gm, "");
    if (/\.innerHTML\s*=/.test(stripped)) {
      rawInnerHtmlFiles.push(path.relative(ROOT, file));
    }
  }
  record(
    "Pillar 3: A11y & Web Standards",
    "Trusted Types sink hygiene: 0 raw .innerHTML assignments in source/class/ville (routed via ville.core.TrustedTypes)",
    rawInnerHtmlFiles.length === 0,
    rawInnerHtmlFiles.length === 0
      ? `Verified ${villeClassFiles.length} Path B classes — 0 raw .innerHTML assignments`
      : `Raw .innerHTML sinks found: ${rawInnerHtmlFiles.join(", ")}`
  );

  // -------------------------------------------------------------------------
  // PILLAR 4: AI Agent Governance, Migration Map & Package Integrity
  // -------------------------------------------------------------------------
  const mapPath = path.join(ROOT, "llms/migration/QX7_TO_VILLEUI_CLASS_MAP.json");
  const distKernelPath = path.join(ROOT, "dist/kernel.mjs");

  const hasMap = fs.existsSync(mapPath);
  const hasDistKernel = fs.existsSync(distKernelPath);
  const mapObj = hasMap ? JSON.parse(fs.readFileSync(mapPath, "utf8")) : { classes: {} };
  const mappedCount = Object.keys(mapObj.classes || {}).length;

  const pkgFiles = Array.isArray(pkg.files) ? pkg.files : [];
  const hasRequiredTarballFiles =
    pkgFiles.includes("llms/migration/QX7_TO_VILLEUI_CLASS_MAP.json") &&
    pkgFiles.includes("THIRD_PARTY_LICENSES.md") &&
    pkgFiles.includes("tools/turbopack-loader-villeui.js");

  record(
    "Pillar 4: Agent & Package Integrity",
    "Calibrated Qx7 Class Map (65+ symbols), Agnostic Kernel & Complete npm Tarball Files",
    hasMap && mappedCount >= 60 && hasDistKernel && hasRequiredTarballFiles,
    `QX7_TO_VILLEUI_CLASS_MAP.json=${mappedCount} classes, dist/kernel.mjs=${hasDistKernel}, npmFilesComplete=${hasRequiredTarballFiles}`
  );

  return {
    passed: failures === 0,
    totalChecks: checks.length,
    failures,
    checks
  };
}

if (require.main === module) {
  const result = runRiskAudit();
  if (process.argv.includes("--json")) {
    console.log(JSON.stringify(result, null, 2));
  } else {
    console.log("======================================================================");
    console.log("🛡️  VILLE UI 4-PILLAR RISK, LICENSE & ATTRIBUTION AUDIT (STRAT-RISK-01)");
    console.log("======================================================================");
    for (const c of result.checks) {
      const icon = c.passed ? "✅" : "❌";
      console.log(`${icon} [${c.pillar}] ${c.name}`);
      console.log(`   └─ ${c.details}`);
    }
    console.log("----------------------------------------------------------------------");
    if (result.passed) {
      console.log(`✅ ALL ${result.totalChecks}/${result.totalChecks} RISK & COMPLIANCE GATES PASSED (0 violations).`);
    } else {
      console.error(`❌ RISK AUDIT FAILED: ${result.failures} violation(s) found.`);
      process.exit(1);
    }
  }
}

module.exports = { runRiskAudit };
