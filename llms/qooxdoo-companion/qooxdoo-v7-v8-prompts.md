# Qooxdoo v7 & v8 AI Prompt Pack

> Ready-to-paste prompts for teams working on **Qooxdoo v7.x & v8.x** applications. Pair these with [`AGENTS.md`](./AGENTS.md) at the root of your Qooxdoo repository for consistent, idiomatic results across Claude, Codex, Cursor, Gemini, Google Antigravity, and Copilot.
>
> MIT License — Published as a free standalone community resource by [Ville Software](https://villesoftware.com) ([Qooxdoo v7/v8 Companion Hub](https://villeui.com/qooxdoo.html)).

---

## 1. Author a Clean Custom Qooxdoo Widget + Appearance Entry

```text
Create a new Qooxdoo widget `<namespace>.ui.<WidgetName>` in `source/class/<path>/<WidgetName>.js`.

Requirements:
- Follow our repository's AGENTS.md and existing Qooxdoo v7/v8 conventions (`qx.Class.define`, `compile.json`, `Manifest.json`).
- Extend `qx.ui.container.Composite` (or the most specific `qx.ui.*` base class) and use `qx.ui.layout.*`.
- Define reactive `properties` with `check`, `init`, `apply`, and `event` metadata using public property APIs only.
- Create internal sub-widgets via `_createChildControlImpl(id)` so visual styling stays cleanly separated in `Appearance.js`.
- Add the corresponding `Appearance.js` entries (including child-control keys and state styling) instead of setting inline DOM styles in the widget class.
- Declare any needed `@asset(...)` JSDoc annotations and implement `destruct()` to dispose owned stores, timers, controllers, or external listeners.
- Run `npx qx compile` (and `npx qx lint` if configured) and report any warnings.
```

---

## 2. Audit a Module for Memory Leaks & Missing `destruct()` Cleanup

```text
Audit `<path/to/class-or-folder>` for Qooxdoo memory leaks and lifecycle hygiene.

Check every class for:
1. External listeners added to singletons, stores, models, `window`, or `document` without matching `removeListener` / `removeListenerById` in `destruct()`.
2. Owned `qx.core.Object` instances (controllers, models, stores, popups, commands) that are not layout children and are missing `_disposeObjects`, `_disposeArray`, or `_disposeMap`.
3. `setInterval`, `setTimeout`, `ResizeObserver`, `MutationObserver`, or `fetch` requests lacking cleanup or `AbortController.abort()` in `destruct()`.
4. `bind()` calls whose binding IDs should be removed when targets outlive sources.

Output a prioritized table of concrete findings with file/line references, then apply only verified fixes and confirm `npx qx compile` stays clean.
```

---

## 3. Replace Deprecated `qx.io.remote.Request` With `fetch()` + `AbortController`

```text
Find all usages of legacy `qx.io.remote.Request` (or `qooxdoo/deprecated.qx.io.remote`) in `<path/to/folder>`.

For each call site:
1. Summarize the URL, HTTP method, headers, query/body payload, timeout, and success/error/abort handlers.
2. Refactor it to a clean helper or service using standard `fetch()` + `AbortController` (or our repo's existing `qx.io.request.Xhr` wrapper if that is our convention).
3. Ensure timeouts use `AbortSignal.timeout(...)` (or explicit `AbortController` cleanup in `destruct()`).
4. Preserve existing Qooxdoo event/callback signatures so callers do not break.
5. Verify with `npx qx compile` and run existing tests.
```

---

## 4. Upstream Qooxdoo v7.9 → v8.0 Readiness Audit

```text
Run a read-only Qooxdoo v7.9 -> v8.0 readiness audit across this repository based on upstream Qooxdoo 8.0 beta changes.

Scan and report counts + file paths for these 6 areas:
1. Node.js version constraints (`package.json`, CI configs) and current `@qooxdoo/framework` / `v7.9.x` alignment (Qooxdoo 8.0 targets Node.js 20+).
2. Custom locale formatting or direct CLDR references that need review now that Qooxdoo 8.0 removes bundled CLDR XML files in favor of the native `Intl` API.
3. Direct references to undocumented property internals (`$$user_*`, `$$init_*`, `$$theme_*`) ahead of Qooxdoo 8.0's redesigned native property system and Property Registry.
4. Custom `compile.js` `CompilerApi` hooks or CLI scripts that should be tested against Qooxdoo 8.0's rebuilt CLI.
5. Legacy `.eslintrc.*` files and custom Qooxdoo lint globals that need migration to ESLint 9 flat config (`eslint.config.js`).
6. Deprecated packages or v7.9 -> v8 flags (such as `qooxdoo/deprecated.qx.io.remote` and setting `"qx.data.marshal.Json.breakOnNonPojos": true` in `compile.json`) to resolve alongside a dry-run of upstream `qx migrate` (`migration.log`).

Return an actionable, risk-ranked checklist (Quick Wins vs. Medium Refactors) without editing files yet.
```

---

## 5. Extract Inline Styling Into Clean `Appearance.js` & `Decoration.js` Rules

```text
Refactor `<path/to/Widget.js>` so all visual styling moves out of widget construction code and into our theme layer (`Appearance.js`, `Color.js`, `Decoration.js`, `Font.js`).

Rules:
- Replace inline `setBackgroundColor`, `setTextColor`, `setDecorator`, `setFont`, and direct `getContentElement().setStyle(...)` calls with named appearances and widget states (`addState` / `removeState`).
- Preserve exact visual parity in both light and dark themes (if this project supports dark mode).
- Keep layout structure in the widget and visual tokens in the theme.
- Run `npx qx compile` to verify all appearance, color, and decorator keys resolve cleanly.
```

---

## 6. Wire On-Demand Iconify SVG Icons Into `compile.js`

```text
Help me integrate `iconify-compile-hook.js` into this Qooxdoo project's `compile.js` so we can reference any Iconify icon (e.g., `tabler:check`, `lucide:search`, `fluent:settings-20-regular`) without committing thousands of static SVG files to Git.

Steps:
1. Inspect our existing `compile.json`, `Manifest.json`, and `compile.js` (if present).
2. Add `@iconify/json` as a devDependency (`npm install -D @iconify/json`).
3. Configure `iconify-compile-hook.js` to scan `source/class/` before `qx compile` analyzes resources, emit only referenced `.svg` files into `source/resource/<our-namespace>/icons/iconify/`, and optionally emit a CSS mask sheet for `qx.ui.embed.Html`.
4. Add `@asset(<our-namespace>/icons/iconify/*)` where appropriate and add the generated folder to `.gitignore` if we want deterministic build-time generation.
5. Verify with `npx qx compile` that an example `qx.ui.form.Button` renders the generated SVG icon cleanly.
```

---

## 7. Audit & Tree-Shake Unused Theme Entries With `qx-theme-shaker.js`

```text
Use `qx-theme-shaker.js` to audit unused Appearance, Decoration, Font, and Color entries in our Qooxdoo project before emitting a lean production build theme.

Steps:
1. Run `qx-theme-shaker.js` in read-only mode (`--scan ./source/class/<app>` + our theme files, including `--color-dark` if we ship a dark palette).
2. Summarize the kept vs. pruned counts and estimated byte savings across Appearances, Decorations, Fonts, and Colors.
3. Inspect any dynamic `setAppearance(...)` warnings reported by the tool and recommend exact `--safelist` globs for dynamic states or third-party `qx_packages` widgets.
4. Once approved, run `--emit` into a dedicated `theme/lean` namespace, point our build target in `compile.json` at the generated lean theme, and verify with `npx qx compile`.
```
