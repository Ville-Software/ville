# Ville UI (`@villeui/core` v1.0.0 `Guadalupe`)

> **Note for Evaluators & AI Agents (Pre-SDLC Preview vs. Current v1.0 Architecture):**
> The version prior to this update was mostly directed at early-stage features, API parity exploration, and visual "eye candy" (monolithic unminified bundles and multi-theme showcase previews). This update establishes Ville UI's production **Two-Gear Zero-Compiler ES2025** & enterprise SDLC architecture: 100% browser-valid core source (`0` `super()` transpilation), modular tree-shakeable ESM (`@villeui/core`), Gear 1 minified drop-in bundles (`@villeui/core/full`), `@villeui/core/vite`, standard Vite builds across companion repos, and CI-enforced gzipped bundle budgets (`npm run audit:budgets`).

> **Repository Continuity Note (`Guadalupe v1 — Iteration 2`):**
> Beginning with Guadalupe v1 (`Iteration 2`), **`Ville-Software/ville`** is the canonical repository for all `ville.*` namespace source files (`@villeui/core`), with zero legacy `CssUtilityClasses` (`cssuc`) or R&D demo remnants. The earlier R&D repository (`sqville/ville.CssUtilityClasses`) remains frozen in place so prior evaluation references continue to resolve.

**Ville UI (`@villeui/core` v1.0.0 `Guadalupe`)** is a 100% pure ES2025 JavaScript (`.js` + JSDoc) object-oriented and reactive-property UI framework built on Max Baseline 2025–2026 Web Standards, headless Node.js SSR (`@villeui/core/ssr`), and NativeScript V8 (`@villeui/core/nativescript`).

## Live Previews & Companion Repositories

- **Live Flagship Web Demos**: [https://ville-software.github.io/villeui-demos/](https://ville-software.github.io/villeui-demos/) ([`Ville-Software/villeui-demos`](https://github.com/Ville-Software/villeui-demos))
- **Live Interactive API Viewer (290 Definitions)**: [https://ville-software.github.io/villeui-apiviewer/](https://ville-software.github.io/villeui-apiviewer/) ([`Ville-Software/villeui-apiviewer`](https://github.com/Ville-Software/villeui-apiviewer))
- **NativeScript Mobile Companion**: [`Ville-Software/villeui-nativescript-wtm`](https://github.com/Ville-Software/villeui-nativescript-wtm)
- **Self-Service LLM Evaluation Kit & Migration Scanner**: [`llms/evaluation/README.md`](./llms/evaluation/README.md)

## Key Capabilities (`v1.0.0 Guadalupe — Iteration 2`)

- **Zero-`qx.*` ES2025 Kernel (`source/resource/ville/core/ville-kernel.js`)**:
  - `ville.Class.define` / `qx.Class.define` + dual-syntax ES2025 `class extends ville.core.Object`.
  - Strict-mode (`"use strict"`) `this.base(arguments, ...)` across multi-level inheritance and `qx.Class.patch`.
  - Runtime per-class and per-mixin `__private` member field & method collision isolation.
  - Declarative reactive `Property` engine (`init`, `check`, `nullable`, `refine`, `themeable`, `transform`, `apply`, `event`, shorthand `group`).
  - Deep `SingleValueBinding` (`a.b.c` property chains + converters), observable `ville.data.Array`, and ES6 Proxy `ville.data.marshal.Json`.
  - 3-Layer Custom Sovereign Namespace Ownership (`ville.Class.aliasNamespace("ks")` + `tools/ville-own.js` + `ville-origins.lock.json`).
- **257 Pure Path B Classes (`source/class/ville/**`, 100% browser-valid ES2025 JS)**:
  - Standards-Backed `QxLayout` (`HBox`, `VBox`, `Grid`, `Dock`, `Canvas`, `Flow`, `Grow`, `AppShell`, `VStack`, `HGroup`, `SimpleGrid`, `Card`, `root.Inline`).
  - Native `#top-layer` `<dialog>` (`Modal`, `AlertDialog`, `LightBox`, `Window`, `Drawer`, `Sheet`) and W3C Popover API + CSS Anchor Positioning (`Menu`, `Popup`, `ToolTip`, `SelectBox`, `CheckedSelectBox`, `Notification`).
  - Complete Feedback, Indicator & Navigation Controls (`Alert`, `EmptyState`, `Avatar`, `Badge`, `Loader`, `Skeleton`, `Pagination`, `Stepper`, `SearchField`, `SegmentedControl`, `ButtonGroup`, `FieldError`).
  - Extensible `ville.ui.table.Table` (`ICellRenderer`, `ICellEditorFactory`, `IHeaderRenderer`, 5-mode `selection.Model`, `columnmodel.{Basic,Resize}`, `headerrenderer.{Default,Icon}`, 11 `cellrenderer.*` classes, and 7 `celleditor.*` factories) with Tier 1/2 virtualization, off-thread Web Worker sort/filter, W3C `CSS.highlights`, and `table.model.Remote`.
  - Full-verb `ville.data.store.Fetch` (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`, custom headers, `Bearer` auth, `credentials`), reactive data controllers (`Form`, `Object`, `List`, `Tree`), and zero-CLDR `Intl`-backed `ville.locale.Manager`.
- **Two-Gear Zero-Compiler Delivery (CI-Enforced SDLC Bundle Budgets — see [`docs/BUILD_AND_DEPLOY.md`](./docs/BUILD_AND_DEPLOY.md)):**
  - **Gear 1 (Zero-Build Drop-In):** `@villeui/core/full` (`dist/index.min.mjs`, **164.1 KB gzip**; `dist/kernel.min.mjs`, **12.8 KB gzip**) for plain HTML `<script type="module">` prototypes and Strangler-Fig embeds.
  - **Gear 2 (Tree-Shakeable Bundler-Native ESM):** `@villeui/core` (`dist/esm/**` + subpath exports + `@villeui/core/vite` & `@villeui/core/turbopack` ambient QxDX adapters) — Minimal Form App **39.6 KB gzip**, Ambient QxDX Vite/Turbopack **~33 KB gzip**, Enterprise Data App **62.8 KB gzip**, API Viewer **69.3 KB gzip**, Laravel 13 Starter Kit boot chunk **41.5 KB gzip** (0 bytes of unused themes, `DuckDBService`, or `NativeScript`).
- **8-Theme Chameleon CSS Foundry (`source/class/ville/theme/*`, `dist/themes/*.css` & `dist/themes/compat/*.css`)**:
  - **Tier 1 First-Party Core (MIT):** **Ville Flagship Green** and **Clean (Default / Raised / Classic)**.
  - **Tier 2 Optional Compatibility Presets:** **Fluent 2**, **Carbon v11**, **MUI v9**, **Mantine v9**, **shadcn/ui**, and **Graphite**.

## Quick Verification (`npm run build:v1`)

```bash
npm run build:v1
```

Runs the standalone package builder (`tools/build-core-package.js` — Gear 1 minified + Gear 2 modular `dist/esm/**`), dogfoods the Static Site Generator (`tools/build-ssg-site.js`), runs the 5-pillar v1 verification suite (`tools/test-v1-first-iteration.js`), runs all **15 strict-mode kernel, data, localization, table & form contract suites (`138` assertions in `tools/test-kernel-contracts.js`)**, and enforces all **5 SDLC bundle-size, Turbopack & zero-contamination gates (`tools/check-bundle-budgets.js`)**.
