#!/usr/bin/env node
"use strict";
/**
 * Ville UI Web Platform Baseline & Exception Auditor (`tools/check-baseline.js`).
 *
 * Uses the local W3C WebDX `web-features` dataset (offline, zero HTTP calls) to:
 *   1. Verify every adopted feature in `tools/baseline-features.json` stays within
 *      Ville UI's target Baseline ceiling (Baseline <= targetBaselineYear).
 *   2. Verify every approved exception (Baseline > targetBaselineYear or Limited
 *      Availability) has its documented runtime/CSS fallback guard still intact in source/.
 *   3. Compute the exact minimum browser support floor for @villeui/core.
 *   4. Surface promotion alerts when watchlist or exception features reach Baseline.
 *
 * Usage:
 *   node tools/check-baseline.js [--json] [--markdown]
 */

const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const MANIFEST_PATH = path.join(__dirname, "baseline-features.json");

const CORE_BROWSERS = [
  { key: "chrome", label: "Chrome" },
  { key: "edge", label: "Edge" },
  { key: "firefox", label: "Firefox" },
  { key: "safari", label: "Safari" },
  { key: "chrome_android", label: "Chrome Android" },
  { key: "firefox_android", label: "Firefox Android" },
  { key: "safari_ios", label: "Safari iOS" }
];

function loadWebFeatures() {
  try {
    const dataPath = require.resolve("web-features/data.json");
    const pkgPath = path.join(path.dirname(dataPath), "package.json");
    const pkg = fs.existsSync(pkgPath) ? JSON.parse(fs.readFileSync(pkgPath, "utf8")) : {};
    const data = JSON.parse(fs.readFileSync(dataPath, "utf8"));
    return {
      version: pkg.version || "unknown",
      license: pkg.license || "Apache-2.0",
      features: data.features || {}
    };
  } catch (err) {
    console.error("❌ Could not load `web-features`. Run `npm install` first.");
    console.error("   " + err.message);
    process.exit(1);
  }
}

function parseVersion(ver) {
  if (!ver) return [];
  const cleaned = String(ver).replace(/^≤/, "");
  return cleaned.split(".").map((n) => Number.parseInt(n, 10) || 0);
}

function compareVersions(a, b) {
  const pa = parseVersion(a);
  const pb = parseVersion(b);
  const len = Math.max(pa.length, pb.length);
  for (let i = 0; i < len; i++) {
    const da = pa[i] || 0;
    const db = pb[i] || 0;
    if (da !== db) return da - db;
  }
  return 0;
}

function formatStatus(status) {
  if (!status) return "Unknown";
  if (status.baseline === "high") {
    return `Baseline Widely (${status.baseline_high_date || status.baseline_low_date || "high"})`;
  }
  if (status.baseline === "low") {
    return `Baseline Newly (${status.baseline_low_date || "low"})`;
  }
  return "Limited Availability";
}

function extractYear(dateStr) {
  if (!dateStr || typeof dateStr !== "string") return null;
  const m = dateStr.match(/^(\d{4})/);
  return m ? Number.parseInt(m[1], 10) : null;
}

function checkWithinTarget(status, targetYear) {
  if (!status || !status.baseline) return false;
  if (status.baseline === "high") return true;
  if (status.baseline === "low") {
    const yr = extractYear(status.baseline_low_date);
    return yr !== null && yr <= targetYear;
  }
  return false;
}

