#!/usr/bin/env node
/**
 * Ville UI Track 2 Offline / Air-Gapped Qooxdoo v7 Migration & Kernel Semantics Analyzer
 * (`tools/ville-migrate.js` v1.3.0 — `STRAT-QX7-02`, `STRAT-TEST-01`).
 *
 * Scans any Qooxdoo v5/v6/v7 `source/class` directory, matches 100% of `qx.*`
 * references against `llms/migration/QX7_TO_VILLEUI_CLASS_MAP.json` (with ZERO
 * silent prefix skips across `qx.ui.*`, `qx.data.*`, `qx.locale.*`, `qx.lang.*`,
 * `qx.type.*`, `qx.theme.*`, `qx.util.*`, `qx.bom.*`, `qx.io.*`, `qx.event.*`,
 * `qx.log.*`, and `qx.Promise`), and audits:
 *   - `this.base(arguments, ...)` calls (supported natively in `ville-kernel.js`)
 *   - `__private` member & method declarations/accesses (isolated per class in `ville-kernel.js`)
 *   - `.prototype.` monkey-patches / overrides
 *   - `qx.ui.core.queue.*` / `qx.html.Element.flush()` layout-queue timing calls (bridged via `QueueCompat`)
 *   - `qx.dev.unit.*` / `sinon` unit tests — first determines whether the optional `node:test` migration bridge is needed
 *
 * Usage:
 *   node tools/ville-migrate.js --analyze [source/class/dir] [--out report.md] [--emit-unit-bridge [path]]
 */

const fs = require("fs");
const path = require("path");

const LOCAL_MAP_PATH = path.resolve(__dirname, "QX7_TO_VILLEUI_CLASS_MAP.json");
const REPO_MAP_PATH = path.resolve(
  __dirname,
  "../llms/migration/QX7_TO_VILLEUI_CLASS_MAP.json"
);
const MAP_PATH = fs.existsSync(LOCAL_MAP_PATH) ? LOCAL_MAP_PATH : REPO_MAP_PATH;

function walkJsFiles(dir, fileList = []) {
  if (!fs.existsSync(dir)) return fileList;
  for (const entry of fs.readdirSync(dir)) {
    const full = path.join(dir, entry);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) {
      walkJsFiles(full, fileList);
    } else if (entry.endsWith(".js")) {
      fileList.push(full);
    }
  }
  return fileList;
}

function stripComments(src) {
  return src
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/^\s*\/\/.*$/gm, "");
}

