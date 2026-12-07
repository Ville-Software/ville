# Hero UI v3 (Flagship 'ville' Theme) — Ville UI 1.0 Theme Parity & LLM Specification

- **Ville UI Theme Key**: `"ville"`
- **Appearance Class**: `ville.cssuc.theme.ville.Appearance` (60 appearance entries)
- **CSS Slice Map**: `source/resource/ville/ville-map.json`
- **Layer 2 Token Sheet**: `source/resource/ville/css/vendors/ville/tokens.css`
- **Layer 2 Component Sheet**: `source/resource/ville/css/vendors/ville/components.css`
- **Emitted CSS Bundle**: `compiled/source/resource/villeuiapp/css/bundle.ville.min.css`
- **MCP / Reference Channel**: `@heroui/react-mcp@latest (stdio)`

## 1. Ville UI Appearance Selector -> Vendor Class Mapping (`ville.cssuc.theme.ville.Appearance`)

| Ville UI Appearance Selector | Vendor CSS Class / Utility Mapping |
| :--- | :--- |
| `widget` | `ville-appshell` |
| `appshell-header` | `ville-appshell-header` |
| `appshell-header-inner` | `(state/dynamic)` |
| `appshell-logo-text` | `(state/dynamic)` |
| `appshell-main` | `ville-appshell-main` |
| `hgroup` | `ville-hgroup` |
| `vstack` | `ville-vstack` |
| `layout-center` | `ville-center` |
| `paper` | `ville-card` |
| `divider` | `ville-divider` |
| `divider/label` | `ville-title` |
| `typography-text` | `ville-text` |
| `anchor` | `ville-anchor` |
| `image` | `ville-btn` |
| `button` | `(state/dynamic)` |
| `menubutton` | `(state/dynamic)` |
| `menu` | `ville-menu ville-menu-dropdown` |
| `menu-button` | `ville-menu-item-el ville-menu-item` |
| `menu-separator` | `ville-menu-separator` |
| `fieldset` | `ville-fieldset` |
| `fieldset/legend` | `ville-fieldset-legend` |
| `form-label` | `ville-label` |
| `input` | `ville-input` |
| `actionicon` | `(state/dynamic)` |
| `toggle-button` | `(state/dynamic)` |
| `burger` | `ville-burger` |
| `navlink` | `ville-navlink` |
| `breadcrumbs` | `ville-breadcrumbs` |
| `checkbox` | `ville-checkbox` |
| `switch` | `ville-switch` |
| `radiobutton` | `ville-radiobutton` |
| `radiobuttongroup` | `ville-popover` |
| `tooltip` | `ville-tooltip` |
| `modal` | `ville-modal` |
| `window` | `ville-window` |
| `selectbox` | `ville-selectbox` |
| `selectbox/list` | `ville-dataview-list` |
| `selectbox-item` | `ville-dataview-item` |
| `combobox` | `ville-combobox` |
| `spinner` | `ville-spinner` |
| `spinner/controls` | `ville-slider` |
| `datechooser` | `ville-datechooser` |
| `datechooser/date-pane` | `ville-colorselector` |
| `colorselector/color-well` | `ville-progressbar` |
| `meter` | `ville-meter` |
| `tabview` | `ville-tabview` |
| `tabview/bar` | `ville-tabview-bar` |
| `tabview/pane` | `ville-tabview-pane` |
| `tabview-page/button` | `ville-btn ville-tabview-button` |
| `toolbar` | `ville-toolbar` |
| `splitpane` | `ville-splitpane` |
| `splitpane/splitter` | `ville-splitpane-splitter${states.horizontal ?` |
| `nativeselect` | `ville-input ville-nativeselect` |
| `simplelist` | `ville-simplelist` |
| `simpletable` | `ville-simpletable` |
| `table` | `ville-table` |
| `table/scroll-viewport` | `ville-table-viewport` |
| `table/statusbar` | `ville-table-statusbar` |
| `list` | `ville-list ville-dataview-list` |
| `tree` | `ville-tree` |

## 2. Layer 2 Design Tokens (`vendors/ville/tokens.css`)

- `--radius`: `0.5rem` (8px) base radius and
 *    `--field-radius: calc(var(--radius) * 1.5)` (`0.75rem` / 12px) for buttons & inputs
 *  - System / Inter UI typography stack + tabular numeric data support
 */

