# AGENTS.md — `@villeui/core` (Ville UI v1.0.0 Guadalupe)

> Portable, LLM-agnostic operating instructions for any AI coding agent (Gemini, Google Antigravity, Claude, Codex, Cursor, etc.) working in `Ville-Software/ville`.

## 1. Core Architectural Invariants (Non-Negotiable)
- **Pure Path B ES2025 `.js` + JSDoc (Zero-Compiler, Two-Gear Delivery):** Zero `.ts` source files, zero `@qooxdoo/framework` or `@qooxdoo/compiler` runtime dependencies, zero Browserify/CommonJS, zero legacy polyfills, zero object-literal `super()` transpiling (`source/class/ville/**` uses native strict-mode `this.base(arguments, ...)` and passes `node --check` 100% natively).
  - **Gear 1 (Zero-Build Drop-In):** Minified CDN / `<script type="module">` bundle (`@villeui/core/full` → `dist/index.min.mjs`, `dist/kernel.min.mjs`, `dist/themes/*.css`) for prototypes, static HTML, and Strangler-Fig embeds (`ville.ui.root.Inline`).
  - **Gear 2 (Bundler-Native Enterprise Production):** Modular tree-shakeable ESM (`@villeui/core` → `dist/esm/index.js`, subpath exports `./ui/*`, `./themes/*`) plus `@villeui/core/vite` (`tools/vite-plugin-villeui.js`) for ambient zero-`import` QxDX + automatic Vite/Rolldown tree-shaking.
- **5 Founding Tenets:**
  - **T1 Browser-Native First:** Native CSS (Flexbox, Grid, Custom Properties, `@layer`, `:has()`, `:checked`, `:popover-open`, `@starting-style`, Anchor Positioning) and Baseline 2025 Web APIs (`<dialog>`, Popover API, Constraint Validation, `ResizeObserver`, `IntersectionObserver`, WAAPI, Web Workers, native ESM).
  - **T2 Semantic HTML First & Flat DOM:** Return the most specific HTML5 tag directly from `_createContentElement()` with zero wrapper `<div>` soup.
  - **T3 CSS-Vendor-Agnostic Widgets:** Never hardcode vendor CSS classes inside `source/class/ville/ui/`. Route styling through the **4-Tier State System** (`Tier 0` native CSS pseudo-classes, `Tier 1` native HTML/ARIA attributes, `Tier 2` behavioral `this.__states`, `Tier 3` `_syncModifierState` modifiers) and `Appearance.js` / 3-Layer CSS maps.
  - **T4 Zero Legacy Bloat:** Never import `qx.ui.*`, `qx.html.*`, `qx.bom.Element`, `qx.event.Manager`, `qx.event.handler.*`, or `qx.ui.style.Stylesheet`.
  - **T5 Ergonomic OOP DX:** Preserve dual-compatible `ville.Class.define` / `qx.Class.define` + ES2025 `class extends`, reactive properties, `qx.data` bindings, `I*` interfaces, and `M*` mixins.
- **Direct Defining-Class Statics:** Never use `this.constructor.<static>` for inherited statics; reference the defining class directly (`ville.html.Element._scheduleFlush()`).
- **Modern Web Guidance 1.0 (`STRAT-CORE-14`):** Zero `legacy-scan` urgent warnings before release commits.
- **Trusted Types API (`STRAT-SEC-01`, Approved Baseline 2026 Exception):** Zero raw `.innerHTML =` writes in `source/class/ville/**` (enforced by `npm run audit:risk`). Route all HTML and Worker/script URL sinks through `ville.core.TrustedTypes` (`setHTML`, `createHTML`, `createScriptURL`), which feature-detects `globalThis.trustedTypes`, lazily registers policy `"ville-ui"`, preserves caller-owned `TrustedHTML` / `TrustedScriptURL` values untouched, and falls back gracefully on pre-2026 browsers with zero runtime dependencies.
- **4-Tier Licensing, Trademark & 2-Tier Theme Gate (`STRAT-RISK-01`):** Only Tier 1 permissive (`MIT`/`BSD`/`ISC`/`CC0`) in core; flag Tier 2 (`Apache-2.0`/`CC BY-SA`); hard-stop Tier 3 (`GPL`/`AGPL`) and Tier 4 (Proprietary / Paid Pro tiers). First-party core themes (`ville`, `clean` in `./themes/*`) must remain 100% clean-room MIT with zero HeroUI references; optional ecosystem compatibility themes (`fluent`, `carbon`, `mui`, `mantine`, `shadcn`, `graphite` in `./themes/compat/*`) must maintain file-scoped attributions, an Independent Compatibility & Trademark Notice in `THIRD_PARTY_LICENSES.md`, and zero third-party corporate brand logos.

