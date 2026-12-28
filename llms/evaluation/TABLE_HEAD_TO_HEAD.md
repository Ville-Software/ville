# Table Head-to-Head Evaluation — `@villeui/core` Tables vs. AG Grid (`STRAT-WIDGET-05` & `STRAT-WIDGET-08`)

> Engineering decision guide for evaluating **`ville.ui.table.SimpleTable`**, **`ville.ui.table.Table`** (`@villeui/core` v1.0), and **AG Grid (Community / Enterprise)** — grounded in Ville UI's Build-vs.-Delegate Scope Gate (`STRAT-WIDGET-05`).

---

## 1. Executive Summary & Decision Rule

`@villeui/core` intentionally does **not** try to clone AG Grid Enterprise inside core. Instead, it covers **~90% of day-to-day enterprise application tables** with two lightweight, semantic HTML5 `<table>` primitives — and defines a clean, explicit handoff boundary when a product genuinely needs spreadsheet-grade pivot/Excel megagrids:

| Tier | Component | Primary Use Case | Target Row Scale | License |
| :--- | :--- | :--- | :--- | :--- |
| **Tier A (Semantic Core)** | `ville.ui.table.SimpleTable` | Admin tables, summaries, key-value specs, SSR/SSG reports | `1` – `500` rows | **MIT** |
| **Tier B (Lean Data View)** | `ville.ui.table.Table` + `model.Simple` / `model.Remote` + `WorkerClient` | Enterprise CRUD grids, searchable/sortable/editable tables, pinned columns, live filter highlighting | `1` – `100,000+` rows (Two-Tier vertical windowing) | **MIT** |
| **Tier C (Delegate External)** | **AG Grid Community / Enterprise** (hosted inside a Ville UI container / `ville.ui.external.*` wrapper) | Excel-style pivot tables, multi-range cell copy/paste, integrated chart pivoting, tree-data financial blotters, server-side infinite OLAP grouping | `100,000` – `1,000,000+` cells | MIT (Community) / Commercial (Enterprise) |

---

## 2. Side-by-Side Architectural Comparison

| Dimension | `ville.ui.table.SimpleTable` | `ville.ui.table.Table` | AG Grid Community (MIT) | AG Grid Enterprise (Paid) |
| :--- | :--- | :--- | :--- | :--- |
| **DOM Structure** | Pure semantic HTML5 `<table>` (`<thead>`, `<tbody>`, `<tfoot>`, `<tr>`, `<th scope="col">`, `<td>`) | Pure semantic HTML5 `<table>` inside native overflow viewport (`position: sticky` header + pinned cols) | Custom `<div>` ARIA `role="grid"` tree | Custom `<div>` ARIA `role="grid"` tree |
| **Additional JS Weight (Tree-Shaken Gzip)** | Included in `@villeui/core` modular slice (~4 KB gzip incremental) | Included in `@villeui/core` modular slice (~16 KB gzip incremental) | ~120–160 KB gzip (standalone engine) | ~260–350+ KB gzip |
| **Zero-Build Browser ESM** | Yes (`<script type="module">`) | Yes (`<script type="module">`) | Via UMD / ESM CDN bundle | Via commercial bundle + license key |
| **Vertical Scaling Strategy** | CSS `content-visibility: auto` on `<tr>` | **Two-Tier (`STRAT-WIDGET-08`)**: Tier 1 `< 250` rows (`content-visibility: auto`); Tier 2 `>= 250` rows windowed `<tbody>` (~35 rendered rows + spacer `<tr>`s) | Full JS row + column DOM virtualization | Full JS row + column DOM virtualization + Server-Side Row Model |
| **Off-Thread Sort / Filter** | Main-thread synchronous sort | Optional **ES Module Web Worker** (`ville.core.WorkerClient`) in `table.model.Simple` | Main-thread JS (or server-side) | Server-Side Row Model |
| **Pinned / Frozen Columns** | No (lightweight by design) | Yes — `pinnedLeftColumns` / `pinnedRightColumns` via native CSS `position: sticky` + dynamic scroll-edge shadows (`MScrollShadow`) | Yes (separate pinned left/center/right DOM containers) | Yes |
| **Column Resize & Visibility** | Fixed / CSS widths | Pointer-captured column resize + `#top-layer` Popover column visibility chooser (`columnMenuVisible: true`) | Yes (drag resize + column API) | Yes + Columns Tool Panel |
| **Search Highlighting** | Consumer-controlled | Zero-DOM-mutation **W3C CSS Custom Highlight API (`CSS.highlights`)** | Custom cell renderer / markup | Custom cell renderer / markup |
| **Inline Cell Editing** | Read-only / custom slots | Double-click inline editing (`ICellEditorFactory`, `dataEdited` event) | Full editor lifecycle | Full editor lifecycle + Excel range fill |
| **Selection Modes** | Single-row (`selectable: true`) | 5-mode `ville.ui.table.selection.Model` (`NONE`, `SINGLE`, `SINGLE_INTERVAL`, `MULTIPLE_INTERVAL`, `MULTIPLE_INTERVAL_TOGGLE`) + `selectAll()` | Single / Multi row | Row + multi-cell range selection |
| **Remote / Paginated Data** | External `FetchStore` + `Pagination` | `ville.ui.table.model.Remote` + `DataAdapter` presets (`laravel`, `spring`, `drf`, `offset`, `cursor`) + `DuckDBService` Parquet VFS | Infinite Row Model | Server-Side Row Model (grouping/pivoting) |
| **Theming & Design-System Swapping** | All 8 `@villeui/core` themes (`ville`, `clean`, `fluent`, `carbon`, `mui`, `mantine`, `shadcn`, `graphite`) with zero config | All 8 `@villeui/core` themes automatically | Own Quartz/Alpine/Balham CSS variables (manual bridge to host design system) | Own CSS theme system |
| **Node.js SSR / SSG** | Native `<1ms` HTML `<table>` string via `@villeui/core/ssr` | Native HTML `<table>` serialization via `@villeui/core/ssr` | Client-side mount only | Client-side mount only |
| **Pivot Tables, Excel Export, Row Grouping, Integrated Charts** | Out of scope (Tier C) | Out of scope (Tier C) | Limited / Enterprise-only | First-class built-in |

