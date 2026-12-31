# Ville UI (`@villeui/core` v1.0.0 `Guadalupe`)

**Ville UI (`@villeui/core`)** is a pure ES2025 JavaScript (`.js` + JSDoc) framework for building **Single Page Applications (SPAs)** directly on **Semantic HTML5**, **modern CSS**, and **W3C Baseline 2025–2026 Web APIs** — with zero JSX, zero virtual DOM diffing, zero TypeScript compilation steps, and zero mandatory build toolchain (plus optional Node.js SSR, SSG, PWA, and inline embedding).

Write clean, readable object-oriented JavaScript once, switch between **8 light/dark visual design systems** cleanly via CSS, and deploy either directly in plain HTML or tree-shaken down to `~33–42 KB` gzip in Vite or Turbopack.

## Install

```bash
npm install @villeui/core
# Or scaffold a new project (web | pwa | ssg | zero-build) with any of the 8 themes:
npx villeui create my-app --type web --theme ville
```

### Bundled App — Modular ES2025 ESM (Vite 6+, Turbopack, Webpack 5, esbuild)

```js
import "@villeui/core/themes/ville.css";
import { AppShell, Button, TextField, ThemeMeta } from "@villeui/core";
import VilleTheme from "@villeui/core/themes/ville";

ThemeMeta.getInstance().setTheme(VilleTheme);
```

### Zero-Build Drop-In (`<script type="module">`, No Bundler Required)

Load `@villeui/core/full` (`dist/index.min.mjs`) and `dist/themes/ville.css` directly in static HTML with zero bundler or Node.js build step. See [`docs/BUILD_AND_DEPLOY.md`](./docs/BUILD_AND_DEPLOY.md) for Vite 6, Turbopack, Laravel 13, and incremental embed lifecycles.

## Live Previews & Companion Repositories

