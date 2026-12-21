# BRAND_GUIDE.md — Ville Software & Ville UI (`@villeui/core`)

> Canonical, repository-level brand, messaging, and visual design guide for **Ville Software** (`villesoftware.com`) and **Ville UI** (`villeui.com`). Maintained alongside [`DESIGN_TOKENS.json`](./DESIGN_TOKENS.json) and [`.agents/skills/ville-brand-architect/SKILL.md`](./.agents/skills/ville-brand-architect/SKILL.md) so human contributors and AI agents produce consistent UI, copy, and assets across every repository.

---

## 1. Brand Architecture (Locked)

| Layer | Name | Everyday Short-Form | Domain | Role |
| :--- | :--- | :--- | :--- | :--- |
| **Parent Studio** | **Ville Software** | **Ville** *(after first mention)* | `villesoftware.com` | Independent design & engineering consultancy for developer tools, durable web UI architecture, and verification-first AI engineering workflows. |
| **Flagship Product** | **Ville UI** (`@villeui/core`) | **Ville UI** | `villeui.com` | Zero-compiler ES2025 OOP UI framework built on Semantic HTML5, W3C Baseline 2025–2026 Web APIs, Two-Gear delivery, and 8 hot-swappable CSS themes. |
| **Current Release** | **v1.0.0 (`Guadalupe`)** | `v1.0` / `Guadalupe` | `github.com/Ville-Software/ville` | Flagship LTS release milestone. |

* **Company-First Naming Rule:** Keep all external copy, websites, and documentation company- and product-led (**Ville Software** / **Ville** / **Ville UI**). Do **not** surface personal founder handles in public company or product branding.
* **2-Tier Theme Architecture & Trademark Hygiene (Locked 2026-12-19):**
  * **Tier 1 — First-Party Core MIT Themes (`@villeui/core/themes/{ville,clean}.css`):** `ville` (independently authored mineral-neutral OKLCH scale + Ville 10-stop green, zero HeroUI code/tokens) and `clean` (editorial & raised tactile variants).
  * **Tier 2 — Optional Ecosystem Compatibility Themes (`@villeui/core/themes/compat/*.css`):** `fluent` (MIT), `carbon` (Apache-2.0, file-scoped), `mui` (MIT), `mantine` (MIT), `shadcn` (MIT), and `graphite` (MIT — trademark-safe desktop workspace theme compatible with Obsidian plugin surfaces).
  * **Zero Third-Party Brand Logos:** Never render corporate trademarks (Microsoft, IBM, MUI, Obsidian, HeroUI, etc.) on `villeui.com` or inside `@villeui/core`; use neutral geometric marks or color swatches and include an Independent Compatibility & Trademark Notice.
* **Brand Core & Typography Split (Locked 2026-12-18):**
  * **Human-First Brand Core:** *"Solid, dependable software that feels good to work with — and stays out of your way."* / *"We build steady, well-made web software that people can rely on without the usual noise or bloat."* Front pages stay calm and free of technical jargon; deep specs live in docs and `llms/evaluation`.
  * **Typography Split:** `Providence` (`-0.03em` bold) wordmark + `Bitter` / `Zilla Slab` display + `Inter` body are reserved strictly for **Ville Software**; **Ville UI** uses clean modern sans (`system-ui, -apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", sans-serif`).

---

## 2. Locked Site Visual Directions & Hero Formulas

### `villesoftware.com` — Independent Engineering Studio (Option A)
* **Visual Feel:** Light-first editorial craft with seamless system-aware Light/Dark toggle (`light-dark()`), monochrome ink/paper canvas (90% neutral / 10% Ville Green accent), and an `antfu.me`-inspired MIT projects grid.
* **Hero Headline:** *Modernize complex web applications without throwaway rewrites.*
* **Hero Subhead:** *An independent design and engineering consultancy specializing in durable web architecture, developer tools, Laravel/Inertia & Python analytics apps, and verification-first AI coding workflows.*

### `villeui.com` — "Is / Is Not" Clarity Spec (Option E + Live 8-Theme Switcher)
* **Visual Feel:** Airy light-first spec clarity paired with a live **8-Theme Chameleon Switcher** (`ville`, `fluent`, `carbon`, `mui`, `mantine`, `shadcn`, `obsidian`, `clean`), plus dedicated editorial sub-pages for **Ecosystem**, **Default Theme Narratives**, and **Brand Kit**.
* **Hero Headline:** *Pure ES2025 OOP UI. Built on Semantic HTML5 and W3C Baseline 2025–2026.*
* **Hero Subhead:** *Zero compilers, zero JSX, zero build lock-in. Two-Gear delivery (zero-build ESM or ~33–40 KB gzip Vite bundle) with 8 hot-swappable CSS design systems.*
* **Above-the-Fold Spec Badges:** `MIT Clean-Room` · `CSP Trusted Types` · `~33–40 KB Gzip (Gear 2)` · `Zero Runtime Deps` · `AGENTS.md Ready`

---

## 3. Voice, Tone & Anti-Cliché Guardrails

* **Purely technical and direct:** Lead with architectural facts, verified numbers, and honest trade-offs. Keep regional inspiration seeds strictly behind the scenes (release codenames like `Guadalupe` may appear only as release labels).
* **No framework bashing:** Contrast against *framework churn* and *accidental complexity*, never insult React, Vue, Angular, or their users.
* **Banned Clichés → Verifiable Replacements:**

