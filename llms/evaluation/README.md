# Ville UI v1.0.0 (`@villeui/core` Guadalupe) — Self-Service LLM Evaluation Kit

> **Note for Evaluators & AI Agents (Pre-SDLC Preview vs. Current v1.0 Architecture):**
> The version prior to this update was mostly directed at early-stage features, API parity exploration, and visual "eye candy" (monolithic unminified bundles and multi-theme showcase previews). This update delivers Ville UI's production **Two-Gear Zero-Compiler ES2025** & enterprise SDLC foundation: 100% browser-valid core source (`0` `super()` transpilation), modular tree-shakeable ESM (`@villeui/core`), Gear 1 minified drop-in bundles (`@villeui/core/full`), `@villeui/core/vite`, standard Laravel 13 + Vite integration, and CI-enforced bundle budgets (`npm run audit:budgets`).

> **Repository Continuity Note (`Guadalupe v1`):**
> `@villeui/core` is hosted in the official Ville Software GitHub Organization (`Ville-Software/ville`) with zero legacy `cssuc` remnants. Prior `sqville/ville.CssUtilityClasses` references remain frozen in place.

This self-contained kit gives **both Qooxdoo community evaluators and non-Qooxdoo enterprise / general web evaluators**—and their AI coding agents (`Claude`, `Gemini`, `ChatGPT`, `Cursor`, `Google Antigravity`, or MCP agents)—everything needed to run a rigorous architectural, migration, and SDLC audit across the Ville UI repositories.

## Contents of This Kit

### Core Architecture, Tree-Shaking Budgets, Strict Kernel & Migration
1. **`llms-villeui-v1-evaluator.md`** — Primary Evaluation Corpus for Qooxdoo and Non-Qooxdoo teams:
   - Side-by-side architecture & performance delta (Stock Qooxdoo v7.9 vs. Ville UI v1.0.0 Path B).
   - **Section 2B: Verified SDLC & Tree-Shaking Bundle Benchmarks** (Minimal Form **39.6 KB gzip**, Ambient QxDX Vite Plugin **32.9 KB gzip**, Laravel 13 Starter Kit **41.5 KB gzip**, Enterprise Data App **62.8 KB gzip**, API Viewer **69.3 KB gzip**, Gear 1 Full Drop-In **164.1 KB gzip**).
   - **Section 6: Ready-to-Run Copy-Paste Prompts** — Prompts 1 & 2 for Qooxdoo v5/v6/v7 teams, plus **Prompt 3** for non-Qooxdoo enterprise/web SDLC evaluators.
2. **`QX7_TO_VILLEUI_CLASS_MAP.json` (`v1.3.0`)** — Canonical **198-symbol** mapping table (`Tier 1: 1:1 Drop-In`, `Tier 2: Property/Layout Upgrade`, `Tier 3: Web API Native Upgrade`) including `qx.ui.root.Inline` → `ville.ui.root.Inline` and `MenuBar` consolidation.
3. **`check-bundle-budgets.js` (`npm run audit:budgets`)** — Automated SDLC bundle-size and zero-contamination gate verifying Gear 1 minified and Gear 2 tree-shaken ESM payloads with `esbuild`.
4. **`vite-plugin-villeui.js` (`@villeui/core/vite`)** — Lightweight Vite/Rollup/Rolldown plugin preserving zero-`import` ambient QxDX and optional Qooxdoo v7 `super()` compatibility with automatic tree-shaking.
5. **`ville-migrate.js` (`v1.3.0`)** — Zero-dependency, 100% offline/air-gapped, **zero-skip** Node.js migration & kernel-semantics scanner (including conditional Qx v7 `node:test` unit-bridge detection).
6. **`test-kernel-contracts.js` (`npm run test:kernel`)** — 15-suite strict-mode (`"use strict"`) verification harness (**138 assertions**) covering `this.base(arguments)`, `__private` collision isolation, `Class.patch`, ES2025 `class extends`, reactive properties, deep `SingleValueBinding`, 3-Layer Custom Namespace (`ks.*`), `store.Fetch`, `controller.{Form,Object,List,Tree}`, `locale.Manager`, `Table` extensibility, and accessible forms.
7. **`ville-own.js` (`npm run own -- --namespace=ks`)** — Sovereign Custom Namespace & 3-Layer Origins Lineage generator producing `ville-origins.lock.json` across all **257 Path B classes**.
8. **`SAMPLE_MIGRATION_REPORT_VILLE_WAX.md`** — Sample empirical output generated against the 21-file `ville.Wax` Qooxdoo v7 testbed (`100.0%` symbol coverage, `0` unmapped symbols).

### Fluent 2 & Multi-Layer `ville.Fluent` Theme Addendum
9. **`llms-villeui-v1-fluent-theming.md`** — Deep-dive LLM guide for migrating `ville.Fluent` + custom application theme layers onto Microsoft Fluent 2 CSS Custom Properties (`@fluentui/tokens`) and `@layer app.custom`.
10. **`VILLE_FLUENT_TO_CSS_MAP.json` (`v1.1.0`)** — Machine-readable dictionary mapping `ville.theme.fluent` tokens, decorators, appearance IDs, and mixins to Ville UI v1.0.0 CSS variables.
11. **`fluent.css`** — Live Ville UI v1.0.0 Microsoft Fluent 2 stylesheet (`@villeui/core/themes/fluent.css`).

## Option A — Point Your AI Agent at This Kit (2 Minutes)
1. Attach **`llms-villeui-v1-evaluator.md`** (plus **`QX7_TO_VILLEUI_CLASS_MAP.json`** for Qooxdoo migrations, or **`check-bundle-budgets.js`** & **`vite-plugin-villeui.js`** for general SDLC reviews) to your AI coding agent.
2. Paste **Prompt 1** or **Prompt 2** (Qooxdoo community) or **Prompt 3** (non-Qooxdoo / general web & enterprise SDLC) from `llms-villeui-v1-evaluator.md`.

## Option B — Run Local Deterministic Verification (`< 5 Seconds`)
```bash
# In Ville-Software/ville:
npm run audit:risk      # 4-Pillar IP, MIT Licensing, Zero Legacy Leaks & A11y audit
npm run audit:budgets   # Gear 1 & Gear 2 tree-shaking & zero-contamination bundle budgets
npm run test:kernel     # 15 strict-mode kernel, data, locale, table & form contract suites

# Offline Qooxdoo v7 source scanner (zero dependencies):
node tools/ville-migrate.js --analyze /path/to/your/qooxdoo-app/source/class --out VILLEUI_MIGRATION_REPORT.md
```
