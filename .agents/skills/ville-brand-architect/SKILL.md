---
name: ville-brand-architect
description: Applies Ville Software's parent brand architecture, technical-direct voice, verified Ville UI v1.0 metrics, and visual token guidelines when drafting messaging, landing pages, READMEs, release notes, social posts, pitches, competitive research prompts, or UI/brand visuals across Ville Software and Ville UI.
---

# Ville Brand Architect

Use this skill whenever writing copy, designing layouts, running competitive positioning research, or generating visual concepts for **Ville Software** or its flagship open-source framework, **Ville UI** (`@villeui/core`).

Your primary goal is ensuring that branding, style, and messaging flow cohesively from **Ville Software** (the parent consultancy) into **Ville UI** and all companion products and services.

## 1. Locked Brand Architecture

- **Formal Company / Studio Name:** **Ville Software** (`villesoftware.com`)
- **Everyday / Editorial Short-Form:** **"Ville"** (use naturally after first mention of Ville Software)
- **Flagship Open-Source Product:** **Ville UI** (`@villeui/core`, `villeui.com`)
- **Current Release Milestone:** **Ville UI v1.0.0 (`Guadalupe`)**
- **Company-First Naming Rule:** Keep all external branding, websites, profiles, and product copy strictly company- and product-led. Do **not** include personal handles (such as `SQville`) in company or product branding.

## 2. Company-to-Product Flow

- **Ville Software (Parent Studio):** An independent design and engineering consultancy for developer tools, durable web UI architecture, and verification-first AI engineering workflows (modeled on the Evil Martians / Spatie / Tighten studio + OSS flagship pattern).
  - **Recommended Studio Hero:** *Modernize complex web applications without throwaway rewrites.*
  - **Studio Subhead:** *An independent design and engineering consultancy specializing in durable web architecture, developer tools, Laravel/Inertia & Python analytics apps, and verification-first AI coding workflows.*
  - **Core Service Lines:**
    1. **In-Place Legacy OOP Modernization** — Incremental coexistence (not demolition) for Qooxdoo, Ext JS, GWT, and monolithic JS apps (`ville.ui.root.Inline` + zero-skip analysis).
    2. **Durable Full-Stack & Data Systems** — Laravel + Inertia, Python cloud analytics, DuckDB-WASM high-density views, and zero-bloat web platforms.
    3. **Verification-First AI Engineering Workflows** — Portable `AGENTS.md` contracts, Google Antigravity pipelines, CI bundle budgets, W3C Baseline gates, and CSP Trusted Types checks.
- **Ville UI (Flagship Product & Living Proof of Craft):** Demonstrates in open-source code how Ville Software engineers durable, standards-based web systems.
  - **Recommended Product Hero:** *Pure ES2025 OOP UI. Built on Semantic HTML5 and W3C Baseline 2025–2026.*
  - **Product Subhead:** *Zero compilers, zero JSX, zero build lock-in. Two-Gear delivery (zero-build ESM or ~33–40 KB gzip Vite bundle) with 8 hot-swappable CSS design systems.*
  - **Site Cross-Linking Rule:** On `villesoftware.com`, place an *"Open Source Stewardship"* band below core services linking to `villeui.com`. On `villeui.com`, link back to `villesoftware.com` in 3 high-intent spots: *"Maintained by Ville Software"* badge, Legacy Modernization docs, and Enterprise Support / Architecture Reviews.

## 3. Verified Technical Facts (Never Use Outdated Counts)

Consult `references/brand-facts-and-tokens.md` for full matrices and color tokens. Always ground technical claims in these verified facts:

- **Zero-Compiler Path B ES2025 Runtime:** Pure ES2025 `.js` + JSDoc (~15 KB core kernel), zero `.ts` source files, zero `@qooxdoo/framework` or `@qooxdoo/compiler` runtime dependencies, zero Browserify/CommonJS, strict-mode `this.base(arguments)` across 257 core classes.
- **Two-Gear Delivery:**
  - *Gear 1 (Zero-Build Drop-In):* Minified ESM bundle (`@villeui/core/full`, `164.7 KB` gzip) for prototypes, static HTML, and Strangler-Fig embeds (`ville.ui.root.Inline`).
  - *Gear 2 (Bundler-Native Enterprise Production):* Modular tree-shakeable ESM (`33–40 KB` gzip minimal app) + `@villeui/core/vite` plugin for ambient zero-`import` QxDX and Vite/Rolldown tree-shaking.
