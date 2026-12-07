# Ville UI v1.0.0 (`Guadalupe`) — Fluent 2 & Multi-Layer `ville.Fluent` Theme Evaluation Guide

> **Purpose for Your LLM Evaluator:**
> This briefing is designed for an AI coding agent (`Claude`, `Gemini`, `ChatGPT`, `Cursor`, `Windsurf`, `Antigravity`) evaluating how an application that currently uses **`ville.Fluent` (`ville.theme.Fluent` / `ville.theme.FluentDark`) as its base Qooxdoo theme—with a custom application theme layer (`Color`, `Decoration`, `Font`, `Icon`, `Appearance`) stacked on top—migrates to Ville UI v1.0.0 (`@villeui/core`)**.
>
> Pair this document with:
> 1. **`VILLE_FLUENT_TO_CSS_MAP.json`** — Machine-readable 1:1 lookup dictionary mapping every `ville.theme.fluent.*` token, decorator, appearance ID, and runtime mixin to Ville UI v1.0.0 CSS variables and selectors.
> 2. **`fluent.css`** — The live Ville UI v1.0.0 Fluent 2 stylesheet (`@villeui/core/themes/fluent.css`).

---

## 1. Executive Summary: From `174 KB` of JS Theme Classes to `39 KB` of Microsoft Fluent 2 CSS

In a legacy Qooxdoo v7 application built on **`ville.Fluent`**, theming is executed entirely in JavaScript at runtime across two stacked theme layers:

1. **Base Layer (`ville.theme.Fluent` / `ville.theme.FluentDark` — `174 KB` of JS)**:
   - `ville.theme.fluent.Common`, `Light`, `Dark`, `Brand1`, `Brand1Dark`, `Brand2`, `Brand2Dark` (`~58 KB`)
   - `ville.theme.fluent.Decoration` (`47.8 KB` of nested JS border/shadow/transition maps)
   - `ville.theme.fluent.Appearance` (`86.3 KB` of imperative `style(states)` functions executed on every widget state change)
   - `ville.theme.fluent.Font` (`4.5 KB`) & `ville.theme.fluent.Image` (`11.0 KB` of raw inline SVGs, CSS `clip-path` paths, and asset URLs)
   - 4 runtime widget mixins injected during `Appearance.boot()`: `ville.theme.MTabView`, `ville.theme.MMenu`, `ville.theme.MImage`, and `ville.theme.MEmbed`
2. **Application Top Layer (`app.theme.*` extending `ville.theme.fluent.*`)**:
   - Subclasses `ville.theme.fluent.Brand1` (or `Light`/`Dark`) to override brand/surface colors.
   - Subclasses `ville.theme.fluent.Decoration` and `ville.theme.fluent.Appearance` to add custom application widgets, override paddings/radii, or tweak table/form/toolbar appearances.

