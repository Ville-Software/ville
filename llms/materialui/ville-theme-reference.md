# Material UI v9 ('mui' Theme) — Ville UI 1.0 Theme Parity & LLM Specification

- **Ville UI Theme Key**: `"mui"`
- **Appearance Class**: `ville.cssuc.theme.mui.Appearance` (14 appearance entries)
- **CSS Slice Map**: `source/resource/ville/mui-map.json`
- **Layer 2 Token Sheet**: `source/resource/ville/css/vendors/mui/tokens.css`
- **Layer 2 Component Sheet**: `source/resource/ville/css/vendors/mui/components.css`
- **Emitted CSS Bundle**: `compiled/source/resource/villeuiapp/css/bundle.mui.min.css`
- **MCP / Reference Channel**: `@mui/mcp@latest (stdio)`

## 1. Ville UI Appearance Selector -> Vendor Class Mapping (`ville.cssuc.theme.mui.Appearance`)

| Ville UI Appearance Selector | Vendor CSS Class / Utility Mapping |
| :--- | :--- |
| `paper` | `MuiPaper-root MuiCard-root MuiPaper-elevation1 MuiPaper-rounded ville-card` |
| `button-frame` | `MuiButtonBase-root MuiButton-root ville-btn` |
| `menu` | `MuiPaper-root MuiMenu-paper MuiMenu-list MuiPaper-elevation8 ville-menu ville-menu-dropdown` |
| `menu-button` | `MuiButtonBase-root MuiMenuItem-root ville-menu-item-el ville-menu-item` |
| `fieldset` | `MuiPaper-root MuiPaper-outlined ville-fieldset` |
| `form-label` | `MuiFormLabel-root MuiInputLabel-root ville-label` |
| `input` | `MuiInputBase-input MuiOutlinedInput-input MuiOutlinedInput-root ville-input` |
| `nativeselect` | `MuiSelect-select MuiOutlinedInput-input MuiOutlinedInput-root ville-input ville-nativeselect` |
| `tabview/bar` | `MuiTabs-root MuiTabs-flexContainer ville-tabview-bar` |
| `tabview-page/button` | `MuiButtonBase-root MuiTab-root MuiButton-root ville-btn ville-tabview-button` |
| `simpletable` | `MuiTable-root ville-simpletable` |
| `table` | `MuiTableContainer-root MuiPaper-root MuiPaper-outlined ville-table` |
| `list` | `MuiList-root ville-list ville-dataview-list` |
| `tree` | `MuiTreeView-root ville-tree` |

## 2. Layer 2 Design Tokens (`vendors/mui/tokens.css`)

- `--mui-shape-borderRadius`: `4px`)
 *  - Cross-Theme Layer 1 & App Compatibility Aliases (`--background`, `--surface`, `--primary`,
 *    `--accent`, `--border`, `--wtx-theme-accent`).
 */

