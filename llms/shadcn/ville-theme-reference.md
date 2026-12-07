# shadcn/ui ('shadcn' Theme) — Ville UI 1.0 Theme Parity & LLM Specification

- **Ville UI Theme Key**: `"shadcn"`
- **Appearance Class**: `ville.cssuc.theme.shadcn.Appearance` (59 appearance entries)
- **CSS Slice Map**: `source/resource/ville/shadcn-map.json`
- **Layer 2 Token Sheet**: `source/resource/ville/css/vendors/shadcn/tokens.css`
- **Layer 2 Component Sheet**: `source/resource/ville/css/vendors/shadcn/components.css`
- **Emitted CSS Bundle**: `compiled/source/resource/villeuiapp/css/bundle.shadcn.min.css`
- **MCP / Reference Channel**: `shadcn@latest mcp (stdio)`
- **Installed Local NPM Package**: `shadcn@4.23.0`

## 1. Ville UI Appearance Selector -> Vendor Class Mapping (`ville.cssuc.theme.shadcn.Appearance`)

| Ville UI Appearance Selector | Vendor CSS Class / Utility Mapping |
| :--- | :--- |
| `widget` | `shadcn-appshell` |
| `appshell-header` | `shadcn-appshell-header` |
| `appshell-header-inner` | `(state/dynamic)` |
| `appshell-logo-text` | `(state/dynamic)` |
| `appshell-main` | `shadcn-appshell-main` |
| `hgroup` | `shadcn-hgroup` |
| `vstack` | `shadcn-vstack` |
| `layout-center` | `shadcn-center` |
| `paper` | `shadcn-card` |
| `divider` | `shadcn-divider` |
| `divider/label` | `shadcn-title` |
| `typography-text` | `shadcn-text` |
| `anchor` | `shadcn-anchor` |
| `image` | `shadcn-btn` |
| `button` | `(state/dynamic)` |
| `menubutton` | `(state/dynamic)` |
| `menu` | `shadcn-menu ville-menu-dropdown` |
| `menu-button` | `shadcn-menu-item ville-menu-item` |
| `menu-separator` | `shadcn-menu-separator` |
| `fieldset` | `shadcn-fieldset` |
| `fieldset/legend` | `shadcn-fieldset-legend` |
| `form-label` | `shadcn-label` |
| `input` | `shadcn-input` |
| `actionicon` | `(state/dynamic)` |
| `toggle-button` | `(state/dynamic)` |
| `burger` | `ville-burger shadcn-btn-ghost` |
| `navlink` | `ville-navlink` |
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
| `tabview-page/button` | `shadcn-btn ville-tabview-button` |
| `toolbar` | `ville-toolbar` |
| `splitpane` | `ville-splitpane` |
| `splitpane/splitter` | `ville-splitpane-splitter${states.horizontal ?` |
| `nativeselect` | `shadcn-input ville-nativeselect` |
| `simplelist` | `ville-simplelist` |
| `simpletable` | `ville-simpletable` |
| `table` | `ville-table` |
| `table/scroll-viewport` | `ville-table-viewport` |
| `table/statusbar` | `ville-table-statusbar` |
| `list` | `ville-list ville-dataview-list` |
| `tree` | `ville-tree` |

## 2. Layer 2 Design Tokens (`vendors/shadcn/tokens.css`)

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
- `--radius`: `0.5rem`
- `--background`: `oklch(1 0 0)`
- `--foreground`: `oklch(0.145 0 0)`
- `--card`: `oklch(1 0 0)`
- `--card-foreground`: `oklch(0.145 0 0)`
- `--popover`: `oklch(1 0 0)`
- `--popover-foreground`: `oklch(0.145 0 0)`
- `--primary`: `var(--villeui-color-filled)`
- `--primary-foreground`: `oklch(0.985 0 0)`
- `--secondary`: `oklch(0.97 0 0)`
- `--secondary-foreground`: `oklch(0.205 0 0)`
- `--muted`: `oklch(0.97 0 0)`
- `--muted-foreground`: `oklch(0.556 0 0)`
- `--accent`: `var(--villeui-color-light)`
- `--accent-foreground`: `oklch(0.145 0 0)`
- `--destructive`: `oklch(0.577 0.245 27.325)`
- `--destructive-foreground`: `oklch(0.985 0 0)`
- `--border`: `oklch(0.922 0 0)`
- `--input`: `oklch(0.922 0 0)`
- `--ring`: `var(--villeui-color-outline)`
- `--ville-spacing-xs`: `0.5rem`
- `--ville-spacing-sm`: `0.75rem`
- `--ville-spacing-md`: `1rem`
- `--ville-spacing-lg`: `1.5rem`
- `--ville-spacing-xl`: `2rem`
- `--villeui-color-text`: `var(--villeui-color-4)`
- `--villeui-color-filled`: `var(--villeui-color-8)`
- `--villeui-color-filled-hover`: `var(--villeui-color-9)`
- `--villeui-color-light`: `#40c05726`
- `--villeui-color-light-hover`: `#40c05733`
- `--villeui-color-light-color`: `var(--villeui-color-3)`
- `--villeui-color-outline`: `var(--villeui-color-4)`
- `--villeui-color-outline-hover`: `#69db7c0d`
- `--background`: `oklch(0.145 0 0)`
- `--foreground`: `oklch(0.985 0 0)`
- `--card`: `oklch(0.205 0 0)`
- `--card-foreground`: `oklch(0.985 0 0)`
- `--popover`: `oklch(0.205 0 0)`
- `--popover-foreground`: `oklch(0.985 0 0)`
- `--primary`: `var(--villeui-color-filled)`
- `--primary-foreground`: `oklch(0.985 0 0)`
- `--secondary`: `oklch(0.269 0 0)`
- `--secondary-foreground`: `oklch(0.985 0 0)`
- `--muted`: `oklch(0.269 0 0)`
- `--muted-foreground`: `oklch(0.708 0 0)`
- `--accent`: `var(--villeui-color-light)`
- `--accent-foreground`: `oklch(0.985 0 0)`
- `--destructive`: `oklch(0.704 0.191 22.216)`
- `--destructive-foreground`: `oklch(0.985 0 0)`
- `--border`: `oklch(1 0 0 / 10%)`
- `--input`: `oklch(1 0 0 / 15%)`
- `--ring`: `var(--villeui-color-outline)`

## 3. Layer 2 Component Selectors (`vendors/shadcn/components.css`)

*(Uses Layer 1 + utility mappings)*