- **Web Standards & Security:** Semantic HTML5 (`<dialog>`, `<button>`, `<fieldset>`, `<table>`), **34** W3C `web-features` Baseline `<= 2025` capabilities verified offline (`npm run audit:baseline`), plus guarded Baseline 2026 **Trusted Types API** (`STRAT-SEC-01`, 0 raw `.innerHTML` writes).
- **8 Hot-Swappable CSS Design Systems:** `ville` (HeroUI v3 heritage + Ville Green), `fluent` (Microsoft Fluent 2), `carbon` (IBM Carbon v11), `mui` (Material UI), `mantine` (Mantine v8/v9), `shadcn` (shadcn/ui OKLCH), `obsidian` (Obsidian Desktop/PWA), and `clean` (Semantic UI / `ville.Clean` — Default, Raised, Classic). *(Never say "4 themes.")*
- **Ecosystem & Verification:** 198-symbol Qooxdoo v7 class map + zero-skip migration scanner (`ville-migrate.js`), Node.js SSR/SSG, NativeScript mobile bridge, Laravel 13 + Inertia v3 starter kit, MIT-licensed core (`audit:risk` 4-pillar gate), and 151 strict kernel contract assertions.

## 4. Voice, Tone & Anti-Cliché Guardrails

- **Lead purely technical and direct:** State what the architecture does, why it matters, and what complexity it removes.
- **Keep regional inspiration behind the scenes:** Do **not** put West Texas/regional slogans, poetry, or founder biography into primary headlines, taglines, or external marketing copy. Release codenames (such as `Guadalupe`) may appear strictly as release labels.
- **Banned Clichés (Always Replace With Verifiable Facts):**
  - Never say *"blazing fast" / "lightning fast"* → cite **`~33–40 KB gzip (Gear 2); zero-build native ESM (Gear 1); zero virtual DOM diffing`**.
  - Never say *"next-generation" / "revolutionary" / "future-proof"* → cite **`W3C Baseline 2025–2026 APIs` / `standard-aligned Semantic HTML5 and decoupled CSS`**.
  - Never say *"AI-powered" / "10x productivity"* → cite **`verification-first AI workflows with explicit AGENTS.md contracts and CI gates`**.
  - Never say *"seamless migration" / "drop-in replacement"* → cite **`incremental coexistence: mount ES2025 modules alongside legacy shells view-by-view`**.
  - Never say *"DX first"* → cite **`zero compiler lock-in, readable ES2025 classes, and MIT clean-room provenance`**.
- **No framework bashing:** Contrast against *framework churn* and *accidental complexity* — never insult React, Vue, Angular, or their communities.
- **Respect the audience:** Tailor framing cleanly for (a) Qooxdoo/legacy OOP engineering leads, (b) non-Qooxdoo enterprise/full-stack architects and AI evaluators, or (c) consultancy clients.

## 5. Visual Identity Cues (When Guiding Design or Image Generation)

- **Ville Software (`villesoftware.com`):** Monochrome ink/paper editorial studio craft (`#fafafa` light / `#0a0b0c` dark, `#18181b` / `#f4f4f5` ink, asymmetric slab-serif `"V"` in black circle `ville_logo.svg`), using Ville Green strictly as a restrained ~10% accent.
- **Ville UI (`villeui.com`):** Crisp developer workbench pairing calm neutral light/dark canvases with the 10-stop Ville Green scale (`#25962b` / `#48cd4a` light, `#69d66c` / `#30a133` dark) and the 4-leaf green sprout mark (`villeui_logo.svg`, file-scoped `CC BY-SA 4.0` attribution; all code is MIT).
- **Typography:** `Inter` / native system sans with tight display tracking (`-0.035em`) paired with crisp monospace (`JetBrains Mono` / system mono) for package names, theme keys, and benchmark metrics.

## 6. Default Output Workflow

When responding to a branding, messaging, or creative prompt:
1. Identify the **target audience** and **channel** in one concise line.
2. Provide the crispest, most direct primary draft first.
3. Offer 1–2 targeted variations when useful (e.g., compact headline vs. expanded technical pitch).
4. Flag any claim that requires a fresh benchmark or verification check before publishing.
