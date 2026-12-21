#!/usr/bin/env node
"use strict";
/**
 * tools/test-mcp.js — Verification Suite for `villeui-mcp` (`@villeui/core/mcp`),
 * `@villeui/core/testing` Contract Harnesses, and Wave 3 AI Design Intelligence Pack.
 */

const assert = require("assert");
const fs = require("fs");
const path = require("path");
const { spawn } = require("child_process");

const ROOT = path.resolve(__dirname, "..");
const { createMcpContext, PROTOCOL_VERSION } = require("./villeui-mcp.js");
const testing = require("./testing-contracts.js");

function parseToolPayload(res) {
  assert.ok(res && res.result && Array.isArray(res.result.content), "MCP tool result has content array");
  return JSON.parse(res.result.content[0].text);
}

async function testInProcessMcp() {
  const ctx = createMcpContext();

  // 1. initialize & ping
  const initRes = ctx.handleJsonRpcMessage({
    jsonrpc: "2.0",
    id: 1,
    method: "initialize",
    params: { protocolVersion: PROTOCOL_VERSION, capabilities: {}, clientInfo: { name: "test", version: "1.0" } }
  });
  assert.strictEqual(initRes.result.protocolVersion, PROTOCOL_VERSION);
  assert.strictEqual(initRes.result.serverInfo.name, "villeui-mcp");

  const notifRes = ctx.handleJsonRpcMessage({ jsonrpc: "2.0", method: "notifications/initialized" });
  assert.strictEqual(notifRes, null, "Notifications return null (no response emitted)");

  const pingRes = ctx.handleJsonRpcMessage({ jsonrpc: "2.0", id: 2, method: "ping" });
  assert.deepStrictEqual(pingRes.result, {});

  // 2. tools/list & all 7 tools/call handlers
  const listRes = ctx.handleJsonRpcMessage({ jsonrpc: "2.0", id: 3, method: "tools/list" });
  assert.strictEqual(listRes.result.tools.length, 7, "Exposes 7 deterministic MCP tools");

  const listClasses = parseToolPayload(
    ctx.handleJsonRpcMessage({
      jsonrpc: "2.0",
      id: 4,
      method: "tools/call",
      params: { name: "list_classes", arguments: { namespace: "ville.data" } }
    })
  );
  assert.ok(listClasses.totalIndexed >= 260, `Expected >= 260 indexed classes, got ${listClasses.totalIndexed}`);
  assert.ok(
    listClasses.classes.some((c) => c.className === "ville.data.DataAdapter"),
    "list_classes finds ville.data.DataAdapter"
  );

  const formSpec = parseToolPayload(
    ctx.handleJsonRpcMessage({
      jsonrpc: "2.0",
      id: 5,
      method: "tools/call",
      params: { name: "get_class_spec", arguments: { className: "Form" } }
    })
  );
  assert.strictEqual(formSpec.className, "ville.ui.form.Form");
  assert.ok(formSpec.publicMembers.includes("applyServerErrors"), "Form spec exposes applyServerErrors()");
  assert.ok(formSpec.publicMembers.includes("toPatch"), "Form spec exposes toPatch()");
  assert.ok(formSpec.publicMembers.includes("hydrate"), "Form spec exposes hydrate()");

  const themes = parseToolPayload(
    ctx.handleJsonRpcMessage({
      jsonrpc: "2.0",
      id: 6,
      method: "tools/call",
      params: { name: "get_theme_tokens", arguments: {} }
    })
  );
  assert.strictEqual(themes.themeCatalog.tier1CoreMit.length, 2, "2 Tier 1 Core MIT themes");
  assert.strictEqual(themes.themeCatalog.tier2EcosystemCompat.length, 6, "6 Tier 2 Compat themes");

  const qxLookup = parseToolPayload(
    ctx.handleJsonRpcMessage({
      jsonrpc: "2.0",
      id: 7,
      method: "tools/call",
      params: { name: "lookup_qx7_migration", arguments: { query: "qx.ui.core.Widget" } }
    })
  );
  assert.strictEqual(qxLookup.exact, true);
  assert.strictEqual(qxLookup.mapping.target, "ville.ui.core.Widget");

  const originTrace = parseToolPayload(
    ctx.handleJsonRpcMessage({
      jsonrpc: "2.0",
      id: 8,
      method: "tools/call",
      params: { name: "trace_origin", arguments: { className: "ville.ui.form.Button" } }
    })
  );
  assert.ok(originTrace.lineage && originTrace.lineage.canonical === "ville.ui.form.Button", "Origins Lineage trace resolves Button");

  const backendShape = parseToolPayload(
    ctx.handleJsonRpcMessage({
      jsonrpc: "2.0",
      id: 9,
      method: "tools/call",
      params: { name: "get_backend_shape", arguments: { stack: "laravel" } }
    })
  );
  assert.strictEqual(backendShape.adapterPreset, "laravel");
  assert.strictEqual(backendShape.csrf.csrfCookie, "XSRF-TOKEN");

  const baselineFeat = parseToolPayload(
    ctx.handleJsonRpcMessage({
      jsonrpc: "2.0",
      id: 10,
      method: "tools/call",
      params: { name: "check_baseline_feature", arguments: { query: "trusted-types" } }
    })
  );
  assert.strictEqual(baselineFeat.approvedExceptions.length, 1, "Trusted Types reported in approvedExceptions");

  // 3. resources/list & resources/read
  const resList = ctx.handleJsonRpcMessage({ jsonrpc: "2.0", id: 11, method: "resources/list" });
  assert.strictEqual(resList.result.resources.length, 4, "Exposes 4 MCP resources");
  for (const r of resList.result.resources) {
    const readRes = ctx.handleJsonRpcMessage({
      jsonrpc: "2.0",
      id: 12,
      method: "resources/read",
      params: { uri: r.uri }
    });
    assert.ok(
      readRes.result.contents[0].text.length > 100,
      `Resource ${r.uri} returns live non-empty content`
    );
  }

  // 4. Unknown method returns JSON-RPC -32601
  const errRes = ctx.handleJsonRpcMessage({ jsonrpc: "2.0", id: 13, method: "unknown/method" });
  assert.strictEqual(errRes.error.code, -32601);

  console.log("✅ [1/4] villeui-mcp in-process JSON-RPC 2.0 (7 tools + 4 resources + error codes) verified.");
}

