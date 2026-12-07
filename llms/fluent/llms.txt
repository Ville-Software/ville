# Microsoft Fluent 2 ('fluent' Theme) — Ville UI 1.0 Theme Parity & LLM Specification

- **Ville UI Theme Key**: `"fluent"`
- **Appearance Class**: `ville.cssuc.theme.fluent.Appearance` (14 appearance entries)
- **CSS Slice Map**: `source/resource/ville/fluent-map.json`
- **Layer 2 Token Sheet**: `source/resource/ville/css/vendors/fluent/tokens.css`
- **Layer 2 Component Sheet**: `source/resource/ville/css/vendors/fluent/components.css`
- **Emitted CSS Bundle**: `compiled/source/resource/villeuiapp/css/bundle.fluent.min.css`
- **MCP / Reference Channel**: `Local Fluent 2 Token & Slot Corpus`

## 1. Ville UI Appearance Selector -> Vendor Class Mapping (`ville.cssuc.theme.fluent.Appearance`)

| Ville UI Appearance Selector | Vendor CSS Class / Utility Mapping |
| :--- | :--- |
| `paper` | `fui-Card ville-card` |
| `button-frame` | `fui-Button ville-btn` |
| `menu` | `fui-MenuList ville-menu ville-menu-dropdown` |
| `menu-button` | `fui-MenuItem ville-menu-item-el ville-menu-item` |
| `fieldset` | `fui-Fieldset ville-fieldset` |
| `form-label` | `fui-Label ville-label` |
| `input` | `fui-Input ville-input` |
| `nativeselect` | `fui-Select fui-Input ville-input ville-nativeselect` |
| `tabview/bar` | `fui-TabList ville-tabview-bar` |
| `tabview-page/button` | `fui-Tab fui-Button ville-btn ville-tabview-button` |
| `simpletable` | `fui-Table ville-simpletable` |
| `table` | `fui-DataGrid ville-table` |
| `list` | `fui-List ville-list ville-dataview-list` |
| `tree` | `fui-Tree ville-tree` |

## 2. Layer 2 Design Tokens (`vendors/fluent/tokens.css`)

