# Mantine v8/v9 ('mantine' Theme) — Ville UI 1.0 Theme Parity & LLM Specification

- **Ville UI Theme Key**: `"mantine"`
- **Appearance Class**: `ville.cssuc.theme.mantine.Appearance` (75 appearance entries)
- **CSS Slice Map**: `source/resource/ville/mantine-map.json`
- **Layer 2 Token Sheet**: `source/resource/ville/css/vendors/mantine/tokens.css`
- **Layer 2 Component Sheet**: `source/resource/ville/css/vendors/mantine/components.css`
- **Emitted CSS Bundle**: `compiled/source/resource/villeuiapp/css/bundle.mantine.min.css`
- **MCP / Reference Channel**: `@mantine/mcp-server@latest (stdio)`
- **Installed Local NPM Package**: `@mantine/core@9.7.3`

## 1. Ville UI Appearance Selector -> Vendor Class Mapping (`ville.cssuc.theme.mantine.Appearance`)

| Ville UI Appearance Selector | Vendor CSS Class / Utility Mapping |
| :--- | :--- |
| `appshell` | `m_89ab340 mantine-AppShell-root ville-mantineapp-Application` |
| `appshell-header` | `m_3b16f56b mantine-AppShell-header right-scroll-bar-position` |
| `appshell-header-inner` | `(state/dynamic)` |
| `appshell-logo-text` | `(state/dynamic)` |
| `appshell-main` | `m_8983817 mantine-AppShell-main` |
| `overlay` | `m_9814e45f${qx.core.Environment.get(` |
| `affix` | `m_7f854edf${qx.core.Environment.get(` |
| `floatingindicator` | `m_f9a45e7b m_96b553a6${qx.core.Environment.get(` |
| `divider` | `m_3eebeb36 mantine-Divider-root` |
| `divider/label` | `m_9e365f20 mantine-Divider-label` |
| `paper` | `m_1b7284a3${qx.core.Environment.get(` |
| `hgroup` | `m_4081bf90${qx.core.Environment.get(` |
| `vstack` | `m_6d731127${qx.core.Environment.get(` |
| `layout-center` | `m_4451eb3a${qx.core.Environment.get(` |
| `layout-container` | `m_7485cace${qx.core.Environment.get(` |
| `simplegrid` | `m_2415a157${qx.core.Environment.get(` |
| `typography-title` | `m_8a5d1357${qx.core.Environment.get(` |
| `typography-text` | `m_b6d8b162 mantine-Text-root` |
| `anchor` | `(state/dynamic)` |
| `fieldset` | `m_e9408a47${qx.core.Environment.get(` |
| `fieldset/legend` | `m_90794832${qx.core.Environment.get(` |
| `form` | `m_8fdc1311 mantine-InputWrapper-label mantine-TextInput-label` |
| `layout-flex` | `m_8bffd616${qx.core.Environment.get(` |
| `widget` | `m_9e117634${qx.core.Environment.get(` |
| `atom` | `(state/dynamic)` |
| `iframe` | `m_38a85659${qx.core.Environment.get(` |
| `menu-slidebar-button` | `mantine-focus-auto m_99ac2aa1 mantine-Menu-item m_87cf2631 mantine-UnstyledButton-root` |
| `menu-button` | `(state/dynamic)` |
| `menu-button/shortcut` | `m_599a2148 mantine-Menu-itemSection ville-menu-item-shortcut` |
| `menu-button/arrow` | `m_599a2148 mantine-Menu-itemSection ville-menu-item-arrow` |
| `menu-separator` | `m_efdf90cb mantine-Menu-divider` |
| `menu-button/label` | `m_5476e0d3 mantine-Menu-itemLabel` |
| `menubar` | `m_8fb7ebe7${qx.core.Environment.get(` |
| `radiobutton/icon` | `m_bf2d988c mantine-Checkbox-root m_5f75b09e mantine-Checkbox-root` |
| `checkbox/icon` | `m_8ee546b8${qx.core.Environment.get(` |
| `spinner` | `mantine-focus-auto m_77c9d27d mantine-Button-root m_87cf2631 mantine-UnstyledButton-root` |
| `button-frame` | `(state/dynamic)` |
| `button` | `(state/dynamic)` |
| `toggle-button` | `mantine-focus-auto m_ba2e839b${qx.core.Environment.get(` |
| `menubutton` | `(state/dynamic)` |
| `splitbutton` | `(state/dynamic)` |
| `toggle-actionicon` | `(state/dynamic)` |
| `burger` | `ville-burger` |
| `navlink` | `ville-navlink` |
| `checkbox` | `ville-checkbox` |
| `switch` | `ville-switch` |
| `radiobutton` | `ville-radiobutton` |
| `radiobuttongroup` | `ville-tooltip` |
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
| `tabview-page/button` | `(state/dynamic)` |
| `toolbar` | `ville-toolbar` |
| `splitpane` | `ville-splitpane` |
| `splitpane/splitter` | `ville-splitpane-splitter${states.horizontal ?` |
| `nativeselect` | `m_8fb7ebe7${qx.core.Environment.get(` |
| `simplelist` | `ville-simplelist` |
| `simpletable` | `m_b23fa0ef${qx.core.Environment.get(` |
| `table` | `ville-table` |
| `table/scroll-viewport` | `ville-table-viewport` |
| `table/statusbar` | `ville-table-statusbar` |
| `list` | `ville-list ville-dataview-list` |
| `tree` | `m_f698e191${qx.core.Environment.get(` |