function runBaselineAudit() {
  const wf = loadWebFeatures();
  const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, "utf8"));
  const targetYear = manifest.targetBaselineYear || 2025;

  const violations = [];
  const promotions = [];
  const adoptedResults = [];
  const exceptionResults = [];
  const watchlistResults = [];

  // Browser support floor across all adopted (non-exception) core features
  const floor = {};
  for (const b of CORE_BROWSERS) {
    floor[b.key] = { version: null, featureId: null };
  }

  // 1. Audit adopted core features
  for (const entry of manifest.adopted || []) {
    const feat = wf.features[entry.id];
    if (!feat) {
      violations.push({
        type: "unknown-feature",
        id: entry.id,
        message: `Adopted feature "${entry.id}" does not exist in web-features@${wf.version}`
      });
      continue;
    }

    const st = feat.status || {};
    const ok = checkWithinTarget(st, targetYear);
    if (!ok) {
      violations.push({
        type: "exceeds-baseline-ceiling",
        id: entry.id,
        name: feat.name,
        status: formatStatus(st),
        message: `Adopted feature "${entry.id}" (${feat.name}) is ${formatStatus(st)}, exceeding Baseline <= ${targetYear}. Move to approvedExceptions with a verified fallback or remove.`
      });
    }

    const support = st.support || {};
    for (const b of CORE_BROWSERS) {
      const v = support[b.key];
      if (v && (!floor[b.key].version || compareVersions(v, floor[b.key].version) > 0)) {
        floor[b.key] = { version: v, featureId: entry.id };
      }
    }

    adoptedResults.push({
      id: entry.id,
      name: feat.name,
      category: entry.category,
      usage: entry.usage,
      baseline: st.baseline,
      baselineLowDate: st.baseline_low_date || null,
      baselineHighDate: st.baseline_high_date || null,
      statusLabel: formatStatus(st),
      withinCeiling: ok,
      support
    });
  }

  // 2. Audit approved exceptions + verify fallback guards in actual source code
  for (const exc of manifest.approvedExceptions || []) {
    const feat = wf.features[exc.id];
    if (!feat) {
      violations.push({
        type: "unknown-feature",
        id: exc.id,
        message: `Approved exception "${exc.id}" does not exist in web-features@${wf.version}`
      });
      continue;
    }

    const st = feat.status || {};
    const alreadyInTarget = checkWithinTarget(st, targetYear);
    if (alreadyInTarget) {
      promotions.push({
        bucket: "approvedExceptions",
        id: exc.id,
        name: feat.name,
        statusLabel: formatStatus(st),
        note: `Now within Baseline <= ${targetYear}; eligible to graduate into adopted.`
      });
    } else if (st.baseline === "low" || st.baseline === "high") {
      promotions.push({
        bucket: "approvedExceptions",
        id: exc.id,
        name: feat.name,
        statusLabel: formatStatus(st),
        note: `Reached ${formatStatus(st)} (cross-browser, above ${targetYear} ceiling; keep fallback until target year advances).`
      });
    }

    let guardOk = true;
    let guardDetail = "No automated guardCheck configured";
    if (exc.guardCheck && exc.guardCheck.file && exc.guardCheck.pattern) {
      const fullPath = path.join(ROOT, exc.guardCheck.file);
      if (!fs.existsSync(fullPath)) {
        guardOk = false;
        guardDetail = `Guard file missing: ${exc.guardCheck.file}`;
      } else {
        const src = fs.readFileSync(fullPath, "utf8");
        const re = new RegExp(exc.guardCheck.pattern);
        guardOk = re.test(src);
        guardDetail = guardOk
          ? `Verified /${exc.guardCheck.pattern}/ in ${exc.guardCheck.file}`
          : `Guard pattern /${exc.guardCheck.pattern}/ NOT found in ${exc.guardCheck.file}`;
      }
      if (!guardOk) {
        violations.push({
          type: "missing-fallback-guard",
          id: exc.id,
          message: `Approved exception "${exc.id}" (${exc.policyId}) failed guardCheck: ${guardDetail}`
        });
      }
    }

    exceptionResults.push({
      id: exc.id,
      name: feat.name,
      policyId: exc.policyId,
      baseline: st.baseline,
      baselineLowDate: st.baseline_low_date || null,
      statusLabel: formatStatus(st),
      guardOk,
      guardDetail,
      fallback: exc.fallback,
      support: st.support || {}
    });
  }

  // 3. Report watchlist (future-release candidates — informational, never fails CI)
  for (const item of manifest.watchlist || []) {
    const feat = wf.features[item.id];
    if (!feat) {
      violations.push({
        type: "unknown-feature",
        id: item.id,
        message: `Watchlist feature "${item.id}" does not exist in web-features@${wf.version}`
      });
      continue;
    }

    const st = feat.status || {};
    if (st.baseline === "low" || st.baseline === "high") {
      promotions.push({
        bucket: "watchlist",
        id: item.id,
        name: feat.name,
        statusLabel: formatStatus(st),
        note: `Promoted to ${formatStatus(st)} — candidate for adoption or guarded exception.`
      });
    }

    watchlistResults.push({
      id: item.id,
      name: feat.name,
      usage: item.usage,
      baseline: st.baseline,
      baselineLowDate: st.baseline_low_date || null,
      statusLabel: formatStatus(st),
      support: st.support || {}
    });
  }

  const widelyCount = adoptedResults.filter((r) => r.baseline === "high").length;
  const newlyCount = adoptedResults.filter((r) => r.baseline === "low").length;

  return {
    passed: violations.length === 0,
    webFeaturesVersion: wf.version,
    webFeaturesLicense: wf.license,
    targetBaselineYear: targetYear,
    summary: {
      adoptedTotal: adoptedResults.length,
      adoptedWidely: widelyCount,
      adoptedNewly: newlyCount,
      approvedExceptionsTotal: exceptionResults.length,
      watchlistTotal: watchlistResults.length,
      violations: violations.length,
      promotions: promotions.length
    },
    browserFloor: floor,
    adopted: adoptedResults,
    approvedExceptions: exceptionResults,
    watchlist: watchlistResults,
    promotions,
    violations
  };
}

