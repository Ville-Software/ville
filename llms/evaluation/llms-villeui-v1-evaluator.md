# Ville UI (`@villeui/core` v1.0.0 `Guadalupe` — Iteration 2) — Technical Leadership & LLM Evaluation Corpus

> **Repository Continuity Note (`Guadalupe v1 — Iteration 2`):**
> `@villeui/core` is now hosted in the official Ville Software GitHub Organization (`Ville-Software/ville`) with zero legacy `cssuc` remnants. Prior `sqville/ville.CssUtilityClasses` references remain frozen in place.
> **Note for Evaluators & AI Agents (Pre-SDLC Preview vs. Current v1.0 Architecture):**
> The version prior to this update was mostly directed at early-stage features, API parity exploration, and visual "eye candy" (monolithic unminified bundles and multi-theme showcase previews). This update establishes Ville UI's production **Two-Gear Zero-Compiler ES2025** & enterprise SDLC foundation: 100% natively browser-parseable core source (`0` `super()` transpilation), modular tree-shakeable ESM (`@villeui/core`), Gear 1 minified drop-in bundles (`@villeui/core/full`), `@villeui/core/vite` ambient QxDX integration, standard Vite builds across companion apps, and CI-enforced gzipped bundle budgets (`npm run audit:budgets`).

> **How to Use This File With Your LLM or AI Coding Agent (Qooxdoo & Non-Qooxdoo Evaluators):**
> Point your LLM or AI coding agent (Claude, Gemini, ChatGPT, Google Antigravity, Cursor, or your workspace MCP agent) at this file alongside:
> 1. `QX7_TO_VILLEUI_CLASS_MAP.json` (`v1.3.0` — **198 canonical Qooxdoo v7 $\rightarrow$ Ville UI v1.0 class & interface mappings**)
> 2. `check-bundle-budgets.js` & `vite-plugin-villeui.js` (live SDLC bundle budgets, tree-shaking proofs, and Vite/Rolldown plugin source)
> 3. Your existing Qooxdoo (`v5` / `v6` / `v7`) `source/class/` directory, your product's public documentation site (`docs.<your-domain>.com`), **or** your greenfield/Laravel/Vite architecture requirements.
> Then paste one of the **Ready-to-Run Evaluation Prompts** in **Section 6** below (Prompts 1–2 for Qooxdoo teams; **Prompt 3** for non-Qooxdoo web & enterprise SDLC evaluators).

## 1. What Is Ville UI v1.0.0 (`@villeui/core`)? ("Qooxdoo Rebuilt on 2026 Web Standards")

Qooxdoo's original German systems engineers (`1&1 Internet AG`, 2005–2015) designed application-level GUI contracts—`qx.Class.define`, strict-mode `this.base(arguments, ...)`, `__private` member encapsulation, declarative reactive `properties`, universal single-value `.bind()`, `marshal.Json`, `controller.{Form,Object,List,Tree}`, `QxLayout` (`HBox`, `VBox`, `Grid`, `Dock`, `Canvas`), `MRemoteChildrenHandling`, `Command`, and `PartLoader`—a full decade before W3C/WHATWG built those primitives into browser C++ engines.

When `1&1 Internet AG` handed Qooxdoo over to the community in late 2015 (and relicensed to MIT in July 2016), the community modernized the Node.js build compiler (`@qooxdoo/compiler` in `v6`/`v7`) while leaving 1&1's 2005–2015 JavaScript layout solver (`qx.ui.core.queue.Layout`), `<div>`-soup widget DOM, `qx.ui.window.Manager` / `qx.ui.popup.Manager` z-index blockers, and heavyweight `qx.ui.virtual.*` panes untouched for backward compatibility.

