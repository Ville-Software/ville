# Ville UI (`@villeui/core` v1.0.0 `Guadalupe`)

**Ville UI (`@villeui/core`)** is a pure ES2025 JavaScript (`.js` + JSDoc) object-oriented and reactive-property web UI toolkit built directly on Semantic HTML5 and W3C Baseline 2025–2026 Web Standards — with zero compiler lock-in, sub-millisecond Node.js SSR/SSG, PWA tooling, Backend Shapes, an offline MCP design-intelligence server, and NativeScript V8 preview support.

## Install

```bash
npm install @villeui/core
```

### Gear 2 — Bundler-Native ESM (Vite 6+, Turbopack, Webpack 5, esbuild)

```js
import "@villeui/core/themes/ville.css";
import { AppShell, Button, TextField, ThemeMeta } from "@villeui/core";
import VilleTheme from "@villeui/core/themes/ville";

ThemeMeta.getInstance().setTheme(VilleTheme);
```

### Gear 1 — Zero-Build Drop-In (`<script type="module">`)

Load `@villeui/core/full` (`dist/index.min.mjs`) and `dist/themes/ville.css` directly in static HTML with zero bundler or Node.js build step. See [`docs/BUILD_AND_DEPLOY.md`](./docs/BUILD_AND_DEPLOY.md) for Vite 6, Turbopack, Laravel 13, and Qooxdoo `compile.json` lifecycle mappings.

## Live Previews & Companion Repositories

- **Website & Ecosystem Status Board**: [https://villeui.com](https://villeui.com)
- **Live Flagship Web Demos**: [https://ville-software.github.io/villeui-demos/](https://ville-software.github.io/villeui-demos/) ([`Ville-Software/villeui-demos`](https://github.com/Ville-Software/villeui-demos))
- **Live Interactive API Viewer**: [https://ville-software.github.io/villeui-apiviewer/](https://ville-software.github.io/villeui-apiviewer/) ([`Ville-Software/villeui-apiviewer`](https://github.com/Ville-Software/villeui-apiviewer))
- **NativeScript Mobile Companion**: [`Ville-Software/villeui-nativescript-wtm`](https://github.com/Ville-Software/villeui-nativescript-wtm)
- **Self-Service LLM Evaluation Kit & Migration Scanner**: [`llms/evaluation/README.md`](./llms/evaluation/README.md)

## Key Capabilities (`v1.0.0 Guadalupe`)

- **Zero-`qx.*` ES2025 Kernel (`@villeui/core/kernel`, `12.8 KB` gzip):**
  - Dual-syntax `ville.Class.define` / `qx.Class.define` + native ES2025 `class extends ville.core.Object`, strict-mode `this.base(arguments, ...)`, per-class `__private` isolation, declarative reactive `Property` engine, deep `SingleValueBinding`, observable `DataArray`, ES6 Proxy `JsonMarshal`, and Trusted Types sink hygiene (`STRAT-SEC-01`).
  - 3-Layer Custom Sovereign Namespace Ownership (`@villeui/core/own` + `ville-origins.lock.json`).
- **260 Pure Path B Classes (`source/class/ville/**`, 100% browser-valid ES2025 JS):**
  - Standards-Backed `QxLayout` (`HBox`, `VBox`, `Grid`, `Dock`, `Canvas`, `Flow`, `Grow`) + declarative containers (`AppShell`, `VStack`, `HGroup`, `SimpleGrid`, `Card`, `InlineRoot`).
  - Native `#top-layer` `<dialog>` (`Modal`, `AlertDialog`, `LightBox`, `Window`, `Drawer`, `Sheet`) and W3C Popover API + CSS Anchor Positioning (`Menu`, `Popup`, `ToolTip`, `SelectBox`, `CheckedSelectBox`, `Notification`).
  - Extensible `Table` (`ICellRenderer`, `ICellEditorFactory`, `IHeaderRenderer`, 5-mode `selection.Model`, Tier 1/2 virtualization, Web Worker sort/filter, W3C `CSS.highlights`, `RemoteTableModel`, and `DuckDBService` Parquet VFS).
- **Rendering, Delivery & Mobile Exports:**
  - `@villeui/core/ssr` (`renderToString`, `Serializer`, `Hydrator`), `@villeui/core/ssg` (`buildStaticSite`, `renderStaticPage`), `@villeui/core/pwa` (`emitPwaAssets` + `ville.core.Pwa`), `@villeui/core/vite`, `@villeui/core/turbopack`, and `@villeui/core/nativescript` (Preview).
- **Backend-Agnostic Shapes (`STRAT-CORE-15` — see [`llms/backend-integration.md`](./llms/backend-integration.md)):**
  - `DataAdapter` presets (`offset`, `laravel`, `spring`, `drf`, `cursor`), `Form#hydrate` / `toPatch` / `keyCase: "snake"` / `applyServerErrors` (**Laravel 422**, **RFC 9457**, **FastAPI/Pydantic v2**, **Django/DRF**), `Validator.fromJsonSchema` (OpenAPI 3.1), `FetchStore` (CSRF cookie/header, `ETag`/304, `Idempotency-Key`), and `Transport` (`webtransport`, `websocket`, `sse`, `ndjson`).
- **AI Design Intelligence & Self-Verifying Contracts:**
  - `npx villeui-mcp` (`@villeui/core/mcp`): zero-dependency MCP JSON-RPC 2.0 stdio server exposing 7 tools & 4 resources.
  - `@villeui/core/testing`: thin `node:test` harnesses (`verifyDataAdapter`, `verifyErrorNormalizer`, `withEnvironment`, `renderHtml`) + portable `AGENTS.md` and `.agents/skills/adapt-villeui-backend/SKILL.md`.
- **2-Tier 8-Theme Chameleon CSS Foundry (`dist/themes/*.css` & `dist/themes/compat/*.css`):**
  - **Tier 1 First-Party Core (MIT):** `ville` (Flagship Green) and `clean` (`Default` / `Raised` / `Classic`).
  - **Tier 2 Optional Compatibility Presets:** `fluent` (Fluent 2), `carbon` (Carbon v11, Apache-2.0 file-scoped), `mui` (MUI v9), `mantine` (Mantine v9), `shadcn` (Tailwind v4 / OKLCH), and `graphite` (clean-room desktop workspace).

## Verification (`npm run test:v1`)

```bash
npm run build:core      # Gear 1 minified, Gear 2 dist/esm/**, SSR, NativeScript & 8 themes
npm run audit:risk      # 9/9 IP/MIT licensing, 0 legacy leaks, Trusted Types & tarball completeness
npm run audit:baseline  # W3C WebDX web-features Baseline <= 2025 + 3/3 guarded exceptions
npm run audit:budgets   # 5/5 Gear 1, Gear 2, Vite & Turbopack gzipped bundle & 0-contamination gates
npm run test:v1         # Kernel (16 suites / 151 assertions), SSG/PWA (4), Backend Shapes (6 / 159), MCP (4)
```

> **Repository Continuity Note:** `Ville-Software/ville` is the canonical home for `@villeui/core`. Earlier R&D history remains preserved in `sqville/ville.CssUtilityClasses`.

## License

MIT License — © Chris Eskew / Ville Software. See [`LICENSE`](./LICENSE) and [`THIRD_PARTY_LICENSES.md`](./THIRD_PARTY_LICENSES.md) for file-scoped Tier 2 compatibility attributions and trademark notices.