- `--borderRadiusSmall`: `2px`, `--borderRadiusMedium: 4px`, `--borderRadiusXLarge: 8px`),
 *    Physical Bezier Motion Curves (`--curveEasyEase`, `--curveDecelerateMid`, `--curveAccelerateMid`),
 *    and Segoe UI Variable Typography Scale (`--fontSizeBase100` .. `--fontSizeHero1000`).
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
- `--villeui-color-text`: `#25962b`
- `--villeui-color-filled`: `var(--villeui-color-8)`
- `--villeui-color-filled-hover`: `var(--villeui-color-9)`
- `--villeui-color-light`: `#40c0571a`
- `--villeui-color-light-hover`: `#40c05726`
- `--villeui-color-light-color`: `#25962b`
- `--villeui-color-outline`: `var(--villeui-color-8)`
- `--villeui-color-outline-hover`: `#40bf570d`
- `--fontFamilyBase`: `"Segoe UI Variable", "Segoe UI", -apple-system, BlinkMacSystemFont, Roboto, "Helvetica Neue", sans-serif`
- `--fontFamilyMonospace`: `"Cascadia Code", Consolas, "Courier New", monospace`
- `--fontFamilyNumeric`: `Bahnschrift, "Segoe UI Variable", "Segoe UI", sans-serif`
- `--fontSizeBase100`: `0.625rem`
- `--fontSizeBase200`: `0.75rem`
- `--fontSizeBase300`: `0.875rem`
- `--fontSizeBase400`: `1rem`
- `--fontSizeBase500`: `1.25rem`
- `--fontSizeBase600`: `1.5rem`
- `--fontSizeHero700`: `1.75rem`
- `--fontSizeHero800`: `2rem`
- `--fontSizeHero900`: `2.5rem`
- `--fontSizeHero1000`: `4.25rem`
- `--lineHeightBase100`: `0.875rem`
- `--lineHeightBase200`: `1rem`
- `--lineHeightBase300`: `1.25rem`
- `--lineHeightBase400`: `1.375rem`
- `--lineHeightBase500`: `1.75rem`
- `--lineHeightBase600`: `2rem`
- `--fontWeightRegular`: `400`
- `--fontWeightMedium`: `500`
- `--fontWeightSemibold`: `600`
- `--fontWeightBold`: `700`
- `--borderRadiusNone`: `0px`
- `--borderRadiusSmall`: `2px`
- `--borderRadiusMedium`: `4px`
- `--borderRadiusLarge`: `6px`
- `--borderRadiusXLarge`: `8px`
- `--borderRadiusCircular`: `9999px`
- `--strokeWidthThin`: `1px`
- `--strokeWidthThick`: `2px`
- `--strokeWidthThicker`: `3px`
- `--strokeWidthThickest`: `4px`
- `--spacingHorizontalXS`: `0.25rem`
- `--spacingHorizontalS`: `0.5rem`
- `--spacingHorizontalM`: `0.75rem`
- `--spacingHorizontalL`: `1rem`
- `--spacingHorizontalXL`: `1.25rem`
- `--spacingHorizontalXXL`: `1.5rem`
- `--ville-spacing-xs`: `0.375rem`
- `--ville-spacing-sm`: `0.625rem`
- `--ville-spacing-md`: `0.875rem`
- `--ville-spacing-lg`: `1.25rem`
- `--ville-spacing-xl`: `1.75rem`
- `--durationUltraFast`: `50ms`
- `--durationFaster`: `100ms`
- `--durationFast`: `150ms`
- `--durationNormal`: `200ms`
- `--durationGentle`: `250ms`
- `--durationSlow`: `300ms`
- `--durationSlower`: `400ms`
- `--durationUltraSlow`: `500ms`
- `--curveAccelerateMax`: `cubic-bezier(0.9, 0.1, 1, 0.2)`
- `--curveAccelerateHigh`: `cubic-bezier(0.7, 0, 1, 0.5)`
- `--curveAccelerateMid`: `cubic-bezier(1, 0, 1, 1)`
- `--curveAccelerateLow`: `cubic-bezier(0.7, 0, 0.9, 0.2)`
- `--curveDecelerateMax`: `cubic-bezier(0.1, 0.9, 0.2, 1)`
- `--curveDecelerateHigh`: `cubic-bezier(0.3, 0, 0.1, 1)`
- `--curveDecelerateMid`: `cubic-bezier(0, 0, 0, 1)`
- `--curveDecelerateLow`: `cubic-bezier(0.3, 0, 0.5, 1)`
- `--curveEasyEaseMax`: `cubic-bezier(0.8, 0, 0.2, 1)`
- `--curveEasyEase`: `cubic-bezier(0.33, 0, 0.67, 1)`
- `--curveLinear`: `cubic-bezier(0, 0, 1, 1)`
- `--colorNeutralForeground1`: `#242424`
- `--colorNeutralForeground1Hover`: `#242424`
- `--colorNeutralForeground1Pressed`: `#242424`
- `--colorNeutralForeground1Selected`: `#242424`
- `--colorNeutralForeground2`: `#424242`
- `--colorNeutralForeground2Hover`: `#242424`
- `--colorNeutralForeground2Pressed`: `#242424`
- `--colorNeutralForeground2Selected`: `#242424`
- `--colorNeutralForeground3`: `#616161`
- `--colorNeutralForeground3Hover`: `#424242`
- `--colorNeutralForeground3Pressed`: `#424242`
- `--colorNeutralForeground3Selected`: `#424242`
- `--colorNeutralForeground4`: `#707070`
- `--colorNeutralForegroundDisabled`: `#bdbdbd`
- `--colorNeutralForegroundOnBrand`: `#ffffff`
- `--colorNeutralBackground1`: `#ffffff`
- `--colorNeutralBackground1Hover`: `#f5f5f5`
- `--colorNeutralBackground1Pressed`: `#e0e0e0`
- `--colorNeutralBackground1Selected`: `#ebebeb`
- `--colorNeutralBackground2`: `#fafafa`
- `--colorNeutralBackground2Hover`: `#f0f0f0`
- `--colorNeutralBackground2Pressed`: `#dbdbdb`
- `--colorNeutralBackground2Selected`: `#e6e6e6`
- `--colorNeutralBackground3`: `#f5f5f5`
- `--colorNeutralBackground3Hover`: `#ebebeb`
- `--colorNeutralBackground3Pressed`: `#d6d6d6`
- `--colorNeutralBackground3Selected`: `#e0e0e0`
- `--colorNeutralBackground4`: `#f0f0f0`
- `--colorNeutralBackground5`: `#ebebeb`
- `--colorNeutralBackground6`: `#e6e6e6`
- `--colorNeutralBackgroundDisabled`: `#f0f0f0`
- `--colorSubtleBackground`: `transparent`
- `--colorSubtleBackgroundHover`: `#f5f5f5`
- `--colorSubtleBackgroundPressed`: `#e0e0e0`
- `--colorSubtleBackgroundSelected`: `#ebebeb`
- `--colorNeutralStencil1`: `#e6e6e6`
- `--colorNeutralStencil2`: `#fafafa`
- `--colorNeutralStencil1Alpha`: `rgba(0, 0, 0, 0.1)`
- `--colorNeutralStencil2Alpha`: `rgba(0, 0, 0, 0.05)`
- `--colorBackgroundOverlay`: `rgba(0, 0, 0, 0.4)`
- `--colorNeutralStrokeAccessible`: `#616161`
- `--colorNeutralStrokeAccessibleHover`: `#575757`
- `--colorNeutralStrokeAccessiblePressed`: `#4d4d4d`
- `--colorNeutralStroke1`: `#d1d1d1`
- `--colorNeutralStroke1Hover`: `#c7c7c7`
- `--colorNeutralStroke1Pressed`: `#b3b3b3`
- `--colorNeutralStroke1Selected`: `#bdbdbd`
- `--colorNeutralStroke2`: `#e0e0e0`
- `--colorNeutralStroke3`: `#f0f0f0`
- `--colorNeutralStrokeDisabled`: `#e0e0e0`
- `--colorStrokeFocus1`: `#ffffff`
- `--colorStrokeFocus2`: `#000000`
- `--colorBrandBackground`: `var(--villeui-color-8)`
- `--colorBrandBackgroundHover`: `var(--villeui-color-9)`
- `--colorBrandBackgroundPressed`: `#1b7420`
- `--colorBrandBackgroundSelected`: `var(--villeui-color-9)`
- `--colorBrandBackground2`: `var(--villeui-color-0)`
- `--colorBrandBackground2Hover`: `var(--villeui-color-1)`
- `--colorCompoundBrandBackground`: `var(--villeui-color-8)`
- `--colorCompoundBrandBackgroundHover`: `var(--villeui-color-9)`
- `--colorCompoundBrandBackgroundPressed`: `#1b7420`
- `--colorBrandForeground1`: `var(--villeui-color-8)`
- `--colorBrandForeground2`: `var(--villeui-color-9)`
- `--colorBrandForegroundLink`: `var(--villeui-color-9)`
- `--colorBrandForegroundLinkHover`: `#1b7420`
- `--colorCompoundBrandForeground1`: `var(--villeui-color-8)`
- `--colorCompoundBrandForeground1Hover`: `var(--villeui-color-9)`
- `--colorBrandStroke1`: `var(--villeui-color-8)`
- `--colorBrandStroke2`: `var(--villeui-color-2)`
- `--colorCompoundBrandStroke`: `var(--villeui-color-8)`
- `--colorCompoundBrandStrokeHover`: `var(--villeui-color-9)`
- `--colorCompoundBrandStrokePressed`: `#1b7420`
- `--colorPaletteGreenBackground3`: `#107c10`
- `--colorPaletteDarkOrangeBackground3`: `#da3b01`
- `--colorPaletteRedBackground3`: `#d13438`
- `--colorPaletteRedBorder2`: `#d13438`
- `--colorPaletteRedForeground1`: `#bc2f32`
- `--shadow2`: `0 0 2px rgba(0, 0, 0, 0.12), 0 1px 2px rgba(0, 0, 0, 0.14)`
- `--shadow4`: `0 0 2px rgba(0, 0, 0, 0.12), 0 2px 4px rgba(0, 0, 0, 0.14)`
- `--shadow8`: `0 0 2px rgba(0, 0, 0, 0.12), 0 4px 8px rgba(0, 0, 0, 0.14)`
- `--shadow16`: `0 0 2px rgba(0, 0, 0, 0.12), 0 8px 16px rgba(0, 0, 0, 0.14)`
- `--shadow28`: `0 0 2px rgba(0, 0, 0, 0.12), 0 14px 28px rgba(0, 0, 0, 0.14)`
- `--shadow64`: `0 0 2px rgba(0, 0, 0, 0.12), 0 32px 64px rgba(0, 0, 0, 0.14)`
- `--shadow2Brand`: `0 0 2px rgba(0, 0, 0, 0.3), 0 1px 2px rgba(0, 0, 0, 0.25)`
- `--shadow4Brand`: `0 0 2px rgba(0, 0, 0, 0.3), 0 2px 4px rgba(0, 0, 0, 0.25)`
- `--ville-font-sans`: `var(--fontFamilyBase)`
- `--ville-font-display`: `var(--fontFamilyBase)`
- `--ville-font-mono`: `var(--fontFamilyMonospace)`
- `--radius`: `var(--borderRadiusMedium)`
- `--field-radius`: `var(--borderRadiusMedium)`
- `--container-radius`: `var(--borderRadiusXLarge)`
- `--background`: `var(--colorNeutralBackground2)`
- `--foreground`: `var(--colorNeutralForeground1)`
- `--surface`: `var(--colorNeutralBackground1)`
- `--surface-foreground`: `var(--colorNeutralForeground1)`
- `--overlay`: `var(--colorNeutralBackground1)`
- `--overlay-foreground`: `var(--colorNeutralForeground1)`
- `--card`: `var(--colorNeutralBackground1)`