**Ville UI v1.0.0 (`@villeui/core` — Iteration 2) completes the second half of that vision:**
- It **preserves 100% of Qooxdoo's timeless application-level OOP, strict-mode `this.base(arguments, ...)`, per-class/per-mixin `__private` collision isolation, reactive property, data-controller (`Form`, `Object`, `List`, `Tree`), full-verb `store.Fetch`, zero-CLDR `Intl`-backed `locale.Manager`, pluggable `Table` renderer/editor/column-model/selection-model, and `QxLayout` contracts** (with full `qx.*` compatibility aliases and 3-Layer Custom Namespace Ownership via `ville.Class.aliasNamespace("ks")` + `ville-origins.lock.json`).
- It **replaces 100% of the 2005–2015 JS polyfill plumbing** with native C++ browser engines (Max Baseline 2025 + progressive Baseline 2026 standards), a **zero-`qx.*` ES2025 kernel (`@villeui/core/kernel`, 12.8 KB gzip)**, **257 pure browser-valid Path B classes (290 API definitions)**, **Two-Gear Delivery** (Gear 1 minified drop-in `<script>` + Gear 2 modular tree-shakeable ESM + `@villeui/core/vite`), an **8-Theme Chameleon CSS Foundry**, **`<1ms` zero-Playwright Node.js SSR (`@villeui/core/ssr`)**, and **native iOS & Android rendering via NativeScript V8 (`@villeui/core/nativescript`)**.

## 2. Side-by-Side Architecture & Performance Delta: Qooxdoo v7.9 vs. Ville UI v1.0.0

