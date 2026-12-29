#!/usr/bin/env node
"use strict";
/**
 * Ville UI v1.1 Parity Contract & SSR Verification Suite (`tools/test-v11-parity.js`).
 *
 * Verifies every v1.1 widget contract in headless Node.js:
 *  - Named ESM/CJS exports + canonical `ville.ui.*` registration
 *  - Semantic HTML5 root elements (`<kbd>`, `<button>`, `<code>`/`<figure>/<pre tabindex="0">`,
 *    `<dl>/<dt>/<dd>`, `role="group"`, `aspect-ratio`)
 *  - Sub-millisecond headless SSR via `@villeui/core/ssr` (`renderToString`)
 *  - Interactive state transitions, events, clipboard mocking, `Intl.NumberFormat`,
 *    countdown `finish`, and deterministic `dispose()` cleanup.
 */

const assert = require("assert");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const core = require(path.join(ROOT, "dist/index.cjs"));
const ssr = require(path.join(ROOT, "dist/ssr.cjs"));

const {
  ville,
  Kbd,
  Code,
  CloseButton,
  CopyButton,
  AspectRatio,
  Avatar,
  AvatarGroup,
  DataList,
  Statistic,
  Badge
} = core;

const { renderToString } = ssr;

let assertions = 0;
function ok(cond, msg) {
  assert.ok(cond, msg);
  assertions++;
}
function eq(a, b, msg) {
  assert.strictEqual(a, b, msg);
  assertions++;
}

