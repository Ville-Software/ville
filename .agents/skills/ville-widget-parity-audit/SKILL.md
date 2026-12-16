---
name: ville-widget-parity-audit
description: Execute standardized Qooxdoo v7.9 class coverage verification, triage, and deep feature-level parity audits for Ville UI (@villeui/core) using canonical patterns WAP-01 through WAP-05 and WAP-08.
---

# Skill: Ville UI Widget Parity Audit (`WAP-05`)

Use this skill whenever auditing Ville UI's coverage of Qooxdoo v7.9 (`qx.ui.*`) at either the **class/package level** (Steps 1–2) or the **deep feature level** (Step 3, e.g., checking whether `ville.ui.tree.Tree` supports `multi` selection, keyboard navigation, and `qx.data.controller.Tree` binding).

## Inputs & Authoritative Grounding Sources
1. **Live Ville UI Source:** `source/class/ville/ui/` (and `source/resource/ville/css/mechanics/` + `source/resource/ville/*-map.json`).
2. **Canonical Class Map:** `llms/evaluation/QX7_TO_VILLEUI_CLASS_MAP.json`.
3. **Qooxdoo v7.9 Reference:** Qooxdoo v7.9 API / Widget Browser (`https://qooxdoo.org/qxl.widgetbrowser/`) or local Qooxdoo v7.9 source if present.
4. **Founding Guardrails:** `AGENTS.md` (Tenets `T1`–`T5`, `WAP-01`–`WAP-04`, `WAP-08`).

## Workflow

### Phase 1: Class & Package Coverage Confirmation (Pass A)
1. Enumerate all live classes, interfaces (`I*`), and mixins (`M*`) under `source/class/ville/ui/`.
2. Cross-check against `llms/evaluation/QX7_TO_VILLEUI_CLASS_MAP.json` and Qooxdoo v7.9's `qx.ui.*` packages.
3. Explicitly filter out **Intentional Exclusions** (never flag these as gaps):
   - The 9 retired Qooxdoo packages: `mobile/`, `website/`, `virtual/`, `decoration/`, `embed/`, `progressive/`, `root/` (replaced by `ville.ui.root.*`), `style/` (replaced by `ville.ui.style.Style`), `treevirtual/`.
   - Legacy JS layout/DOM Managers eliminated by `WAP-01`: `qx.event.Manager`, `qx.ui.core.FocusHandler`, `qx.ui.menu.Manager`, `qx.ui.popup.Manager`, `qx.ui.tooltip.Manager`, `qx.ui.window.Manager`, `qx.ui.core.Blocker`, `qx.ui.core.queue.Layout`, `qx.ui.core.SingleSelectionManager`, `qx.ui.form.validation.Manager`, `qx.ui.form.Resetter`.
   - Retired metaphors: `Desktop` / `IDesktop` / `MDesktop`, `basic.Atom`, `groupbox` folder (replaced by `form.FieldSet` + `core.Paper`/`Card`).
4. Output a **Package Coverage Table**:
   `| Qooxdoo Package / Class | Ville UI Equivalent | Status (Live / Partial / Missing / Intentional Departure) | Notes |`

### Phase 1.5: Excluded Packages Insight & Salvage Audit (Pass A.5)
Never dismiss excluded Qooxdoo packages (`decoration`, `embed`, `mobile`, `progressive`, `style`, `treevirtual`, `virtual`, `website`) blindly. Before finalizing triage, run a focused **Insight & Salvage Pass** on all excluded packages to verify:
1. **Unique Widget / UX Concepts Missing from Desktop `qx.ui.*`** (e.g., `treevirtual` multi-column Tree-Table, `website.Rating`, `website.Carousel`, `mobile.BusyIndicator`, `mobile.TabBar`, `mobile.NavigationBar`, `mobile.Picker`).
2. **Reusable Engineering Patterns** that can be modernized via Baseline 2025 Web APIs (`ResizeObserver` canvas redraw from `embed.Canvas`, overscan prefetch & cell-span concepts from `virtual`, chunked streaming from `progressive`, grouped list headers from `mobile.list`).
3. **Explicit Fit Verdict per Excluded Package**: Classify each gleaned insight as `v1.0-must`, `v1.x-next`, `tier-c-delegate`, or `confirmed-retired` (naming the exact native Web API / CSS replacement).