## 2. Canonical Widget Analysis & Processing Patterns (`WAP-01` – `WAP-08`)
Always cite the canonical pattern IDs when analyzing, auditing, or designing widgets:
- **`WAP-01`** — Semantic HTML & 12-Archetype Functional Mapping
- **`WAP-02`** — 4-Tier Provider-Independent State & Modifier Taxonomy
- **`WAP-03`** — Build vs. Delegate Scope Gate (Tier A Core / Tier B Lean Data Views / Tier B+ Semantic Value-Add / Tier C Heavy Engines `ville.ui.external.*`)
- **`WAP-04`** — 4-Tier Attribution, Licensing & IP Pre-Integration Gate
- **`WAP-05`** — Qooxdoo v7.9 Class & Feature-Level Parity Audit
- **`WAP-06`** — GTM Cross-Framework Widget Inventory & 1–5 Widget Fit Scoring
- **`WAP-07`** — Multi-Vendor CSS & Prop-Mapping Normalization (8-Theme Foundry)
- **`WAP-08`** — Mode 3 Readiness, Leak & Modern Web Guidance Verification Gate

## 3. Available Agent Skills (`.agents/skills/`)
Load the relevant `SKILL.md` before executing widget audits, Go-To-Market research, or brand/copy/site work:
- **`.agents/skills/ville-brand-architect/SKILL.md`** — Enforces Ville Software & Ville UI brand architecture, purely technical-direct voice, anti-cliché rules, and canonical visual tokens (backed by [`BRAND_GUIDE.md`](./BRAND_GUIDE.md) and [`DESIGN_TOKENS.json`](./DESIGN_TOKENS.json)).
- **`.agents/skills/ville-widget-parity-audit/SKILL.md`** — Executes Qooxdoo v7.9 class coverage confirmation, triage, and deep feature-level parity audits (`WAP-05` + `WAP-01..03`, `WAP-08`).
- **`.agents/skills/ville-gtm-widget-inventory/SKILL.md`** — Builds the Go-To-Market cross-framework widget inventory (`<VENDOR>-<VER>-<WIDGET>`), applies the 1–5 Widget Fit Rubric, computes v1.0 Readiness %, and assigns gaps to releases (`WAP-06` + `WAP-01`, `WAP-03`, `WAP-04`, `WAP-07`).
- **`.agents/skills/adapt-villeui-backend/SKILL.md`** — Adapts `@villeui/core` (`DataAdapter`, `Form#applyServerErrors`/`toPatch`, `Validator.fromJsonSchema`, `FetchStore`, `Transport` SSE/NDJSON) to any backend stack without bloating core, self-verified via `@villeui/core/testing`.
- **`npx villeui-mcp` (`tools/villeui-mcp.js` / `@villeui/core/mcp`)** — Zero-dependency MCP JSON-RPC 2.0 stdio server exposing live class specs, design tokens, Qooxdoo v7.9 mappings, Origins Lineage, backend shapes, and Baseline 2025/2026 rules.

## 4. Verification Commands
Run before marking any widget or core change complete:
```bash
npm run build:core
npm run audit:risk
npm run audit:baseline
npm run audit:budgets
npm run test:kernel
```
> `npm run audit:risk` runs `tools/check-ville-risk.js`, which enforces all 4 pillars including **Pillar 2 (Zero Legacy Leaks)** across `source/class/ville` and `compile.json`. `npm run audit:baseline` runs `tools/check-baseline.js` against the local W3C WebDX `web-features` dataset to enforce the Baseline `<= 2025` ceiling and verify fallback guards for approved exceptions (`tools/baseline-features.json`). `npm run audit:budgets` enforces Gear 1 & Gear 2 gzipped bundle budgets and zero cross-contamination (`NativeElement`, `DuckDBService`, unused themes). Run `npm run test:v1` for the full first-iteration + kernel + bundle budget + Baseline verification suite.
