# Obsidian Desktop/PWA ('obsidian' Theme) — Ville UI 1.0 Theme Parity & LLM Specification

- **Ville UI Theme Key**: `"obsidian"`
- **Appearance Class**: `ville.cssuc.theme.obsidian.Appearance` (59 appearance entries)
- **CSS Slice Map**: `source/resource/ville/obsidian-map.json`
- **Layer 2 Token Sheet**: `source/resource/ville/css/vendors/obsidian/tokens.css`
- **Layer 2 Component Sheet**: `source/resource/ville/css/vendors/obsidian/components.css`
- **Emitted CSS Bundle**: `compiled/source/resource/villeuiapp/css/bundle.obsidian.min.css`
- **MCP / Reference Channel**: `Local Obsidian Token & Modifier Corpus`

## 1. Ville UI Appearance Selector -> Vendor Class Mapping (`ville.cssuc.theme.obsidian.Appearance`)

| Ville UI Appearance Selector | Vendor CSS Class / Utility Mapping |
| :--- | :--- |
| `widget` | `ville-obsidian-appshell` |
| `appshell-header` | `ville-obsidian-appshell-header` |
| `appshell-header-inner` | `(state/dynamic)` |
| `appshell-logo-text` | `(state/dynamic)` |
| `appshell-main` | `ville-obsidian-appshell-main` |
| `hgroup` | `ville-obsidian-hgroup` |
| `vstack` | `ville-obsidian-vstack` |
| `layout-center` | `ville-obsidian-center` |
| `paper` | `ville-obsidian-paper` |
| `divider` | `ville-obsidian-divider` |
| `divider/label` | `ville-obsidian-divider-label` |
| `typography-title` | `ville-obsidian-title` |
| `typography-text` | `ville-obsidian-text` |
| `anchor` | `ville-obsidian-anchor clickable-icon` |
| `image` | `ville-obsidian-button` |
| `button` | `(state/dynamic)` |
| `menubutton` | `(state/dynamic)` |
| `menu` | `menu ville-menu-dropdown` |
| `menu-button` | `menu-item ville-menu-item` |
| `menu-separator` | `menu-separator` |
| `fieldset` | `ville-obsidian-fieldset` |
| `fieldset/legend` | `ville-obsidian-label` |
| `input` | `ville-obsidian-input` |
| `actionicon` | `(state/dynamic)` |
| `toggle-button` | `(state/dynamic)` |
| `burger` | `ville-burger clickable-icon` |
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
| `tabview-page/button` | `ville-obsidian-button ville-tabview-button` |
| `toolbar` | `ville-toolbar` |
| `splitpane` | `ville-splitpane` |
| `splitpane/splitter` | `ville-splitpane-splitter${states.horizontal ?` |
| `nativeselect` | `ville-obsidian-input dropdown ville-nativeselect` |
| `simplelist` | `ville-simplelist` |
| `simpletable` | `ville-simpletable` |
| `table` | `ville-table` |
| `table/scroll-viewport` | `ville-table-viewport` |
| `table/statusbar` | `ville-table-statusbar` |
| `list` | `ville-list ville-dataview-list` |
| `tree` | `ville-tree` |

## 2. Layer 2 Design Tokens (`vendors/obsidian/tokens.css`)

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
- `--anim-duration-superfast`: `75ms`
- `--anim-duration-fast`: `150ms`
- `--anim-duration-moderate`: `280ms`
- `--anim-motion-smooth`: `cubic-bezier(0.4, 0, 0.2, 1)`
- `--size-2-1`: `2px`
- `--size-2-2`: `4px`
- `--size-2-3`: `6px`
- `--size-4-1`: `4px`
- `--size-4-2`: `8px`
- `--size-4-3`: `12px`
- `--size-4-4`: `16px`
- `--size-4-5`: `20px`
- `--size-4-6`: `24px`
- `--size-4-8`: `32px`
- `--size-4-12`: `48px`
- `--ville-spacing-xs`: `var(--size-4-2)`
- `--ville-spacing-sm`: `var(--size-4-3)`
- `--ville-spacing-md`: `var(--size-4-4)`
- `--ville-spacing-lg`: `var(--size-4-6)`
- `--ville-spacing-xl`: `var(--size-4-8)`
- `--radius-s`: `4px`
- `--radius-m`: `8px`
- `--radius-l`: `12px`
- `--radius-xl`: `16px`
- `--button-radius`: `var(--radius-s)`
- `--font-interface`: `-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Inter, Ubuntu, sans-serif`
- `--font-ui-smaller`: `12px`
- `--font-ui-small`: `13px`
- `--font-ui-medium`: `15px`
- `--font-ui-large`: `20px`
- `--input-height`: `32px`
- `--input-font-weight`: `400`
- `--cursor`: `default`
- `--cursor-link`: `pointer`
- `--button-transition`: `background-color var(--anim-duration-superfast) ease-in-out,
    box-shadow var(--anim-duration-superfast) ease-in-out,
    border-color var(--anim-duration-superfast) ease-in-out`