async function run() {
  console.log("======================================================================");
  console.log("🧪 VILLE UI v1.1 PARITY CONTRACT & SSR TEST SUITE");
  console.log("======================================================================");

  // ---------------------------------------------------------------------------
  // 1. Kbd (`ville.ui.typography.Kbd`)
  // ---------------------------------------------------------------------------
  ok(typeof Kbd === "function" && Kbd === ville.ui.typography.Kbd, "Kbd exported and registered");
  const singleKbd = new Kbd("Esc", "md");
  const singleHtml = renderToString(singleKbd, { disposeAfterRender: false });
  ok(singleHtml.startsWith("<kbd ") && singleHtml.includes("ville-kbd"), "Kbd renders bare <kbd>");
  ok(singleHtml.includes('data-size="md"') && singleHtml.includes(">Esc</kbd>"), "Kbd size & text");
  singleKbd.dispose();

  const comboKbd = Kbd.combo(["Ctrl", "Shift", "P"], "+");
  const comboHtml = renderToString(comboKbd, { disposeAfterRender: false });
  ok(comboHtml.includes('data-combo="true"'), "Kbd combo marks data-combo");
  ok(comboHtml.includes("<kbd class=\"ville-kbd-chip\">Ctrl</kbd>") && comboHtml.includes("ville-kbd-sep"), "Kbd combo nests semantic <kbd> chips");
  comboKbd.dispose();
  console.log("✅ [1/8] ville.ui.typography.Kbd (single + combo + SSR) verified.");

  // ---------------------------------------------------------------------------
  // 2. CloseButton (`ville.ui.form.CloseButton`)
  // ---------------------------------------------------------------------------
  ok(typeof CloseButton === "function" && CloseButton === ville.ui.form.CloseButton, "CloseButton exported");
  const closeBtn = new CloseButton("Dismiss dialog", "sm");
  let closeFired = 0;
  closeBtn.addListener("execute", () => { closeFired++; });
  closeBtn.execute();
  eq(closeFired, 1, "CloseButton fires execute event");
  const closeHtml = renderToString(closeBtn, { disposeAfterRender: false });
  ok(closeHtml.startsWith("<button ") && closeHtml.includes('aria-label="Dismiss dialog"'), "CloseButton semantic <button> + aria-label");
  ok(closeHtml.includes("ville-close-btn"), "CloseButton carries base class");
  closeBtn.dispose();
  console.log("✅ [2/8] ville.ui.form.CloseButton (semantic <button>, aria-label, execute) verified.");

  // ---------------------------------------------------------------------------
  // 3. CopyButton (`ville.ui.form.CopyButton`)
  // ---------------------------------------------------------------------------
  ok(typeof CopyButton === "function" && CopyButton === ville.ui.form.CopyButton, "CopyButton exported");
  let clipboardWritten = null;
  const origNavDesc = Object.getOwnPropertyDescriptor(globalThis, "navigator");
  Object.defineProperty(globalThis, "navigator", {
    configurable: true,
    value: {
      clipboard: {
        async writeText(val) {
          clipboardWritten = val;
        }
      }
    }
  });
  try {
    const copyBtn = new CopyButton("npm install @villeui/core", { timeout: 40 });
    let copiedPayload = null;
    copyBtn.addListener("copy", (e) => { copiedPayload = e.getData(); });

    const okCopy = await copyBtn.copy();
    eq(okCopy, true, "CopyButton.copy() resolves true");
    eq(clipboardWritten, "npm install @villeui/core", "CopyButton wrote text to navigator.clipboard");
    eq(copiedPayload, "npm install @villeui/core", "CopyButton fired copy data event");
    eq(copyBtn.getCopied(), true, "CopyButton sets copied=true");
    eq(copyBtn.getLabel(), "Copied", "CopyButton swaps label to Copied");

    const copiedHtml = renderToString(copyBtn, { disposeAfterRender: false });
    ok(copiedHtml.includes('data-copied="true"'), "CopyButton emits data-copied=true");

    await new Promise((r) => setTimeout(r, 70));
    eq(copyBtn.getCopied(), false, "CopyButton resets copied=false after timeout");
    eq(copyBtn.getLabel(), "Copy", "CopyButton restores label to Copy");

    const iconCopy = new CopyButton("secret", { iconOnly: true, timeout: 0 });
    const iconHtml = renderToString(iconCopy, { disposeAfterRender: false });
    ok(iconHtml.includes('aria-label="Copy"'), "CopyButton iconOnly provides aria-label");
    copyBtn.dispose();
    iconCopy.dispose();
  } finally {
    if (origNavDesc) Object.defineProperty(globalThis, "navigator", origNavDesc);
    else delete globalThis.navigator;
  }
  console.log("✅ [3/8] ville.ui.form.CopyButton (Async Clipboard, copied state, timer reset, iconOnly) verified.");

  // ---------------------------------------------------------------------------
  // 4. Code (`ville.ui.typography.Code`)
  // ---------------------------------------------------------------------------
  ok(typeof Code === "function" && Code === ville.ui.typography.Code, "Code exported");
  const inlineCode = new Code("const x = 1 < 2;");
  const inlineHtml = renderToString(inlineCode, { disposeAfterRender: false });
  ok(inlineHtml.startsWith("<code ") && inlineHtml.includes("ville-code"), "Inline Code renders bare <code>");
  ok(inlineHtml.includes("1 &lt; 2"), "Inline Code escapes HTML safely via ville.html.Text");
  inlineCode.dispose();

  const blockCode = new Code("import { Button } from '@villeui/core';", {
    block: true,
    language: "js",
    filename: "main.js",
    copyable: true
  });
  ok(blockCode.isBlock() === true && blockCode.getCopyButton() instanceof CopyButton, "Block Code wires CopyButton");
  const blockHtml = renderToString(blockCode, { disposeAfterRender: false });
  ok(blockHtml.startsWith("<figure ") && blockHtml.includes('data-language="js"'), "Block Code renders <figure>");
  ok(blockHtml.includes("main.js") && blockHtml.includes('tabindex="0"'), "Block Code renders filename & keyboard-focusable <pre tabindex=0>");
  blockCode.dispose();
  console.log("✅ [4/8] ville.ui.typography.Code (inline <code>, block <figure>/<pre tabindex=0>, integrated CopyButton) verified.");

  // ---------------------------------------------------------------------------
  // 5. AspectRatio (`ville.ui.layout.AspectRatio`)
  // ---------------------------------------------------------------------------
  ok(typeof AspectRatio === "function" && AspectRatio === ville.ui.layout.AspectRatio, "AspectRatio exported");
  const ratioBox = new AspectRatio(16 / 9, "contain");
  ratioBox.setRadius("lg");
  const ratioHtml = renderToString(ratioBox, { disposeAfterRender: false });
  ok(ratioHtml.includes("ville-aspect-ratio") && /aspect-ratio:\s*1\.777778/.test(ratioHtml), "AspectRatio sets native CSS aspect-ratio");
  ok(ratioHtml.includes('data-fit="contain"') && ratioHtml.includes('data-radius="lg"'), "AspectRatio sets fit & radius modifiers");
  ratioBox.dispose();
  const defaultRatio = new AspectRatio();
  ok(/aspect-ratio:\s*16\s*\/\s*9/.test(renderToString(defaultRatio, { disposeAfterRender: false })), "AspectRatio default 16 / 9 applied");
  defaultRatio.dispose();
  console.log("✅ [5/8] ville.ui.layout.AspectRatio (native CSS aspect-ratio, fit, radius) verified.");

  // ---------------------------------------------------------------------------
  // 6. AvatarGroup (`ville.ui.basic.AvatarGroup`)
  // ---------------------------------------------------------------------------
  ok(typeof AvatarGroup === "function" && AvatarGroup === ville.ui.basic.AvatarGroup, "AvatarGroup exported");
  const group = new AvatarGroup([
    { name: "Ada Lovelace", status: "online" },
    { name: "Grace Hopper" },
    { name: "Alan Turing" },
    { name: "Margaret Hamilton" },
    { name: "Katherine Johnson" }
  ], 3, "sm");
  eq(group.getOverflowCount(), 2, "AvatarGroup computes +2 overflow");
  const groupHtml = renderToString(group, { disposeAfterRender: false });
  ok(groupHtml.includes('role="group"') && groupHtml.includes("ville-avatar-group"), "AvatarGroup emits role=group");
  ok(groupHtml.includes(">+2<") && groupHtml.includes('aria-label="2 more"'), "AvatarGroup emits +2 overflow badge");
  group.add(new Avatar("Barbara Liskov"));
  eq(group.getOverflowCount(), 3, "AvatarGroup updates overflow after imperative add()");
  group.dispose();
  console.log("✅ [6/8] ville.ui.basic.AvatarGroup (data-driven items, imperative add, max/+N overflow) verified.");

  // ---------------------------------------------------------------------------
  // 7. DataList (`ville.ui.data.DataList`)
  // ---------------------------------------------------------------------------
  ok(typeof DataList === "function" && DataList === ville.ui.data.DataList, "DataList exported");
  const statusBadge = new Badge("Active", "success");
  const dl = new DataList([
    { label: "Package", value: "@villeui/core", copyable: true, hint: "MIT License" },
    { label: "Status", value: statusBadge }
  ], { orientation: "horizontal", columns: 2, striped: true, labelWidth: "10rem" });
  const dlHtml = renderToString(dl, { disposeAfterRender: false });
  ok(dlHtml.startsWith("<dl ") && dlHtml.includes("ville-datalist"), "DataList renders semantic <dl>");
  ok(dlHtml.includes("<dt class=\"ville-datalist-term\">Package</dt>"), "DataList renders <dt>");
  ok(dlHtml.includes("@villeui/core") && dlHtml.includes("MIT License") && dlHtml.includes("ville-copy-btn"), "DataList renders value, hint & CopyButton");
  ok(dlHtml.includes("ville-badge") && dlHtml.includes("Active"), "DataList hosts child Widget inside <dd>");
  ok(dlHtml.includes('data-columns="2"') && dlHtml.includes('data-striped="true"'), "DataList columns & striped attrs");
  dl.dispose();
  statusBadge.dispose();
  console.log("✅ [7/8] ville.ui.data.DataList (semantic <dl>/<dt>/<dd>, nested Widget, copyable, grid columns) verified.");

  // ---------------------------------------------------------------------------
  // 8. Statistic (`ville.ui.data.Statistic`)
  // ---------------------------------------------------------------------------
  ok(typeof Statistic === "function" && Statistic === ville.ui.data.Statistic, "Statistic exported");
  const stat = new Statistic("Monthly Revenue", 48250, {
    locale: "en-US",
    formatOptions: { style: "currency", currency: "USD", maximumFractionDigits: 0 },
    delta: "+14.2%",
    trend: "up",
    description: "vs. prior 30 days",
    size: "lg"
  });
  eq(stat.getFormattedValue(), "$48,250", "Statistic formats currency via Intl.NumberFormat");
  const statHtml = renderToString(stat, { disposeAfterRender: false });
  ok(statHtml.includes('role="group"') && statHtml.includes('aria-label="Monthly Revenue"'), "Statistic accessible group");
  ok(statHtml.includes("$48,250") && statHtml.includes('data-trend="up"') && statHtml.includes("+14.2%"), "Statistic value & trend badge");
  ok(statHtml.includes("vs. prior 30 days"), "Statistic description");
  stat.dispose();

  eq(Statistic.formatDuration(90061000), "1d 01:01:01", "Statistic.formatDuration handles days + HH:MM:SS");
  let finished = 0;
  const countdown = new Statistic("Launch", null, { countdownTarget: Date.now() - 1000 });
  countdown.addListener("finish", () => { finished++; });
  countdown.setCountdownTarget(Date.now() - 500);
  eq(countdown.getFormattedValue(), "00:00:00", "Expired countdown displays 00:00:00");
  eq(finished, 1, "Expired countdown fires finish event");
  countdown.dispose();
  const zeroStat = new Statistic("Open Errors", 0);
  eq(zeroStat.getFormattedValue(), "0", "Statistic formats zero value cleanly");
  zeroStat.dispose();
  console.log("✅ [8/8] ville.ui.data.Statistic (Intl.NumberFormat, trend delta, countdown + finish) verified.");

  console.log("======================================================================");
  console.log(`🎉 ALL 8/8 v1.1 SPRINT 1 PARITY SUITES PASSED (${assertions} strict assertions)!`);
  console.log("======================================================================");
}

run().catch((err) => {
  console.error("❌ v1.1 parity test failure:", err);
  process.exit(1);
});