- **Website, Docs & Architecture Traceability**: [https://villeui.com](https://villeui.com) · [Traceability Map](https://villeui.com/traceability.html)
- **Live Components Gallery & API Viewer (108 Components / 295 Definitions)**: [https://ville-software.github.io/villeui-apiviewer/#ville.ui](https://ville-software.github.io/villeui-apiviewer/#ville.ui) ([`Ville-Software/villeui-apiviewer`](https://github.com/Ville-Software/villeui-apiviewer))
- **Live Flagship Web Demos**: [https://ville-software.github.io/villeui-demos/](https://ville-software.github.io/villeui-demos/) ([`Ville-Software/villeui-demos`](https://github.com/Ville-Software/villeui-demos))
- **Laravel 13 + Inertia v3 Starter Kit**: `laravel new app --using=villesoftware/villeui-laravel-starter-kit`
- **NativeScript 9 + Vite 8 Mobile Companion**: [`Ville-Software/villeui-nativescript-wtm`](https://github.com/Ville-Software/villeui-nativescript-wtm)
- **Qooxdoo v7 & v8 Community Companion Hub**: [https://villeui.com/qooxdoo.html](https://villeui.com/qooxdoo.html) · Standalone MIT AI agent assets & Iconify `compile.js` hook in [`llms/qooxdoo-companion/`](./llms/qooxdoo-companion/)
- **Self-Service LLM Evaluation Kit**: [`llms/evaluation/README.md`](./llms/evaluation/README.md)

## Key Capabilities (`v1.0.0 Guadalupe`)

- **Pure ES2025 Reactive Kernel (`@villeui/core/kernel`, `12.8 KB` gzip):**
  - Native ES2025 `class extends ville.core.Object` and `ville.Class.define` (plus optional `qx.Class.define` alias compatibility), strict-mode `this.base(arguments, ...)`, per-class `__private` isolation, declarative reactive `Property` engine, deep `.bind()` (`SingleValueBinding`), observable `DataArray`, ES6 Proxy `JsonMarshal`, and CSP Trusted Types sink hygiene (`STRAT-SEC-01`).
  - 3-Layer Sovereign Namespace Ownership (`@villeui/core/own` + `ville-origins.lock.json`).
- **261 Pure Path B Classes (`source/class/ville/**`, 100% browser-valid canonical `ville.*` ES2025 JS):**
  - Standards-Backed Layouts (`HBox`, `VBox`, `Grid`, `Dock`, `Canvas`, `Flow`, `Grow`) + declarative containers (`AppShell`, `VStack`, `HGroup`, `SimpleGrid`, `Card`, `InlineRoot`).
  - Native `#top-layer` `<dialog>` (`Modal`, `AlertDialog`, `Spotlight` Cmd/Ctrl+K command palette, `LightBox`, `Window`, `Drawer`, `Sheet`) and W3C Popover API + CSS Anchor Positioning (`Menu`, `Popup`, `ToolTip`, `SelectBox`, `CheckedSelectBox`, `Notification`).
  - Extensible `Table` (`ICellRenderer`, `ICellEditorFactory`, `IHeaderRenderer`, 5-mode `selection.Model`, Tier 1/2 virtualization, Web Worker sort/filter, W3C `CSS.highlights`, `RemoteTableModel`, and `DuckDBService` Parquet VFS).
- **Rendering, Delivery & Mobile Exports:**
  - `@villeui/core/ssr` (`renderToString`, `Serializer`, `Hydrator`), `@villeui/core/ssg` (`buildStaticSite`, `renderStaticPage`), `@villeui/core/pwa` (`emitPwaAssets` + `ville.core.Pwa` with `Pwa.withLock()` Web Locks), `@villeui/core/vite`, `@villeui/core/turbopack`, and `@villeui/core/nativescript` (Preview).
- **Backend-Agnostic Shapes (`STRAT-CORE-15` — see [`llms/backend-integration.md`](./llms/backend-integration.md)):**
  - `DataAdapter` presets (`offset`, `laravel`, `spring`, `drf`, `cursor`), `Form#hydrate` / `toPatch` / `keyCase: "snake"` / `applyServerErrors` (**Laravel 422**, **RFC 9457**, **FastAPI/Pydantic v2**, **Django/DRF**), `Validator.fromJsonSchema` (OpenAPI 3.1), `FetchStore` (CSRF cookie/header, `ETag`/304, `Idempotency-Key`), and `Transport` (`webtransport`, `websocket`, `sse`, `ndjson`).
- **AI Design Intelligence, CLI & Self-Verifying Contracts:**
  - `npx villeui create` / `npx villeui audit` / `npx villeui tokens` (`@villeui/core/cli`): zero-dependency project scaffolder (`web`, `pwa`, `ssg`, `zero-build`), unified risk/baseline/budgets/MWG/HTML a11y+SEO auditor, and W3C DTCG token inspector.
  - `npx villeui-mcp` (`@villeui/core/mcp`): zero-dependency MCP JSON-RPC 2.0 stdio server exposing 7 tools & 4 resources.
  - `@villeui/core/testing`: thin `node:test` harnesses (`verifyDataAdapter`, `verifyErrorNormalizer`, `withEnvironment`, `renderHtml`) + portable `AGENTS.md` and `.agents/skills/adapt-villeui-backend/SKILL.md`.
- **2-Tier 8-Theme CSS Foundry (`dist/themes/*.css`, `dist/themes/compat/*.css` & W3C DTCG `dist/tokens/*.tokens.json`):**
  - **Tier 1 First-Party Core (MIT):** `ville` (Flagship Green) and `clean` (`Default` / `Raised` / `Classic`).
  - **Tier 2 Optional Compatibility Presets:** `fluent` (Fluent 2), `carbon` (Carbon v11, Apache-2.0 file-scoped), `mui` (MUI v9), `mantine` (Mantine v9), `shadcn` (Tailwind v4 / OKLCH), and `graphite` (clean-room desktop workspace).

## Verification (`npm run test:v1`)

```bash
npm run build:core      # Full minified ESM, modular dist/esm/**, SSR, NativeScript & 8 themes
npm run audit:risk      # 10/10 MIT provenance, canonical ville.* core purity, 0 raw .innerHTML & tarball checks
npm run audit:baseline  # 35 W3C WebDX web-features Baseline <= 2025 + 3/3 guarded exceptions
npm run audit:budgets   # 5/5 standalone, modular, Vite & Turbopack gzipped bundle & 0-contamination gates
npm run test:v1         # Kernel (16 suites / 155 assertions), SSG/PWA + Spotlight, Backend Shapes (159), MCP
```

> **Repository Continuity Note:** `Ville-Software/ville` is the canonical home for `@villeui/core`. Earlier R&D history remains preserved in `sqville/ville.CssUtilityClasses`.

## License

MIT License — © Chris Eskew / Ville Software. See [`LICENSE`](./LICENSE) and [`THIRD_PARTY_LICENSES.md`](./THIRD_PARTY_LICENSES.md) for file-scoped Tier 2 compatibility attributions and trademark notices.
