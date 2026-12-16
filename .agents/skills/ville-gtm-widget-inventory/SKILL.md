---
name: ville-gtm-widget-inventory
description: Build and score the Ville UI Go-To-Market (GTM) cross-framework widget inventory across Wave 1 and Wave 2 external UI vendors using <VENDOR>-<VER>-<WIDGET> IDs, the 1-5 Widget Fit Rubric (WAP-06), and v1.0 Readiness scoring.
---

# Skill: Ville UI Go-To-Market (GTM) Widget Inventory & Fit Scoring (`WAP-06`)

Use this skill to inventory widgets and features from external UI ecosystems, score their architectural fit against Ville UI's founding tenets (`T1`–`T5`), calculate the **v1.0 Widget Completeness & Readiness Score**, and map prioritized gaps to the Ville UI release roadmap.

## 1. Authoritative Vendor Manifest (Two-Wave Execution)

Always run **Wave 1** first to establish the v1.0 Readiness baseline, then mine **Wave 2** for Release 2+ roadmap additions.

### Wave 1 — Core v1.0 Readiness Baseline (7 Themed Vendors + 2 Table Extensions)
| Vendor Code | Full Vendor Name | Target Version(s) | Special Rules & Primary Sources |
| :--- | :--- | :--- | :--- |
| `HEROUI` | Hero UI | `FREE` (current) | **FREE WIDGETS ONLY.** Hard-exclude anything marked Pro (`WAP-04` Tier 4). |
| `MANTINE` | Mantine | `V9`, `V10A` (v10 alpha) | Include core packages + **2 Table Extensions** (`MANTINE-LVT-*` from `https://gfazioli.github.io/mantine-list-view-table/` and `MANTINE-DT-*` from `https://icflorescu.github.io/mantine-datatable/llms-full.txt`). |
| `FLUENT` | Microsoft Fluent 2 | `V2` | Check `llms/fluent/` + official Fluent 2 component catalog. |
| `SHADCN` | shadcn/ui | `LATEST` | Check `llms/shadcn/` + official component registry. |
| `CARBON` | IBM Carbon Design System | `V11`, `V12` | Check `llms/carbon/` + v11/v12 component catalog. |
| `MUI` | Material UI (MUI) | `V6` / `CORE` | **MIT Core Free only.** Exclude MUI X Pro/Premium (`WAP-04` Tier 4). |
| `SEMANTIC` | Semantic UI | `LEGACY`, `REACT`, `NEXT` | Cover legacy Semantic UI, Semantic UI React, and Semantic UI Next. |

### Wave 2 — Release 2+ Roadmap Mining (5 Ecosystem Vendors)
| Vendor Code | Full Vendor Name | Target Version(s) | Primary Source |
| :--- | :--- | :--- | :--- |
| `ANTD` | Ant Design | `V6` | Ant Design v6 component docs |
| `BOOTSTRAP` | Bootstrap | `V6A2` (`bootstrap@6.0.0-alpha.2`) | `https://getbootstrap.com/llms-full.txt` |
| `RADIX` | Radix UI | `PRIM` (Primitives) | Radix Primitives catalog |
| `BASEUI` | Base UI | `V1` | Base UI component catalog |
| `DAISYUI` | DaisyUI | `V5` | DaisyUI component catalog |

## 2. Unique Identifier Convention
Every widget row MUST have a stable, grep-friendly unique ID:
`<VENDOR>-<VER>-<WIDGET>` (UPPERCASE, hyphen-separated, alphanumeric only)
- Examples: `HEROUI-FREE-AUTOCOMPLETE`, `MANTINE-V9-MULTISELECT`, `MANTINE-DT-ROWEXPANSION`, `FLUENT-V2-TEACHINGPOPOVER`, `BOOTSTRAP-V6A2-OFFCANVAS`.

## 3. Licensing & Scope Pre-Filter (`WAP-03` & `WAP-04`)
Before scoring any vendor widget:
1. **License Gate (`WAP-04`):** Reject paid/Pro widgets (Hero UI Pro, MUI X Pro/Premium, AG Grid Enterprise) and GPL/AGPL libraries immediately. Do not include Pro-only items in the inventory.
2. **Scope Gate (`WAP-03`):** Tag each widget or feature as:
   - `Tier A` — Core Primitive / Layout / Form / Overlay (`@villeui/core`)
   - `Tier B` — Standard Everyday Data View (`Table`, `Tree`, `List` in `@villeui/core`)
   - `Tier B+` — Semantic Value-Add Capability (adoptable natively via opt-in mixin/model when Semantic HTML5 + CSS + `MDataView`/`WorkerClient` deliver a clean edge without base bloat)
   - `Tier C` — Heavy Non-Semantic Category-Killer Engine (delegate to `ville.ui.external.*`; do not count as a `@villeui/core` gap)

