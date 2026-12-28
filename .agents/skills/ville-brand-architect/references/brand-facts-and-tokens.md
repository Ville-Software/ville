# Ville Software & Ville UI — Portable Brand Reference Sheet

> Self-contained companion reference for the `ville-brand-architect` skill (portable across Gemini Skills and Google Antigravity with zero vault-specific link dependencies).

## 1. Audience-Specific Messaging Matrix

| Audience | Core Pain Point | Lead With This | Proof Points to Cite |
| :--- | :--- | :--- | :--- |
| **General Web & Full-Stack Developers** *(Primary Audience — JS, Laravel, Python, Enterprise)* | Framework churn, mandatory JSX/build toolchains, virtual DOM overhead, accessibility debt, CSP Trusted Types compliance. | Pure ES2025 JavaScript UI built directly on Semantic HTML5, modern CSS, and Baseline Web APIs — zero JSX, zero virtual DOM diffing, zero mandatory bundler, and 8 switchable light/dark themes. | `~33–42 KB` gzip minimal Vite/Turbopack apps (or zero-build ESM), 108 UI components (295 API definitions), 35 W3C `web-features` Baseline `<= 2025` checks, 0 raw `.innerHTML`, live Traceability Map, Laravel 13 + Inertia v3 starter kit. |
| **Consultancy Clients** | Need senior architectural clarity to modernize complex web apps or operationalize AI coding agents without creating tech debt. | Ville UI is our open-source proof of engineering discipline — we apply the same standards-first architecture and verification-gated agent workflows to client systems. | 15+ years enterprise consulting (ex-Deloitte), automated 10-check risk/IP/budget/Baseline CI gates, production starter kits & demos. |
| **Qooxdoo v7 & v8 Community** *(Dedicated Companion Hub)* | Need modern web-standards patterns, cleaner themes, on-demand icons, upstream v8 readiness checks, and accurate AI agent guidance for Qooxdoo apps. | Standalone MIT tools built directly for Qooxdoo v7 & v8 repos, plus optional incremental coexistence whenever needed. | Dedicated Companion Hub (`villeui.com/qooxdoo.html`), Qooxdoo `ville.Clean` & `ville.Fluent` themes, Iconify `compile.js` hook, upstream v8 readiness checklist, standalone `llms/qooxdoo-companion/AGENTS.md`, 198-symbol map. |

## 2. Canonical Brand Tokens & Logo Rules

### Brand Green Scale (`--villeui-color-0..9`)
- `--villeui-color-0`: `#effbef` (lightest tint)
- `--villeui-color-2`: `#b5eab7` (soft border / badge tint)
- `--villeui-color-4`: `#69d66c` (dark-mode text, outline, links)
- `--villeui-color-6`: `#48cd4a` (light-mode primary fill & outline)
- `--villeui-color-7`: `#3ab53c` (light-mode fill hover)
- `--villeui-color-8`: `#30a133` (dark-mode primary fill)
- `--villeui-color-9`: `#25962b` (dark-mode fill hover & high-contrast light-mode green text)

### Neutral Surfaces
- **Light Canvas / Surface / Ink / Muted:** `#fafafa` / `#ffffff` / `#18181b` / `#52525b`
- **Dark Canvas / Surface / Ink / Muted:** `#0a0b0c` / `#111315` / `#f4f4f5` / `#a1a1aa`

### Logo Licensing & Governance
- **Ville Software Logo (`ville_logo.svg` / `.png`):** White asymmetric slab-serif `"V"` in a black circle. Copyright (c) Chris Eskew (Ville Software).
- **Ville UI Logo (`villeui_logo.svg` / `.png`):** 4-leaf layered green sprout emblem. Licensed under **CC BY-SA 4.0** (file-scoped to the logo graphic itself, adapted from `SuasPlantas / new1.svg` by Ulisses); all Ville UI source code and CSS are **MIT**.

## 3. Eight Swappable CSS Themes (`ville.cssEngine`)

| Key | Tier / Origin | Default Aesthetic | License |
| :--- | :--- | :--- | :--- |
| `ville` | Tier 1 First-Party Core | Original mineral-neutral surfaces, tactile depth, Ville Green accents, 8px/12px radii | MIT (Clean-Room) |
| `clean` | Tier 1 First-Party Core | Human-friendly clarity; bordered segments across Default, Raised, and Classic modes | MIT (Clean-Room) |
| `fluent` | Tier 2 Compat (Fluent 2) | Cohesive, light-aware enterprise craft; neutral grey ramps, dual-layer shadows | MIT |
| `carbon` | Tier 2 Compat (Carbon v11) | Swiss-modernist precision; 0px sharp corners, flat tonal layering (`g10`/`g100`) | Apache-2.0 (File-Scoped) |
| `mui` | Tier 2 Compat (MUI v9) | Tactile paper-and-ink elevation shadows, bold accent cues, 4px radii | MIT |
| `mantine` | Tier 2 Compat (Mantine v9) | Neutral modern pragmatism; crisp 1px borders, balanced canvas | MIT |
| `shadcn` | Tier 2 Compat (Tailwind v4 / OKLCH) | Razor-sharp monochrome minimalism; hairline borders, tight editorial type | MIT |
| `graphite` | Tier 2 Compat (Desktop Workspace) | Low-chrome focused desktop workspace panes built for long sessions | MIT (Clean-Room) |