---

## 3. Empirical Workload Boundaries

### Stay with `ville.ui.table.SimpleTable` when:
- You have `<= 250` rows and want zero overhead, instant Node SSR/SSG HTML output, clean browser print/copy-paste semantics, and automatic styling across all 8 themes.
- Examples: invoice line items, audit logs, permission matrices, settings summaries, dashboard KPI tables.

### Stay with `ville.ui.table.Table` when:
- You need **500 – 100,000+ rows** with smooth scrolling, sticky headers, pinned left/right columns, pointer column resizing, `#top-layer` column chooser popover, inline cell editing, 5-mode row selection, context menus, `CSS.highlights` live search, Web Worker sort/filter, or `DuckDBService` SQL queries over Parquet/CSV.
- You want **100% MIT licensing**, **zero extra 150–350 KB grid dependency**, native semantic `<table>` accessibility, and instant 8-theme visual consistency.
- Proven in production demos: **Texas 6-Man Football Analytics** (DuckDB-WASM + `Table` + `Plotly.js`) and **WidgetBrowser**.

### Delegate to AG Grid (Tier C) when:
- Your core workflow literally *is* an Excel-replacement financial blotter or BI workbench requiring:
  - Drag-and-drop **Pivot Mode** and multi-level dynamic row grouping with aggregations
  - Multi-cell Excel range selection, drag fill-handle, and `.xlsx` workbook export
  - Horizontal column virtualization across **100+ simultaneous columns**
  - Integrated grid-driven charting
- In that scenario, follow `STRAT-WIDGET-05`: mount AG Grid inside a `ville.ui.core.Box` / `ville.ui.container.Composite` host container, sync theme CSS variables (`--background`, `--surface`, `--border`, `--foreground`, `--accent`) to AG Grid's `--ag-*` tokens, and call `gridApi.destroy()` inside the host widget's `destruct()` block for zero memory leaks.

---

## 4. Verification References
- Source implementation: [`source/class/ville/ui/table/SimpleTable.js`](../../source/class/ville/ui/table/SimpleTable.js), [`source/class/ville/ui/table/Table.js`](../../source/class/ville/ui/table/Table.js), [`source/class/ville/ui/table/model/Simple.js`](../../source/class/ville/ui/table/model/Simple.js), [`source/class/ville/core/WorkerClient.js`](../../source/class/ville/core/WorkerClient.js)
- Bundle budget proof: `npm run audit:budgets` ([`tools/check-bundle-budgets.js`](../../tools/check-bundle-budgets.js))
- Architecture traceability: [https://villeui.com/traceability.html#STRAT-WIDGET-08](https://villeui.com/traceability.html#STRAT-WIDGET-08)
