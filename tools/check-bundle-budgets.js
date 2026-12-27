#!/usr/bin/env node
"use strict";
/**
 * tools/check-bundle-budgets.js — Enterprise SDLC Tree-Shaking & Bundle Budget Gate
 * (`npm run audit:budgets`)
 *
 * Verifies Gear 1 (minified drop-in) and Gear 2 (tree-shakeable modular ESM +
 * `@villeui/core/vite` ambient QxDX plugin) against strict gzipped bundle budgets
 * and zero cross-contamination assertions using `esbuild`.
 */

const assert = require("assert");
const fs = require("fs");
const os = require("os");
const path = require("path");
const zlib = require("zlib");
const esbuild = require("esbuild");
const { transformQxSource, loadCoreManifest } = require("./vite-plugin-villeui.js");
const turbopackLoader = require("./turbopack-loader-villeui.js");

const ROOT = path.resolve(__dirname, "..");
const DIST_DIR = path.join(ROOT, "dist");

function gzipBytes(bufOrStr) {
  return zlib.gzipSync(Buffer.isBuffer(bufOrStr) ? bufOrStr : Buffer.from(bufOrStr, "utf8"), {
    level: 9
  }).length;
}

function fmtKb(bytes) {
  return `${(bytes / 1024).toFixed(1)} KB`;
}