## 3. Layer 2 Component Selectors (`vendors/fluent/components.css`)

- `html`
- `body`
- `.ville-appshell`
- `.ville-appshell-header`
- `.ville-appshell-main`
- `.ville-hgroup`
- `.ville-vstack`
- `.ville-center`
- `.fui-Card, .ville-card`
- `.fui-Button, .ville-btn`
- `.fui-Button:focus-visible, .ville-btn:focus-visible`
- `.fui-Button[disabled], .fui-Button[aria-disabled="true"], .ville-btn[disabled], .ville-btn[aria-disabled="true"], .ville-btn[data-disabled="true"]`
- `.fui-Button[data-loading="true"], .ville-btn[data-loading="true"]`
- `.fui-Button[data-variant="filled"], .fui-Button[data-variant="primary"], .ville-btn[data-variant="filled"], .ville-btn[data-variant="primary"]`
- `.fui-Button[data-variant="subtle"], .fui-Button[data-variant="ghost"], .ville-btn[data-variant="subtle"], .ville-btn[data-variant="ghost"]`
- `.fui-Button[data-variant="light"], .ville-btn[data-variant="light"]`
- `.fui-Button[data-variant="outline"], .ville-btn[data-variant="outline"]`
- `.fui-Button[data-active="true"], .ville-btn[data-active="true"]`
- `.fui-Input, .ville-input`
- `.fui-Input::placeholder, .ville-input::placeholder`
- `.fui-Input:focus, .fui-Input:focus-visible, .ville-input:focus, .ville-input:focus-visible`
- `html[data-ville-theme="fluent"] .ville-combobox`
- `html[data-ville-theme="fluent"] .ville-combobox > .ville-input:focus`
- `html[data-ville-theme="fluent"] .ville-combobox::after`
- `html[data-ville-theme="fluent"] .ville-combobox:focus-within::after`
- `.fui-Input[data-invalid="true"], .fui-Input[aria-invalid="true"], .ville-input-invalid, .ville-input[data-invalid="true"], .ville-input[aria-invalid="true"]`
- `.fui-Label, .ville-label`
- `.fui-Fieldset, .ville-fieldset`
- `.ville-fieldset-legend`
- `html[data-ville-theme="fluent"] .ville-checkbox > span[aria-hidden="true"]`
- `html[data-ville-theme="fluent"] .ville-radiobutton > span[aria-hidden="true"]`
- `html[data-ville-theme="fluent"] .ville-switch > span[aria-hidden="true"]`
- `html[data-ville-theme="fluent"] .ville-switch > span[aria-hidden="true"]::after`
- `html[data-ville-theme="fluent"] .ville-switch > input:checked + span[aria-hidden="true"]`
- `html[data-ville-theme="fluent"] .ville-switch > input:checked + span[aria-hidden="true"]::after`
- `.fui-MenuList, .ville-menu.ville-menu-dropdown`
- `.fui-MenuItem, .ville-menu-item-el.ville-menu-item`
- `.ville-menu-separator`
- `html[data-ville-theme="fluent"] dialog.ville-modal, html[data-ville-theme="fluent"] dialog.ville-window`
- `html[data-ville-theme="fluent"] .ville-popover, html[data-ville-theme="fluent"] .ville-tooltip`
- `html[data-ville-theme="fluent"] .ville-tabview-bar`
- `html[data-ville-theme="fluent"] .ville-tabview-button`
- `html[data-ville-theme="fluent"] .ville-tabview-button::after`
- `html[data-ville-theme="fluent"] .ville-tabview-button[data-active="true"]`
- `html[data-ville-theme="fluent"] .ville-tabview-button[data-active="true"]::after`
- `html[data-ville-theme="fluent"] .ville-toolbar, html[data-ville-theme="fluent"] .ville-datechooser, html[data-ville-theme="fluent"] .ville-colorselector, html[data-ville-theme="fluent"] .ville-splitpane, html[data-ville-theme="fluent"] table.ville-simpletable, html[data-ville-theme="fluent"] ul.ville-simplelist, html[data-ville-theme="fluent"] .ville-table, html[data-ville-theme="fluent"] .ville-list, html[data-ville-theme="fluent"] ul.ville-tree`
- `html[data-ville-theme="fluent"] .ville-table-viewport > table.ville-simpletable`
- `.ville-divider`
- `.ville-divider::before, .ville-divider::after`
- `.ville-title`
- `.ville-text`
- `.ville-anchor`
- `.ville-anchor:hover`
- `.fui-Button, .ville-btn, .fui-Input, .ville-input, dialog.ville-modal, dialog.ville-window`
- `.fui-Button[data-variant="filled"], .ville-btn[data-variant="filled"], .ville-tabview-button[data-active="true"]::after`
