#!/usr/bin/env node
"use strict";
/**
 * tools/check-modern-web-guidance.js — Compile-Time Modern Web Guidance Urgent Warning Hook
 *
 * Runs `modern-web-guidance legacy-scan` against a target project directory during
 * compile/build steps and surfaces any non-compliant findings as URGENT WARNINGS.
 *
 * Opt-out for rapid offline/inner-loop builds:
 *   - CLI flag: `--skip-mwg`
 *   - Env var:  `VILLE_SKIP_MWG=1`
 *
 * Standing Standard (2026-12-14): Modern Web Guidance 1.0 is part of the Ville UI
 * core base. Any finding emitted here must be triaged against its Keep/Drop criteria
 * before committing or releasing.
 */

const path = require("path");
const { spawnSync } = require("child_process");

function shouldSkipMwgCheck(argv = process.argv, env = process.env) {
  if (env && (env.VILLE_SKIP_MWG === "1" || env.VILLE_SKIP_MWG === "true")) {
    return true;
  }
  if (Array.isArray(argv) && argv.includes("--skip-mwg")) {
    return true;
  }
  return false;
}

function invokeLegacyScan(cwd) {
  const opts = {
    cwd,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
    timeout: 60000
  };

  // Prefer already-cached / locally installed binary first (fast & offline-safe)
  let res = spawnSync("npx", ["--no-install", "modern-web-guidance", "legacy-scan"], opts);
  if (res.error || (res.status !== 0 && !/Modern Web Guidance legacy-scan/i.test((res.stdout || "") + (res.stderr || "")))) {
    res = spawnSync("npx", ["-y", "modern-web-guidance@latest", "legacy-scan"], opts);
  }
  return res;
}

function parseFindingsCount(output) {
  const mFindings = output.match(/\b(\d+)\s+findings?\s+from\s+\d+\s+qualified\s+guides?/i);
  if (mFindings) return Number.parseInt(mFindings[1], 10);
  const mFound = output.match(/Found\s+(\d+)\s+modernization\s+opportunit(?:y|ies)/i);
  if (mFound) return Number.parseInt(mFound[1], 10);
  if (/No modernization opportunities found|\b0\s+findings?\b/i.test(output)) return 0;
  return null;
}

function runModernWebGuidanceCheck(targetDir = process.cwd(), options = {}) {
  const repoLabel = options.label || path.basename(path.resolve(targetDir));
  if (shouldSkipMwgCheck(options.argv, options.env)) {
    console.log(`⏭️  [Modern Web Guidance] Skipped for ${repoLabel} (--skip-mwg / VILLE_SKIP_MWG=1).`);
    return { skipped: true, findings: 0, ok: true };
  }

  const res = invokeLegacyScan(targetDir);
  const stdout = (res.stdout || "").trim();
  const stderr = (res.stderr || "").trim();
  const combined = [stdout, stderr].filter(Boolean).join("\n");

  if (res.error || !/Modern Web Guidance legacy-scan/i.test(combined)) {
    console.warn(
      `⚠️  [Modern Web Guidance] Check unavailable for ${repoLabel} (offline or npx unavailable). Run \`npx -y modern-web-guidance@latest legacy-scan\` manually.`
    );
    return { skipped: false, unavailable: true, findings: null, ok: true };
  }

  const count = parseFindingsCount(combined);
  if (count === 0) {
    console.log(`✅ [Modern Web Guidance] 0 legacy-scan findings in ${repoLabel}.`);
    return { skipped: false, findings: 0, ok: true, output: stdout };
  }

  const countLabel = count !== null ? `${count} finding(s)` : "findings (unparsed count)";
  const border = "-".repeat(74);
  console.warn(`\n${border}`);
  console.warn(`⚠️  [Modern Web Guidance] (${repoLabel}): ${countLabel} to review.`);
  console.warn(`Modern Web Guidance 1.0 is a standing Ville UI base standard.`);
  console.warn(`Review each finding against its Keep/Drop criteria before release.`);
  console.warn(`${border}`);
  if (stdout) console.warn(stdout);
  console.warn(`${border}\n`);

  return { skipped: false, findings: count, ok: false, output: stdout };
}

if (require.main === module) {
  const dirArg = process.argv.slice(2).find((a) => !a.startsWith("-"));
  const target = dirArg ? path.resolve(dirArg) : process.cwd();
  runModernWebGuidanceCheck(target);
}

module.exports = { runModernWebGuidanceCheck, shouldSkipMwgCheck, parseFindingsCount };
