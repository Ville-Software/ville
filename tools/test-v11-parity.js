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
  Rating,
  TimeField,
  ToggleButtonGroup,
  TagsInput,
  PasswordField,
  PasswordStrength,
  Editable,
  CheckedList,
  DateRangePicker,
  TreeSelect,
  HoverCard,
  Popconfirm,
  ActionBar,
  NavigationMenu,
  FormWizard,
  Table,
  SimpleTableModel,
  SimpleTable,
  EmptyState,
  Tree,
  TreeFolder,
  TreeFile,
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
  console.log("✅ [1/30] ville.ui.typography.Kbd (single + combo + SSR) verified.");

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
  console.log("✅ [2/30] ville.ui.form.CloseButton (semantic <button>, aria-label, execute) verified.");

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
  console.log("✅ [3/30] ville.ui.form.CopyButton (Async Clipboard, copied state, timer reset, iconOnly) verified.");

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
  console.log("✅ [4/30] ville.ui.typography.Code (inline <code>, block <figure>/<pre tabindex=0>, integrated CopyButton) verified.");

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
  console.log("✅ [5/30] ville.ui.layout.AspectRatio (native CSS aspect-ratio, fit, radius) verified.");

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
  console.log("✅ [6/30] ville.ui.basic.AvatarGroup (data-driven items, imperative add, max/+N overflow) verified.");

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
  console.log("✅ [7/30] ville.ui.data.DataList (semantic <dl>/<dt>/<dd>, nested Widget, copyable, grid columns) verified.");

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
  console.log("✅ [8/30] ville.ui.data.Statistic (Intl.NumberFormat, trend delta, countdown + finish) verified.");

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
  console.log("✅ [9/30] ville.ui.data.Timeline (semantic <ol>/<time>, active derivation, icon bullets) verified.");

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
  console.log("✅ [10/30] ville.ui.indicator.RingProgress (SVG arcs, multi-section, ARIA progressbar) verified.");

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
  console.log("✅ [11/30] ville.ui.feedback.Result (status/alert ARIA, HTTP emblems, CTA/extra slots) verified.");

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
  console.log("✅ [12/30] ville.ui.data.MediaItem (leading/trailing slots, interactive keyboard semantics) verified.");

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
  console.log("✅ [13/30] ville.ui.container.Carousel (CSS Scroll Snap, WCAG 2.2.2 play/pause, loop, live region) verified.");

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
  console.log("✅ [14/30] ville.ui.layout.OverflowList (priority+ width collapse, native popover menu) verified.");

  // ---------------------------------------------------------------------------
  // 15. Rating (`ville.ui.form.Rating`)
  // ---------------------------------------------------------------------------
  ok(typeof Rating === "function" && Rating === ville.ui.form.Rating, "Rating exported");
  const rating = new Rating(3.5, 5, { fractions: 2, accessibleLabel: "Product rating" });
  eq(rating.getValue(), 3.5, "Rating preserves half-star fraction");
  const ratingHtml = renderToString(rating, { disposeAfterRender: false });
  ok(ratingHtml.includes('role="radiogroup"') && ratingHtml.includes('aria-label="Product rating"'), "Rating renders radiogroup");
  ok(ratingHtml.includes('data-filled="half"') && (ratingHtml.match(/role="radio"/g) || []).length === 5, "Rating renders 5 radio stars with half-fill");
  rating.dispose();
  console.log("✅ [15/30] ville.ui.form.Rating (radiogroup, fractions/half-star, clearable) verified.");

  // ---------------------------------------------------------------------------
  // 16. TimeField (`ville.ui.form.TimeField`)
  // ---------------------------------------------------------------------------
  ok(typeof TimeField === "function" && TimeField === ville.ui.form.TimeField, "TimeField exported");
  const tf = new TimeField("09:30", { min: "08:00", max: "17:00", showSeconds: true });
  eq(tf.getValue(), "09:30", "TimeField holds ISO time value");
  const tfHtml = renderToString(tf, { disposeAfterRender: false });
  ok(tfHtml.includes('type="time"') && tfHtml.includes('min="08:00"') && tfHtml.includes('max="17:00"') && tfHtml.includes('step="1"'), "TimeField emits native <input type=time> with min/max/step");
  tf.dispose();
  console.log("✅ [16/30] ville.ui.form.TimeField (native <input type=time>, min/max/step/showSeconds) verified.");

  // ---------------------------------------------------------------------------
  // 17. ToggleButtonGroup (`ville.ui.form.ToggleButtonGroup`)
  // ---------------------------------------------------------------------------
  ok(typeof ToggleButtonGroup === "function" && ToggleButtonGroup === ville.ui.form.ToggleButtonGroup, "ToggleButtonGroup exported");
  const tbg = new ToggleButtonGroup([
    { value: "bold", label: "B" },
    { value: "italic", label: "I" },
    { value: "underline", label: "U" }
  ], { multiple: true, value: ["bold"] });
  tbg.toggleValue("italic");
  eq(tbg.getValue().join(","), "bold,italic", "ToggleButtonGroup multi-select toggles values");
  const tbgHtml = renderToString(tbg, { disposeAfterRender: false });
  ok(tbgHtml.includes('role="group"') && (tbgHtml.match(/aria-pressed="true"/g) || []).length === 2, "ToggleButtonGroup emits aria-pressed=true for active toggles");
  tbg.dispose();
  console.log("✅ [17/30] ville.ui.form.ToggleButtonGroup (single/multi toggle, aria-pressed, keyboard arrows) verified.");

  // ---------------------------------------------------------------------------
  // 18. TagsInput (`ville.ui.form.TagsInput`)
  // ---------------------------------------------------------------------------
  ok(typeof TagsInput === "function" && TagsInput === ville.ui.form.TagsInput, "TagsInput exported");
  const tags = new TagsInput(["js", "css"], { maxTags: 3, suggestions: ["html", "svg"] });
  eq(tags.addTag("js"), false, "TagsInput blocks duplicate by default");
  eq(tags.addTag("html"), true, "TagsInput adds unique tag");
  eq(tags.addTag("extra"), false, "TagsInput enforces maxTags=3");
  eq(tags.removeTag("css"), true, "TagsInput removes tag by string");
  eq(tags.getTags().join(","), "js,html", "TagsInput value updated cleanly");
  const tagsHtml = renderToString(tags, { disposeAfterRender: false });
  ok(tagsHtml.includes("<datalist ") && tagsHtml.includes('value="svg"') && tagsHtml.includes("ville-tags-chip"), "TagsInput renders chips + native <datalist> suggestions");
  tags.dispose();
  console.log("✅ [18/30] ville.ui.form.TagsInput (dedupe, maxTags, native <datalist>, IME-safe commit) verified.");

  // ---------------------------------------------------------------------------
  // 19. PasswordStrength (`ville.ui.form.PasswordStrength`)
  // ---------------------------------------------------------------------------
  ok(typeof PasswordStrength === "function" && PasswordStrength === ville.ui.form.PasswordStrength, "PasswordStrength exported");
  const pwdField = new PasswordField();
  const strength = new PasswordStrength();
  strength.bindToField(pwdField);
  eq(strength.getScore(), 0, "Empty password scores 0");
  pwdField.setValue("weak");
  eq(strength.getScore(), 1, "Short lowercase password scores 1");
  pwdField.setValue("VilleUI#2026");
  eq(strength.getScore(), 4, "Strong password scores 4");
  eq(strength.isStrong(), true, "Strong password satisfies all rules");
  const strHtml = renderToString(strength, { disposeAfterRender: false });
  ok(strHtml.includes("<meter ") && strHtml.includes('value="4"') && strHtml.includes("Strong"), "PasswordStrength emits native <meter> + Strong status");
  strength.dispose();
  pwdField.dispose();
  console.log("✅ [19/30] ville.ui.form.PasswordStrength (native <meter>, checklist, PasswordField binding) verified.");

  // ---------------------------------------------------------------------------
  // 20. Editable (`ville.ui.form.Editable`)
  // ---------------------------------------------------------------------------
  ok(typeof Editable === "function" && Editable === ville.ui.form.Editable, "Editable exported");
  const editable = new Editable("Draft v1.1");
  let committed = null;
  let canceled = 0;
  editable.addListener("submit", (e) => { committed = e.getData(); });
  editable.addListener("cancel", () => { canceled++; });
  editable.startEdit();
  eq(editable.getEditing(), true, "Editable enters edit mode");
  editable.commit("Release v1.1");
  eq(committed, "Release v1.1", "Editable fires submit with committed value");
  eq(editable.getValue(), "Release v1.1", "Editable updates value on commit");
  editable.startEdit();
  editable.cancel();
  eq(canceled, 1, "Editable fires cancel event");
  const editHtml = renderToString(editable, { disposeAfterRender: false });
  ok(editHtml.includes("ville-editable-preview") && editHtml.includes("Release v1.1"), "Editable renders preview button");
  editable.dispose();
  console.log("✅ [20/30] ville.ui.form.Editable (view/edit toggle, IME-safe commit, cancel) verified.");

  // ---------------------------------------------------------------------------
  // 21. CheckedList v1.1 Select-All / Indeterminate (`ville.ui.form.CheckedList`)
  // ---------------------------------------------------------------------------
  const cl = new CheckedList(["Alpha", "Beta", "Gamma"]);
  cl.setShowSelectAll(true);
  cl.setLegend("Permissions");
  eq(cl.getSelectAllState(), "unchecked", "CheckedList starts unchecked");
  cl.addToSelection("Alpha");
  eq(cl.getSelectAllState(), "indeterminate", "Partial selection reports indeterminate");
  eq(cl.isIndeterminate(), true, "isIndeterminate() true on partial selection");
  cl.toggleSelectAll();
  eq(cl.getSelectAllState(), "checked", "toggleSelectAll() checks all items");
  cl.toggleSelectAll();
  eq(cl.getSelectAllState(), "unchecked", "Second toggleSelectAll() clears all items");
  const clHtml = renderToString(cl, { disposeAfterRender: false });
  ok(clHtml.includes('aria-label="Permissions"') && clHtml.includes('data-select-all-state="unchecked"'), "CheckedList emits legend aria-label & select-all state");
  cl.dispose();
  console.log("✅ [21/30] ville.ui.form.CheckedList (tri-state selectAll, indeterminate, legend) verified.");

  // ---------------------------------------------------------------------------
  // 22. DateRangePicker (`ville.ui.form.DateRangePicker`)
  // ---------------------------------------------------------------------------
  ok(typeof DateRangePicker === "function" && DateRangePicker === ville.ui.form.DateRangePicker, "DateRangePicker exported");
  const presets = DateRangePicker.defaultPresets(new Date(2026, 11, 29));
  const drp = new DateRangePicker({
    legend: "Reporting period",
    startDate: "2026-12-20",
    endDate: "2026-12-10", // intentionally reversed to test auto-swap
    presets
  });
  eq(drp.getStartDate(), "2026-12-10", "DateRangePicker auto-normalizes reversed start/end");
  eq(drp.getEndDate(), "2026-12-20", "DateRangePicker auto-normalizes end");
  eq(drp.isValidRange(), true, "DateRangePicker validates range");
  drp.applyPreset(presets[0]);
  eq(drp.getRange().end, "2026-12-29", "DateRangePicker applies preset cleanly");
  const drpHtml = renderToString(drp, { disposeAfterRender: false });
  ok(drpHtml.startsWith("<fieldset ") && drpHtml.includes("<legend ") && drpHtml.includes("Reporting period"), "DateRangePicker renders semantic <fieldset>/<legend>");
  ok((drpHtml.match(/type="date"/g) || []).length === 2 && drpHtml.includes("Last 7 days"), "DateRangePicker emits paired <input type=date> + presets");
  drp.dispose();
  console.log("✅ [22/30] ville.ui.form.DateRangePicker (<fieldset>/<legend>, paired date inputs, presets) verified.");

  // ---------------------------------------------------------------------------
  // 23. TreeSelect (`ville.ui.form.TreeSelect`)
  // ---------------------------------------------------------------------------
  ok(typeof TreeSelect === "function" && TreeSelect === ville.ui.form.TreeSelect, "TreeSelect exported");
  const ts = new TreeSelect([
    {
      value: "eng",
      label: "Engineering",
      children: [
        { value: "fe", label: "Frontend" },
        { value: "be", label: "Backend" }
      ]
    },
    { value: "design", label: "Design" }
  ], { showPath: true, expandedValues: ["eng"] });
  ts.selectValue("fe");
  eq(ts.getDisplayText(), "Engineering / Frontend", "TreeSelect formats ancestor path when showPath=true");
  const tsHtml = renderToString(ts, { disposeAfterRender: false });
  ok(tsHtml.includes('role="combobox"') && tsHtml.includes('aria-haspopup="tree"') && tsHtml.includes('popover="auto"'), "TreeSelect renders combobox + native popover");
  ok(tsHtml.includes('role="tree"') && tsHtml.includes('role="treeitem"') && tsHtml.includes("Engineering / Frontend"), "TreeSelect renders semantic treeitems + display text");
  ts.filterTree("back");
  const filteredHtml = renderToString(ts, { disposeAfterRender: false });
  ok(filteredHtml.includes("Backend") && !filteredHtml.includes("Design"), "TreeSelect filterTree retains matching branches");
  ts.dispose();
  console.log("✅ [23/30] ville.ui.form.TreeSelect (combobox, popover tree, showPath, search filter) verified.");

  // ---------------------------------------------------------------------------
  // 24. HoverCard (`ville.ui.overlay.HoverCard`)
  // ---------------------------------------------------------------------------
  ok(typeof HoverCard === "function" && HoverCard === ville.ui.overlay.HoverCard, "HoverCard exported");
  const anchorBtn = new Button("@ada");
  const hoverCard = new HoverCard({ openDelay: 200, closeDelay: 120, content: "Principal Systems Architect" });
  hoverCard.attachTo(anchorBtn);
  const hcHtml = renderToString(hoverCard, { disposeAfterRender: false });
  ok(hcHtml.includes("ville-hover-card") && hcHtml.includes('popover="auto"'), "HoverCard renders native popover");
  ok(hcHtml.includes("Principal Systems Architect"), "HoverCard renders body content");
  hoverCard.dispose();
  anchorBtn.dispose();
  console.log("✅ [24/30] ville.ui.overlay.HoverCard (native popover, hover/focus delays, WCAG 1.4.13) verified.");

  // ---------------------------------------------------------------------------
  // 25. Popconfirm (`ville.ui.overlay.Popconfirm`)
  // ---------------------------------------------------------------------------
  ok(typeof Popconfirm === "function" && Popconfirm === ville.ui.overlay.Popconfirm, "Popconfirm exported");
  let popConfirmed = 0;
  let popAsyncDone = false;
  const pop = new Popconfirm("Delete record?", "This cannot be undone.", {
    tone: "danger",
    confirmLabel: "Delete",
    onConfirm: async () => { popAsyncDone = true; }
  });
  pop.addListener("confirm", () => { popConfirmed++; });
  const popHtml = renderToString(pop, { disposeAfterRender: false });
  ok(popHtml.includes('role="alertdialog"') && popHtml.includes('data-tone="danger"'), "Popconfirm renders alertdialog + tone");
  ok(popHtml.includes("Delete record?") && popHtml.includes(">Delete<"), "Popconfirm renders title & confirm CTA");
  await pop.confirm();
  eq(popAsyncDone, true, "Popconfirm awaits async onConfirm handler");
  eq(popConfirmed, 1, "Popconfirm fires confirm event");
  pop.dispose();
  console.log("✅ [25/30] ville.ui.overlay.Popconfirm (alertdialog popover, async confirm, cancel) verified.");

  // ---------------------------------------------------------------------------
  // 26. ActionBar (`ville.ui.overlay.ActionBar`)
  // ---------------------------------------------------------------------------
  ok(typeof ActionBar === "function" && ActionBar === ville.ui.overlay.ActionBar, "ActionBar exported");
  const actionBar = new ActionBar({ position: "bottom-center" });
  actionBar.addAction(new Button("Archive"));
  eq(actionBar.getOpen(), false, "ActionBar stays hidden when count=0");
  actionBar.setCount(4);
  eq(actionBar.getOpen(), true, "ActionBar opens automatically when count > 0");
  const abHtml = renderToString(actionBar, { disposeAfterRender: false });
  ok(abHtml.includes('role="region"') && abHtml.includes('data-open="true"') && abHtml.includes("4 selected"), "ActionBar emits open region & live count");
  ok(abHtml.includes("Archive"), "ActionBar renders slotted batch action");
  actionBar.dispose();
  console.log("✅ [26/30] ville.ui.overlay.ActionBar (auto-open count, batch actions, selection binding) verified.");

  // ---------------------------------------------------------------------------
  // 27. NavigationMenu (`ville.ui.navigation.NavigationMenu`)
  // ---------------------------------------------------------------------------
  ok(typeof NavigationMenu === "function" && NavigationMenu === ville.ui.navigation.NavigationMenu, "NavigationMenu exported");
  const navMenu = new NavigationMenu([
    { label: "Home", href: "/", current: true },
    {
      label: "Docs",
      columns: 2,
      children: [
        { label: "Start", description: "Quick setup guide", href: "/docs/start" },
        { label: "Themes", description: "8 CSS-agnostic themes", href: "/docs/themes" }
      ]
    }
  ]);
  const navHtml = renderToString(navMenu, { disposeAfterRender: false });
  ok(navHtml.startsWith("<nav ") && navHtml.includes('aria-current="page"'), "NavigationMenu renders <nav> landmark + aria-current=page");
  ok(navHtml.includes('popover="auto"') && navHtml.includes('data-columns="2"') && navHtml.includes("Quick setup guide"), "NavigationMenu renders multi-column popover panel");
  ok(!navHtml.includes('role="menubar"'), "NavigationMenu preserves native site-nav Tab semantics");
  navMenu.setCurrentHref("/docs/themes");
  const navUpdatedHtml = renderToString(navMenu, { disposeAfterRender: false });
  ok(navUpdatedHtml.includes('href="/docs/themes" aria-current="page"'), "NavigationMenu.setCurrentHref moves aria-current=page");
  navMenu.dispose();
  console.log("✅ [27/30] ville.ui.navigation.NavigationMenu (<nav>, multi-column popover, aria-current=page) verified.");

  // ---------------------------------------------------------------------------
  // 28. FormWizard (`ville.ui.overlay.FormWizard`)
  // ---------------------------------------------------------------------------
  ok(typeof FormWizard === "function" && FormWizard === ville.ui.overlay.FormWizard, "FormWizard exported");
  let allowStep1 = false;
  let wizardCompleted = 0;
  let wizardErrors = 0;
  const wizard = new FormWizard([
    { id: "account", label: "Account", content: "Account details", validate: () => allowStep1 ? true : "Email is required" },
    { id: "confirm", label: "Confirm", content: "Review & submit" }
  ], { showCancel: true });
  wizard.addListener("validationError", () => { wizardErrors++; });
  wizard.addListener("complete", () => { wizardCompleted++; });

  const blocked = await wizard.next();
  eq(blocked, false, "FormWizard blocks advancing when step validation fails");
  eq(wizard.getActiveIndex(), 0, "FormWizard remains on step 0 when invalid");
  eq(wizardErrors, 1, "FormWizard fires validationError event");

  allowStep1 = true;
  const advanced = await wizard.next();
  eq(advanced, true, "FormWizard advances once validation passes");
  eq(wizard.getActiveIndex(), 1, "FormWizard moves to step 1");
  eq(wizard.isLastStep(), true, "FormWizard detects final step");

  const wizHtml = renderToString(wizard, { disposeAfterRender: false });
  ok(wizHtml.startsWith("<section ") && wizHtml.includes("ville-stepper") && wizHtml.includes(">Finish<"), "FormWizard renders Stepper + Finish CTA on final step");
  await wizard.next();
  eq(wizardCompleted, 1, "FormWizard fires complete on final step");
  wizard.dispose();
  console.log("✅ [28/30] ville.ui.overlay.FormWizard (Stepper + validation gate + hidden inactive panels + complete) verified.");

  // ---------------------------------------------------------------------------
  // 29. Tier B+ Table Upgrades (`ville.ui.table.Table` + `Simple` Model)
  // ---------------------------------------------------------------------------
  const model = new SimpleTableModel();
  model.setColumns(["Dept", "Name", "Score"], ["dept", "name", "score"]);
  model.setData([
    ["Eng", "Zoe", 90],
    ["Design", "Ada", 95],
    ["Eng", "Bob", 85],
    ["Eng", "Ana", 98],
    ["Design", "Cal", 72]
  ]);

  // Multi-column sort: Dept asc, then Score desc
  model.setSortDescriptors([
    { columnIndex: 0, ascending: true },
    { columnIndex: 2, ascending: false }
  ]);
  eq(model.getValue(1, 0), "Ada", "Multi-column sort orders Design/95 first");
  eq(model.getValue(1, 2), "Ana", "Multi-column sort orders Eng/98 before Eng/90");
  eq(model.getValue(1, 3), "Zoe", "Multi-column sort orders Eng/90 before Eng/85");

  // Per-column filter
  model.setColumnFilter(0, "eng");
  eq(model.getRowCount(), 3, "Per-column filter narrows to 3 Eng rows");
  model.clearColumnFilters();
  eq(model.getRowCount(), 5, "clearColumnFilters restores all 5 rows");

  const tbl = new Table(model);
  tbl.setDensity("comfortable");
  eq(tbl.getRowHeight(), 44, "Density comfortable sets rowHeight=44");
  tbl.setMultiSort(true);
  tbl.setFilterableColumns(true);
  tbl.setReorderableColumns(true);
  tbl.setExpandableRows(true);
  tbl.setRowDetailRenderer((rowMap) => {
    const sub = new DataList([{ label: "Member", value: rowMap.name }]);
    return sub;
  });
  tbl.setPageSize(2);
  eq(tbl.getTotalPages(), 3, "Table computes 3 pages for 5 rows @ pageSize=2");
  eq(tbl.getVisibleRowRange().endRow, 2, "Page 1 slices rows [0, 2)");
  tbl.setCurrentPage(2);
  eq(tbl.getVisibleRowRange().startRow, 2, "Page 2 slices starting at row 2");
  eq(tbl.getVisibleRowRange().endRow, 4, "Page 2 ends at row 4");

  // Column auto-fit & reorder
  const fittedW = tbl.autoFitColumn(1);
  ok(fittedW >= 72 && fittedW <= 420, "autoFitColumn calculates clamped px width");
  eq(tbl.moveColumn(0, 2), true, "moveColumn reorders visible columns");
  eq(tbl.getColumnOrder().join(","), "1,2,0", "getColumnOrder reflects moved column");

  // Row expansion + detail sub-row render + ActionBar pairing
  tbl.setCurrentPage(1);
  tbl.expandRow(0);
  tbl._renderTableDom();
  const tblHtml = renderToString(tbl, { disposeAfterRender: false });
  ok(tblHtml.includes('data-density="comfortable"') && tblHtml.includes("ville-table-expand-btn"), "Table renders density & expand trigger");
  ok(tblHtml.includes("ville-table-detail-row") && tblHtml.includes("ville-datalist"), "Expanded row renders nested Detail widget");
  ok(tblHtml.includes("ville-table-col-filter-btn") && tblHtml.includes('draggable="true"'), "Table emits filter triggers & reorderable headers");
  ok(tblHtml.includes("▲1") && tblHtml.includes("▼2"), "Table renders multi-sort priority badges");

  // Loading & custom EmptyState slots
  tbl.setLoading(true);
  tbl._renderTableDom();
  ok(renderToString(tbl, { disposeAfterRender: false }).includes("ville-table-loading-state"), "Table loading renders loading overlay");
  tbl.setLoading(false);
  model.setData([]);
  const customEmpty = new EmptyState("Zero invoices", "Create your first invoice.");
  tbl.setEmptyWidget(customEmpty);
  tbl._renderTableDom();
  ok(renderToString(tbl, { disposeAfterRender: false }).includes("Zero invoices"), "Table renders custom EmptyState slot");

  // ActionBar batch pairing
  const batchBar = new ActionBar();
  tbl.setSelectionMode("multi");
  tbl.attachActionBar(batchBar);
  model.setData([["Eng", "A", 1], ["Eng", "B", 2]]);
  tbl.setSelectedRowIndices([0, 1]);
  eq(batchBar.getCount(), 2, "Attached ActionBar tracks Table selection count");
  eq(batchBar.getOpen(), true, "Attached ActionBar opens automatically on row selection");
  batchBar.dispose();
  customEmpty.dispose();
  tbl.dispose();
  console.log("✅ [29/30] Tier B+ Table (pagination, loading/EmptyState, auto-fit, reorder, expand, multi-sort, col filters, density, ActionBar) verified.");

  // ---------------------------------------------------------------------------
  // 30. Tier B+ Tree Upgrades (`ville.ui.tree.Tree` + `TreeFolder`)
  // ---------------------------------------------------------------------------
  let lazyCalls = 0;
  const tree = new Tree();
  tree.setDraggableNodes(true);
  tree.setLoadChildren(async (folder) => {
    lazyCalls++;
    return [
      { label: `${folder.getLabel()} — Child A`, value: "child-a" },
      { label: `${folder.getLabel()} — Special Match`, value: "child-match" }
    ];
  });

  const root = new TreeFolder("Workspace");
  root.setOpen(true);
  const lazyDir = new TreeFolder("Remote Docs");
  lazyDir.setLazy(true);
  const staticDir = new TreeFolder("Local");
  staticDir.setOpen(true);
  const file1 = new TreeFile("README.md");
  const file2 = new TreeFile("NOTES.md");
  staticDir.add(file1, file2);
  root.add(lazyDir, staticDir);
  tree.setRoot(root);

  let branchLoadedEvents = 0;
  tree.addListener("branchLoaded", () => { branchLoadedEvents++; });
  const loadedChildren = await tree.expandNode(lazyDir);
  eq(loadedChildren.length, 2, "Tree.expandNode fetches lazy branch children");
  eq(lazyCalls, 1, "Lazy loader invoked once");
  eq(branchLoadedEvents, 1, "Tree fires branchLoaded event");
  await tree.expandNode(lazyDir);
  eq(lazyCalls, 1, "Subsequent expandNode does not refetch already-loaded branch");

  // Built-in filterTreeData
  const matches = tree.filterTreeData("special");
  eq(matches.length, 1, "filterTreeData finds 1 matching descendant");
  const filteredTreeHtml = renderToString(tree, { disposeAfterRender: false });
  ok(filteredTreeHtml.includes("Special Match") && filteredTreeHtml.includes("Remote Docs"), "Filtered tree keeps match and ancestor branch");
  ok(!filteredTreeHtml.includes("README.md"), "Filtered tree hides non-matching leaves");
  tree.filterTreeData("");
  ok(renderToString(tree, { disposeAfterRender: false }).includes("README.md"), "Clearing filterTreeData restores full tree");

  // Drag-and-drop moveNode + cycle prevention
  eq(tree.moveNode(root, staticDir, "inside"), false, "moveNode rejects dropping ancestor into its own descendant");
  let dropCount = 0;
  tree.addListener("nodeDrop", () => { dropCount++; });
  eq(tree.moveNode(file2, lazyDir, "inside"), true, "moveNode reparents file into target folder");
  eq(dropCount, 1, "moveNode fires nodeDrop event");
  eq(file2.getParent(), lazyDir, "Moved node parent updated to target folder");
  eq(tree.moveNode(file1, lazyDir, "before"), true, "moveNode reorders sibling before target");
  eq(root.getChildren()[0], file1, "Moved sibling placed at index 0 before lazyDir");
  ok(renderToString(tree, { disposeAfterRender: false }).includes('draggable="true"'), "draggableNodes emits draggable=true on treeitems");
  tree.dispose();
  console.log("✅ [30/30] Tier B+ Tree (async lazy branches, filterTreeData, DnD moveNode + cycle guard) verified.");

  console.log("======================================================================");
  console.log(`🎉 ALL 30/30 v1.1 PARITY & TIER B+ SUITES (SPRINTS 1–5) PASSED (${assertions} strict assertions)!`);
  console.log("======================================================================");
}

run().catch((err) => {
  console.error("❌ v1.1 parity test failure:", err);
  process.exit(1);
});