### Phase 2: Triage Classification (Pass B)
Assign every `Partial` or `Missing` item from Phase 1 to exactly one triage bucket using `WAP-03` (Tier A/B/C):
- **`v1.0-must`**: Blocks v1.0 Widget Completeness or real-world Qooxdoo v7.9 migration parity.
- **`v1.x-next`**: Useful parity item, safe to defer to a post-v1.0 minor release.
- **`intentional-departure`**: Replaced by Semantic HTML5, CSS, or Baseline 2025 Web API (must name the exact browser-native replacement).
- **`tier-c-delegate`**: Belongs in `ville.ui.external.*` per `WAP-03` (must name the Tier 1 MIT/BSD/Apache category-killer library).

### Phase 3: Deep Feature-Level Parity Audit (Pass C)
For each live `ville.ui.*` widget under review (working package-by-package so findings stay concrete and verifiable):
1. **Read the actual `ville.ui.*` source file** (never rely on summaries or prior notes alone).
2. Audit across **6 Mandatory Dimensions**:
   1. **Public Properties & Defaults:** Constructor signature, reactive `properties`, `nullable`/`init`/`check`, `themeable: true` modifiers (`WAP-02`).
   2. **Selection & Interaction Modes:** Single vs. multi-select, additive, tri-state, drag/reorder, read-only, disabled (`Tree`, `List`, `Table`, `SelectBox`, `CheckBox`, `RadioGroup`).
   3. **Events & Data-Binding Contracts:** `change*` events, `execute`, `ville:*` native `CustomEvent`s, `I*` interfaces, `M*` mixins, and `controller.{Form,Object,List,Tree}` compatibility.
   4. **Semantic HTML, Keyboard & AOM (`WAP-01`):** Root element tag, zero div-soup, WAI-ARIA attributes, keyboard shortcuts (`Enter`, `Space`, `Escape`, Arrow keys, `Home`/`End`, IME-safe composition guards).
   5. **4-Tier State & 8-Theme Parity (`WAP-02` & `WAP-07`):** Zero JS hover/focus listeners, clean `_syncModifierState`, presence in `Appearance.js` and vendor CSS maps (`ville`, `mantine`, `obsidian`, `shadcn`, `fluent`, `carbon`, `mui`, `clean`).
   6. **Mode 3 Hygiene (`WAP-08`):** Zero `qx.ui.*` leaks, direct defining-class static calls, zero Modern Web Guidance 1.0 anti-patterns (`innerHTML = ""`, `.slice().sort()`, unguarded `Enter` without `isComposing`).

### Required Output Format (Per Audited Widget)
```markdown
### `ville.ui.<pkg>.<Widget>` vs `qx.ui.<pkg>.<Widget>`
- **Archetype (`WAP-01`):** #<N> (<Name>) | **Scope Tier (`WAP-03`):** Tier <A|B|C>
- **Overall Parity:** `Full` | `High (Minor Gaps)` | `Partial (Blocking Gaps)`

| Feature / Contract | Qooxdoo v7.9 | Ville UI Live Status | Gap Severity | Recommended Action |
| :--- | :--- | :--- | :--- | :--- |
| e.g., `selectionMode: "multi"` | Supported (`single`, `multi`, `additive`, `one`) | Missing (single-select only) | `v1.0-must` | Implement `MMultiSelectionHandling` + `aria-multiselectable` |
```

## Completion Gate (`WAP-08`)
Before closing any parity implementation fix, verify:
1. `npm run build:core` (runs `tools/build-core-package.js` + Modern Web Guidance `legacy-scan` with zero urgent warnings)
2. `npm run audit:risk` (runs `tools/check-ville-risk.js` — 4-Pillar Risk, License & Pillar 2 Zero Legacy Leaks audit)
3. `npm run test:kernel` (or `npm run test:v1` for full first-iteration + kernel verification)