:root,
.light,
html[data-theme="light"],
html[data-mui-color-scheme="light"] {
  color-scheme: light`
- `--mui-font-family`: `"Roboto", "Helvetica", "Arial", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`
- `--mui-font-mono`: `"Roboto Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`
- `--mui-shape-borderRadius`: `4px`
- `--mui-spacing`: `8px`
- `--mui-palette-primary-main`: `#1976d2`
- `--mui-palette-primary-light`: `#42a5f5`
- `--mui-palette-primary-dark`: `#1565c0`
- `--mui-palette-primary-contrastText`: `#ffffff`
- `--mui-palette-primary-mainChannel`: `25 118 210`
- `--mui-palette-secondary-main`: `#9c27b0`
- `--mui-palette-secondary-light`: `#ba68c8`
- `--mui-palette-secondary-dark`: `#7b1fa2`
- `--mui-palette-secondary-contrastText`: `#ffffff`
- `--mui-palette-error-main`: `#d32f2f`
- `--mui-palette-error-light`: `#ef5350`
- `--mui-palette-error-dark`: `#c62828`
- `--mui-palette-error-contrastText`: `#ffffff`
- `--mui-palette-warning-main`: `#ed6c02`
- `--mui-palette-warning-light`: `#ff9800`
- `--mui-palette-warning-dark`: `#e65100`
- `--mui-palette-warning-contrastText`: `#ffffff`
- `--mui-palette-info-main`: `#0288d1`
- `--mui-palette-info-light`: `#03a9f4`
- `--mui-palette-info-dark`: `#01579b`
- `--mui-palette-info-contrastText`: `#ffffff`
- `--mui-palette-success-main`: `#2e7d32`
- `--mui-palette-success-light`: `#4caf50`
- `--mui-palette-success-dark`: `#1b5e20`
- `--mui-palette-success-contrastText`: `#ffffff`
- `--mui-palette-text-primary`: `rgba(0, 0, 0, 0.87)`
- `--mui-palette-text-secondary`: `rgba(0, 0, 0, 0.6)`
- `--mui-palette-text-disabled`: `rgba(0, 0, 0, 0.38)`
- `--mui-palette-background-default`: `#f5f5f5`
- `--mui-palette-background-paper`: `#ffffff`
- `--mui-palette-background-elevated`: `#fafafa`
- `--mui-palette-divider`: `rgba(0, 0, 0, 0.12)`
- `--mui-palette-outlined-border`: `rgba(0, 0, 0, 0.23)`
- `--mui-palette-action-active`: `rgba(0, 0, 0, 0.54)`
- `--mui-palette-action-hover`: `rgba(0, 0, 0, 0.04)`
- `--mui-palette-action-selected`: `rgba(25, 118, 210, 0.08)`
- `--mui-palette-action-disabled`: `rgba(0, 0, 0, 0.26)`
- `--mui-palette-action-disabledBackground`: `rgba(0, 0, 0, 0.12)`
- `--mui-palette-action-focus`: `rgba(0, 0, 0, 0.12)`
- `--mui-shadows-1`: `0px 2px 1px -1px rgba(0,0,0,0.2), 0px 1px 1px 0px rgba(0,0,0,0.14), 0px 1px 3px 0px rgba(0,0,0,0.12)`
- `--mui-shadows-2`: `0px 3px 1px -2px rgba(0,0,0,0.2), 0px 2px 2px 0px rgba(0,0,0,0.14), 0px 1px 5px 0px rgba(0,0,0,0.12)`
- `--mui-shadows-3`: `0px 3px 3px -2px rgba(0,0,0,0.2), 0px 3px 4px 0px rgba(0,0,0,0.14), 0px 1px 8px 0px rgba(0,0,0,0.12)`
- `--mui-shadows-4`: `0px 2px 4px -1px rgba(0,0,0,0.2), 0px 4px 5px 0px rgba(0,0,0,0.14), 0px 1px 10px 0px rgba(0,0,0,0.12)`
- `--mui-shadows-6`: `0px 3px 5px -1px rgba(0,0,0,0.2), 0px 6px 10px 0px rgba(0,0,0,0.14), 0px 1px 18px 0px rgba(0,0,0,0.12)`
- `--mui-shadows-8`: `0px 5px 5px -3px rgba(0,0,0,0.2), 0px 8px 10px 1px rgba(0,0,0,0.14), 0px 3px 14px 2px rgba(0,0,0,0.12)`
- `--mui-shadows-16`: `0px 8px 10px -5px rgba(0,0,0,0.2), 0px 16px 24px 2px rgba(0,0,0,0.14), 0px 6px 30px 5px rgba(0,0,0,0.12)`
- `--mui-shadows-24`: `0px 11px 15px -7px rgba(0,0,0,0.2), 0px 24px 38px 3px rgba(0,0,0,0.14), 0px 9px 46px 8px rgba(0,0,0,0.12)`
- `--mui-overlays-1`: `none`
- `--mui-overlays-4`: `none`
- `--mui-overlays-8`: `none`
- `--mui-overlays-24`: `none`
- `--ville-font-sans`: `var(--mui-font-family)`
- `--ville-font-display`: `var(--mui-font-family)`
- `--ville-font-mono`: `var(--mui-font-mono)`
- `--villeui-color-filled`: `var(--mui-palette-primary-main)`
- `--villeui-color-filled-hover`: `var(--mui-palette-primary-dark)`
- `--villeui-color-text`: `var(--mui-palette-primary-main)`
- `--villeui-color-light`: `rgba(25, 118, 210, 0.1)`
- `--villeui-color-light-hover`: `rgba(25, 118, 210, 0.18)`
- `--villeui-color-outline`: `var(--mui-palette-primary-main)`
- `--radius`: `var(--mui-shape-borderRadius)`
- `--field-radius`: `var(--mui-shape-borderRadius)`
- `--container-radius`: `8px`
- `--background`: `var(--mui-palette-background-default)`
- `--foreground`: `var(--mui-palette-text-primary)`
- `--surface`: `var(--mui-palette-background-paper)`
- `--surface-secondary`: `var(--mui-palette-background-elevated)`
- `--surface-foreground`: `var(--mui-palette-text-primary)`
- `--overlay`: `var(--mui-palette-background-paper)`
- `--overlay-foreground`: `var(--mui-palette-text-primary)`
- `--card`: `var(--mui-palette-background-paper)`
- `--card-foreground`: `var(--mui-palette-text-primary)`
- `--popover`: `var(--mui-palette-background-paper)`
- `--popover-foreground`: `var(--mui-palette-text-primary)`
- `--primary`: `var(--mui-palette-primary-main)`
- `--primary-foreground`: `var(--mui-palette-primary-contrastText)`
- `--default`: `var(--mui-palette-background-paper)`
- `--default-foreground`: `var(--mui-palette-text-primary)`
- `--accent`: `var(--mui-palette-primary-main)`
- `--accent-soft`: `rgba(25, 118, 210, 0.12)`
- `--accent-foreground`: `var(--mui-palette-primary-contrastText)`
- `--link`: `var(--mui-palette-primary-main)`
- `--muted`: `var(--mui-palette-text-secondary)`
- `--muted-foreground`: `var(--mui-palette-text-secondary)`
- `--border`: `var(--mui-palette-divider)`
- `--separator`: `var(--mui-palette-divider)`
- `--input`: `var(--mui-palette-outlined-border)`
- `--ring`: `var(--mui-palette-primary-main)`
- `--focus`: `var(--mui-palette-primary-main)`
- `--danger`: `var(--mui-palette-error-main)`
- `--danger-foreground`: `#ffffff`
- `--mui-palette-primary-main`: `#90caf9`
- `--mui-palette-primary-light`: `#e3f2fd`
- `--mui-palette-primary-dark`: `#42a5f5`
- `--mui-palette-primary-contrastText`: `rgba(0, 0, 0, 0.87)`
- `--mui-palette-primary-mainChannel`: `144 202 249`
- `--mui-palette-secondary-main`: `#ce93d8`
- `--mui-palette-secondary-light`: `#f3e5f5`
- `--mui-palette-secondary-dark`: `#ab47bc`
- `--mui-palette-secondary-contrastText`: `rgba(0, 0, 0, 0.87)`
- `--mui-palette-error-main`: `#f44336`
- `--mui-palette-error-light`: `#e57373`
- `--mui-palette-error-dark`: `#d32f2f`
- `--mui-palette-error-contrastText`: `#ffffff`
- `--mui-palette-warning-main`: `#ffa726`
- `--mui-palette-warning-light`: `#ffb74d`
- `--mui-palette-warning-dark`: `#f57c00`
- `--mui-palette-warning-contrastText`: `rgba(0, 0, 0, 0.87)`
- `--mui-palette-info-main`: `#29b6f6`
- `--mui-palette-info-light`: `#4fc3f7`
- `--mui-palette-info-dark`: `#0288d1`
- `--mui-palette-info-contrastText`: `rgba(0, 0, 0, 0.87)`
- `--mui-palette-success-main`: `#66bb6a`
- `--mui-palette-success-light`: `#81c784`
- `--mui-palette-success-dark`: `#388e3c`
- `--mui-palette-success-contrastText`: `rgba(0, 0, 0, 0.87)`
- `--mui-palette-text-primary`: `#ffffff`
- `--mui-palette-text-secondary`: `rgba(255, 255, 255, 0.7)`
- `--mui-palette-text-disabled`: `rgba(255, 255, 255, 0.5)`
- `--mui-palette-background-default`: `#121212`
- `--mui-palette-background-paper`: `#1e1e1e`
- `--mui-palette-background-elevated`: `#272727`
- `--mui-palette-divider`: `rgba(255, 255, 255, 0.12)`
- `--mui-palette-outlined-border`: `rgba(255, 255, 255, 0.23)`
- `--mui-palette-action-active`: `#ffffff`
- `--mui-palette-action-hover`: `rgba(255, 255, 255, 0.08)`
- `--mui-palette-action-selected`: `rgba(144, 202, 249, 0.16)`
- `--mui-palette-action-disabled`: `rgba(255, 255, 255, 0.3)`
- `--mui-palette-action-disabledBackground`: `rgba(255, 255, 255, 0.12)`
- `--mui-palette-action-focus`: `rgba(255, 255, 255, 0.12)`
- `--mui-overlays-1`: `linear-gradient(rgba(255, 255, 255, 0.051), rgba(255, 255, 255, 0.051))`
- `--mui-overlays-4`: `linear-gradient(rgba(255, 255, 255, 0.092), rgba(255, 255, 255, 0.092))`
- `--mui-overlays-8`: `linear-gradient(rgba(255, 255, 255, 0.119), rgba(255, 255, 255, 0.119))`
- `--mui-overlays-24`: `linear-gradient(rgba(255, 255, 255, 0.165), rgba(255, 255, 255, 0.165))`
- `--villeui-color-filled`: `var(--mui-palette-primary-main)`
- `--villeui-color-filled-hover`: `var(--mui-palette-primary-dark)`
- `--villeui-color-text`: `var(--mui-palette-primary-main)`
- `--villeui-color-light`: `rgba(144, 202, 249, 0.16)`
- `--villeui-color-light-hover`: `rgba(144, 202, 249, 0.24)`
- `--villeui-color-outline`: `var(--mui-palette-primary-main)`
- `--accent`: `var(--mui-palette-primary-main)`
- `--accent-soft`: `rgba(144, 202, 249, 0.16)`
- `--link`: `var(--mui-palette-primary-main)`

## 3. Layer 2 Component Selectors (`vendors/mui/components.css`)

- `html`
- `body`
- `.ville-appshell`
- `.ville-appshell-header`
- `.ville-appshell-main`
- `.ville-hgroup`
- `.ville-vstack`
- `.ville-center`
- `.MuiPaper-root, .MuiCard-root, .ville-card`
- `html[data-ville-theme="mui"] .wtx-stat-card, html[data-ville-theme="mui"] .wtx-activity-panel, html[data-ville-theme="mui"] .wtx-range-card, html[data-ville-theme="mui"] .wtx-ranges-toolbar, html[data-ville-theme="mui"] .wtx-detail-data-card, html[data-ville-theme="mui"] .wtx-detail-notes-card, html[data-ville-theme="mui"] .wtx-welcome-card, html[data-ville-theme="mui"] .sixman-sql-runner-bar, html[data-ville-theme="mui"] .sixman-modal-kpi-card, html[data-ville-theme="mui"] .sixman-modal-chart-card`
- `html[data-ville-theme="mui"] .wtx-range-card:hover`
- `.MuiButton-root, .ville-btn`
- `.MuiButton-root:focus-visible, .ville-btn:focus-visible`
- `.MuiButton-root[disabled], .MuiButton-root[aria-disabled="true"], .ville-btn[disabled], .ville-btn[aria-disabled="true"], .ville-btn[data-disabled="true"]`
- `.MuiButton-root[data-variant="filled"], .MuiButton-root[data-variant="primary"], .ville-btn[data-variant="filled"], .ville-btn[data-variant="primary"]`
- `.MuiButton-root[data-variant="subtle"], .MuiButton-root[data-variant="ghost"], .ville-btn[data-variant="subtle"], .ville-btn[data-variant="ghost"]`
- `.MuiButton-root[data-variant="outline"], .MuiButton-root[data-variant="light"], .ville-btn[data-variant="outline"], .ville-btn[data-variant="light"]`
- `.MuiButton-root[data-active="true"], .ville-btn[data-active="true"]`
- `.MuiOutlinedInput-root, .ville-input`
- `.MuiOutlinedInput-root::placeholder, .ville-input::placeholder`
- `.MuiOutlinedInput-root:focus, .MuiOutlinedInput-root:focus-visible, .ville-input:focus, .ville-input:focus-visible`
- `.Mui-error, .ville-input-invalid, .ville-input[data-invalid="true"], .ville-input[aria-invalid="true"]`
- `.MuiFormLabel-root, .ville-label`
- `html[data-ville-theme="mui"] .ville-navlink[data-active="true"]`
- `html[data-ville-theme="mui"] .ville-tabview-bar`
- `html[data-ville-theme="mui"] .ville-tabview-button`
- `html[data-ville-theme="mui"] .ville-tabview-button[data-active="true"]`
- `.MuiMenu-paper, .ville-menu.ville-menu-dropdown`
- `.MuiMenuItem-root, .ville-menu-item-el.ville-menu-item`
- `html[data-ville-theme="mui"] dialog.ville-modal, html[data-ville-theme="mui"] dialog.ville-window`