### Why Legacy Two-Layer Qooxdoo Theming Hits a Wall
- **Full-Tree JS Recalculation on Theme Switch (`Light / Dark / Auto`)**: Calling `qx.theme.manager.Meta.getInstance().setTheme(...)` walks every instantiated widget in the application, re-evaluates JS `style(states)` functions, resolves color strings through `qx.theme.manager.Color`, and mutates inline DOM styles—causing visible frame freezes on dense workspaces.
- **Fragile State Permutations in `Decoration.js` & `Appearance.js`**: Expressing a simple `:hover`, `:focus-visible`, or `:focus-within::after` transition in Qooxdoo requires either combinatorial decorator entries (`button-box-pressed-hovered-focused-right`) or runtime stylesheet hacks (`qx.ui.style.Stylesheet.getInstance().addRule(...)` as used in `ville.Fluent`'s `combobox` appearance).
- **Brittle `extend` Merging Across Layers**: When an application's `Appearance.js` extends `ville.theme.fluent.Appearance`, overriding a single property (like `padding` or `backgroundColor` on `"button"` or `"table-header-cell"`) forces you to copy-paste or wrap the entire `style(states)` function from `ville.Fluent`.

### What Ville UI v1.0.0's Fluent 2 Engine Changes
Ville UI v1.0.0 replaces all `174 KB` of `ville.Fluent` JavaScript with **`@villeui/core/themes/fluent.css` (`39 KB` bundled, `0 KB` JS)**—built directly on **Microsoft's latest Fluent 2 Design System specification (`@fluentui/tokens` + `@fluentui/web-components` v3 + Fluent UI v9 `.fui-*` slot classes)** while preserving **100% backwards-compatible token and `[data-appearance]` parity with `ville.Fluent`**.

| Capability | Legacy `ville.Fluent` + App Subclass Layer (Qooxdoo v7) | Ville UI v1.0.0 Fluent 2 (`fluent.css` + `@layer app.custom`) |
| :--- | :--- | :--- |
| **Microsoft Fluent Spec** | Early Fluent 2 token port (`fluentui.json`) inside Qooxdoo JS maps | **Latest Microsoft Fluent 2 (`@fluentui/tokens` 184 semantic tokens + `.fui-*` v9 slots)** |
| **Theme Payload** | `174 KB` base JS + `20–60 KB` app theme JS (`~220 KB` JS) | **`39 KB` base CSS + `~2 KB` app layer CSS (`0 KB` JS)** |
| **`Light / Dark / Auto` Switch** | `O(N)` JS widget-tree walk (`50–300ms` UI stall on dense screens) | **`0ms` C++ browser paint** via `html[data-theme="dark"\|"light"]` |
| **Brand Palette Switching** | Separate `Brand1.js`, `Brand1Dark.js`, `Brand2.js`, `Brand2Dark.js` classes | **1 HTML attribute** (`data-fluent-brand="blue"\|"brand1"\|"brand2"\|"<app>"`) or 12 CSS vars |
| **Custom App Layering** | Copy-pasting `style(states)` functions in `app.theme.Appearance` | **Standard CSS Cascade Layers (`@layer app.custom`)** + `[data-appearance="..."]` |
| **Animated Focus Bars (`TextField`/`ComboBox`)** | Runtime `Stylesheet.addRule()` hack in `Appearance.js` | **Pure static CSS** (`background-size: 0% 2px -> 100% 2px` & `:focus-within::after` `scaleX(0 -> 1)`) |
| **Dynamic SVG Icons (`MImage`/`MEmbed`)** | Runtime JS `clipPath` / innerHTML injection + `Color.resolve()` | **Zero-JS CSS Mask Icons (`.i-fluent-*`)** inheriting `currentColor` automatically |
| **Tab Sliding Pill & Menu Entry (`MTabView`/`MMenu`)** | Runtime `getBounds()` + `qx.bom.element.AnimationCss.animate()` | **Native `@starting-style` Popovers + CSS `scaleX()` / View Transitions** |

---

## 2. How the Two-Layer Theme Architecture Maps (`ville.Fluent` Base + Custom App Layer)

In Ville UI v1.0.0, your two-layer theme architecture becomes **dramatically simpler and 100% declarative**:

```css
/* Declare explicit cascade order so your Application Layer always wins without !important */
@layer ville.mechanics, ville.theme.fluent, app.custom;

@import "@villeui/core/themes/fluent.css" layer(ville.theme.fluent);
@import "./app-fluent-layer.css" layer(app.custom);
```

### Layer 1: The Base `ville.Fluent` / Fluent 2 Layer (`fluent.css`)
Out of the box, `fluent.css` provides:
1. **All 184 Microsoft Fluent 2 Web Light & Web Dark Semantic Tokens**:
   - Neutral Surfaces: `--colorNeutralBackground1` through `--colorNeutralBackground6`, `--colorSubtleBackground*`, `--colorNeutralStencil1..2` (for Fluent 2 Wait UX shimmer), `--colorBackgroundOverlay`.
   - Neutral Foregrounds & Accessible Strokes: `--colorNeutralForeground1` through `4`, `--colorNeutralForegroundDisabled`, `--colorNeutralForegroundOnBrand`, `--colorNeutralStroke1` through `3`, `--colorNeutralStrokeAccessible*`, and Dual-Ring Keyboard Focus (`--colorStrokeFocus1`, `--colorStrokeFocus2`).
   - Brand Ramp & Compound Brand Tokens: `--colorBrand10` through `--colorBrand160`, `--colorBrandBackground*`, `--colorBrandBackground2*`, `--colorCompoundBrandBackground*`, `--colorBrandForeground1..2`, `--colorBrandForegroundLink*`, `--colorBrandStroke1..2`, `--colorCompoundBrandStroke*`.
   - Authentic Fluent 2 Dual-Layer Ambient + Key Shadows: `--shadow2`, `--shadow4`, `--shadow8`, `--shadow16`, `--shadow28` (`8px` ambient + `28px` key), `--shadow64` (`8px` ambient + `64px` key), and `--shadow2Brand` through `--shadow64Brand`.
   - Geometry, Spacing & Physical Motion Curves: `--borderRadiusNone` (`0px`) through `--borderRadiusCircular` (`9999px`), `--strokeWidthThin` (`1px`) through `--strokeWidthThickest` (`4px`), `--spacingHorizontalXXS` (`2px`) through `--spacingHorizontalXXXL` (`32px`, including `SNudge: 6px` and `MNudge: 10px`), `--durationUltraFast` (`50ms`) through `--durationUltraSlow` (`500ms`), and `--curveEasyEase`, `--curveDecelerateMid`, `--curveAccelerateMid`.
2. **All Legacy `ville.Fluent` (`Common.js` & `Brand1.js`) Token Aliases**:
   - Every legacy table and form token (`--ville-fluent-table-row-background-selected`, `--ville-fluent-table-row-line`, `--ville-fluent-textfield-selected`, `--ville-fluent-primary-button-box`, `--ville-fluent-box-border-blue/orange/green`) is pre-mapped to Fluent 2 semantic tokens.
3. **Built-In `[data-appearance="..."]` Selector Bridge for Custom `ville.Fluent` Appearances**:
   - In Ville UI Path B, calling `widget.setAppearance("primary-button")` sets `data-appearance="primary-button"` on the root DOM element.
   - `fluent.css` includes native rules for every custom appearance defined in `ville.Fluent/Appearance.js`:
     - `[data-appearance="primary-button"]`
     - `[data-appearance="rounded-button"]`
     - `[data-appearance="primary-rounded-button"]`
     - `[data-appearance="hover-button"]` & `[data-appearance="subtle-button"]`
     - `[data-appearance="tabviewspacebar"]` & `[data-appearance="tabviewspot"]`
     - `[data-appearance="check-groupbox"]` & `[data-appearance="radio-groupbox"]`
     - `[data-appearance="app-header"]`, `[data-appearance="app-header-title"]`, `[data-appearance="app-splitpane"]`, and `[data-appearance="table-header-cell"]`

---

### Layer 2: Translating Your Application's Custom Layer (`app.theme.*` $\rightarrow$ `@layer app.custom`)

When your LLM inspects your application's custom theme directory (`source/class/<app>/theme/`), every customization falls into one of four clean buckets:

#### Bucket A: Brand & Semantic Color Overrides (`app.theme.Color` extending `ville.theme.fluent.*`)
Instead of maintaining separate `ColorLight.js` and `ColorDark.js` classes and resolving colors in JS, your application layer defines a ~25-line token block in `@layer app.custom`:

```css
@layer app.custom {
  :root,
  html[data-theme="light"] {
    /* 1. Map your application's primary brand ramp onto Fluent 2 Brand tokens */
    --colorBrandBackground: #0066cc;
    --colorBrandBackgroundHover: #0052a3;
    --colorBrandBackgroundPressed: #003d7a;
    --colorBrandBackgroundSelected: #00478f;
    --colorBrandBackground2: #ebf3fc;
    --colorCompoundBrandBackground: #0066cc;
    --colorCompoundBrandStroke: #0066cc;
    --colorBrandForeground1: #0066cc;
    --colorBrandForegroundLink: #0052a3;

    /* 2. Application-specific surface or domain tokens (e.g. canvas nodes, status badges, dock panels) */
    --app-dock-bg: var(--colorNeutralBackground2);
    --app-grid-header-bg: var(--colorNeutralBackground3);
  }

  .dark,
  html[data-theme="dark"] {
    --colorBrandBackground: #2899f5;
    --colorBrandBackgroundHover: #3aa0f3;
    --colorBrandBackgroundPressed: #106ebe;
    --colorBrandBackground2: #043862;
    --colorCompoundBrandBackground: #2899f5;
    --colorCompoundBrandStroke: #2899f5;
    --colorBrandForeground1: #2899f5;
    --colorBrandForegroundLink: #2899f5;
  }
}
```
*Result*: Every Fluent 2 button, active tab pill, growing input focus line, switch, checkbox, tree selection, and table row highlight automatically adopts your application brand in both Light and Dark modes.

#### Bucket B: Custom Widget Appearances & Decorators (`app.theme.Appearance` & `Decoration`)
In Qooxdoo, a custom appearance entry in `app.theme.Appearance` looks like this:
```javascript
// Legacy Qooxdoo (app.theme.Appearance)
"workflow-step-card" : {
  style : function(states) {
    return {
      backgroundColor : states.selected ? "BrandBackground2" : "NeutralBackground1",
      decorator : states.selected ? "step-card-selected" : "step-card",
      padding : [8, 12],
      textColor : states.disabled ? "NeutralForegroundDisabled" : "NeutralForeground1"
    };
  }
}
```
In Ville UI v1.0.0, your widget keeps its exact `this.setAppearance("workflow-step-card")` call in JS, and the appearance + decorator pair becomes 12 lines of zero-JS CSS inside `@layer app.custom`:
```css
@layer app.custom {
  [data-appearance="workflow-step-card"] {
    background-color: var(--colorNeutralBackground1);
    color: var(--colorNeutralForeground1);
    border: var(--strokeWidthThin) solid var(--colorNeutralStroke1);
    border-radius: var(--borderRadiusLarge);
    box-shadow: var(--shadow4);
    padding: 0.5rem 0.75rem;
    transition: background-color var(--durationFaster) var(--curveEasyEase),
                border-color var(--durationFaster) var(--curveEasyEase);
  }

  [data-appearance="workflow-step-card"][data-selected="true"] {
    background-color: var(--colorBrandBackground2);
    border-color: var(--colorCompoundBrandStroke);
    box-shadow: var(--shadow8);
  }

  [data-appearance="workflow-step-card"][disabled],
  [data-appearance="workflow-step-card"][data-disabled="true"] {
    color: var(--colorNeutralForegroundDisabled);
    opacity: 0.6;
  }
}
```

#### Bucket C: Child Control Styling (`"widget/childcontrol"` Selectors)
In Qooxdoo `Appearance.js`, child controls are styled via slash-delimited keys like `"window/captionbar"` or `"tabview-page/button"`. In Ville UI v1.0.0, every child control is stamped with `data-qx-control="<control-id>"` (as well as semantic `.ville-*` / `.fui-*` classes), so your custom layer can style any sub-part directly:
```css
@layer app.custom {
  [data-appearance="custom-window"] [data-qx-control="captionbar"] {
    background-color: var(--colorNeutralBackground2);
    border-bottom: 1px solid var(--colorNeutralStroke2);
    padding: 0.75rem 1rem;
  }
}
```

#### Bucket D: Custom SVG Icons (`ville.theme.MImage` / `MEmbed` $\rightarrow$ CSS Mask Icons)
In `ville.Fluent`, rendering themeable SVG icons required mixing `ville.theme.MImage` and `ville.theme.MEmbed` into `qx.ui.basic.Image` and `qx.ui.basic.Atom`, storing raw `<svg>` strings or `clip-path: path(...)` strings in `Image.js`, and calling `qx.theme.manager.Color.getInstance().resolve(value)` in JS whenever the theme changed.
- In Ville UI v1.0.0, `tools/ville-icons.js` (`npm run icons:gen`) scans your source code for `.i-fluent-*`, `.i-tabler-*`, `.i-lucide-*`, or custom icon classes and emits pure CSS mask rules (`mask-image: var(--ville-icon-svg); background-color: currentColor;`).
- Because they use `currentColor`, icons automatically flip between Light, Dark, hover, selected, and disabled foreground colors in C++ with **zero JavaScript listeners and zero `MImage`/`MEmbed` overhead**.

---

## 3. Copy-Paste Prompt for Your LLM Evaluator

Feed your application's custom theme directory (`source/class/<your-app>/theme/`) alongside **`llms-villeui-v1-fluent-theming.md`**, **`VILLE_FLUENT_TO_CSS_MAP.json`**, and **`fluent.css`** to your LLM and run this prompt:

```text
We currently use `ville.Fluent` (`ville.theme.Fluent` / `ville.theme.FluentDark`) as our base Qooxdoo theme and apply our own application theme layer on top of it (`Color`, `Decoration`, `Font`, `Icon`, `Appearance`).

Using `llms-villeui-v1-fluent-theming.md`, `VILLE_FLUENT_TO_CSS_MAP.json`, and `fluent.css`, analyze our application's custom theme files and produce a structured Theme Migration & Optimization Report covering:

1. Token Overlap & Consolidation:
   - List every color token in our custom Color theme that overrides or extends `ville.theme.fluent.*`.
   - Show which ones map 1:1 to existing Fluent 2 CSS variables (`--colorBrand*`, `--colorNeutral*`, `--shadow*`) in `fluent.css` and draft the exact `:root` and `.dark` CSS variable block for our `@layer app.custom` file.

2. Custom Appearances & Decorators Audit:
   - Inventory all custom appearance keys in our `Appearance.js` and custom decorators in our `Decoration.js`.
   - Separate them into:
     (a) Standard `ville.Fluent` appearances already built into `fluent.css` (`primary-button`, `rounded-button`, `tabviewspacebar`, `tabviewspot`, `check-groupbox`, etc.), and
     (b) Application-specific appearances that should become `[data-appearance="..."]` rules in `@layer app.custom`.
   - Provide a sample conversion of our 3 most complex custom `style(states)` appearance entries into declarative `@layer app.custom` CSS rules.

3. Runtime Performance & UX Wins:
   - Quantify how much runtime JS theme code (`KB` and `style(states)` functions) we eliminate and explain how switching from `qx.theme.manager.Meta` + `MImage`/`MEmbed` to `fluent.css` impacts `Light / Dark / Auto` theme switching speed, high-density table/grid rendering, and custom SVG icon theming.
```