## 2. Layer 2 Design Tokens (`vendors/mantine/tokens.css`)

*(Uses global or inline tokens)*

## 3. Layer 2 Component Selectors (`vendors/mantine/components.css`)

*(Uses Layer 1 + utility mappings)*

## 4. Local Node Modules Inventory

### Installed `@mantine/core` v9.7.3 Components (119 components in `node_modules/@mantine/core/esm/components/`)
- `Accordion` (`.mantine-Accordion-root`)
- `ActionBar` (`.mantine-ActionBar-root`)
- `ActionIcon` (`.mantine-ActionIcon-root`)
- `Affix` (`.mantine-Affix-root`)
- `Alert` (`.mantine-Alert-root`)
- `Anchor` (`.mantine-Anchor-root`)
- `AngleSlider` (`.mantine-AngleSlider-root`)
- `AppShell` (`.mantine-AppShell-root`)
- `AspectRatio` (`.mantine-AspectRatio-root`)
- `Autocomplete` (`.mantine-Autocomplete-root`)
- `Avatar` (`.mantine-Avatar-root`)
- `BackgroundImage` (`.mantine-BackgroundImage-root`)
- `Badge` (`.mantine-Badge-root`)
- `Blockquote` (`.mantine-Blockquote-root`)
- `Breadcrumbs` (`.mantine-Breadcrumbs-root`)
- `Burger` (`.mantine-Burger-root`)
- `Button` (`.mantine-Button-root`)
- `Card` (`.mantine-Card-root`)
- `Cascader` (`.mantine-Cascader-root`)
- `Center` (`.mantine-Center-root`)
- `Checkbox` (`.mantine-Checkbox-root`)
- `Chip` (`.mantine-Chip-root`)
- `CloseButton` (`.mantine-CloseButton-root`)
- `Code` (`.mantine-Code-root`)
- `Collapse` (`.mantine-Collapse-root`)
- `ColorInput` (`.mantine-ColorInput-root`)
- `ColorPicker` (`.mantine-ColorPicker-root`)
- `ColorSwatch` (`.mantine-ColorSwatch-root`)
- `Combobox` (`.mantine-Combobox-root`)
- `ComboboxPopover` (`.mantine-ComboboxPopover-root`)
- `Container` (`.mantine-Container-root`)
- `CopyButton` (`.mantine-CopyButton-root`)
- `DataList` (`.mantine-DataList-root`)
- `Dialog` (`.mantine-Dialog-root`)
- `Divider` (`.mantine-Divider-root`)
- `Drawer` (`.mantine-Drawer-root`)
- `EmptyState` (`.mantine-EmptyState-root`)
- `Fieldset` (`.mantine-Fieldset-root`)
- `FileButton` (`.mantine-FileButton-root`)
- `FileInput` (`.mantine-FileInput-root`)
- `Flex` (`.mantine-Flex-root`)
- `FloatingIndicator` (`.mantine-FloatingIndicator-root`)
- `FloatingWindow` (`.mantine-FloatingWindow-root`)
- `FocusTrap` (`.mantine-FocusTrap-root`)
- `Grid` (`.mantine-Grid-root`)
- `Group` (`.mantine-Group-root`)
- `Highlight` (`.mantine-Highlight-root`)
- `HoverCard` (`.mantine-HoverCard-root`)
- `Image` (`.mantine-Image-root`)
- `Indicator` (`.mantine-Indicator-root`)
- `Input` (`.mantine-Input-root`)
- `InputBase` (`.mantine-InputBase-root`)
- `JsonInput` (`.mantine-JsonInput-root`)
- `Kbd` (`.mantine-Kbd-root`)
- `List` (`.mantine-List-root`)
- `Loader` (`.mantine-Loader-root`)
- `LoadingOverlay` (`.mantine-LoadingOverlay-root`)
- `Mark` (`.mantine-Mark-root`)
- `Marquee` (`.mantine-Marquee-root`)
- `MaskInput` (`.mantine-MaskInput-root`)
- `Menu` (`.mantine-Menu-root`)
- `Menubar` (`.mantine-Menubar-root`)
- `Modal` (`.mantine-Modal-root`)
- `ModalBase` (`.mantine-ModalBase-root`)
- `MultiSelect` (`.mantine-MultiSelect-root`)
- `NativeSelect` (`.mantine-NativeSelect-root`)
- `NavLink` (`.mantine-NavLink-root`)
- `Notification` (`.mantine-Notification-root`)
- `NumberFormatter` (`.mantine-NumberFormatter-root`)
- `NumberInput` (`.mantine-NumberInput-root`)
- `OverflowList` (`.mantine-OverflowList-root`)
- `Overlay` (`.mantine-Overlay-root`)
- `Pagination` (`.mantine-Pagination-root`)
- `Paper` (`.mantine-Paper-root`)
- `PasswordInput` (`.mantine-PasswordInput-root`)
- `Pill` (`.mantine-Pill-root`)
- `PillsInput` (`.mantine-PillsInput-root`)
- `PinInput` (`.mantine-PinInput-root`)
- `Popover` (`.mantine-Popover-root`)
- `Portal` (`.mantine-Portal-root`)
- `Progress` (`.mantine-Progress-root`)
- `Radio` (`.mantine-Radio-root`)
- `Rating` (`.mantine-Rating-root`)
- `RingProgress` (`.mantine-RingProgress-root`)
- `RollingNumber` (`.mantine-RollingNumber-root`)
- `ScrollArea` (`.mantine-ScrollArea-root`)
- `Scroller` (`.mantine-Scroller-root`)
- `SegmentedControl` (`.mantine-SegmentedControl-root`)
- `Select` (`.mantine-Select-root`)
- `SemiCircleProgress` (`.mantine-SemiCircleProgress-root`)
- `SimpleGrid` (`.mantine-SimpleGrid-root`)
- `Skeleton` (`.mantine-Skeleton-root`)
- `Slider` (`.mantine-Slider-root`)
- `Space` (`.mantine-Space-root`)
- `Splitter` (`.mantine-Splitter-root`)
- `Spoiler` (`.mantine-Spoiler-root`)
- `Stack` (`.mantine-Stack-root`)
- `Stepper` (`.mantine-Stepper-root`)
- `Switch` (`.mantine-Switch-root`)
- `Table` (`.mantine-Table-root`)
- `TableOfContents` (`.mantine-TableOfContents-root`)
- `Tabs` (`.mantine-Tabs-root`)
- `TagsInput` (`.mantine-TagsInput-root`)
- `Text` (`.mantine-Text-root`)
- `TextInput` (`.mantine-TextInput-root`)
- `Textarea` (`.mantine-Textarea-root`)
- `ThemeIcon` (`.mantine-ThemeIcon-root`)
- `Timeline` (`.mantine-Timeline-root`)
- `Title` (`.mantine-Title-root`)
- `Toggle` (`.mantine-Toggle-root`)
- `Toolbar` (`.mantine-Toolbar-root`)
- `Tooltip` (`.mantine-Tooltip-root`)
- `Tour` (`.mantine-Tour-root`)
- `Transition` (`.mantine-Transition-root`)
- `Tree` (`.mantine-Tree-root`)
- `TreeSelect` (`.mantine-TreeSelect-root`)
- `Typography` (`.mantine-Typography-root`)
- `UnstyledButton` (`.mantine-UnstyledButton-root`)
- `VisuallyHidden` (`.mantine-VisuallyHidden-root`)