## 4. Concrete 1–5 Widget Fit Scoring Rubric
Score every qualifying widget from `1` to `5` against Ville UI's Founding Tenets (`T1` Browser-Native, `T2` Semantic HTML, `T3` CSS-Vendor-Agnostic, `T4` Zero Bloat, `T5` Qooxdoo OOP DX):

- **5 — Essential Core Fit:** Direct Semantic HTML5 / Baseline 2025 Web API backing (`T1`/`T2`), 100% theme-agnostic (`T3`), high everyday demand across apps & websites, clean Tier A/B fit.
- **4 — Strong Fit:** High practical value and clean Mode 3 design, slightly more specialized or composite (e.g., `Breadcrumbs`, `Pagination`, `Stepper`, `Timeline`, `PinInput`, `Rating`). Strong v1.0 or v1.x candidate.
- **3 — Moderate / Conditional Fit:** Niche utility or easily composed from existing Ville UI primitives; adopt only if lean and theme-neutral (`v1.x`/`v2.0` or composition recipe).
- **2 — Weak Fit (Delegate or Compose):** Heavy stateful JS, vendor-locked styling gimmick, or borders on Tier C category-killer scope. Prefer `ville.ui.external.*` or app recipe.
- **1 — Non-Fit / Rejected:** Violates `T1`–`T5` or `WAP-04` (React-only hook with no DOM primitive, Pro/proprietary, legacy JS layout polyfill, or Tier C product clone).

## 5. Required Inventory Table Schema
Emit per-vendor or master inventory tables with these exact columns:
```markdown
| ID | Wave | Vendor & Version | Widget | Archetype (`WAP-01`) | Tier (`WAP-03`) | Key Features | Fit (1–5) | Fit Rationale | Ville UI Target (`ville.ui.*` or New NS) | Status | Target Release |
| :--- | :---: | :--- | :--- | :---: | :---: | :--- | :---: | :--- | :--- | :--- | :--- |
```
- **Status values:** `Covered` (live in `@villeui/core`), `Partial` (live widget missing notable features), `Gap` (not yet in `@villeui/core`), `Out-of-Scope` (Tier C or Fit ≤ 2).
- **Ville UI Target values:** Existing class (`ville.ui.form.SelectBox`), proposed new class (`NEW: ville.ui.navigation.Breadcrumbs`), or external wrapper (`EXTERNAL: ville.ui.external.Tiptap`).

## 6. Gap Analysis & v1.0 Widget Completeness & Readiness Score (Step 5)
1. Deduplicate equivalent widgets across Wave 1 vendors by **Functional Archetype + Canonical Concept** (e.g., `MANTINE-V9-ACCORDION`, `SHADCN-LATEST-ACCORDION`, `FLUENT-V2-ACCORDION` → single concept `Accordion`).
2. Filter to qualifying Wave 1 concepts with **`fit_score >= 4`** and `scope_tier` in `{Tier A, Tier B}`.
3. Compute the **v1.0 Widget Completeness & Readiness Score**:
   - Weights: `Covered = 1.0`, `Partial = 0.5`, `Gap = 0.0`
   - Formula: `Readiness % = (Sum of Weights / Total Qualifying Wave 1 Concepts) × 100`
4. Output:
   - Headline **v1.0 Readiness %** (plus counts of `Covered`, `Partial`, `Gap`).
   - Breakdown by **12 Functional Archetypes (`WAP-01`)** and **Ville UI Package**.
   - **High-Impact Gaps List** sorted by `(Fit Score DESC, Cross-Vendor Prevalence DESC)`.

## 7. Release Roadmap Assignment (Step 6)
Map every `Partial` and `Gap` item into concrete release buckets for `Ville UI - Identity, Market Fit, Base Map & Feature Roadmap.md`:
- **`v1.0 (Guadalupe GA)`**: Fit 5 gaps + `v1.0-must` Qooxdoo parity items.
- **`v1.1 / v1.2 (Fast-Follow)`**: Fit 4 gaps + high-value Table/Tree feature extensions (e.g., Mantine DataTable / ListViewTable inspired features).
- **`v2.0+ (Expansion)`**: Fit 3 items + Wave 2 ecosystem gems.
- **`External Ecosystem (@villeui/external-*)`**: Tier C wrappers.