- `--background-primary`: `#ffffff`
- `--background-primary-alt`: `#f9f9fb`
- `--background-secondary`: `#f4f4f7`
- `--background-secondary-alt`: `#fbfbfd`
- `--background-modifier-hover`: `rgba(15, 23, 42, 0.06)`
- `--background-modifier-active-hover`: `var(--villeui-color-light)`
- `--background-modifier-border`: `#dfdfeb`
- `--background-modifier-border-hover`: `#cfcfe0`
- `--background-modifier-border-focus`: `var(--villeui-color-outline)`
- `--background-modifier-error`: `#e11d48`
- `--background-modifier-error-hover`: `#be123c`
- `--background-modifier-form-field`: `#ffffff`
- `--interactive-normal`: `#ffffff`
- `--interactive-hover`: `#f8f8fa`
- `--interactive-accent`: `var(--villeui-color-filled)`
- `--interactive-accent-hover`: `var(--villeui-color-filled-hover)`
- `--text-normal`: `#1e1e24`
- `--text-muted`: `#5b5b66`
- `--text-faint`: `#9494a1`
- `--text-on-accent`: `#ffffff`
- `--text-error`: `#e11d48`
- `--text-accent`: `var(--villeui-color-text)`
- `--text-accent-hover`: `var(--villeui-color-filled-hover)`
- `--input-shadow`: `inset 0 0 0 1px rgba(15, 23, 42, 0.12), 0 1px 2px rgba(15, 23, 42, 0.04)`
- `--input-shadow-hover`: `inset 0 0 0 1px rgba(15, 23, 42, 0.2), 0 1px 3px rgba(15, 23, 42, 0.06)`
- `--shadow-s`: `0 1px 2px rgba(15, 23, 42, 0.06), 0 4px 12px rgba(15, 23, 42, 0.08)`
- `--shadow-l`: `0 4px 16px rgba(15, 23, 42, 0.12), 0 12px 32px rgba(15, 23, 42, 0.14)`
- `--villeui-color-text`: `var(--villeui-color-4)`
- `--villeui-color-filled`: `var(--villeui-color-8)`
- `--villeui-color-filled-hover`: `var(--villeui-color-9)`
- `--villeui-color-light`: `#40c05726`
- `--villeui-color-light-hover`: `#40c05733`
- `--villeui-color-light-color`: `var(--villeui-color-3)`
- `--villeui-color-outline`: `var(--villeui-color-4)`
- `--villeui-color-outline-hover`: `#69db7c0d`
- `--background-primary`: `#1e1e22`
- `--background-primary-alt`: `#232328`
- `--background-secondary`: `#26262c`
- `--background-secondary-alt`: `#19191d`
- `--background-modifier-hover`: `rgba(255, 255, 255, 0.075)`
- `--background-modifier-active-hover`: `var(--villeui-color-light)`
- `--background-modifier-border`: `#36363e`
- `--background-modifier-border-hover`: `#484852`
- `--background-modifier-border-focus`: `var(--villeui-color-outline)`
- `--background-modifier-error`: `#f43f5e`
- `--background-modifier-error-hover`: `#fb7185`
- `--background-modifier-form-field`: `#292930`
- `--interactive-normal`: `#292930`
- `--interactive-hover`: `#32323a`
- `--interactive-accent`: `var(--villeui-color-filled)`
- `--interactive-accent-hover`: `var(--villeui-color-filled-hover)`
- `--text-normal`: `#dcdde2`
- `--text-muted`: `#9898a6`
- `--text-faint`: `#666672`
- `--text-on-accent`: `#ffffff`
- `--text-error`: `#f43f5e`
- `--text-accent`: `var(--villeui-color-text)`
- `--text-accent-hover`: `var(--villeui-color-light-color)`
- `--input-shadow`: `inset 0 0 0 1px rgba(255, 255, 255, 0.12), 0 1px 2px rgba(0, 0, 0, 0.25)`
- `--input-shadow-hover`: `inset 0 0 0 1px rgba(255, 255, 255, 0.2), 0 1px 3px rgba(0, 0, 0, 0.35)`

## 3. Layer 2 Component Selectors (`vendors/obsidian/components.css`)

- `body`
- `button, .ville-obsidian-button`
- `button:focus-visible`
- `button[disabled], button[aria-disabled="true"], button.is-disabled`
- `button.mod-cta`
- `button.mod-warning, button.mod-destructive`
- `button.clickable-icon`
- `button.mod-full-width`
- `input[type="text"], input[type="password"], input[type="email"], input[type="search"], input[type="number"], input[type="url"], input[type="tel"], input[type="date"], select, select.dropdown, .ville-obsidian-input, textarea`
- `input:focus, input:focus-visible, select:focus, select:focus-visible, textarea:focus`
- `input.is-invalid, input[aria-invalid="true"]`
- `label.ville-obsidian-label`
- `fieldset.ville-obsidian-fieldset`
- `fieldset.ville-obsidian-fieldset > legend`
- `.menu.ville-menu-dropdown`
- `.menu-item.ville-menu-item`
- `.menu-separator`
- `.ville-obsidian-divider`
- `.ville-obsidian-divider::before, .ville-obsidian-divider::after`
- `.ville-obsidian-title`
- `.ville-obsidian-text`
- `.ville-obsidian-anchor`
- `.ville-obsidian-anchor:hover`
- `.ville-obsidian-appshell`
- `.ville-obsidian-appshell-header`
- `.ville-obsidian-appshell-main`
- `.ville-obsidian-hgroup`
- `.ville-obsidian-vstack`
- `.ville-obsidian-center`
- `.ville-obsidian-paper`