function renderMarkdown(report) {
  const lines = [];
  lines.push(`# @villeui/core — Web Platform Baseline Report`);
  lines.push("");
  lines.push(`- **Data Source:** W3C WebDX \`web-features@${report.webFeaturesVersion}\` (${report.webFeaturesLicense}, offline devDependency)`);
  lines.push(`- **Target Ceiling:** Baseline <= ${report.targetBaselineYear}`);
  lines.push(`- **Core Adopted Features:** ${report.summary.adoptedTotal} (${report.summary.adoptedWidely} Widely Available, ${report.summary.adoptedNewly} Newly Available <= ${report.targetBaselineYear})`);
  lines.push(`- **Approved Exceptions (Guarded):** ${report.summary.approvedExceptionsTotal}`);
  lines.push("");
  lines.push("## Minimum Browser Support Floor (Adopted Core)");
  lines.push("");
  lines.push("| Browser | Min Version | Constraining Feature |");
  lines.push("| :--- | :--- | :--- |");
  for (const b of CORE_BROWSERS) {
    const f = report.browserFloor[b.key];
    lines.push(`| ${b.label} | ${f.version || "n/a"} | \`${f.featureId || "n/a"}\` |`);
  }
  lines.push("");
  lines.push("## Approved Exceptions (With Verified Fallbacks)");
  lines.push("");
  lines.push("| Feature | Policy | Status | Guard Check |");
  lines.push("| :--- | :--- | :--- | :--- |");
  for (const exc of report.approvedExceptions) {
    lines.push(`| \`${exc.id}\` (${exc.name}) | \`${exc.policyId}\` | ${exc.statusLabel} | ${exc.guardOk ? "PASS" : "FAIL"} |`);
  }
  lines.push("");
  lines.push("## Future-Release Watchlist");
  lines.push("");
  lines.push("| Feature | Live Status | Intended Use |");
  lines.push("| :--- | :--- | :--- |");
  for (const w of report.watchlist) {
    lines.push(`| \`${w.id}\` (${w.name}) | ${w.statusLabel} | ${w.usage} |`);
  }
  return lines.join("\n");
}

if (require.main === module) {
  const report = runBaselineAudit();
  if (process.argv.includes("--json")) {
    console.log(JSON.stringify(report, null, 2));
  } else if (process.argv.includes("--markdown")) {
    console.log(renderMarkdown(report));
  } else {
    const hr = "=".repeat(72);
    const sep = "-".repeat(72);
    console.log(hr);
    console.log(`🌐 VILLE UI BASELINE & WEB PLATFORM AUDIT (web-features@${report.webFeaturesVersion})`);
    console.log(hr);
    console.log(
      `✅ Adopted Core (Baseline <= ${report.targetBaselineYear}): ${report.summary.adoptedTotal} features ` +
      `(${report.summary.adoptedWidely} Widely Available, ${report.summary.adoptedNewly} Newly Available)`
    );

    console.log("\n🛡️  Approved Exceptions (Guarded Fallbacks):");
    for (const exc of report.approvedExceptions) {
      const icon = exc.guardOk ? "✅" : "❌";
      console.log(`  ${icon} ${exc.id} [${exc.policyId}] — ${exc.statusLabel}`);
      console.log(`     └─ ${exc.guardDetail}`);
    }

    console.log("\n🧭 Minimum Browser Floor (Adopted Core):");
    const floorLine = CORE_BROWSERS.map((b) => {
      const f = report.browserFloor[b.key];
      return `${b.label} ${f.version || "?"}`;
    }).join(" · ");
    console.log(`  ${floorLine}`);

    console.log("\n🔭 Future-Release Watchlist:");
    for (const w of report.watchlist) {
      const tag = w.baseline ? "🚀" : "⏳";
      console.log(`  ${tag} ${w.id.padEnd(20)} ${w.statusLabel}`);
    }

    if (report.promotions.length > 0) {
      console.log("\n✨ Baseline Status Notices:");
      for (const p of report.promotions) {
        console.log(`  • [${p.bucket}] ${p.id}: ${p.note}`);
      }
    }

    console.log(sep);
    if (report.passed) {
      console.log(
        `✅ BASELINE AUDIT PASSED — ${report.summary.adoptedTotal} core features within Baseline <= ${report.targetBaselineYear}, ` +
        `${report.summary.approvedExceptionsTotal}/${report.summary.approvedExceptionsTotal} exception guards verified.`
      );
    } else {
      console.error(`❌ BASELINE AUDIT FAILED (${report.violations.length} violation(s)):`);
      for (const v of report.violations) {
        console.error(`   • [${v.type}] ${v.message}`);
      }
      process.exit(1);
    }
  }
}

module.exports = { runBaselineAudit, renderMarkdown };
