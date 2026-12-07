# Ville UI v1.0.0 (`@villeui/core` Guadalupe — Iteration 2) — Self-Service LLM Evaluation Kit

> **Repository Continuity Note (`Guadalupe v1 — Iteration 2`):**
> `@villeui/core` is now hosted in the official Ville Software GitHub Organization (`Ville-Software/ville`) with zero legacy `cssuc` remnants. Prior `sqville/ville.CssUtilityClasses` references remain frozen in place.
This self-contained kit lets your LLM or AI coding agent (`Claude`, `Gemini`, `ChatGPT`, `Cursor`, `Google Antigravity`, or an MCP workspace agent)—and/or a deterministic local Node.js script—analyze how **Ville UI v1.0.0** can modernize and accelerate your Qooxdoo (`v5` / `v6` / `v7`) application and its theme layers.

## Contents of This Kit

### Core Architecture, Strict Kernel Verification & Code Migration
1. **`llms-villeui-v1-evaluator.md`** — The primary LLM Evaluation Corpus:
   - Side-by-side architecture & performance delta (Stock Qooxdoo v7.9 vs. Ville UI v1.0.0 Path B).
   - How Ville UI preserves 100% of Qooxdoo's timeless application contracts (`Class.define`, strict-mode `this.base(arguments, ...)`, per-class/per-mixin `__private` collision isolation, `qx.Class.patch`, reactive `properties`, `.bind()`, `controller.{Form,Object,List,Tree}`, full-verb `store.Fetch`, zero-CLDR `Intl`-backed `locale.Manager`, pluggable `Table` renderers/editors/column models/selection models, `QxLayout`, `MRemoteChildrenHandling`, `Command`, `PartLoader`, and 3-Layer Custom Namespace Ownership `<ns>.ui.*`) while replacing 2005–2015 JS layout/DOM polyfills with C++ browser standards (`#top-layer` `<dialog>` & Popover API, CSS Grid/Flexbox, `MDataView` 50k+ row tables, Web Workers, W3C Navigation API, 7-Theme Chameleon CSS, and `@villeui/core/nativescript` for native iOS & Android).
   - 3 low-risk adoption paths (from a 1-afternoon `VilleIsland` Strangler-Fig drop-in to full module conversion).
   - **Section 6: Ready-to-Run Copy-Paste Prompts** for your LLM.
2. **`QX7_TO_VILLEUI_CLASS_MAP.json` (`v1.2.0`)** — Canonical **197-symbol** mapping table (`Tier 1: 1:1 Drop-In`, `Tier 2: Property/Layout Upgrade`, `Tier 3: Web API Native Upgrade`) covering core OOP, `qx.data.controller.{Form,Object,List,Tree}`, full-verb `store.Fetch`, `qx.locale.Manager`, and all 28 `qx.ui.table.*` extensibility classes (`selection.Model`, `columnmodel.{Basic,Resize}`, `headerrenderer.{Default,Icon}`, 11 `cellrenderer.*` classes, and 7 `celleditor.*` classes).
3. **`ville-migrate.js` (`v1.2.0`)** — Zero-dependency, 100% offline/air-gapped, **zero-skip** Node.js migration & kernel-semantics scanner (audits 100% of `qx.*` namespaces plus `this.base(arguments)`, `__private` member usage, `qx.Class.patch`, and `qx.ui.core.queue.*` calls).
4. **`test-kernel-contracts.js` (`npm run test:kernel`)** — 14-suite strict-mode (`"use strict"`) verification harness (`127` assertions) proving 3-level `this.base(arguments)`, `__private` collision isolation across classes/subclasses/mixins/destructors, `Class.patch`, ES2025 `class extends ville.core.Object`, reactive `Property` engine, deep `SingleValueBinding`, `MEvent` + `getDestroySignal()`, 3-Layer Custom Namespace (`ks.*` + `ville-origins.lock.json`), full-verb `store.Fetch`, `controller.{Object,List,Tree}`, `locale.Manager`, and `Table` extensibility.
5. **`ville-own.js` (`npm run own -- --namespace=ks`)** — Sovereign Custom Namespace & 3-Layer Origins Lineage generator producing `ville-origins.lock.json` across all **237 Path B classes**.
6. **`SAMPLE_MIGRATION_REPORT_VILLE_WAX.md`** — Sample empirical output generated against the 21-file `ville.Wax` Qooxdoo v7 testbed (`100.0%` symbol coverage, `0` unmapped symbols).

### Fluent 2 & Multi-Layer `ville.Fluent` Theme Addendum
7. **`llms-villeui-v1-fluent-theming.md`** — Deep-dive LLM guide for applications that use **`ville.Fluent` (`ville.theme.Fluent` / `ville.theme.FluentDark`) as their base theme** with a **custom application theme layer (`Color`, `Decoration`, `Font`, `Icon`, `Appearance`) stacked on top**:
   - Shows how `174 KB` of runtime JS `style(states)` functions and `Decoration.js` maps collapse into Microsoft Fluent 2 CSS Custom Properties (`@fluentui/tokens` 184 semantic tokens) + a ~2 KB `@layer app.custom` override file.
   - Includes a ready-to-run **Copy-Paste Theme Audit Prompt** in Section 3.
8. **`VILLE_FLUENT_TO_CSS_MAP.json` (`v1.1.0`)** — Machine-readable dictionary mapping every `ville.theme.fluent` color token (`Light.js`, `Dark.js`, `Brand1.js`, `Brand2.js`, `Common.js`), decorator (`Decoration.js`), appearance ID (`Appearance.js`), and runtime mixin (`MTabView`, `MMenu`, `MImage`, `MEmbed`) to its Ville UI v1.0.0 CSS variable or `[data-appearance]` selector.
9. **`fluent.css`** — The live Ville UI v1.0.0 Microsoft Fluent 2 stylesheet (`@villeui/core/themes/fluent.css`) including all 184 `@fluentui/tokens` variables, `Brand1`/`Brand2` presets, and legacy `ville.Fluent` `[data-appearance]` bridges.

## Option A — Point Your LLM at This Folder (2 Minutes)

1. Attach **`llms-villeui-v1-evaluator.md`** and **`QX7_TO_VILLEUI_CLASS_MAP.json`** (plus **`llms-villeui-v1-fluent-theming.md`**, **`VILLE_FLUENT_TO_CSS_MAP.json`**, and **`fluent.css`** for theming) to your LLM conversation or AI coding agent context.
2. Point your LLM at your product's public documentation site (`docs.<your-domain>.com`) **or** your local Qooxdoo `source/class/` directory.
3. Paste **Prompt 1** or **Prompt 2** from `llms-villeui-v1-evaluator.md`, and the **Theme Audit Prompt** from Section 3 of `llms-villeui-v1-fluent-theming.md`.

## Option B — Run the Air-Gapped Local Node Scanner (`< 2 Seconds`)

If you want an immediate deterministic symbol and kernel-semantics audit on your local machine without invoking an AI model:

```bash
node ville-migrate.js --analyze /path/to/your/qooxdoo-app/source/class --out VILLEUI_MIGRATION_REPORT.md
```

Then feed the generated `VILLEUI_MIGRATION_REPORT.md` alongside `llms-villeui-v1-evaluator.md` into your LLM using **Prompt 2**.