function bundleFixture(entryCode, label) {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), `ville-budget-${label}-`));
  const entryFile = path.join(tmpDir, "entry.js");
  fs.writeFileSync(entryFile, entryCode, "utf8");
  try {
    const res = esbuild.buildSync({
      entryPoints: [entryFile],
      bundle: true,
      minify: true,
      treeShaking: true,
      format: "esm",
      target: "es2022",
      write: false,
      legalComments: "none",
      metafile: true,
      nodePaths: [path.join(ROOT, "node_modules")],
      alias: {
        "@villeui/core": path.join(DIST_DIR, "esm/index.js"),
        "@villeui/core/kernel": path.join(DIST_DIR, "esm/kernel.js"),
        "@villeui/core/themes/ville": path.join(DIST_DIR, "esm/themes/ville.js")
      }
    });
    const code = res.outputFiles[0].text;
    const outKey = Object.keys(res.metafile.outputs)[0];
    const outInputs = (res.metafile.outputs[outKey] && res.metafile.outputs[outKey].inputs) || {};
    const emittedInputs = Object.entries(outInputs)
      .filter(([, meta]) => meta && meta.bytesInOutput > 0)
      .map(([k]) => k);
    return {
      code,
      rawBytes: Buffer.byteLength(code, "utf8"),
      gzipBytes: gzipBytes(code),
      inputCount: emittedInputs.length,
      inputs: emittedInputs
    };
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

function runBundleBudgetAudit() {
  const results = [];
  let failures = 0;

  function check(name, rawBytes, gzBytes, maxGzipKb, extraAsserts = []) {
    const maxBytes = maxGzipKb * 1024;
    let passed = gzBytes <= maxBytes;
    const notes = [`budget <= ${maxGzipKb} KB gzip`];
    for (const fn of extraAsserts) {
      try {
        fn();
      } catch (err) {
        passed = false;
        notes.push(`FAIL: ${err.message}`);
      }
    }
    if (!passed) failures++;
    results.push({ name, rawBytes, gzBytes, maxGzipKb, passed, notes });
  }

  // 1. Gear 1: Minified Drop-In Full Bundle (`dist/index.min.mjs`)
  const minFullPath = path.join(DIST_DIR, "index.min.mjs");
  assert.ok(fs.existsSync(minFullPath), "dist/index.min.mjs exists (run npm run build:core)");
  const minFullBuf = fs.readFileSync(minFullPath);
  const minFullGz = gzipBytes(minFullBuf);
  check(
    "Gear 1: Full Drop-In Bundle (dist/index.min.mjs)",
    minFullBuf.length,
    minFullGz,
    200,
    [
      () => assert.ok(fs.existsSync(path.join(DIST_DIR, "index.min.mjs.map")), "index.min.mjs.map exists"),
      () => assert.ok(fs.existsSync(path.join(DIST_DIR, "kernel.min.mjs")), "kernel.min.mjs exists")
    ]
  );

  // 2. Gear 2: Minimal Form App (`Button` + `TextField` + `Modal` + `ville` Theme)
  const minimalRes = bundleFixture(
    [
      `import { Button, TextField, Modal, ThemeMeta } from "@villeui/core";`,
      `import VilleTheme from "@villeui/core/themes/ville";`,
      `ThemeMeta.getInstance().setTheme(VilleTheme);`,
      `const btn = new Button("Save");`,
      `const field = new TextField("hello");`,
      `const modal = new Modal("Confirm");`,
      `globalThis.__TEST_MIN__ = { btn, field, modal };`
    ].join("\n"),
    "minimal-form"
  );
  const minimalHas = (sub) => minimalRes.inputs.some((p) => p.includes(sub));
  check(
    `Gear 2: Minimal Form App (${minimalRes.inputCount} modules)`,
    minimalRes.rawBytes,
    minimalRes.gzipBytes,
    45,
    [
      () => assert.strictEqual(minimalHas("native/Element.js"), false, "0 bytes of NativeScript bridge"),
      () => assert.strictEqual(minimalHas("DuckDBService.js"), false, "0 bytes of DuckDBService"),
      () => assert.strictEqual(minimalHas("core/Pwa.js"), false, "0 bytes of Pwa helper"),
      () => assert.strictEqual(minimalHas("html/Hydrator.js"), false, "0 bytes of Hydrator"),
      () => assert.strictEqual(minimalHas("data/DataAdapter.js"), false, "0 bytes of DataAdapter"),
      () => assert.strictEqual(minimalHas("ui/table/Table.js"), false, "0 bytes of Table"),
      () => assert.strictEqual(minimalHas("ui/overlay/LightBox.js"), false, "0 bytes of LightBox"),
      () => assert.strictEqual(minimalHas("ui/overlay/Spotlight.js"), false, "0 bytes of Spotlight"),
      () => assert.strictEqual(minimalHas("theme/carbon/"), false, "0 bytes of Carbon theme"),
      () => assert.strictEqual(minimalHas("theme/fluent/"), false, "0 bytes of Fluent theme"),
      () => assert.strictEqual(minimalHas("theme/mantine/"), false, "0 bytes of Mantine theme"),
      () => assert.strictEqual(minimalHas("theme/mui/"), false, "0 bytes of MUI theme"),
      () => assert.strictEqual(minimalHas("theme/shadcn/"), false, "0 bytes of Shadcn theme"),
      () => assert.strictEqual(minimalHas("theme/obsidian/"), false, "0 bytes of Obsidian theme"),
      () => assert.strictEqual(minimalHas("theme/clean/"), false, "0 bytes of Clean theme")
    ]
  );

  // 3. Gear 2: Enterprise Data App (`AppShell` + `Table` + `Tree` + `FetchStore` + `ville` Theme)
  const dataRes = bundleFixture(
    [
      `import { AppShell, Table, SimpleTableModel, Tree, TreeFolder, FetchStore, ThemeMeta } from "@villeui/core";`,
      `import VilleTheme from "@villeui/core/themes/ville";`,
      `ThemeMeta.getInstance().setTheme(VilleTheme);`,
      `const model = new SimpleTableModel();`,
      `const table = new Table(model);`,
      `const tree = new Tree();`,
      `tree.setRoot(new TreeFolder("Root"));`,
      `const store = new FetchStore("/api/items");`,
      `const shell = new AppShell();`,
      `globalThis.__TEST_DATA__ = { shell, table, tree, store };`
    ].join("\n"),
    "enterprise-data"
  );
  const dataHas = (sub) => dataRes.inputs.some((p) => p.includes(sub));
  check(
    `Gear 2: Enterprise Data App (${dataRes.inputCount} modules)`,
    dataRes.rawBytes,
    dataRes.gzipBytes,
    85,
    [
      () => assert.strictEqual(dataHas("native/Element.js"), false, "0 bytes of NativeScript bridge"),
      () => assert.strictEqual(dataHas("DuckDBService.js"), false, "0 bytes of DuckDBService"),
      () => assert.strictEqual(dataHas("theme/carbon/"), false, "0 bytes of unused Carbon theme")
    ]
  );

  // 4. Gear 2 + `@villeui/core/vite` Ambient QxDX Plugin Fixture (zero manual imports + Qx7 super() compat!)
  const manifest = loadCoreManifest();
  const ambientAppSource = [
    `qx.Class.define("demo.AmbientForm", {`,
    `  extend: ville.ui.core.Box,`,
    `  construct() {`,
    `    super("section");`,
    `    const b = new ville.ui.form.Button("Submit");`,
    `    const m = new ville.ui.overlay.Modal("Done");`,
    `    this.add(b, m);`,
    `  }`,
    `});`,
    `globalThis.__AMBIENT_OK__ = new demo.AmbientForm().getChildren().length;`
  ].join("\n");

  const transformedAmbient = transformQxSource(ambientAppSource, path.join(ROOT, "AmbientForm.js"), {
    coreClasses: manifest.classes,
    qxMap: {},
    localClasses: new Map(),
    compatQx7Super: true,
    usePackageSpecifiers: false
  });
  const ambientRes = bundleFixture(transformedAmbient, "ambient-qxdx");
  const ambientHas = (sub) => ambientRes.inputs.some((p) => p.includes(sub));
  check(
    `Gear 2: Ambient QxDX Vite Plugin (${ambientRes.inputCount} modules, 0 manual imports)`,
    ambientRes.rawBytes,
    ambientRes.gzipBytes,
    45,
    [
      () => assert.strictEqual(ambientHas("ui/table/Table.js"), false, "0 bytes of Table"),
      () => assert.strictEqual(ambientHas("native/Element.js"), false, "0 bytes of NativeScript bridge"),
      () => {
        // Execute the minified bundle headlessly to verify runtime correctness!
        const vm = require("vm");
        const sandbox = { console, setTimeout, clearTimeout, queueMicrotask, URL, URLSearchParams, AbortController };
        sandbox.globalThis = sandbox;
        vm.runInNewContext(ambientRes.code.replace(/\bexport\s+default\b[\s\S]*$/m, ""), sandbox);
        assert.strictEqual(sandbox.__AMBIENT_OK__, 2, "Ambient QxDX bundle executes & mounts 2 children");
      }
    ]
  );

  // 5. Gear 2 + Turbopack / Webpack 5 Tree-Shaking & Ambient Loader Gate (`@villeui/core/turbopack`)
  const esmPkg = JSON.parse(fs.readFileSync(path.join(DIST_DIR, "esm/package.json"), "utf8"));
  assert.strictEqual(esmPkg.type, "module", "dist/esm/package.json declares type=module");
  assert.ok(
    Array.isArray(esmPkg.sideEffects) &&
      esmPkg.sideEffects.length === 1 &&
      esmPkg.sideEffects[0] === "./kernel.js",
    "dist/esm/package.json declares sideEffects: ['./kernel.js'] for Turbopack/Webpack 5 tree-shaking"
  );

  const turboFixtureDir = fs.mkdtempSync(path.join(os.tmpdir(), "ville-turbo-"));
  const turboClassRoot = path.join(turboFixtureDir, "source/class/demo");
  fs.mkdirSync(turboClassRoot, { recursive: true });
  const turboResourcePath = path.join(turboClassRoot, "TurboForm.js");
  const turboSource = [
    `qx.Class.define("demo.TurboForm", {`,
    `  extend: ville.ui.core.Box,`,
    `  construct() {`,
    `    super("section");`,
    `    const b = new ville.ui.form.Button("Deploy");`,
    `    this.add(b);`,
    `  }`,
    `});`,
    `globalThis.__TURBO_OK__ = new demo.TurboForm().getChildren().length;`
  ].join("\n");
  fs.writeFileSync(turboResourcePath, turboSource, "utf8");

  let turboRes;
  try {
    const turboTransformed = turbopackLoader.call(
      {
        resourcePath: turboResourcePath,
        rootContext: turboFixtureDir,
        getOptions: () => ({
          classRoots: ["source/class"],
          compatQx7Super: true,
          usePackageSpecifiers: false
        })
      },
      turboSource
    );
    turboRes = bundleFixture(
      [
        `import { PartLoader, DataArray } from "@villeui/core";`,
        turboTransformed,
        `globalThis.__TURBO_KERNEL_EXPORTS__ = typeof PartLoader?.require === "function" && typeof DataArray === "function";`
      ].join("\n"),
      "turbopack-loader"
    );
  } finally {
    fs.rmSync(turboFixtureDir, { recursive: true, force: true });
  }
  const turboHas = (sub) => turboRes.inputs.some((p) => p.includes(sub));
  check(
    `Gear 2: Turbopack Loader & PartLoader/DataArray Exports (${turboRes.inputCount} modules)`,
    turboRes.rawBytes,
    turboRes.gzipBytes,
    45,
    [
      () => assert.strictEqual(turboHas("ui/table/Table.js"), false, "0 bytes of Table"),
      () => assert.strictEqual(turboHas("native/Element.js"), false, "0 bytes of NativeScript bridge"),
      () => assert.strictEqual(turboHas("DuckDBService.js"), false, "0 bytes of DuckDBService"),
      () => {
        const vm = require("vm");
        const sandbox = { console, setTimeout, clearTimeout, queueMicrotask, URL, URLSearchParams, AbortController };
        sandbox.globalThis = sandbox;
        vm.runInNewContext(turboRes.code.replace(/\bexport\s+default\b[\s\S]*$/m, ""), sandbox);
        assert.strictEqual(sandbox.__TURBO_OK__, 1, "Turbopack-transformed ambient QxDX executes cleanly");
        assert.strictEqual(sandbox.__TURBO_KERNEL_EXPORTS__, true, "Named PartLoader & DataArray ESM exports resolve");
      }
    ]
  );

  console.log("======================================================================");
  console.log("📦 VILLE UI v1.0 SDLC BUNDLE BUDGET & TREE-SHAKING VERIFICATION");
  console.log("======================================================================");
  for (const r of results) {
    const icon = r.passed ? "✅" : "❌";
    console.log(
      `${icon} ${r.name}\n   └─ raw=${fmtKb(r.rawBytes)}, gzip=${fmtKb(r.gzBytes)} (${r.notes.join("; ")})`
    );
  }
  console.log("----------------------------------------------------------------------");
  if (failures === 0) {
    console.log(`✅ ALL ${results.length}/${results.length} BUNDLE BUDGET & ZERO-CONTAMINATION GATES PASSED.`);
  } else {
    console.error(`❌ BUNDLE BUDGET AUDIT FAILED: ${failures} gate(s) exceeded or violated.`);
    process.exit(1);
  }
  return { passed: failures === 0, results };
}

if (require.main === module) {
  runBundleBudgetAudit();
}

module.exports = { runBundleBudgetAudit };
