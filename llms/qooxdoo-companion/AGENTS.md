# AGENTS.md — Portable AI Coding Guide for Qooxdoo v7 & v8 Applications

> Drop this file into the root of any **Qooxdoo v7.x or v8.x** repository — or fold useful sections into your team's existing AI setup — to share a concise set of Qooxdoo conventions, lifecycle patterns, and upstream v8 readiness habits gathered along the way while building Ville UI.
>
> MIT License — Published as a free standalone community resource by [Ville Software](https://villesoftware.com) ([Qooxdoo v7/v8 Companion Hub](https://villeui.com/qooxdoo.html)). Requires zero Ville UI dependencies.

---

## 1. Project & Build Architecture (Read First)

- **Compiler & Lifecycle:** This is a **Qooxdoo** application built with `@qooxdoo/framework` and the Qooxdoo CLI (`npx qx compile`, `npx qx serve`, `npx qx package`). Follow `compile.json` and `Manifest.json` namespace resolution rather than introducing external bundlers or generic ESM `import` trees unless explicitly present in `package.json`.
- **Configuration Files:**
  - `compile.json` controls targets (`source`, `build`), applications, `libraries`, `environment` flags, and optional lazy `"parts"`.
  - `Manifest.json` declares the library `namespace`, `provides.class`, `provides.resource`, `provides.translation`, and `requires`.
  - `compile.js` (optional) extends `qx.tool.compiler.cli.api.CompilerApi` for build-time hooks (such as on-demand icon generation or custom asset checks).
- **Namespace & File Paths:** Every class `my.app.view.Dashboard` MUST live at `source/class/my/app/view/Dashboard.js` and match its declared string name inside `qx.Class.define(...)`.
- **Static Asset Annotations:** Whenever referencing images, SVGs, or stylesheets via Qooxdoo's resource manager, declare `@asset(my/app/*)` (or a tighter glob) in the class JSDoc header so `qx compile` includes the assets in build targets.

## 2. Idiomatic Class Authoring (`qx.Class.define`)

Follow Qooxdoo's declarative OOP structure rather than inventing ad-hoc prototype patches or raw DOM wrappers:

```js
qx.Class.define("my.app.widget.StatusCard", {
  extend: qx.ui.container.Composite,

  construct(title) {
    super(new qx.ui.layout.VBox(8));
    this._createChildControl("title");
    if (title) {
      this.setTitle(title);
    }
  },

  properties: {
    appearance: {
      refine: true,
      init: "status-card"
    },

    title: {
      check: "String",
      init: "",
      apply: "_applyTitle",
      event: "changeTitle"
    }
  },

  members: {
    _createChildControlImpl(id) {
      let control;
      switch (id) {
        case "title":
          control = new qx.ui.basic.Label();
          this._add(control);
          break;
      }
      return control || super._createChildControlImpl(id);
    },

    _applyTitle(value) {
      this.getChildControl("title").setValue(value);
    }
  },

  destruct() {
    // Always dispose owned non-child widgets, stores, timers, and listeners
  }
});
```

### Key Class Rules
- **Match Current Qooxdoo v7/v8 Syntax:** Use ES6 `super(...)` / `super.method(...)` where supported in Qooxdoo v7+, or match the repository's existing convention when making targeted edits without mixing styles inside one method.
- **Public Property APIs Only:** Define reactive state in `properties` with explicit `check`, `init`, `nullable`, `apply`, and `event` metadata. Never reach into undocumented private property internals (`$$user_*`, `$$init_*`, `$$theme_*`), especially with Qooxdoo v8's redesigned native property system and Property Registry.
- **Child Controls:** Composite custom widgets should create internal sub-widgets via `_createChildControlImpl(id)` so themes (`Appearance.js`) can style `status-card/title` cleanly without subclassing widget logic.
- **Privacy Conventions:** Prefix internal helpers with `_protectedMethod` and class-private fields with `__privateField`. Never rely on external code calling `__*` methods.

## 3. Data Binding & Networking

- **Single-Value Binding:** Prefer `source.bind("prop", target, "prop", { converter })` and `qx.data.controller.{List,Form,Object,Tree}` over manual DOM synchronization loops.
- **Observable Collections:** Use `qx.data.Array` when binding lists or tables to controllers so `change` / `changeBubble` events fire automatically.
- **Modern HTTP Requests:**
  - Do **not** introduce legacy `qx.io.remote.Request` calls (removed from core in Qooxdoo v7 and isolated in `qooxdoo/deprecated.qx.io.remote`).
  - Prefer native `fetch()` + `AbortController` (wrapped cleanly in a service class with `destruct()` aborting in-flight requests) or `qx.io.request.Xhr` / `qx.io.rest.Resource` where existing project conventions rely on Qooxdoo's I/O stack.
- **Internationalization:** Prefer standard browser/Node.js `Intl` APIs for new formatting helpers — Qooxdoo v8 removes bundled CLDR XML datasets in favor of native `Intl`.

## 4. Layout & Theming Hygiene

- **Use Qooxdoo Layouts:** Compose views with `qx.ui.layout.{VBox,HBox,Grid,Dock,Grow,Flow,Canvas}` and container padding/spacing instead of hardcoding pixel `left`/`top` coordinates.
- **Keep Styling in Theme Layers:** Put colors, fonts, borders, shadows, and state-driven visual rules in `Appearance.js`, `Color.js`, `Decoration.js`, and `Font.js`.
- **Avoid Direct DOM Mutation:** Never call `widget.getContentElement().getDomElement().style.*` inside business logic unless building a dedicated low-level embed or third-party canvas integration. Use `Appearance.js` states (`addState("active")`) or theme decorators instead.

## 5. Deterministic `destruct()` & Leak Prevention

Qooxdoo's object registry tracks live `qx.core.Object` instances. Always clean up resources in `destruct()`:
- Dispose owned objects that are **not** automatically disposed as layout children: `this._disposeObjects("__store", "__controller")`, `this._disposeArray("__items")`, `this._disposeMap("__cache")`.
- Remove listeners attached to **external/singleton** objects (e.g., `qx.core.Init.getApplication()`, global stores, `window`, `document`) using `removeListenerById(id)` or `removeListener(...)`.
- Abort pending `AbortController` instances and clear `setInterval` / `setTimeout` handles.

## 6. Upstream Qooxdoo v7.9 → v8.0 Readiness Checklist

Keep these verified upstream Qooxdoo 8.0 milestones in mind when maintaining v7 codebases:
1. Target **Node.js 20+** and the latest **Qooxdoo v7.9.x** patch release before testing v8 beta builds.
2. Audit any custom locale/CLDR code against the native **`Intl` API** (Qooxdoo v8 removes bundled CLDR XML files).
3. Avoid private property internals (`$$user_*`, `$$init_*`, `$$theme_*`) ahead of v8's redesigned native property system and Property Registry.
4. Keep custom `compile.js` hooks cleanly separated for review against the rebuilt v8 CLI.
5. Plan migration from legacy `.eslintrc.*` files to **ESLint 9** flat configuration (`eslint.config.js`).
6. Set `"qx.data.marshal.Json.breakOnNonPojos": true` in `compile.json` to adopt v8's POJO-only JSON marshaling early, test upstream `qx migrate` on a branch, and review `migration.log` (including any lingering `qooxdoo/deprecated.qx.io.remote` dependencies).

## 7. Verification Before Reporting Done

Before marking any task complete, run the repository's actual build and check commands (adjust for project scripts in `package.json`):

```bash
npx qx compile
# Optional if configured in this repository:
npx qx lint
```

Verify:
- Zero compiler warnings/errors or unresolved class symbols.
- All new `@asset(...)` paths resolve cleanly.
- Every new class has matching namespace/file path and clean `destruct()` disposal.
- No unintended dependencies were added to `package.json`.
