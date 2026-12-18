# Ville Software & Ville UI — Portable Brand Reference Sheet

> Self-contained companion reference for the `ville-brand-architect` skill (portable across Gemini Skills and Google Antigravity with zero vault-specific link dependencies).

## 1. Audience-Specific Messaging Matrix

| Audience | Core Pain Point | Lead With This | Proof Points to Cite |
| :--- | :--- | :--- | :--- |
| **Qooxdoo Maintainers & Dev Leads** | Aging enterprise UI stack; high risk of multi-year React rewrites destroying OOP productivity. | Keep structured OOP classes, reactive properties, and data bindings while moving onto native ES2025, Vite, Node.js SSR, and 8 modern CSS themes. | 198-symbol `qx.*` class map, zero-skip `ville-migrate.js`, strict-mode `this.base(arguments)`, `@villeui/core/vite` ambient QxDX. |
| **Enterprise & Full-Stack Architects** *(Non-Qooxdoo / Laravel / AI Evaluators)* | JS framework churn, bundler lock-in, accessibility debt, CSP Trusted Types compliance, opaque runtimes. | Clean-room MIT framework built on browser standards that stays small, tree-shakes in Vite, enforces W3C Baseline + CSP Trusted Types in CI, and decouples widgets from CSS vendors. | `33–40 KB` gzip Gear 2 apps, 34 W3C `web-features` Baseline `<= 2025` checks (`Chrome/Edge 135 · Firefox 144 · Safari 26.2`), 0 raw `.innerHTML`, Laravel 13 + Inertia v3 starter kit, LLM Evaluation Kit. |
| **Consultancy Clients** | Need senior architectural clarity to modernize complex web apps or operationalize AI coding agents without creating tech debt. | Ville UI is our open-source proof of engineering discipline — we apply the same standards-first architecture and verification-gated agent workflows to client systems. | 11+ years enterprise consulting (ex-Deloitte), automated 4-pillar risk/IP/budget/Baseline CI gates, production starter kits & demos. |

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

| Key | Vendor Origin | Default Aesthetic | License |
| :--- | :--- | :--- | :--- |
| `ville` | HeroUI v3 Heritage + Ville Green | Contemporary polish out of the box; calm OKLCH surfaces, 8px/12px radii | MIT |
| `fluent` | Microsoft Fluent 2 Web | Cohesive, light-aware enterprise craft; neutral grey ramps, dual-layer shadows | MIT |
| `carbon` | IBM Carbon v11 | Swiss-modernist precision; 0px sharp corners, flat tonal layering (`g10`/`g100`) | Apache-2.0 |
| `mui` | Google Material Design | Tactile paper-and-ink 24-step elevation shadows, bold blue/purple cues, 4px radii | MIT |
| `mantine` | Mantine v8 / v9 | Neutral modern pragmatism; crisp 1px borders, balanced canvas free of corporate lock-in | MIT |
| `shadcn` | shadcn/ui (OKLCH Atomic) | Razor-sharp monochrome minimalism; hairline borders, tight editorial type | MIT |
| `obsidian` | Obsidian Desktop / PWA | Quiet low-chrome workspace panes built for long-session focus | MIT Clean-Room |
| `clean` | Semantic UI / `ville.Clean` | Human-friendly clarity; bordered segments across Default, Raised, and Classic modes | MIT |