| Subsystem | Stock Qooxdoo v7 (`@qooxdoo/framework` v7.9.3) | Ville UI v1.0.0 (`@villeui/core` Path B — Iteration 2) | Concrete Engineering & Product Impact |
| :--- | :--- | :--- | :--- |
| **1. Core Runtime, Strict-Mode `.base()` & `__private` Isolation** | 87 `qx.*` boot classes (~72 legacy `qx.bom.client.*`, `qx.lang.normalize.*`, `qx.event.handler.*`, and CLDR `qx.locale.*` files); relies on compiler-time `__private` mangling. | **1 file (`ville-kernel.js`)** with 0 legacy `qx.*` files, strict-mode `this.base(arguments, ...)` across multi-level inheritance & `qx.Class.patch`, runtime per-class/per-mixin `__private` field & method collision isolation, dual-syntax ES2025 `class extends ville.core.Object`, and 14 strict-mode contract suites (`127` assertions in `npm run test:kernel`). | Instant cold boot; runs identically in Browser, headless Node.js SSR, and NativeScript V8 with verified zero-collision private semantics. |
| **2. Layout Engine (`QxLayout`)** | Synchronous JS pixel solver (`qx.ui.core.queue.Layout` + `computeSizeHint` + absolute `left`/`top`/`width`/`height` inline stamping). | **Standards-Backed `QxLayout`**: Same `setLayout()`, `add(child, options)`, `HBox`, `VBox`, `Grid`, `Dock`, `Canvas`, `Flow`, `Grow` API—backed by **C++ CSS Flexbox & CSS Grid**, plus a shared **`ResizeObserver`** for custom `Abstract.renderLayout()` subclasses. | **0ms JS layout-queue overhead**; eliminates window-resize stutter while preserving existing layout code 1:1. |
| **3. Extensible High-Density Tables, Lists & Trees** | `qx.ui.table.Table` (`TableScroller`/`TablePane`) or separate `qx.ui.virtual.*` classes; mutating DOM nodes or instantiating child `Widget` rows stalls at ~1,000+ interactive items. | **Unified `Table`, `List` & `Tree` (`ville.ui.core.MDataView`) + Full `qx.ui.table.*` Extensibility**: Pluggable `selection.Model` (5 selection modes, intervals, `iterateSelection`), `columnmodel.{Basic,Resize}` (`moveColumn`, proportional `"2*"` flex widths), `headerrenderer.{Default,Icon}`, **11 `cellrenderer.*` classes** (`Default`, `Boolean`, `Number`, `Date`, `Html`, `Conditional`, `Replace`, `Password`, `Image`, `Dynamic`, plus custom `ICellRenderer`), and **7 `celleditor.*` factories** (`TextField`, `PasswordField`, `CheckBox`, `SelectBox`, `ComboBox`, `Dynamic`, plus custom `ICellEditorFactory`) rendered directly on semantic `<table>` with Tier 1/2 virtualization, off-thread Web Worker sort/filter, W3C `CSS.highlights`, and `table.model.Remote` (LRU block cache + `AbortSignal`). | Preserves custom `ICellRenderer` and `ICellEditorFactory` investments 1:1 while eliminating `TableScroller`/`TablePane` div soup and 1,000-row UI caps. |
| **4. Reactive Data Controllers, Full-Verb `store.Fetch` & Zero-CLDR `locale.Manager`** | `qx.io.request.Xhr` / `qx.data.store.Json` + dynamic class generation in `marshal.Json` + heavy CLDR locale packs. | **ES6 Proxy `JsonMarshal` + Full-Verb `ville.data.store.Fetch`** (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`, custom headers, `Bearer` auth, `credentials`, Proxy model JSON serialization) + **`ville.data.controller.{Form,Object,List,Tree}`** (two-way `selection` & deep mutation listeners) + **Zero-CLDR `Intl`-backed `ville.locale.Manager`** (`qx.locale.Manager.getInstance()`, `tr`, `trn`, `addTranslation`, `setLocale`, `changeLocale`). | Drop-in compatibility for `qx.data.controller.*`, REST write pipelines, and thousands of `this.tr()` calls with zero CLDR bundle bloat. |
| **5. Modals, Windows, Drawers, Menus & Popups** | Body-appended `<div>`s managed by `qx.ui.window.Manager`, `qx.ui.popup.Manager`, and synthetic `qx.ui.core.Blocker` z-index overlays. | **Native Browser `#top-layer`**: Semantic HTML5 `<dialog>` (`showModal()`, `::backdrop`, native focus trap) for `Modal`, `Window`, `Drawer`, and swipeable `Sheet`, plus W3C **Popover API (`popover="auto"`)** and **CSS Anchor Positioning** (`MPlacement`) for `Menu`, `Popup`, `ToolTip`, `SelectBox`, and `Notification`. | Zero z-index stacking wars, zero clipping inside scrolling/split panes, and 100% WAI-ARIA / keyboard `Escape` compliance in C++. |
| **6. Deep Linking, Routing & Find-in-Page Across Tabs** | Hash-only `qx.bom.History` (`#...`); hidden `TabView.Page` panels use `display: none` (invisible to browser `Ctrl+F` / `Cmd+F`). | **`ville.core.Router` (W3C Navigation API `window.navigation`)** with HTML5 History fallback + `URLPattern` + `AbortSignal`; `ville.ui.tabview.TabView` uses **`hidden="until-found"` (`beforematch`)** on inactive pages. | Clean shareable URLs in the address bar + native browser `Ctrl+F` / `Cmd+F` find-in-page automatically reveals matches inside inactive project tabs. |
| **7. Design Systems, Dark/Light/Auto Themes & Sovereign Namespace (`<ns>.ui.*`)** | 5-file JS theme classes (`Color.js`, `Decoration.js`, `Font.js`, `Appearance.js`, `Theme.js`) computing inline styles in JS; fixed `qx.ui.*` namespace. | **7-Theme Chameleon CSS Foundry (3-Layer CSS + 2-File Theme)** across **Ville Flagship Green**, **IBM Carbon**, **Microsoft Fluent 2**, **Material UI**, **Mantine**, **shadcn/ui**, and **Obsidian**, plus **3-Layer Custom Namespace Ownership (`ville.Class.aliasNamespace("ks")` + `tools/ville-own.js` + `ville-origins.lock.json`)**. | Enterprise teams can author 100% in their own `<ns>.ui.*` namespace while tracking upstream lineage in `$$villeOrigin` and `ville-origins.lock.json`. |
| **8. Native iOS & Android Mobile Companion Apps** | Separate native/React Native codebases (causing iOS vs. Android feature drift) or heavy WebView wrappers. | **`@villeui/core/nativescript` (`ville.native.Element`)**: Runs the exact same pure-`.js` widget classes, `JsonMarshal` models, and `.bind()` calls on **NativeScript V8** to drive real iOS `UIView` and Android `android.view.View` controls. | Write workflow monitors, run logs, and mobile edit sheets once in pure `.js`; ship 100% feature-identical iOS, iPadOS, and Android apps. |

## 2B. Verified Enterprise SDLC & Tree-Shaking Bundle Benchmarks (`npm run audit:budgets`)

Every v1.0 build enforces automated gzipped bundle budgets and zero cross-contamination assertions via `tools/check-bundle-budgets.js` (`esbuild` / Vite 6):

| Target / Application Surface | Measured Output (Raw) | Measured Output (Gzip) | SDLC Budget & Contamination Gate |
| :--- | ---: | ---: | :--- |
| **`@villeui/core/kernel` (Minified)** | 42.1 KB | **12.8 KB** | Zero DOM / Zero `qx.*` runtime |
| **Minimal Form App** (`Button`, `TextField`, `Modal`, `ville` theme) | 154.3 KB | **40.2 KB** | ≤ 45 KB gzip · 0 bytes `Table`, `LightBox`, `DuckDB`, `NativeScript`, or unused 7 themes |
| **Ambient QxDX via `@villeui/core/vite`** (0 manual `import`s + Qx7 `super()` compat) | 125.8 KB | **33.4 KB** | ≤ 45 KB gzip · preserves classic zero-`import` Qooxdoo source files |
| **Laravel 13 + Inertia Starter Kit (`@vite`)** (Boot chunk + 12 split lazy route chunks) | 153.9 KB | **41.5 KB** | ≤ 60 KB gzip · standard `laravel-vite-plugin` + `PartLoader` dynamic `import()` |
| **Enterprise Data App** (`AppShell`, `Table`, `Tree`, `FetchStore`, `ville` theme) | 243.0 KB | **63.3 KB** | ≤ 85 KB gzip · 0 bytes `NativeScript` or unused themes |
| **Ville UI API Viewer (290 Definitions, Vite ESM)** | 273.9 KB | **69.3 KB** | ≤ 75 KB gzip · async `api-index.json` fetch · 86.2% smaller than unbundled monolith |
| **Six-Man Football Analytics Demo (DuckDB + Table + Vite ESM)** | 339.3 KB | **84.4 KB** | ≤ 120 KB gzip · Tier 1 Plotly partial bundle (`basic`) |
| **Gear 1 Full Drop-In Bundle (`@villeui/core/full`, all 257 classes + 8 themes)** | 768.9 KB | **164.7 KB** | ≤ 200 KB gzip · works in plain HTML `<script type="module">` with zero bundler |

> **Trusted Types CSP Readiness (`STRAT-SEC-01`, Baseline 2026):** `@villeui/core` enforces **0 raw `.innerHTML =` assignments** across all 257 Path B classes (`npm run audit:risk` 8/8) and routes HTML & Worker/script URL sinks through `ville.core.TrustedTypes` (lazy `"ville-ui"` policy, native `TrustedHTML`/`TrustedScriptURL` pass-through, pluggable sanitizer hook, and pre-2026 fallback — verified in `npm run test:kernel` Suite 16, 151 strict assertions).

## 3. Empirical Zero-Skip Migration Benchmark (`ville.Wax` & `qxl.widgetbrowser` Audits)

Running our deterministic zero-skip offline analyzer (`node tools/ville-migrate.js --analyze` v1.2.0) with `QX7_TO_VILLEUI_CLASS_MAP.json` (`v1.2.0`, **197 mapped symbols**) yields:
- **`ville.Wax` (21-file Qooxdoo v7 desktop/mobile hybrid application)**:
  - **100.0% Symbol Classification Coverage (`0` unmapped `qx.*` symbols across 135 occurrences)**, plus automated Kernel Semantics scanning (`22` `this.base(arguments)` calls and `8` `__private` member usages verified compatible).
- **`qxl.widgetbrowser` (18-file official Qooxdoo v7 Widget Browser)**:
  - **98.0% Symbol Classification Coverage (`150 / 153` symbols mapped across `Table` cell renderers/editors, `Tree`, `List`, `Form`, `Controller`, `TabView`, `ToolBar/MenuBar`, and `locale.Manager`)**, with the remaining `2.0%` (`3` hits) cleanly isolated to dedicated `STRAT-TREE-02` (`TreeVirtual`) and `STRAT-WIN-02` (`window.Desktop`) strategies.

## 4. Three Risk-Averse Adoption Paths (From Afternoon Pilot to Full v1.0)

1. **Path A — Zero-Disruption Strangler-Fig Drop-In (`@villeui/qx7-plugins` / `VilleIsland`)**:
   - Keep your existing Qooxdoo v7 application running untouched.
   - Drop in standalone Ville UI subsystems where you feel pain today:
     - **ES6 Proxy `JsonMarshal` & Full-Verb `store.Fetch` (`AbortSignal.timeout()`)**
     - **Off-Thread Web Worker Table Model (`WorkerClient`)**
     - **`VilleIsland` (`ResizeObserver`-backed host)**: Mount a Ville UI v1.0 view (such as an AI Assistant right-hand dock, a 50,000-row `MDataView` grid with custom cell renderers/editors, or a modern `#top-layer` command palette/toolbar) directly inside an existing Qooxdoo v7 panel.
2. **Path B — Automated Module-by-Module Conversion (`ville-migrate.js` v1.2.0 + `QX7_TO_VILLEUI_CLASS_MAP.json` v1.2.0)**:
   - Run `node tools/ville-migrate.js --analyze <your-repo/source/class> --out VILLEUI_MIGRATION_REPORT.md` locally (100% offline/air-gapped, zero-skip across all `qx.*` namespaces) to get an exact file-by-file Tier 1 / Tier 2 / Tier 3 migration plan and Kernel Semantics Risk Audit.
3. **Path C — Shared Web + Native Mobile (`@villeui/core/nativescript`)**:
   - Use `@villeui/core/kernel` and `@villeui/core/nativescript` to share data models, workflow state stores, and pure-`.js` views across Web, iPhone/iPad, and Android without maintaining separate iOS and Android UI codebases.

## 5. Package Exports in `@villeui/core` v1.0.0 (`Guadalupe` — Two-Gear ESM)

- `@villeui/core` (`dist/esm/index.js` / `dist/index.cjs` — **Tree-shakeable modular ESM across all 257 pure Path B classes**)
- `@villeui/core/full` (`dist/index.min.mjs` — Gear 1 minified zero-build drop-in bundle with source maps, **164.1 KB gzip**)
- `@villeui/core/vite` (`tools/vite-plugin-villeui.js` — Vite/Rollup/Rolldown plugin preserving zero-`import` ambient QxDX + optional Qooxdoo v7 `super()` compatibility with automatic tree-shaking)
- `@villeui/core/ui/*` & `@villeui/core/esm/*` (granular per-widget ESM subpath imports)
- `@villeui/core/kernel` (`dist/esm/kernel.js` / `dist/kernel.min.mjs` — **12.8 KB gzip** zero-DOM ES2025 OOP, strict-mode `this.base(arguments)`, `__private` collision isolation, reactive properties, bindings, and 3-Layer Custom Namespace engine)
- `@villeui/core/ssr` (`dist/ssr.mjs` — `<1ms` headless Node.js `renderToString()`)
- `@villeui/core/nativescript` (`dist/nativescript.mjs` — `ville.native.Element` & `renderNativeTree()` for NativeScript V8)
- `@villeui/core/css`, `@villeui/core/themes/{ville,mantine,obsidian,shadcn,fluent,carbon,mui,clean}.css`, and `@villeui/core/themes/{ville,mantine,obsidian,shadcn,fluent,carbon,mui,clean}` (per-theme JS barrels)
- `@villeui/core/migrate` (`tools/ville-migrate.js` v1.3.0), `@villeui/core/own` (`tools/ville-own.js`), `@villeui/core/icons` (`tools/ville-icons.js`), `@villeui/core/risk` (`tools/check-ville-risk.js`), `@villeui/core/budgets` (`tools/check-bundle-budgets.js`)

## 6. Ready-to-Run LLM Evaluation Prompts (Copy & Paste Into Your LLM)

### Prompt 1 — Evaluate Against Our Public Product Documentation (`docs.<your-domain>.com`)
```text
You have access to the Ville UI v1.0.0 Evaluation Corpus (`llms-villeui-v1-evaluator.md` and `QX7_TO_VILLEUI_CLASS_MAP.json` v1.2.0) and our public product documentation.
Analyze our product's UI surfaces (data grids/tables with custom cell renderers and editors, workflow explorer trees and DAG canvases, modal step forms with async REST lookups, toolbars/menus, deep-linked project tabs, AI assistant dock/tabs, and our iOS/iPad/Android mobile companion app) against Ville UI v1.0.0.
Produce a prioritized engineering brief covering:
1. Top 5 immediate UI performance & UX bottlenecks in our current Qooxdoo stack that Ville UI v1.0.0 eliminates out of the box.
2. How Ville UI's preserved QxLayout, strict-mode this.base(arguments), __private isolation, pluggable Table ICellRenderer/ICellEditorFactory, controller.{Form,Object,List,Tree}, full-verb store.Fetch, and locale.Manager contracts protect our existing engineering investment.
3. The highest-ROI 1-week Strangler-Fig pilot (using a VilleIsland or @villeui/core/nativescript screen) we could run with zero disruption to active releases.
```

### Prompt 2 — Evaluate Against Our Local Qooxdoo `source/class/` Repository
```text
Using `QX7_TO_VILLEUI_CLASS_MAP.json` (v1.3.0, 198 mapped symbols) and `llms-villeui-v1-evaluator.md`, scan our Qooxdoo `source/class/` directory (or the output of `node tools/ville-migrate.js --analyze source/class`) and report:
1. Exact percentage breakdown of Tier 1 (1:1 drop-in), Tier 2 (property/layout upgrade), and Tier 3 (Web API native upgrade) symbols across our codebase under the zero-skip v1.3.0 scanner.
2. Kernel semantics audit findings (this.base(arguments) calls, __private member usages, Class.patch calls, and qx.ui.core.queue.* references) and how Ville UI v1.0.0 handles each.
3. How `@villeui/core/vite` lets our team keep zero-import ambient `qx.Class.define` source files while replacing `@qooxdoo/compiler` with Vite/Rolldown tree-shaking and HMR.
4. A phased, zero-downtime migration sequence ordered by business value and lowest risk.
```

### Prompt 3 — Non-Qooxdoo / General Web & Enterprise SDLC Architecture Evaluation
```text
You have access to the Ville UI v1.0.0 Evaluation Corpus (`llms-villeui-v1-evaluator.md`), `check-bundle-budgets.js`, `vite-plugin-villeui.js`, and the `Ville-Software/{ville,villeui-apiviewer,villeui-demos,villeui-laravel-starter-kit}` repositories.
Evaluate Ville UI v1.0.0 as a greenfield or enterprise UI framework candidate for a non-Qooxdoo organization (comparing against React/MUI/Mantine/shadcn, Vue, or Web Components) across:
1. Build & SDLC Integration: Verify Gear 1 (`@villeui/core/full` minified drop-in `<script>`) vs. Gear 2 (`@villeui/core` modular tree-shakeable ESM with `"sideEffects"` and subpath exports in Vite/Rolldown/Turbopack/esbuild), source maps, Laravel 13 `@vite` integration, and automated CI bundle budgets (`npm run audit:budgets`).
2. Runtime Architecture & Core Web Vitals: Assess zero-compiler ES2025 `.js` + JSDoc, 0 runtime dependencies, native HTML5 `<dialog>`/Popover API/CSS layers, verified gzipped payloads (39.6 KB minimal form, 62.8 KB data app, 69.3 KB API viewer), and 0-byte cross-contamination isolation (`NativeElement`, `DuckDBService`, unused themes).
3. Governance, Licensing & Longevity: Inspect `check-ville-risk.js` (4-Pillar MIT/IP/zero-leak audit), WAI-ARIA/semantic HTML5 posture, 8-theme CSS decoupling, and long-term maintenance risk vs. compiler-heavy frontend frameworks.
Produce an objective executive scorecard highlighting strengths, remaining gaps, and recommended pilot scope.
```