async function testStdioTransport() {
  const child = spawn(process.execPath, [path.join(ROOT, "tools/villeui-mcp.js")], {
    stdio: ["pipe", "pipe", "pipe"]
  });

  const responses = [];
  let stderrBuf = "";
  let stdoutBuf = "";

  child.stderr.on("data", (d) => {
    stderrBuf += d.toString("utf8");
  });

  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      child.kill();
      reject(new Error(`MCP stdio timeout. stderr=${stderrBuf}`));
    }, 5000);

    child.stdout.on("data", (d) => {
      stdoutBuf += d.toString("utf8");
      let nl;
      while ((nl = stdoutBuf.indexOf("\n")) !== -1) {
        const line = stdoutBuf.slice(0, nl).trim();
        stdoutBuf = stdoutBuf.slice(nl + 1);
        if (line) responses.push(JSON.parse(line));
      }
      if (responses.length >= 2) {
        clearTimeout(timer);
        child.stdin.end();
        resolve();
      }
    });

    child.on("error", (err) => {
      clearTimeout(timer);
      reject(err);
    });

    child.stdin.write(
      JSON.stringify({ jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: PROTOCOL_VERSION } }) + "\n"
    );
    child.stdin.write(
      JSON.stringify({ jsonrpc: "2.0", id: 2, method: "tools/call", params: { name: "get_class_spec", arguments: { className: "Pwa" } } }) + "\n"
    );
  });

  assert.strictEqual(responses[0].result.serverInfo.name, "villeui-mcp");
  const pwaSpec = JSON.parse(responses[1].result.content[0].text);
  assert.strictEqual(pwaSpec.className, "ville.core.Pwa");
  assert.ok(pwaSpec.statics.includes("registerServiceWorker"), "stdio get_class_spec resolves ville.core.Pwa");
  console.log("✅ [2/4] villeui-mcp real stdio JSON-RPC subprocess transport verified.");
}

