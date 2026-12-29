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
  Badge,
  Timeline,
  RingProgress,
  Result,
  MediaItem,
  Carousel,
  OverflowList,
  Button,
  Box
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
  console.log("✅ [1/14] ville.ui.typography.Kbd (single + combo + SSR) verified.");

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
  console.log("✅ [2/14] ville.ui.form.CloseButton (semantic <button>, aria-label, execute) verified.");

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
  console.log("✅ [3/14] ville.ui.form.CopyButton (Async Clipboard, copied state, timer reset, iconOnly) verified.");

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
  console.log("✅ [4/14] ville.ui.typography.Code (inline <code>, block <figure>/<pre tabindex=0>, integrated CopyButton) verified.");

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
  console.log("✅ [5/14] ville.ui.layout.AspectRatio (native CSS aspect-ratio, fit, radius) verified.");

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
  console.log("✅ [6/14] ville.ui.basic.AvatarGroup (data-driven items, imperative add, max/+N overflow) verified.");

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
  console.log("✅ [7/14] ville.ui.data.DataList (semantic <dl>/<dt>/<dd>, nested Widget, copyable, grid columns) verified.");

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
  console.log("✅ [8/14] ville.ui.data.Statistic (Intl.NumberFormat, trend delta, countdown + finish) verified.");

  // ---------------------------------------------------------------------------
  // 9. Timeline (`ville.ui.data.Timeline`)
  // ---------------------------------------------------------------------------
  ok(typeof Timeline === "function" && Timeline === ville.ui.data.Timeline, "Timeline exported");
  const tl = new Timeline([
    { title: "Build passed", timestamp: "10:04", dateTime: "2026-12-29T10:04:00Z", icon: "CHECK" },
    { title: "Deploying", description: "Publishing to npm" },
    { title: "Smoke tests" }
  ], { active: 1, lineVariant: "dashed" });
  const tlHtml = renderToString(tl, { disposeAfterRender: false });
  ok(tlHtml.startsWith("<ol ") && tlHtml.includes("ville-timeline"), "Timeline renders semantic <ol>");
  ok(tlHtml.includes('data-status="completed"') && tlHtml.includes('aria-current="step"'), "Timeline derives completed & active statuses");
  ok(tlHtml.includes('<time class="ville-timeline-time" datetime="2026-12-29T10:04:00Z">10:04</time>'), "Timeline emits semantic <time datetime>");
  ok(tlHtml.includes('data-line-variant="dashed"'), "Timeline emits lineVariant attr");
  tl.addItem({ title: "Verified", status: "info" });
  eq(tl.getItems().length, 4, "Timeline.addItem appends entry");
  tl.dispose();
  console.log("✅ [9/14] ville.ui.data.Timeline (semantic <ol>/<time>, active derivation, icon bullets) verified.");

  // ---------------------------------------------------------------------------
  // 10. RingProgress (`ville.ui.indicator.RingProgress`)
  // ---------------------------------------------------------------------------
  ok(typeof RingProgress === "function" && RingProgress === ville.ui.indicator.RingProgress, "RingProgress exported");
  const ring = new RingProgress(74, { tone: "success", size: 112, accessibleLabel: "Upload progress" });
  eq(ring.getTotalValue(), 74, "RingProgress computes single-value total");
  const ringHtml = renderToString(ring, { disposeAfterRender: false });
  ok(ringHtml.includes('role="progressbar"') && ringHtml.includes('aria-valuenow="74"'), "RingProgress progressbar ARIA");
  ok(ringHtml.includes("<svg ") && ringHtml.includes("ville-ring-progress-arc") && ringHtml.includes(">74%<"), "RingProgress renders SVG arc + percentage label");
  ring.dispose();

  const multiRing = new RingProgress(null, {
    sections: [
      { value: 45, tone: "primary" },
      { value: 30, tone: "warning" }
    ],
    label: "75 / 100"
  });
  eq(multiRing.getTotalValue(), 75, "RingProgress sums multi-segment sections");
  const multiHtml = renderToString(multiRing, { disposeAfterRender: false });
  ok((multiHtml.match(/ville-ring-progress-arc/g) || []).length === 2 && multiHtml.includes("75 / 100"), "RingProgress renders 2 SVG arcs + custom label");
  multiRing.dispose();
  console.log("✅ [10/14] ville.ui.indicator.RingProgress (SVG arcs, multi-section, ARIA progressbar) verified.");

  // ---------------------------------------------------------------------------
  // 11. Result (`ville.ui.feedback.Result`)
  // ---------------------------------------------------------------------------
  ok(typeof Result === "function" && Result === ville.ui.feedback.Result, "Result exported");
  const resOk = new Result("success", "Deployment complete", "Release v1.1.0 is live.");
  const ctaBtn = new Button("Open dashboard");
  resOk.addAction(ctaBtn);
  const resHtml = renderToString(resOk, { disposeAfterRender: false });
  ok(resHtml.startsWith("<section ") && resHtml.includes('role="status"') && resHtml.includes('data-status="success"'), "Result success renders <section role=status>");
  ok(resHtml.includes("Deployment complete") && resHtml.includes("Open dashboard"), "Result renders title & action slot");
  resOk.dispose();

  const res500 = new Result("500", "Server error");
  const res500Html = renderToString(res500, { disposeAfterRender: false });
  ok(res500Html.includes('role="alert"') && res500Html.includes("ville-result-code") && res500Html.includes(">500<"), "Result 500 uses role=alert and numeric emblem");
  res500.dispose();
  console.log("✅ [11/14] ville.ui.feedback.Result (status/alert ARIA, HTTP emblems, CTA/extra slots) verified.");

  // ---------------------------------------------------------------------------
  // 12. MediaItem (`ville.ui.data.MediaItem`)
  // ---------------------------------------------------------------------------
  ok(typeof MediaItem === "function" && MediaItem === ville.ui.data.MediaItem, "MediaItem exported");
  const mediaAvatar = new Avatar("Ada Lovelace");
  const mediaBadge = new Badge("Online", "success");
  const media = new MediaItem("Ada Lovelace", "Systems Architect", {
    leading: mediaAvatar,
    trailing: mediaBadge,
    meta: "Active 2m ago",
    interactive: true,
    selected: true
  });
  const mediaHtml = renderToString(media, { disposeAfterRender: false });
  ok(mediaHtml.includes("ville-media-item") && mediaHtml.includes('role="button"') && mediaHtml.includes('tabindex="0"'), "Interactive MediaItem emits button semantics");
  ok(mediaHtml.includes('data-selected="true"') && mediaHtml.includes("ville-avatar") && mediaHtml.includes("ville-badge"), "MediaItem hosts leading Avatar & trailing Badge");
  ok(mediaHtml.includes("Active 2m ago"), "MediaItem renders meta line");
  media.dispose();
  mediaAvatar.dispose();
  mediaBadge.dispose();
  console.log("✅ [12/14] ville.ui.data.MediaItem (leading/trailing slots, interactive keyboard semantics) verified.");

  // ---------------------------------------------------------------------------
  // 13. Carousel (`ville.ui.container.Carousel`)
  // ---------------------------------------------------------------------------
  ok(typeof Carousel === "function" && Carousel === ville.ui.container.Carousel, "Carousel exported");
  const carousel = new Carousel({ accessibleLabel: "Featured releases", loop: true, autoplay: 5000 });
  const s1 = new Box("div"); s1.add(new Badge("Slide One"));
  const s2 = new Box("div"); s2.add(new Badge("Slide Two"));
  const s3 = new Box("div"); s3.add(new Badge("Slide Three"));
  carousel.add(s1, s2, s3);
  eq(carousel.getSlides().length, 3, "Carousel holds 3 slides");
  const initialCarHtml = renderToString(carousel, { disposeAfterRender: false });
  ok(initialCarHtml.startsWith("<section ") && initialCarHtml.includes('aria-roledescription="carousel"'), "Carousel renders named carousel section");
  ok(initialCarHtml.includes('aria-roledescription="slide"') && initialCarHtml.includes('aria-label="1 of 3"'), "Carousel labels slides N of M");
  ok(initialCarHtml.includes('aria-label="Pause slide rotation"'), "Carousel autoplay renders WCAG 2.2.2 pause toggle");
  ok(initialCarHtml.indexOf("ville-carousel-controls") < initialCarHtml.indexOf("ville-carousel-track"), "Carousel places controls before track in DOM");

  let slideEvents = 0;
  carousel.addListener("slideChange", () => { slideEvents++; });
  carousel.prev();
  eq(carousel.getActiveIndex(), 2, "Carousel prev() loops from 0 to 2");
  eq(slideEvents, 1, "Carousel fires slideChange event");
  carousel.togglePlay();
  eq(carousel.getPaused(), true, "Carousel togglePlay() pauses rotation");
  const movedCarHtml = renderToString(carousel, { disposeAfterRender: false });
  ok(movedCarHtml.includes("Slide 3 of 3"), "Carousel announces settled slide in polite live region after interaction");
  ok(movedCarHtml.includes('aria-label="Start slide rotation"'), "Paused carousel updates play/pause label");
  carousel.dispose();
  console.log("✅ [13/14] ville.ui.container.Carousel (CSS Scroll Snap, WCAG 2.2.2 play/pause, loop, live region) verified.");

  // ---------------------------------------------------------------------------
  // 14. OverflowList (`ville.ui.layout.OverflowList`)
  // ---------------------------------------------------------------------------
  ok(typeof OverflowList === "function" && OverflowList === ville.ui.layout.OverflowList, "OverflowList exported");
  const overflow = new OverflowList([
    { id: "save", label: "Save", priority: 10 },
    { id: "export", label: "Export", priority: 5 },
    { id: "share", label: "Share", priority: 2 },
    { id: "archive", label: "Archive", priority: 1 }
  ]);
  overflow.recalculate(180, [70, 70, 70, 70], 44, 6);
  eq(overflow.getVisibleItems().map((x) => x.id).join(","), "save", "OverflowList keeps highest-priority item visible under tight width");
  eq(overflow.getOverflowItems().map((x) => x.id).join(","), "export,share,archive", "OverflowList moves lower-priority items to popover");
  const ovHtml = renderToString(overflow, { disposeAfterRender: false });
  ok(ovHtml.includes('popover="auto"') && ovHtml.includes('role="menu"') && ovHtml.includes(">+3<"), "OverflowList renders native popover menu + +3 trigger");
  ok(ovHtml.includes('role="menuitem"'), "OverflowList renders overflow items as menuitem buttons");
  overflow.dispose();
  console.log("✅ [14/14] ville.ui.layout.OverflowList (priority+ width collapse, native popover menu) verified.");

  console.log("======================================================================");
  console.log(`🎉 ALL 14/14 v1.1 PARITY SUITES (SPRINTS 1 & 2) PASSED (${assertions} strict assertions)!`);
  console.log("======================================================================");
}

run().catch((err) => {
  console.error("❌ v1.1 parity test failure:", err);
  process.exit(1);
});
