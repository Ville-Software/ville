# Source, Build & Deploy Guide (`@villeui/core` v1.0.0 Guadalupe)

> Lean, Zero-Compiler ES2025 operational reference mapping classic Qooxdoo `compile.json` workflows (`source` / `build` / `deploy`) onto Ville UI's Two-Gear delivery model across **Vite 6+**, **Turbopack**, **Laravel 13**, **Node SSR**, and static **CDNs**.

---

## 1. The Two-Gear Delivery Model

Ville UI ships 100% browser-valid ES2025 `.js` + JSDoc with zero `@qooxdoo/framework` or `@qooxdoo/compiler` runtime dependencies:

- **Gear 1 — Zero-Build Drop-In (`@villeui/core/full`)**
  - Files: `dist/index.min.mjs`, `dist/kernel.min.mjs`, `dist/themes/ville.css` (and `dist/themes/clean.css`, `dist/themes/compat/*.css`).
  - Best for: static HTML pages, rapid prototypes, CDN scripts, and Strangler-Fig embeds (`ville.ui.root.Inline`).
  - Requires **zero Node.js, zero bundler, and zero build step** — load directly via `<script type="module">`.

- **Gear 2 — Bundler-Native Enterprise ESM (`@villeui/core`)**
  - Files: `dist/esm/**` (per-class `/*#__PURE__*/` modules with explicit `dist/esm/package.json` `"sideEffects": ["./kernel.js"]`), subpath exports (`./ui/*`, `./themes/*`, `./themes/compat/*`), plus optional ambient QxDX adapters (`@villeui/core/vite` and `@villeui/core/turbopack`).
  - Best for: production web apps, multi-route Laravel + Inertia apps, Next.js / Turbopack apps, and enterprise workspaces with strict gzipped bundle budgets.

---

## 2. Qooxdoo `compile.json` → Ville UI v1.0 Lifecycle Map

Ville UI retires `compile.json` in favor of standard web-ecosystem config (`vite.config.mjs`, `next.config.mjs`, and `package.json`). Every classic Qooxdoo lifecycle concept maps 1:1:

| Qooxdoo `compile.json` Concept | Ville UI v1.0 Equivalent | Notes |
| :--- | :--- | :--- |
| `target: "source"` (`qx serve`) | `npm run dev` (`vite` / `next dev --turbopack`) — or Gear 1 `<script type="module">` | Instant inner-loop dev server with native ESM and source maps. |
| `target: "build"` (`qx compile`) | `npm run build` (`vite build` / Turbopack build) | Tree-shaken, minified ESM + hashed CSS bundles. |
| `target: "deploy"` (`qx deploy`) | Emit self-contained `dist/` (or `public/build/`) + CI verification gates | Ready for static hosting, CDN, GitHub Pages, or Laravel `@vite`. |
| `environment: { ... }` | `villeui({ environment: { ... } })` (`virtual:villeui-env`) or `qx.$$environment` | Works identically for feature/app flags without AST macro plugins. |
| `parts: { ... }` | Native dynamic `import()` + `PartLoader.registerResolver(...)` | Add lazy classes to `excludeClasses` in `@villeui/core/vite` so they stay out of the boot chunk. |
| `applications` / `libraries` | Standard ESM `import` / `package.json` dependencies / `classRoots` | No custom manifest resolver required. |
| `themes` (`qx.theme`) | Tier 1 Core (`@villeui/core/themes/{ville,clean}`) or Tier 2 Compat (`@villeui/core/themes/compat/*`) | Zero unused theme bytes shipped in production. |

---

## 3. Bundler Integration Examples

### A. Standard ESM (Works Natively in Vite 6+, Turbopack, Webpack 5, esbuild, Bun)

Zero plugins or loaders required — tree-shaking works out of the box because `dist/esm/package.json` declares `"sideEffects": ["./kernel.js"]`:

```js
import "@villeui/core/themes/ville.css";
import { AppShell, Button, TextField, ThemeMeta, PartLoader } from "@villeui/core";
import VilleTheme from "@villeui/core/themes/ville";

ThemeMeta.getInstance().setTheme(VilleTheme);
```

### B. Vite 6+ with Ambient QxDX (`@villeui/core/vite`)

For teams authoring zero-`import` `qx.Class.define(...)` / `ville.Class.define(...)` files (including optional Qooxdoo v7 `super()` compatibility):

```js
// vite.config.mjs
import { defineConfig } from "vite";
import villeui from "@villeui/core/vite";

export default defineConfig({
  plugins: [
    villeui({
      theme: "ville",              // Tier 1: "ville" | "clean"; Tier 2: "fluent" | "carbon" | "mui" | "mantine" | "shadcn" | "graphite"
      classRoots: ["source/class"],
      compatQx7Super: true,
      environment: {
        "ville.cssLayout": true
      },
      excludeClasses: []           // Keep lazy PartLoader route pages out of the boot chunk
    })
  ]
});
```

### C. Next.js / Turbopack with Ambient QxDX (`@villeui/core/turbopack`)

Standard ESM imports work natively in Turbopack with no config. If your codebase also uses ambient zero-`import` `qx.Class.define(...)` files under `source/class`, wire the thin `@villeui/core/turbopack` loader:

```js
// next.config.mjs
export default {
  turbopack: {
    rules: {
      "*.js": {
        loaders: [
          {
            loader: "@villeui/core/turbopack",
            options: {
              classRoots: ["source/class"],
              compatQx7Super: true
            }
          }
        ]
      }
    }
  }
};
```

### D. Laravel 13 + Inertia v3 (`laravel-vite-plugin` + `@villeui/core/vite`)

- **Source (`dev`):** `npm run dev` (`vite` with `laravel-vite-plugin` refresh)
- **Build (`build`):** `npm run build` (`vite build` → `public/build/manifest.json` + lazy `PartLoader` dynamic chunks)
- **Deploy (`verify`):** `composer ci:check` (`npm run test:parts` + Pint + Larastan + Pest)

---

## 4. Library Build & CI/CD Verification Gates (`@villeui/core`)

Run inside `ville` before any release commit or deploy:

```bash
npm run build:core      # Emits Gear 1 minified, Gear 2 dist/esm/**, SSR, NativeScript, and 8 CSS themes
npm run audit:risk      # 4-pillar MIT licensing, zero legacy qx.* leaks, Trusted Types hygiene, npm tarball files
npm run audit:baseline  # Offline W3C WebDX web-features check (Baseline <= 2025 + guarded exceptions)
npm run audit:budgets   # Enforces Gear 1, Gear 2, Vite plugin & Turbopack loader gzipped budgets + 0 cross-contamination
npm run test:kernel     # 15 strict-mode kernel, property, binding, table & form contract suites
```

Or run the consolidated verification pipeline with `npm run test:v1` (or `npm run build:v1` for full rebuild + SSG + tests).