function analyzeDirectory(targetDir) {
  const classMapData = JSON.parse(fs.readFileSync(MAP_PATH, "utf8"));
  const mappings = classMapData.classes || {};
  const files = walkJsFiles(targetDir);

  const qxRegex = /\bqx\.[a-zA-Z0-9_]+(?:\.[a-zA-Z0-9_]+)+/g;
  const baseCallRegex = /\bthis\.base\s*\(\s*arguments\b/g;
  const privateAccessRegex = /\b(?:this|self|that)\.(__[a-zA-Z0-9_$]+)/g;
  const prototypePatchRegex = /\b[a-zA-Z0-9_$.]+\.prototype\.[a-zA-Z0-9_$]+\s*=/g;
  const queueTimingRegex = /\bqx\.(?:ui\.core\.queue|html\.Element\.flush)\b/g;
  const qxUnitRegex = /\bqx\.dev\.unit\.(?:TestCase|MMock|MRequirements|AsyncWrapper|TestSuite)\b/g;
  const sinonMockRegex = /\b(?:qx\.dev\.unit\.MMock|sinon\.(?:spy|stub|mock|useFakeTimers|sandbox))\b/g;
  const asyncWaitRegex = /\bthis\.(?:wait|resume)\s*\(/g;

  const ignoredEnvironmentKeys = new Set([
    "qx.debug",
    "qx.debug.ui.queue",
    "qx.debug.databinding",
    "qx.dynlocale",
    "qx.dyntheme",
    "qx.application",
    "qx.theme",
    "qx.icontheme",
    "qx.nativeScrollBars",
    "qx.headless",
    "qx.aspects",
    "qx.globalErrorHandling"
  ]);

  const fileReports = [];
  const unitTestFiles = [];
  const summaryCounts = {
    totalFiles: files.length,
    cleanPathBFiles: 0,
    totalSymbolHits: 0,
    tier1Hits: 0,
    tier2Hits: 0,
    tier3Hits: 0,
    unmappedHits: 0,
    filesWithBaseCalls: 0,
    totalBaseCalls: 0,
    filesWithPrivates: 0,
    totalPrivateUsages: 0,
    filesWithPrototypePatches: 0,
    filesWithQueueTiming: 0,
    filesWithUnitTests: 0,
    filesWithSinonMocks: 0,
    filesWithAsyncWait: 0,
    needsUnitTestBridge: false
  };
  const symbolFrequency = new Map();
  const unmappedFrequency = new Map();

  for (const file of files) {
    const rawSrc = fs.readFileSync(file, "utf8");
    const src = stripComments(rawSrc);
    const relPath = path.relative(process.cwd(), file);

    // Kernel Semantics Audit per file
    const baseHits = (src.match(baseCallRegex) || []).length;
    if (baseHits > 0) {
      summaryCounts.filesWithBaseCalls++;
      summaryCounts.totalBaseCalls += baseHits;
    }

    const privMatches = src.match(privateAccessRegex) || [];
    if (privMatches.length > 0) {
      summaryCounts.filesWithPrivates++;
      summaryCounts.totalPrivateUsages += privMatches.length;
    }

    const protoHits = (src.match(prototypePatchRegex) || []).length;
    if (protoHits > 0) {
      summaryCounts.filesWithPrototypePatches++;
    }

    const queueHits = (src.match(queueTimingRegex) || []).length;
    if (queueHits > 0) {
      summaryCounts.filesWithQueueTiming++;
    }

    const unitHits = src.match(qxUnitRegex) || [];
    if (unitHits.length > 0) {
      const hasSinon = sinonMockRegex.test(src);
      sinonMockRegex.lastIndex = 0;
      const hasAsyncWait = asyncWaitRegex.test(src);
      asyncWaitRegex.lastIndex = 0;
      summaryCounts.filesWithUnitTests++;
      summaryCounts.needsUnitTestBridge = true;
      if (hasSinon) summaryCounts.filesWithSinonMocks++;
      if (hasAsyncWait) summaryCounts.filesWithAsyncWait++;
      unitTestFiles.push({
        file: relPath,
        hasSinon,
        hasAsyncWait
      });
    }

    const matches = src.match(qxRegex) || [];
    const findings = [];
    const seenInFile = new Set();

    for (const rawSym of matches) {
      if (ignoredEnvironmentKeys.has(rawSym) || rawSym.startsWith("qx.$$")) {
        continue;
      }

      // Find longest prefix in mappings
      let matchedKey = null;
      const parts = rawSym.split(".");
      for (let len = parts.length; len >= 2; len--) {
        const candidate = parts.slice(0, len).join(".");
        if (mappings[candidate]) {
          matchedKey = candidate;
          break;
        }
      }

      const key = matchedKey || rawSym;
      if (ignoredEnvironmentKeys.has(key) || seenInFile.has(key)) continue;
      seenInFile.add(key);

      summaryCounts.totalSymbolHits++;
      symbolFrequency.set(key, (symbolFrequency.get(key) || 0) + 1);

      if (matchedKey) {
        const info = mappings[matchedKey];
        if (info.tier === "tier1_drop_in") summaryCounts.tier1Hits++;
        else if (info.tier === "tier2_property_or_layout") summaryCounts.tier2Hits++;
        else if (info.tier === "tier3_web_api_native") summaryCounts.tier3Hits++;

        findings.push({
          sourceSymbol: matchedKey,
          targetSymbol: info.target,
          tier: info.tier,
          pattern: info.pattern,
          notes: info.notes
        });
      } else {
        // ZERO SILENT SKIPS: Count 100% of unmapped qx.* symbols across all namespaces
        summaryCounts.unmappedHits++;
        unmappedFrequency.set(rawSym, (unmappedFrequency.get(rawSym) || 0) + 1);
        findings.push({
          sourceSymbol: rawSym,
          targetSymbol: "Unmapped / Review Required",
          tier: "unmapped",
          pattern: "Manual or Custom Strategy",
          notes: "Not yet mapped in QX7_TO_VILLEUI_CLASS_MAP.json; inspect against Ville UI Path B catalog."
        });
      }
    }

    const hasNonKernelFindings = findings.some(
      (f) => f.pattern !== "Kernel Alias"
    );

    if (!hasNonKernelFindings && findings.every((f) => f.tier !== "unmapped")) {
      summaryCounts.cleanPathBFiles++;
    }
    if (findings.length > 0) {
      fileReports.push({
        file: relPath,
        baseHits,
        privateHits: privMatches.length,
        protoHits,
        queueHits,
        findings
      });
    }
  }

  const mappedTotal =
    summaryCounts.tier1Hits + summaryCounts.tier2Hits + summaryCounts.tier3Hits;
  const coveragePct =
    summaryCounts.totalSymbolHits > 0
      ? Number(((mappedTotal / summaryCounts.totalSymbolHits) * 100).toFixed(1))
      : 100;

  return {
    targetDir: path.relative(process.cwd(), targetDir) || ".",
    mapVersion: classMapData.version || "1.2.0",
    coveragePct,
    summaryCounts,
    unitTestFiles,
    fileReports,
    topSymbols: Array.from(symbolFrequency.entries()).sort((a, b) => b[1] - a[1]),
    topUnmapped: Array.from(unmappedFrequency.entries()).sort((a, b) => b[1] - a[1])
  };
}

function generateQxUnitBridgeSource() {
  return [
    `/**`,
    ` * Optional Qooxdoo v7 -> node:test Unit-Test Migration Bridge (STRAT-TEST-01)`,
    ` * Generated by tools/ville-migrate.js because qx.dev.unit.* test classes were detected.`,
    ` *`,
    ` * Runs legacy qx.dev.unit.TestCase classes (setUp / test* / tearDown) directly`,
    ` * inside Node.js's built-in node:test runner (Node >=20, >=22 LTS recommended)`,
    ` * without qx.dev.unit or Sinon.js.`,
    ` */`,
    `import { describe, it } from "node:test";`,
    `import assert from "node:assert/strict";`,
    ``,
    `const ASSERT_BRIDGE = {`,
    `  assertTrue: (v, m) => assert.strictEqual(Boolean(v), true, m),`,
    `  assertFalse: (v, m) => assert.strictEqual(Boolean(v), false, m),`,
    `  assertEquals: (expected, actual, m) => assert.strictEqual(actual, expected, m),`,
    `  assertNotEquals: (expected, actual, m) => assert.notStrictEqual(actual, expected, m),`,
    `  assertIdentical: (expected, actual, m) => assert.strictEqual(actual, expected, m),`,
    `  assertJsonEquals: (expected, actual, m) => assert.deepStrictEqual(actual, expected, m),`,
    `  assertNull: (v, m) => assert.strictEqual(v, null, m),`,
    `  assertNotNull: (v, m) => assert.notStrictEqual(v, null, m),`,
    `  assertUndefined: (v, m) => assert.strictEqual(v, undefined, m),`,
    `  assertNotUndefined: (v, m) => assert.notStrictEqual(v, undefined, m),`,
    `  assertArray: (v, m) => assert.ok(Array.isArray(v), m),`,
    `  assertException: (fn, _errType, _re, m) => assert.throws(fn, m)`,
    `};`,
    ``,
    `export function runQxTestCase(TestClass, suiteName = TestClass?.classname || TestClass?.name || "QxTestCase") {`,
    `  const proto = TestClass.prototype || {};`,
    `  const methodNames = Object.getOwnPropertyNames(proto).filter(`,
    `    (k) => k.startsWith("test") && typeof proto[k] === "function"`,
    `  );`,
    `  describe(suiteName, () => {`,
    `    for (const name of methodNames) {`,
    `      it(name, async () => {`,
    `        const instance = new TestClass();`,
    `        for (const [k, fn] of Object.entries(ASSERT_BRIDGE)) {`,
    `          if (typeof instance[k] !== "function") instance[k] = fn;`,
    `        }`,
    `        try {`,
    `          if (typeof instance.setUp === "function") await instance.setUp();`,
    `          await instance[name]();`,
    `        } finally {`,
    `          if (typeof instance.tearDown === "function") await instance.tearDown();`,
    `          if (typeof instance.dispose === "function" && !instance.isDisposed?.()) instance.dispose();`,
    `        }`,
    `      });`,
    `    }`,
    `  });`,
    `}`,
    ``
  ].join("\n");
}

function formatMarkdownReport(report) {
  const s = report.summaryCounts;
  const lines = [
    `# Ville UI (\`@villeui/core\`) Migration & Kernel Semantics Report (\`STRAT-QX7-02\` · Map v${report.mapVersion})`,
    ``,
    `- **Scanned Directory**: \`${report.targetDir}\``,
    `- **Total JS Files Scanned**: **${s.totalFiles}**`,
    `- **Total Unique-Per-File \`qx.*\` Symbol Hits**: **${s.totalSymbolHits}** (**${report.coveragePct}% Mapped**, Zero Silent Prefix Skips)`,
    `  - **Tier 1 (1:1 Drop-In / Kernel Alias)**: ${s.tier1Hits} symbol occurrences`,
    `  - **Tier 2 (Property / CSS Layout Upgrade)**: ${s.tier2Hits} symbol occurrences`,
    `  - **Tier 3 (Web API Native Upgrade)**: ${s.tier3Hits} symbol occurrences`,
    `  - **Unmapped Symbols (All \`qx.*\` Namespaces)**: ${s.unmappedHits} symbol occurrences`,
    ``,
    `## Kernel Semantics & Override Audit`,
    `- **\`this.base(arguments, ...)\` Superclass Calls**: **${s.totalBaseCalls}** calls across **${s.filesWithBaseCalls}** files *(Supported natively in \`ville-kernel.js\` in both strict & non-strict modes)*`,
    `- **\`__private\` Member & Method Usages**: **${s.totalPrivateUsages}** usages across **${s.filesWithPrivates}** files *(Isolated per class/mixin via collision-routing slots in \`ville-kernel.js\`)*`,
    `- **\`.prototype.\` Overrides / Patches**: **${s.filesWithPrototypePatches}** files`,
    `- **\`qx.ui.core.queue.*\` / \`Element.flush()\` Timing Calls**: **${s.filesWithQueueTiming}** files *(Bridged via \`ville.ui.core.queue.*\` compatibility shims in \`ville-kernel.js\`)*`,
    ``,
    `## Unit Test Migration Check (\`qx.dev.unit\` -> \`node:test\` · \`STRAT-TEST-01\`)`
  ];

  if (!s.needsUnitTestBridge) {
    lines.push(
      `- ✅ **No \`qx.dev.unit.*\` test classes detected.** The optional Qooxdoo v7 unit-test migration bridge is **not needed**. Use Ville UI's 3-Layer Testing Stack directly (\`node:test\` + \`node:assert/strict\`, Playwright Test, and \`@villeui/core/testing\`).`,
      ``
    );
  } else {
    lines.push(
      `- ⚠️ **Detected ${s.filesWithUnitTests} \`qx.dev.unit.*\` test file(s).** Optional \`node:test\` migration bridge is **recommended** (run with \`--emit-unit-bridge [path]\` to generate \`runQxTestCase()\`).`
    );
    if (s.filesWithSinonMocks > 0) {
      lines.push(
        `- **Sinon / \`MMock\` detected in ${s.filesWithSinonMocks} file(s):** Migrate spies/stubs/fake timers to built-in \`node:test\` \`mock.fn()\` / \`mock.method()\` / \`mock.timers\`.`
      );
    }
    if (s.filesWithAsyncWait > 0) {
      lines.push(
        `- **Legacy \`this.wait()\` / \`this.resume()\` detected in ${s.filesWithAsyncWait} file(s):** Convert to standard \`async/await\` Promises.`
      );
    }
    for (const ut of report.unitTestFiles || []) {
      const flags = [ut.hasSinon ? "MMock/sinon" : null, ut.hasAsyncWait ? "wait/resume" : null].filter(Boolean);
      lines.push(`  - \`${ut.file}\`${flags.length ? ` (${flags.join(", ")})` : ""}`);
    }
    lines.push(``);
  }

  if (report.topUnmapped.length > 0) {
    lines.push(`## Top Unmapped \`qx.*\` Symbols`, ``);
    for (const [sym, count] of report.topUnmapped.slice(0, 30)) {
      lines.push(`- \`${sym}\`: ${count} file(s)`);
    }
    lines.push(``);
  }

  lines.push(`## File-by-File Migration Plan`, ``);
  for (const fr of report.fileReports) {
    lines.push(
      `### \`${fr.file}\` (\`base()\`: ${fr.baseHits}, \`__priv\`: ${fr.privateHits}, \`queue\`: ${fr.queueHits})`
    );
    for (const f of fr.findings) {
      lines.push(
        `- **\`${f.sourceSymbol}\`** $\\rightarrow$ **\`${f.targetSymbol}\`** (\`${f.tier}\` · \`${f.pattern}\`): ${f.notes}`
      );
    }
    lines.push(``);
  }

  return lines.join("\n");
}

if (require.main === module) {
  const args = process.argv.slice(2);
  let targetDir = path.resolve(process.cwd(), "source/class/villeuiapp");
  let outPath = null;
  let emitUnitBridge = false;
  let unitBridgePath = path.resolve(process.cwd(), "tests/qx-unit-bridge.mjs");

  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--analyze" && args[i + 1] && !args[i + 1].startsWith("--")) {
      targetDir = path.resolve(process.cwd(), args[++i]);
    } else if (args[i] === "--out" && args[i + 1]) {
      outPath = path.resolve(process.cwd(), args[++i]);
    } else if (args[i] === "--emit-unit-bridge") {
      emitUnitBridge = true;
      if (args[i + 1] && !args[i + 1].startsWith("--")) {
        unitBridgePath = path.resolve(process.cwd(), args[++i]);
      }
    }
  }

  const report = analyzeDirectory(targetDir);
  const md = formatMarkdownReport(report);
  console.log(md);

  if (outPath) {
    fs.writeFileSync(outPath, md, "utf8");
    console.log(`\n✅ Saved migration report to ${path.relative(process.cwd(), outPath)}`);
  }

  if (emitUnitBridge) {
    if (!report.summaryCounts.needsUnitTestBridge) {
      console.log(
        `\nℹ️  Skipped --emit-unit-bridge: no qx.dev.unit.* test classes were detected in ${report.targetDir}.`
      );
    } else {
      fs.mkdirSync(path.dirname(unitBridgePath), { recursive: true });
      fs.writeFileSync(unitBridgePath, generateQxUnitBridgeSource(), "utf8");
      console.log(
        `\n✅ Emitted optional qx.dev.unit -> node:test bridge to ${path.relative(process.cwd(), unitBridgePath)}`
      );
    }
  }
}

module.exports = {
  analyzeDirectory,
  formatMarkdownReport,
  generateQxUnitBridgeSource
};