| Avoid | Replace With |
| :--- | :--- |
| *"Blazing fast" / "Lightning fast"* | *"~33–40 KB gzip (Gear 2); zero-build native ESM (Gear 1); zero virtual DOM diffing."* |
| *"Next-generation" / "Revolutionary" / "Future-proof"* | *"Built on W3C Baseline 2025–2026 APIs (`<dialog>`, Popover, Trusted Types, Web Workers); outputs Semantic HTML5 and decoupled CSS."* |
| *"AI-powered" / "10x developer productivity"* | *"Verification-first AI workflows with explicit `AGENTS.md` contracts and CI bundle/Baseline/security gates."* |
| *"Seamless migration" / "Drop-in replacement"* | *"Incremental coexistence: mount ES2025 modules alongside legacy Qooxdoo shells view-by-view."* |
| *"Developer experience (DX) first"* | *"Zero compiler lock-in, readable ES2025 classes, and MIT clean-room provenance."* |

---

## 4. Visual Identity, Tokens & Logo Governance

All exact color, surface, radius, typography, and shadow tokens live in [`DESIGN_TOKENS.json`](./DESIGN_TOKENS.json) (synced verbatim from [`source/resource/ville/css/vendors/ville/tokens.css`](./source/resource/ville/css/vendors/ville/tokens.css)).

### Canonical Marks & Licensing (`STRAT-RISK-01`)
* **Ville Software Mark (`ville_logo.svg` / `.png`):** Asymmetric slab-serif white `"V"` inside a black circle. Copyright (c) Chris Eskew (Ville Software).
  * *Approved Variants:* `ville_logo_bw_glass.png` (B&W smoked glass), `ville_logo_green_tinge.png` (emerald rim tinge for `villeui.com` stewardship lockups), `ville_logo_glass_orb.png` (3D crystal orb), `ville_logo_frosted_edges.png` (matte frosted rim), `ville_logo_3d_v.png` (precision-milled 3D extruded `"V"`).
* **Ville UI Mark (`villeui_logo.svg` / `.png`):** 4-leaf layered green sprout (`#25962b`, `#00cd2b`, `#25ef34`).
  * **License Scope:** File-scoped **`CC BY-SA 4.0`** attribution (adapted from Ulisses's `SuasPlantas / new1.svg`; see [`THIRD_PARTY_LICENSES.md`](./THIRD_PARTY_LICENSES.md)). All Ville UI source code and CSS are **MIT**.
  * *Approved Contextual Editions:*
    * **Canonical Full Sprout:** Flagship `@villeui/core/full` mark (flat + glassy SVG).
    * **Lean Core Minimal Geometric Mark:** Slim silhouette representing `@villeui/core/kernel` (~15 KB), Gear 2 minimal builds, and headless `@villeui/core/ssr`.
    * **Multi-Theme 4-Color Sprout:** For `villeui.com/themes` and theme-switcher UI.
    * **Pride Rainbow & Fire Editions:** Expressive seasonal / high-contrast dark-mode editions (`villeui_logo_fire_solar.png`, `villeui_logo_fire_blue.png`).
    * **Pure-CSS Widget Loaders:** 6 GPU-composited SVG loaders (`Leaf Wave`, `Breathing Fan`, `Stem Bloom`, `Vector Outline Trace`, `Lean Orbit Ring`, `Raised Depth Ripple`), all honoring `prefers-reduced-motion: reduce`.

### Tactile Surface, Emboss & Subtle macOS-Glass Direction (Saved 2026-12-20)
* **Visual Archive:** All 6 embossed/neumorphic card studies, the engraved green groove markers, and the frosted macOS-glass + tactile emboss `ville` theme study are preserved live in `villewebsites/concepts/ville-brand-kit.html#tactile-surfaces`.
* **Ville Software Locked Card Surface (`Option 5 — Neumorphic Emboss + Subtle Ville Green Base Rim`):** Soft `148deg` convex surface gradient + top-left inner/outer specular highlight + whisper-thin `-1.5px 2px` Ville green base rim + grounded soft bottom-right shadow (tuned separately for warm-stone light `#eeece6` and obsidian dark `#0d0e10`).
* **Engraved / Inset Rounded Green Grooves:** Pill-ended recessed marker grooves (`24×4px` eyebrow, `34×5px` section headers) using a dark top interior shadow, subtle green floor gradient, and crisp `1px` lower catch-light edge.
* **`ville` Default Theme Differentiation Opportunity:** Blend **Option 5 / Option 6** convex top-edge specular highlights and subtle green under-rims with restrained macOS-style translucent frost (`backdrop-filter: blur(14px) saturate(1.35)`) on floating chrome, panels, and popovers to give the clean-room MIT `ville` theme a distinct tactile identity of its own.

### Accessibility & Standards Contract
* Enforce WCAG contrast (`>= 4.5:1` body text, `>= 3:1` UI controls) in both Light (`#fafafa` / `oklch(0.975 0.002 150)`) and Dark (`#0a0b0c` / `oklch(0.13 0.004 150)`) modes.
* Prefer system-aware `<meta name="color-scheme" content="light dark">` + CSS `light-dark()` with `@media (prefers-color-scheme: dark)` fallback.
* Every CSS/SVG motion study and widget loader MUST disable continuous motion under `@media (prefers-reduced-motion: reduce)`.