async function testContractHarnesses() {
  const { query, parsed } = testing.verifyDataAdapter("laravel", {
    queryInput: { page: 3, pageSize: 15, sortBy: "created_at", sortDir: "desc", search: "west" },
    expectedQueryKeys: ["page", "per_page", "sort"],
    responsePayload: { data: [{ id: 1 }, { id: 2 }], meta: { total: 42, current_page: 3, per_page: 15, last_page: 3 } },
    expectedItemCount: 2,
    expectedTotal: 42,
    expectedHasMore: false
  });
  assert.strictEqual(query.page, 3);
  assert.strictEqual(parsed.items.length, 2);

  const norm = testing.verifyErrorNormalizer("auto", {
    payload: { detail: [{ loc: ["body", "email"], msg: "Invalid email" }] },
    expectedFieldErrors: { email: /Invalid email/ },
    expectedFormErrorCount: 0
  });
  assert.strictEqual(norm.fieldErrors.email, "Invalid email");

  const envVal = await testing.withEnvironment({ "ville.test.flag": "on" }, async () => {
    await testing.flush();
    const { qx } = require(path.join(ROOT, "dist/index.cjs"));
    return qx.$$environment["ville.test.flag"];
  });
  assert.strictEqual(envVal, "on");
  const { qx } = require(path.join(ROOT, "dist/index.cjs"));
  assert.strictEqual(qx.$$environment["ville.test.flag"], undefined, "withEnvironment restores original env");

  const html = testing.renderHtml(() => {
    const { Button } = require(path.join(ROOT, "dist/index.cjs"));
    return new Button("MCP Verified");
  });
  assert.ok(html.includes("<button") && html.includes("MCP Verified"), "renderHtml() produces semantic HTML");
  console.log("✅ [3/4] @villeui/core/testing contract harnesses (verifyDataAdapter, verifyErrorNormalizer, withEnvironment, renderHtml) verified.");
}

function testSkillAndDocsArtifacts() {
  const skillPath = path.join(ROOT, ".agents/skills/adapt-villeui-backend/SKILL.md");
  const guidePath = path.join(ROOT, "llms/backend-integration.md");
  assert.ok(fs.existsSync(skillPath), ".agents/skills/adapt-villeui-backend/SKILL.md exists");
  assert.ok(fs.existsSync(guidePath), "llms/backend-integration.md exists");
  const skillText = fs.readFileSync(skillPath, "utf8");
  assert.ok(skillText.startsWith("---\nname: adapt-villeui-backend\n"), "Skill has valid YAML frontmatter");
  assert.ok(skillText.includes("verifyDataAdapter"), "Skill references @villeui/core/testing harness");
  console.log("✅ [4/4] Agent skill (adapt-villeui-backend) & llms/backend-integration.md verified.");
}

async function runAll() {
  console.log("======================================================================");
  console.log("🧠 VILLE UI v1.0.0 — AI DESIGN INTELLIGENCE & MCP VERIFICATION SUITE");
  console.log("======================================================================");
  await testInProcessMcp();
  await testStdioTransport();
  await testContractHarnesses();
  testSkillAndDocsArtifacts();
  console.log("======================================================================");
  console.log("🎉 ALL 4/4 AI DESIGN INTELLIGENCE, MCP & TESTING HARNESS GATES PASSED!");
  console.log("======================================================================");
}

if (require.main === module) {
  runAll().catch((err) => {
    console.error("❌ test-mcp failed:", err);
    process.exit(1);
  });
}

module.exports = { runAll };