:root,
.light,
html[data-theme="light"] {
  color-scheme: light`
- `--villeui-color-0`: `#effbef`
- `--villeui-color-1`: `#ddf4de`
- `--villeui-color-2`: `#b5eab7`
- `--villeui-color-3`: `#8bdf8e`
- `--villeui-color-4`: `#69d66c`
- `--villeui-color-5`: `#54d056`
- `--villeui-color-6`: `#48cd4a`
- `--villeui-color-7`: `#3ab53c`
- `--villeui-color-8`: `#30a133`
- `--villeui-color-9`: `#25962b`
- `--villeui-color-text`: `var(--villeui-color-filled)`
- `--villeui-color-filled`: `var(--villeui-color-6)`
- `--villeui-color-filled-hover`: `var(--villeui-color-7)`
- `--villeui-color-light`: `#40c0571a`
- `--villeui-color-light-hover`: `#40c0571f`
- `--villeui-color-light-color`: `var(--villeui-color-6)`
- `--villeui-color-outline`: `var(--villeui-color-6)`
- `--villeui-color-outline-hover`: `#40bf570d`
- `--white`: `oklch(1 0 0)`
- `--black`: `oklch(0 0 0)`
- `--ville-light-fg`: `oklch(0.991 0 0)`
- `--ville-dark-fg`: `oklch(0.21 0.006 286)`
- `--ville-font-sans`: `"Inter", ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`
- `--ville-font-display`: `var(--ville-font-sans)`
- `--ville-font-mono`: `ui-monospace, SFMono-Regular, "JetBrains Mono", Menlo, Monaco, Consolas, monospace`
- `--radius`: `0.5rem`, `--field-radius: 0.75rem`) --- */
  --spacing: 0.25rem`
- `--radius`: `0.5rem`
- `--field-radius`: `calc(var(--radius) * 1.5)`
- `--container-radius`: `calc(var(--radius) * 1.5)`
- `--radius-xs`: `calc(var(--radius) * 0.25)`
- `--radius-sm`: `calc(var(--radius) * 0.5)`
- `--radius-md`: `calc(var(--radius) * 0.75)`
- `--radius-lg`: `calc(var(--radius) * 1)`
- `--radius-xl`: `calc(var(--radius) * 1.5)`
- `--radius-2xl`: `calc(var(--radius) * 2)`
- `--radius-3xl`: `calc(var(--radius) * 3)`
- `--radius-4xl`: `calc(var(--radius) * 4)`
- `--border-width`: `1px`
- `--field-border-width`: `0px`
- `--disabled-opacity`: `0.5`
- `--ring-offset-width`: `2px`
- `--ease-smooth`: `ease`
- `--ease-out-fluid`: `cubic-bezier(0.32, 0.72, 0, 1)`
- `--ville-spacing-xs`: `0.5rem`
- `--ville-spacing-sm`: `0.75rem`
- `--ville-spacing-md`: `1rem`
- `--ville-spacing-lg`: `1.5rem`
- `--ville-spacing-xl`: `2rem`
- `--background`: `oklch(0.97 0 0)`
- `--foreground`: `var(--ville-dark-fg)`
- `--surface`: `var(--white)`
- `--surface-foreground`: `var(--foreground)`
- `--surface-secondary`: `oklch(0.952 0.001 286)`
- `--surface-tertiary`: `oklch(0.937 0.001 286)`
- `--overlay`: `var(--white)`
- `--overlay-foreground`: `var(--foreground)`
- `--muted`: `oklch(0.552 0.014 286)`
- `--muted-foreground`: `var(--muted)`
- `--default`: `oklch(0.94 0.001 286)`
- `--default-foreground`: `var(--ville-dark-fg)`
- `--accent`: `var(--villeui-color-filled)`
- `--accent-foreground`: `var(--ville-light-fg)`
- `--success`: `var(--villeui-color-6)`
- `--success-foreground`: `var(--ville-light-fg)`
- `--warning`: `oklch(0.782 0.159 72)`
- `--warning-foreground`: `var(--ville-dark-fg)`
- `--danger`: `oklch(0.653 0.233 26)`
- `--danger-foreground`: `var(--ville-light-fg)`
- `--field-background`: `var(--white)`
- `--field-foreground`: `var(--ville-dark-fg)`
- `--field-placeholder`: `var(--muted)`
- `--field-border`: `oklch(0.90 0.004 286)`
- `--segment`: `var(--white)`
- `--segment-foreground`: `var(--ville-dark-fg)`
- `--border`: `oklch(0.90 0.004 286)`
- `--separator`: `oklch(0.92 0.004 286)`
- `--focus`: `var(--villeui-color-outline)`
- `--link`: `var(--villeui-color-text)`
- `--backdrop`: `rgb(0 0 0 / 0.5)`
- `--scrollbar-thumb`: `color-mix(in oklab, var(--foreground) 16%, transparent)`
- `--scrollbar-track`: `transparent`
- `--surface-shadow`: `0 2px 4px 0 rgb(0 0 0 / 0.04),
    0 1px 2px 0 rgb(0 0 0 / 0.06),
    0 0 1px 0 rgb(0 0 0 / 0.06)`
- `--overlay-shadow`: `0 4px 16px 0 rgb(0 0 0 / 0.08),
    0 8px 24px 0 rgb(0 0 0 / 0.09)`
- `--field-shadow`: `0 2px 4px 0 rgb(0 0 0 / 0.04),
    0 1px 2px 0 rgb(0 0 0 / 0.06),
    0 0 1px 0 rgb(0 0 0 / 0.06)`
- `--accent-hover`: `var(--villeui-color-filled-hover)`
- `--accent-soft`: `var(--villeui-color-light)`
- `--accent-soft-hover`: `var(--villeui-color-light-hover)`
- `--accent-soft-foreground`: `var(--villeui-color-light-color)`
- `--default-hover`: `color-mix(in oklab, var(--default) 90%, var(--default-foreground) 10%)`
- `--surface-hover`: `color-mix(in oklab, var(--surface) 92%, var(--surface-foreground) 8%)`
- `--field-hover`: `color-mix(in oklab, var(--field-background) 96%, var(--field-foreground) 4%)`
- `--success-hover`: `var(--villeui-color-7)`
- `--success-soft`: `var(--villeui-color-light)`
- `--success-soft-hover`: `var(--villeui-color-light-hover)`
- `--success-soft-foreground`: `var(--villeui-color-light-color)`
- `--warning-hover`: `color-mix(in oklab, var(--warning) 90%, var(--warning-foreground) 10%)`
- `--warning-soft`: `color-mix(in oklab, var(--warning) 15%, transparent)`
- `--warning-soft-hover`: `color-mix(in oklab, var(--warning) 20%, transparent)`
- `--warning-soft-foreground`: `var(--warning)`
- `--danger-hover`: `color-mix(in oklab, var(--danger) 90%, var(--danger-foreground) 10%)`
- `--danger-soft`: `color-mix(in oklab, var(--danger) 15%, transparent)`
- `--danger-soft-hover`: `color-mix(in oklab, var(--danger) 20%, transparent)`
- `--danger-soft-foreground`: `var(--danger)`
- `--card`: `var(--surface)`
- `--card-foreground`: `var(--surface-foreground)`
- `--popover`: `var(--overlay)`
- `--popover-foreground`: `var(--overlay-foreground)`
- `--primary`: `var(--accent)`
- `--primary-foreground`: `var(--accent-foreground)`
- `--secondary`: `var(--default)`
- `--secondary-foreground`: `var(--default-foreground)`
- `--destructive`: `var(--danger)`
- `--destructive-foreground`: `var(--danger-foreground)`
- `--input`: `var(--field-border)`
- `--ring`: `var(--focus)`
- `--villeui-color-text`: `var(--villeui-color-4)`
- `--villeui-color-filled`: `var(--villeui-color-8)`
- `--villeui-color-filled-hover`: `var(--villeui-color-9)`
- `--villeui-color-light`: `#40c05726`
- `--villeui-color-light-hover`: `#40c05733`
- `--villeui-color-light-color`: `var(--villeui-color-3)`
- `--villeui-color-outline`: `var(--villeui-color-4)`
- `--villeui-color-outline-hover`: `#69db7c0d`
- `--background`: `oklch(0.12 0.005 286)`
- `--foreground`: `var(--ville-light-fg)`
- `--surface`: `oklch(0.21 0.006 286)`
- `--surface-foreground`: `var(--foreground)`
- `--surface-secondary`: `oklch(0.257 0.004 286)`
- `--surface-tertiary`: `oklch(0.272 0.002 248)`
- `--overlay`: `oklch(0.21 0.006 286)`
- `--overlay-foreground`: `var(--foreground)`
- `--muted`: `oklch(0.705 0.015 286)`
- `--muted-foreground`: `var(--muted)`
- `--default`: `oklch(0.274 0.006 286)`
- `--default-foreground`: `var(--ville-light-fg)`
- `--accent`: `var(--villeui-color-filled)`
- `--accent-foreground`: `var(--ville-light-fg)`
- `--accent-hover`: `var(--villeui-color-filled-hover)`
- `--accent-soft`: `var(--villeui-color-light)`
- `--accent-soft-hover`: `var(--villeui-color-light-hover)`
- `--accent-soft-foreground`: `var(--villeui-color-light-color)`
- `--success`: `var(--villeui-color-8)`
- `--success-foreground`: `var(--ville-light-fg)`
- `--warning`: `oklch(0.82 0.139 76)`
- `--warning-foreground`: `var(--ville-dark-fg)`
- `--danger`: `oklch(0.594 0.197 25)`
- `--danger-foreground`: `var(--ville-light-fg)`
- `--field-background`: `oklch(0.21 0.006 286)`
- `--field-foreground`: `var(--foreground)`
- `--field-placeholder`: `var(--muted)`
- `--field-border`: `oklch(0.28 0.006 286)`
- `--segment`: `oklch(0.396 0.01 286)`
- `--segment-foreground`: `var(--foreground)`
- `--border`: `oklch(0.28 0.006 286)`
- `--separator`: `oklch(0.25 0.006 286)`
- `--focus`: `var(--villeui-color-outline)`
- `--link`: `var(--villeui-color-text)`
- `--backdrop`: `rgb(0 0 0 / 0.6)`
- `--scrollbar-thumb`: `color-mix(in oklab, var(--foreground) 20%, transparent)`
- `--surface-shadow`: `0 0 0 0 transparent inset`
- `--overlay-shadow`: `0 0 1px 0 rgb(255 255 255 / 0.2) inset`
- `--field-shadow`: `0 0 0 0 transparent inset`

