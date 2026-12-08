# Ville UI (`@villeui/core` v1.0.0 `Guadalupe`)

> **Repository Continuity Note (`Guadalupe v1 — Iteration 2`):**
> Beginning with Guadalupe v1 (`Iteration 2`), **`Ville-Software/ville`** is the canonical repository for all `ville.*` namespace source files (`@villeui/core`), with zero legacy `CssUtilityClasses` (`cssuc`) or R&D demo remnants. The earlier R&D repository (`sqville/ville.CssUtilityClasses`) remains frozen in place so prior evaluation references continue to resolve.

**Ville UI (`@villeui/core` v1.0.0 `Guadalupe`)** is a 100% pure ES2025 JavaScript (`.js` + JSDoc) object-oriented and reactive-property UI framework built on Max Baseline 2025–2026 Web Standards, headless Node.js SSR (`@villeui/core/ssr`), and NativeScript V8 (`@villeui/core/nativescript`).

## Live Previews & Companion Repositories

- **Live Flagship Web Demos**: [https://ville-software.github.io/villeui-demos/](https://ville-software.github.io/villeui-demos/) ([`Ville-Software/villeui-demos`](https://github.com/Ville-Software/villeui-demos))
- **Live Interactive API Viewer (237 Classes)**: [https://ville-software.github.io/villeui-apiviewer/](https://ville-software.github.io/villeui-apiviewer/) ([`Ville-Software/villeui-apiviewer`](https://github.com/Ville-Software/villeui-apiviewer))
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
- **237 Pure Path B Classes (`source/class/ville/**`)**:
  - Standards-Backed `QxLayout` (`HBox`, `VBox`, `Grid`, `Dock`, `Canvas`, `Flow`, `Grow`, `AppShell`, `VStack`, `HGroup`, `SimpleGrid`).
  - Native `#top-layer` `<dialog>` (`Modal`, `Window`, `Drawer`, `Sheet`) and W3C Popover API + CSS Anchor Positioning (`Menu`, `Popup`, `ToolTip`, `SelectBox`, `CheckedSelectBox`, `Notification`).
  - Extensible `ville.ui.table.Table` (`ICellRenderer`, `ICellEditorFactory`, `IHeaderRenderer`, 5-mode `selection.Model`, `columnmodel.{Basic,Resize}`, `headerrenderer.{Default,Icon}`, 11 `cellrenderer.*` classes, and 7 `celleditor.*` factories) with Tier 1/2 virtualization, off-thread Web Worker sort/filter, W3C `CSS.highlights`, and `table.model.Remote`.
  - Full-verb `ville.data.store.Fetch` (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`, custom headers, `Bearer` auth, `credentials`), reactive data controllers (`Form`, `Object`, `List`, `Tree`), and zero-CLDR `Intl`-backed `ville.locale.Manager`.
- **7-Theme Chameleon CSS Foundry (`source/class/ville/theme/*` & `dist/themes/*.css`)**:
  - **Ville Flagship Green (`ville.theme.ville.Theme`)**, **Microsoft Fluent 2 (`ville.theme.fluent.Theme`)**, **IBM Carbon v11 (`ville.theme.carbon.Theme`)**, **Material UI (`ville.theme.mui.Theme`)**, **Mantine (`ville.theme.mantine.Theme`)**, **shadcn/ui (`ville.theme.shadcn.Theme`)**, and **Obsidian (`ville.theme.obsidian.Theme`)**.

## Quick Verification (`npm run build:v1`)

```bash
npm run build:v1
```

Runs the standalone package builder (`tools/build-core-package.js`), dogfoods the Static Site Generator (`tools/build-ssg-site.js` into `../villewebsites/dist`), runs the 5-pillar v1 verification suite (`tools/test-v1-first-iteration.js`), and runs all **14 strict-mode kernel, data, localization & table contract suites (`127` assertions in `tools/test-kernel-contracts.js`)**.