## 3. Layer 2 Component Selectors (`vendors/ville/components.css`)

- `html`
- `body`
- `.ville-appshell`
- `.ville-appshell-header`
- `.ville-appshell-main`
- `.ville-hgroup`
- `.ville-vstack`
- `.ville-center`
- `.ville-card`
- `.ville-btn`
- `.ville-btn:focus-visible`
- `.ville-btn[disabled], .ville-btn[aria-disabled="true"], .ville-btn[data-disabled="true"]`
- `.ville-btn[data-loading="true"]`
- `.ville-btn[data-block="true"]`
- `.ville-btn[data-variant="filled"], .ville-btn[data-variant="primary"], .ville-btn.ville-btn-primary`
- `.ville-btn[data-variant="filled"]:hover, .ville-btn[data-variant="primary"]:hover, .ville-btn.ville-btn-primary:hover`
- `.ville-btn[data-variant="default"], .ville-btn[data-variant="secondary"], .ville-btn.ville-btn-secondary`
- `.ville-btn[data-variant="default"]:hover, .ville-btn[data-variant="secondary"]:hover, .ville-btn.ville-btn-secondary:hover`
- `.ville-btn[data-variant="light"], .ville-btn[data-variant="tertiary"], .ville-btn.ville-btn-tertiary`
- `.ville-btn[data-variant="light"]:hover, .ville-btn[data-variant="tertiary"]:hover, .ville-btn.ville-btn-tertiary:hover`
- `.ville-btn[data-variant="outline"], .ville-btn.ville-btn-outline`
- `.ville-btn[data-variant="outline"]:hover, .ville-btn.ville-btn-outline:hover`
- `.ville-btn[data-variant="subtle"], .ville-btn[data-variant="ghost"], .ville-btn.ville-btn-ghost`
- `.ville-btn[data-variant="subtle"]:hover, .ville-btn[data-variant="ghost"]:hover, .ville-btn.ville-btn-ghost:hover`
- `.ville-btn[data-variant="transparent"]`
- `.ville-btn[data-variant="white"]`
- `.ville-btn[data-variant="danger"], .ville-btn[data-variant="destructive"], .ville-btn.ville-btn-danger`
- `.ville-btn[data-variant="danger"]:hover, .ville-btn[data-variant="destructive"]:hover, .ville-btn.ville-btn-danger:hover`
- `.ville-btn[data-variant="danger-soft"], .ville-btn.ville-btn-danger-soft`
- `.ville-btn[data-variant="danger-soft"]:hover, .ville-btn.ville-btn-danger-soft:hover`
- `.ville-btn[data-active="true"]`
- `.ville-navlink`
- `.ville-navlink[data-active="true"], .ville-navlink[aria-current="page"]`
- `.ville-navlink:focus-visible`
- `.ville-breadcrumbs`
- `.ville-breadcrumbs-list`
- `.ville-breadcrumbs-item`
- `.ville-breadcrumbs-link`
- `.ville-breadcrumbs-link:hover`
- `.ville-breadcrumbs-separator`
- `.ville-breadcrumbs-current`
- `.ville-tabview`
- `.ville-tabview-bar-shell`
- `.ville-tabview-bar-shell[data-orientation="vertical"]`
- `.ville-tabview-bar`
- `.ville-tabview-bar::-webkit-scrollbar`
- `.ville-tabview-bar[aria-orientation="vertical"]`
- `.ville-tabview-bar[data-scroll-shadow="left"]`
- `.ville-tabview-bar[data-scroll-shadow="right"]`
- `.ville-tabview-bar[data-scroll-shadow="both"]`
- `.ville-tabview-bar[data-scroll-shadow="top"]`
- `.ville-tabview-bar[data-scroll-shadow="bottom"]`
- `.ville-tabview-bar[data-scroll-shadow="both-v"]`
- `.ville-tabview-scroll-btn`
- `.ville-tabview-scroll-btn:hover`
- `.ville-tabview-scroll-prev`
- `.ville-tabview-scroll-next`
- `.ville-tabview-bar-shell[data-orientation="vertical"] > .ville-tabview-scroll-prev`
- `.ville-tabview-bar-shell[data-orientation="vertical"] > .ville-tabview-scroll-next`
- `.ville-tabview-button`
- `.ville-tabview-bar[aria-orientation="vertical"] > .ville-tabview-button`
- `.ville-tabview-bar[data-tab-variant="default"], .ville-tabview-bar[data-tab-variant="primary"], .ville-tabview-bar[data-tab-variant="pills"]`
- `.ville-tabview-bar[data-tab-variant="default"][aria-orientation="horizontal"], .ville-tabview-bar[data-tab-variant="primary"][aria-orientation="horizontal"], .ville-tabview-bar[data-tab-variant="pills"][aria-orientation="horizontal"]`
- `.ville-tabview-button[data-tab-variant="default"], .ville-tabview-button[data-tab-variant="primary"], .ville-tabview-button[data-tab-variant="pills"]`
- `.ville-tabview-bar[aria-orientation="vertical"] > .ville-tabview-button[data-tab-variant="default"], .ville-tabview-bar[aria-orientation="vertical"] > .ville-tabview-button[data-tab-variant="primary"], .ville-tabview-bar[aria-orientation="vertical"] > .ville-tabview-button[data-tab-variant="pills"]`
- `.ville-tabview-button[data-tab-variant="default"][data-active="true"], .ville-tabview-button[data-tab-variant="primary"][data-active="true"], .ville-tabview-button[data-tab-variant="pills"][data-active="true"]`
- `.ville-tabview-button[data-tab-variant="default"][data-active="true"]::before, .ville-tabview-button[data-tab-variant="primary"][data-active="true"]::before, .ville-tabview-button[data-tab-variant="pills"][data-active="true"]::before`
- `html.light .ville-tabview-button[data-tab-variant="default"][data-active="true"]::before, html.light .ville-tabview-button[data-tab-variant="primary"][data-active="true"]::before, html.light .ville-tabview-button[data-tab-variant="pills"][data-active="true"]::before, html[data-theme="light"] .ville-tabview-button[data-tab-variant="default"][data-active="true"]::before, html[data-theme="light"] .ville-tabview-button[data-tab-variant="primary"][data-active="true"]::before, html[data-theme="light"] .ville-tabview-button[data-tab-variant="pills"][data-active="true"]::before`
- `.ville-tabview-bar[data-tab-variant="secondary"][aria-orientation="horizontal"], .ville-tabview-bar[data-tab-variant="outline"][aria-orientation="horizontal"]`
- `.ville-tabview-bar[data-tab-variant="secondary"][aria-orientation="vertical"], .ville-tabview-bar[data-tab-variant="outline"][aria-orientation="vertical"]`
- `.ville-tabview-button[data-tab-variant="secondary"], .ville-tabview-button[data-tab-variant="outline"]`
- `.ville-tabview-button[data-tab-variant="secondary"][data-active="true"], .ville-tabview-button[data-tab-variant="outline"][data-active="true"]`
- `.ville-tabview-bar[aria-orientation="horizontal"] > .ville-tabview-button[data-tab-variant="secondary"][data-active="true"]::after, .ville-tabview-bar[aria-orientation="horizontal"] > .ville-tabview-button[data-tab-variant="outline"][data-active="true"]::after`
- `.ville-tabview-bar[aria-orientation="vertical"] > .ville-tabview-button[data-tab-variant="secondary"][data-active="true"]::after, .ville-tabview-bar[aria-orientation="vertical"] > .ville-tabview-button[data-tab-variant="outline"][data-active="true"]::after`
- `.ville-tabview[data-animate-selection="true"] .ville-tabview-button[data-active="true"][data-flip-active="true"]::before, .ville-tabview[data-animate-selection="true"] .ville-tabview-button[data-active="true"][data-flip-active="true"]::after`
- `.ville-input-group`
- `.ville-input-group[data-variant="secondary"], .ville-input-group[data-variant="filled"], .ville-input[data-variant="secondary"], .ville-input[data-variant="filled"]`
- `.ville-input-group:focus-within`
- `.ville-input-group[data-invalid="true"]`
- `.ville-input-group > .ville-input-group-control.ville-input`
- `.ville-input-group[data-has-prefix="true"] > .ville-input-group-control.ville-input`
- `.ville-input-group[data-has-suffix="true"] > .ville-input-group-control.ville-input`
- `.ville-input-group-prefix, .ville-input-group-suffix`
- `.ville-input-group-prefix`
- `.ville-input-group-suffix`
- `.ville-input-group-eye-btn`
- `.ville-input-group-eye-btn:hover`
- `.ville-input`
- `select.ville-input option, select.ville-input optgroup`
- `.ville-input::placeholder`
- `.ville-input:focus-visible, .ville-input:focus`
- `.ville-input-invalid, .ville-input[data-invalid="true"], .ville-input[aria-invalid="true"]`
- `.ville-label`
- `.ville-fieldset`
- `.ville-fieldset-legend`
- `.ville-menu.ville-menu-dropdown`
- `.ville-menu-item-el.ville-menu-item`
- `.ville-menu-separator`
- `.ville-divider`
- `.ville-divider::before, .ville-divider::after`
- `.ville-title`
- `.ville-text`
- `.ville-anchor`
- `.ville-anchor:hover`
- `html[data-ville-theme="ville"] .ville-toolbar, html[data-ville-theme="ville"] .ville-datechooser, html[data-ville-theme="ville"] .ville-colorselector, html[data-ville-theme="ville"] .ville-table, html[data-ville-theme="ville"] ul.ville-tree, html[data-ville-theme="ville"] ul.ville-simplelist, html[data-ville-theme="ville"] .ville-list`
- `html[data-ville-theme="ville"] dialog.ville-modal, html[data-ville-theme="ville"] dialog.ville-window, html[data-ville-theme="ville"] .ville-popover, html[data-ville-theme="ville"] .ville-tooltip`
- `html[data-ville-theme="ville"] .ville-dataview-item[data-selected="true"], html[data-ville-theme="ville"] .ville-simplelist-item[data-selected="true"], html[data-ville-theme="ville"] .ville-simpletable-tbody > .ville-simpletable-tr[data-selected="true"], html[data-ville-theme="ville"] .ville-tree-label[data-selected="true"]`
- `html[data-ville-theme="ville"] table.ville-simpletable[data-tabular-nums="true"]`
