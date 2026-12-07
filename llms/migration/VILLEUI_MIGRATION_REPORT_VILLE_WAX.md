# Ville UI (`@villeui/core`) Migration Readiness Report (`STRAT-QX7-02`)

- **Scanned Directory**: `../ville.Wax/source/class`
- **Total JS Files Scanned**: **21**
- **Already 100% Path B Clean Files**: **7**
- **Files Requiring Migration**: **14**
  - **Tier 1 (1:1 Drop-In Replacement)**: 94 symbol occurrences
  - **Tier 2 (Property / CSS Layout Upgrade)**: 17 symbol occurrences
  - **Tier 3 (Web API Native Upgrade)**: 28 symbol occurrences
  - **Unmapped Legacy Symbols**: 0 symbol occurrences

## File-by-File Migration Plan

### `../ville.Wax/source/class/ville/wax/MBackgroundImage.js`
- **`qx.core.Environment`** $\rightarrow$ **`ville.core.Environment`** (`tier1_drop_in` · `1:1`): Drops legacy IE/Flash/VML/Silverlight checks; adds 21 memoized Baseline 2024–2026 _lazyChecks (webapi.navigation, webapi.popover, webapi.dialog, webapi.wasm, webapi.worker, css.baseSelect, css.anchorPositioning).

### `../ville.Wax/source/class/ville/wax/MBackgroundImg.js`
- **`qx.ui.decoration.MBackgroundImage`** $\rightarrow$ **`Native CSS background-image / mask-image in Layer 2/3 CSS`** (`tier3_web_api_native` · `CSS-Replaced`): Retire JS decoration mixins; use CSS background/mask rules or ville.ui.icon.Default SVG sprites.
- **`qx.ui.decoration.MLinearBackgroundGradient`** $\rightarrow$ **`Native CSS linear-gradient() in Layer 2/3 CSS`** (`tier3_web_api_native` · `CSS-Replaced`): Retire JS gradient decoration mixins; use standard CSS linear-gradient().
- **`qx.core.Environment`** $\rightarrow$ **`ville.core.Environment`** (`tier1_drop_in` · `1:1`): Drops legacy IE/Flash/VML/Silverlight checks; adds 21 memoized Baseline 2024–2026 _lazyChecks (webapi.navigation, webapi.popover, webapi.dialog, webapi.wasm, webapi.worker, css.baseSelect, css.anchorPositioning).

### `../ville.Wax/source/class/ville/wax/MTabView.js`
- **`qx.ui.core.Widget`** $\rightarrow$ **`ville.ui.core.Widget`** (`tier1_drop_in` · `1:1`): Zero JS layout-queue calculation; delegates box geometry to native CSS Flexbox/Grid and Appearance theme utility classes + data-* state attributes.
- **`qx.bom.element.AnimationCss`** $\rightarrow$ **`widget.animate() (W3C Web Animations API) or CSS @starting-style`** (`tier3_web_api_native` · `Web-API-Replaced`): Replace qx.bom.element.AnimationCss with widget.animate() or Layer 1 CSS transitions (mechanics/dialog.css, mechanics/popover.css).
- **`qx.bom.element.Transform`** $\rightarrow$ **`Native CSS transform / translate / scale properties or widget.animate()`** (`tier3_web_api_native` · `CSS-Replaced`): Replace qx.bom.element.Transform.translate/scale with CSS transform rules or WAAPI keyframes.

### `../ville.Wax/source/class/ville/wax/Stack.js`
- **`qx.ui.container.Stack`** $\rightarrow$ **`ville.ui.container.Stack`** (`tier1_drop_in` · `1:1`): Direct 1:1 replacement (ville.ui.container.Stack) with optional View Transitions API cross-fade support.

### `../ville.Wax/source/class/ville/wax/demo/Application.js`
- **`qx.application.Standalone`** $\rightarrow$ **`ville.ui.application.Standalone`** (`tier1_drop_in` · `1:1`): Preserves main() and getRoot(). Eliminates qx.html.Root flush loop in favor of ville.html.Root and 3-Layer CSS bundle.
- **`qx.core.Environment`** $\rightarrow$ **`ville.core.Environment`** (`tier1_drop_in` · `1:1`): Drops legacy IE/Flash/VML/Silverlight checks; adds 21 memoized Baseline 2024–2026 _lazyChecks (webapi.navigation, webapi.popover, webapi.dialog, webapi.wasm, webapi.worker, css.baseSelect, css.anchorPositioning).
- **`qx.ui.core.Widget`** $\rightarrow$ **`ville.ui.core.Widget`** (`tier1_drop_in` · `1:1`): Zero JS layout-queue calculation; delegates box geometry to native CSS Flexbox/Grid and Appearance theme utility classes + data-* state attributes.
- **`qx.ui.tabview.TabView`** $\rightarrow$ **`ville.ui.tabview.TabView`** (`tier1_drop_in` · `1:1`): Supports responsiveVertical mode, View Transitions API tab switching, and hidden='until-found' on inactive Page panels.
- **`qx.ui.core.Blocker`** $\rightarrow$ **`Native #top-layer <dialog>::backdrop (ville.ui.overlay.Modal / Drawer / Sheet)`** (`tier3_web_api_native` · `Web-API-Replaced`): Retire synthetic z-index blocker divs; native HTML5 <dialog>.showModal() and ::backdrop handle modal blocking, inert background trees, and focus trapping in C++.
- **`qx.ui.container.Composite`** $\rightarrow$ **`ville.ui.core.Box`** (`tier2_property_or_layout` · `1:1`): Accepts semantic HTML tag name (new ville.ui.core.Box('section' | 'nav' | 'header' | 'main' | 'aside' | 'div')) or a Ville layout manager (VBox, HBox, Grid, Dock, Grow); ville.ui.container.Composite is also available as a 1:1 alias.
- **`qx.ui.layout.Dock`** $\rightarrow$ **`ville.ui.layout.Dock`** (`tier1_drop_in` · `1:1`): Standards-backed QxLayout manager mapping north/south/west/east/center edges to CSS Grid template areas; for full application shells, consider ville.ui.layout.AppShell.
- **`qx.ui.layout.Canvas`** $\rightarrow$ **`ville.ui.layout.Canvas`** (`tier1_drop_in` · `1:1`): Standards-backed QxLayout manager mapping left/top/right/bottom/edge layout properties to native CSS positioned layout.
- **`qx.ui.container.Stack`** $\rightarrow$ **`ville.ui.container.Stack`** (`tier1_drop_in` · `1:1`): Direct 1:1 replacement (ville.ui.container.Stack) with optional View Transitions API cross-fade support.
- **`qx.ui.layout.HBox`** $\rightarrow$ **`ville.ui.layout.HBox`** (`tier1_drop_in` · `1:1`): Standards-backed QxLayout manager (CSS flex-direction: row); for declarative containers without a separate layout object, use ville.ui.layout.HGroup.
- **`qx.ui.toolbar.ToolBar`** $\rightarrow$ **`ville.ui.toolbar.ToolBar`** (`tier1_drop_in` · `1:1`): Renders semantic <div role='toolbar'> with consolidated MenuBar support.
- **`qx.ui.toolbar.Part`** $\rightarrow$ **`ville.ui.toolbar.Part`** (`tier1_drop_in` · `1:1`): Direct 1:1 toolbar grouping part.
- **`qx.ui.toolbar.Button`** $\rightarrow$ **`ville.ui.toolbar.Button`** (`tier1_drop_in` · `1:1`): Direct 1:1 toolbar button extending AbstractButton.
- **`qx.ui.toolbar.MenuButton`** $\rightarrow$ **`ville.ui.toolbar.MenuButton`** (`tier1_drop_in` · `1:1`): Direct 1:1 toolbar menu trigger wired to #top-layer Popover Menu.
- **`qx.ui.popup.Popup`** $\rightarrow$ **`ville.ui.overlay.Popup`** (`tier1_drop_in` · `1:1`): Consolidated under ville.ui.overlay.Popup; uses #top-layer popover='auto' and CSS Anchor Positioning MPlacement.
- **`qx.ui.layout.VBox`** $\rightarrow$ **`ville.ui.layout.VBox`** (`tier1_drop_in` · `1:1`): Standards-backed QxLayout manager (CSS flex-direction: column); for declarative containers without a separate layout object, use ville.ui.layout.VStack.
- **`qx.ui.menu.Menu`** $\rightarrow$ **`ville.ui.menu.Menu`** (`tier1_drop_in` · `1:1`): Uses W3C Popover API (popover='auto') and CSS Anchor Positioning in #top-layer instead of body-appended absolute divs.
- **`qx.ui.menu.Button`** $\rightarrow$ **`ville.ui.menu.Button`** (`tier1_drop_in` · `1:1`): Direct 1:1 menu item button with zero child-widget icon/shortcut overhead.
- **`qx.ui.container.Scroll`** $\rightarrow$ **`ville.ui.container.Scroll`** (`tier1_drop_in` · `1:1`): Direct 1:1 replacement backed by native CSS overflow: auto instead of synthetic JS scrollbars.
- **`qx.ui.basic.Atom`** $\rightarrow$ **`ville.ui.core.Box`** (`tier2_property_or_layout` · `1:Many`): Compose zero-widget icon via ville.ui.icon.Default.createElement() + ville.ui.basic.Label, or use ville.ui.navigation.NavLink / ville.ui.form.Button.
- **`qx.ui.form.Button`** $\rightarrow$ **`ville.ui.form.Button`** (`tier1_drop_in` · `1:1`): Renders native <button type='button'> with themeable variant ('filled', 'default', 'subtle', 'outline'), size, radius, and loading state.
- **`qx.bom.element.Animation`** $\rightarrow$ **`widget.animate() (W3C Web Animations API) or CSS @starting-style`** (`tier3_web_api_native` · `Web-API-Replaced`): Replace qx.bom.element.Animation.animate/animateReverse with accessible widget.animate(keyframes, options) (auto-respects prefers-reduced-motion) or declarative CSS @starting-style transitions.
- **`qx.ui.core.Spacer`** $\rightarrow$ **`ville.ui.core.Box`** (`tier2_property_or_layout` · `CSS-Replaced`): Replace synthetic Spacer widgets with CSS Flexbox justify ('space-between' / 'flex-end' on HGroup/HBox) or a flex: 1 Box.
- **`qx.bom.element.AnimationCss`** $\rightarrow$ **`widget.animate() (W3C Web Animations API) or CSS @starting-style`** (`tier3_web_api_native` · `Web-API-Replaced`): Replace qx.bom.element.AnimationCss with widget.animate() or Layer 1 CSS transitions (mechanics/dialog.css, mechanics/popover.css).
- **`qx.ui.basic.Label`** $\rightarrow$ **`ville.ui.basic.Label`** (`tier1_drop_in` · `1:1`): For semantic headings and body paragraphs, prefer ville.ui.typography.Title (<h1>-<h6>) and ville.ui.typography.Text (<p>).
- **`qx.ui.decoration.Decorator`** $\rightarrow$ **`3-Layer CSS Bundle & Appearance.js (cssUtilityClass / cssStates)`** (`tier3_web_api_native` · `CSS-Replaced`): Retire Decoration.js and runtime JS Decorator classes; define visual styles in theme Appearance.js + Layer 2 CSS tokens.
- **`qx.ui.form.CheckBox`** $\rightarrow$ **`ville.ui.form.CheckBox`** (`tier1_drop_in` · `1:1`): Renders semantic <label><input type='checkbox'><span>...</span></label>; use ville.ui.form.Switch for toggle switches.
- **`qx.ui.tabview.Page`** $\rightarrow$ **`ville.ui.tabview.Page`** (`tier1_drop_in` · `1:1`): Direct 1:1 replacement.
- **`qx.ui.window.Window`** $\rightarrow$ **`ville.ui.overlay.Modal`** (`tier2_property_or_layout` · `1:Many`): Use ville.ui.overlay.Modal (<dialog>.showModal()), ville.ui.overlay.Drawer / Sheet (for slide-over mobile/desktop drawers), or ville.ui.overlay.Window for floating windows.
- **`qx.ui.form.RadioGroup`** $\rightarrow$ **`ville.ui.form.RadioGroup`** (`tier1_drop_in` · `1:1`): Lightweight selection group controller synchronizing native radio inputs and reactive value/selection bindings without 29.8 KB SingleSelectionManager.
- **`qx.ui.popup.Manager`** $\rightarrow$ **`Native W3C Popover API Light-Dismiss (popover='auto')`** (`tier3_web_api_native` · `Web-API-Replaced`): Remove qx.ui.popup.Manager.getInstance().hideAll() calls; browser #top-layer popover='auto' handles outside-click and Escape light-dismiss natively.
- **`qx.bom.Element`** $\rightarrow$ **`ville.html.Element / Native DOM addEventListener`** (`tier3_web_api_native` · `Web-API-Replaced`): Replace qx.bom.Element.addListener with widget.addListener() or native element.addEventListener().
- **`qx.bom.MediaQuery`** $\rightarrow$ **`window.matchMedia() & CSS @media / @container queries`** (`tier3_web_api_native` · `Web-API-Replaced`): Replace qx.bom.MediaQuery with native window.matchMedia('(max-width: 768px)') or declarative AppShell / Drawer responsive CSS.

### `../ville.Wax/source/class/ville/wax/demo/ApplicationMobile.js`
- **`qx.application.Standalone`** $\rightarrow$ **`ville.ui.application.Standalone`** (`tier1_drop_in` · `1:1`): Preserves main() and getRoot(). Eliminates qx.html.Root flush loop in favor of ville.html.Root and 3-Layer CSS bundle.
- **`qx.core.Environment`** $\rightarrow$ **`ville.core.Environment`** (`tier1_drop_in` · `1:1`): Drops legacy IE/Flash/VML/Silverlight checks; adds 21 memoized Baseline 2024–2026 _lazyChecks (webapi.navigation, webapi.popover, webapi.dialog, webapi.wasm, webapi.worker, css.baseSelect, css.anchorPositioning).
- **`qx.ui.core.Widget`** $\rightarrow$ **`ville.ui.core.Widget`** (`tier1_drop_in` · `1:1`): Zero JS layout-queue calculation; delegates box geometry to native CSS Flexbox/Grid and Appearance theme utility classes + data-* state attributes.
- **`qx.ui.tabview.TabView`** $\rightarrow$ **`ville.ui.tabview.TabView`** (`tier1_drop_in` · `1:1`): Supports responsiveVertical mode, View Transitions API tab switching, and hidden='until-found' on inactive Page panels.
- **`qx.ui.basic.Image`** $\rightarrow$ **`ville.ui.basic.Image`** (`tier1_drop_in` · `1:1`): Renders a native <img loading='lazy' decoding='async'> without qx.io.ImageLoader.
- **`qx.ui.decoration.Decorator`** $\rightarrow$ **`3-Layer CSS Bundle & Appearance.js (cssUtilityClass / cssStates)`** (`tier3_web_api_native` · `CSS-Replaced`): Retire Decoration.js and runtime JS Decorator classes; define visual styles in theme Appearance.js + Layer 2 CSS tokens.
- **`qx.ui.core.scroll.AbstractScrollArea`** $\rightarrow$ **`ville.ui.container.Scroll`** (`tier3_web_api_native` · `CSS-Replaced`): Replaces 2008 2D virtual ScrollBar/ScrollSlider/ScrollPane widget trees with a single native CSS overflow: auto container + scrollend events.
- **`qx.ui.core.MNativeOverflow`** $\rightarrow$ **`Native CSS overflow-x / overflow-y on ville.ui.core.Widget`** (`tier3_web_api_native` · `CSS-Replaced`): All Ville UI containers use native browser overflow by default; no separate MNativeOverflow mixin is required.
- **`qx.ui.core.Blocker`** $\rightarrow$ **`Native #top-layer <dialog>::backdrop (ville.ui.overlay.Modal / Drawer / Sheet)`** (`tier3_web_api_native` · `Web-API-Replaced`): Retire synthetic z-index blocker divs; native HTML5 <dialog>.showModal() and ::backdrop handle modal blocking, inert background trees, and focus trapping in C++.
- **`qx.ui.popup.Popup`** $\rightarrow$ **`ville.ui.overlay.Popup`** (`tier1_drop_in` · `1:1`): Consolidated under ville.ui.overlay.Popup; uses #top-layer popover='auto' and CSS Anchor Positioning MPlacement.
- **`qx.ui.layout.VBox`** $\rightarrow$ **`ville.ui.layout.VBox`** (`tier1_drop_in` · `1:1`): Standards-backed QxLayout manager (CSS flex-direction: column); for declarative containers without a separate layout object, use ville.ui.layout.VStack.
- **`qx.ui.container.Composite`** $\rightarrow$ **`ville.ui.core.Box`** (`tier2_property_or_layout` · `1:1`): Accepts semantic HTML tag name (new ville.ui.core.Box('section' | 'nav' | 'header' | 'main' | 'aside' | 'div')) or a Ville layout manager (VBox, HBox, Grid, Dock, Grow); ville.ui.container.Composite is also available as a 1:1 alias.
- **`qx.ui.layout.Dock`** $\rightarrow$ **`ville.ui.layout.Dock`** (`tier1_drop_in` · `1:1`): Standards-backed QxLayout manager mapping north/south/west/east/center edges to CSS Grid template areas; for full application shells, consider ville.ui.layout.AppShell.
- **`qx.ui.layout.Canvas`** $\rightarrow$ **`ville.ui.layout.Canvas`** (`tier1_drop_in` · `1:1`): Standards-backed QxLayout manager mapping left/top/right/bottom/edge layout properties to native CSS positioned layout.
- **`qx.ui.container.Stack`** $\rightarrow$ **`ville.ui.container.Stack`** (`tier1_drop_in` · `1:1`): Direct 1:1 replacement (ville.ui.container.Stack) with optional View Transitions API cross-fade support.
- **`qx.ui.layout.Grow`** $\rightarrow$ **`ville.ui.layout.Grow`** (`tier1_drop_in` · `1:1`): Standards-backed QxLayout manager (CSS Grid 1fr stretch).
- **`qx.ui.layout.HBox`** $\rightarrow$ **`ville.ui.layout.HBox`** (`tier1_drop_in` · `1:1`): Standards-backed QxLayout manager (CSS flex-direction: row); for declarative containers without a separate layout object, use ville.ui.layout.HGroup.
- **`qx.ui.toolbar.ToolBar`** $\rightarrow$ **`ville.ui.toolbar.ToolBar`** (`tier1_drop_in` · `1:1`): Renders semantic <div role='toolbar'> with consolidated MenuBar support.
- **`qx.ui.toolbar.Part`** $\rightarrow$ **`ville.ui.toolbar.Part`** (`tier1_drop_in` · `1:1`): Direct 1:1 toolbar grouping part.
- **`qx.ui.toolbar.Button`** $\rightarrow$ **`ville.ui.toolbar.Button`** (`tier1_drop_in` · `1:1`): Direct 1:1 toolbar button extending AbstractButton.
- **`qx.ui.basic.Atom`** $\rightarrow$ **`ville.ui.core.Box`** (`tier2_property_or_layout` · `1:Many`): Compose zero-widget icon via ville.ui.icon.Default.createElement() + ville.ui.basic.Label, or use ville.ui.navigation.NavLink / ville.ui.form.Button.
- **`qx.bom.element.Animation`** $\rightarrow$ **`widget.animate() (W3C Web Animations API) or CSS @starting-style`** (`tier3_web_api_native` · `Web-API-Replaced`): Replace qx.bom.element.Animation.animate/animateReverse with accessible widget.animate(keyframes, options) (auto-respects prefers-reduced-motion) or declarative CSS @starting-style transitions.
- **`qx.ui.container.Scroll`** $\rightarrow$ **`ville.ui.container.Scroll`** (`tier1_drop_in` · `1:1`): Direct 1:1 replacement backed by native CSS overflow: auto instead of synthetic JS scrollbars.
- **`qx.ui.form.ToggleButton`** $\rightarrow$ **`ville.ui.form.ToggleButton`** (`tier1_drop_in` · `1:1`): Synchronizes aria-pressed and checked state automatically.
- **`qx.ui.layout.Grid`** $\rightarrow$ **`ville.ui.layout.Grid`** (`tier1_drop_in` · `1:1`): Standards-backed QxLayout manager mapping row/column/rowSpan/colSpan, setColumnFlex, and setRowFlex directly to native CSS Grid.
- **`qx.ui.basic.Label`** $\rightarrow$ **`ville.ui.basic.Label`** (`tier1_drop_in` · `1:1`): For semantic headings and body paragraphs, prefer ville.ui.typography.Title (<h1>-<h6>) and ville.ui.typography.Text (<p>).
- **`qx.ui.form.Button`** $\rightarrow$ **`ville.ui.form.Button`** (`tier1_drop_in` · `1:1`): Renders native <button type='button'> with themeable variant ('filled', 'default', 'subtle', 'outline'), size, radius, and loading state.
- **`qx.bom.element.Transform`** $\rightarrow$ **`Native CSS transform / translate / scale properties or widget.animate()`** (`tier3_web_api_native` · `CSS-Replaced`): Replace qx.bom.element.Transform.translate/scale with CSS transform rules or WAAPI keyframes.
- **`qx.bom.element.AnimationCss`** $\rightarrow$ **`widget.animate() (W3C Web Animations API) or CSS @starting-style`** (`tier3_web_api_native` · `Web-API-Replaced`): Replace qx.bom.element.AnimationCss with widget.animate() or Layer 1 CSS transitions (mechanics/dialog.css, mechanics/popover.css).
- **`qx.ui.form.CheckBox`** $\rightarrow$ **`ville.ui.form.CheckBox`** (`tier1_drop_in` · `1:1`): Renders semantic <label><input type='checkbox'><span>...</span></label>; use ville.ui.form.Switch for toggle switches.
- **`qx.ui.tabview.Page`** $\rightarrow$ **`ville.ui.tabview.Page`** (`tier1_drop_in` · `1:1`): Direct 1:1 replacement.
- **`qx.ui.core.Spacer`** $\rightarrow$ **`ville.ui.core.Box`** (`tier2_property_or_layout` · `CSS-Replaced`): Replace synthetic Spacer widgets with CSS Flexbox justify ('space-between' / 'flex-end' on HGroup/HBox) or a flex: 1 Box.
- **`qx.ui.container.SlideBar`** $\rightarrow$ **`ville.ui.container.SlideBar`** (`tier1_drop_in` · `1:1`): Direct 1:1 replacement using native smooth scrollBy() and scrollend.
- **`qx.ui.window.Window`** $\rightarrow$ **`ville.ui.overlay.Modal`** (`tier2_property_or_layout` · `1:Many`): Use ville.ui.overlay.Modal (<dialog>.showModal()), ville.ui.overlay.Drawer / Sheet (for slide-over mobile/desktop drawers), or ville.ui.overlay.Window for floating windows.
- **`qx.ui.form.RadioGroup`** $\rightarrow$ **`ville.ui.form.RadioGroup`** (`tier1_drop_in` · `1:1`): Lightweight selection group controller synchronizing native radio inputs and reactive value/selection bindings without 29.8 KB SingleSelectionManager.

### `../ville.Wax/source/class/ville/wax/demo/ApplicationOld.js`
- **`qx.application.Standalone`** $\rightarrow$ **`ville.ui.application.Standalone`** (`tier1_drop_in` · `1:1`): Preserves main() and getRoot(). Eliminates qx.html.Root flush loop in favor of ville.html.Root and 3-Layer CSS bundle.
- **`qx.core.Environment`** $\rightarrow$ **`ville.core.Environment`** (`tier1_drop_in` · `1:1`): Drops legacy IE/Flash/VML/Silverlight checks; adds 21 memoized Baseline 2024–2026 _lazyChecks (webapi.navigation, webapi.popover, webapi.dialog, webapi.wasm, webapi.worker, css.baseSelect, css.anchorPositioning).
- **`qx.ui.core.Widget`** $\rightarrow$ **`ville.ui.core.Widget`** (`tier1_drop_in` · `1:1`): Zero JS layout-queue calculation; delegates box geometry to native CSS Flexbox/Grid and Appearance theme utility classes + data-* state attributes.
- **`qx.ui.tabview.TabView`** $\rightarrow$ **`ville.ui.tabview.TabView`** (`tier1_drop_in` · `1:1`): Supports responsiveVertical mode, View Transitions API tab switching, and hidden='until-found' on inactive Page panels.
- **`qx.ui.core.Blocker`** $\rightarrow$ **`Native #top-layer <dialog>::backdrop (ville.ui.overlay.Modal / Drawer / Sheet)`** (`tier3_web_api_native` · `Web-API-Replaced`): Retire synthetic z-index blocker divs; native HTML5 <dialog>.showModal() and ::backdrop handle modal blocking, inert background trees, and focus trapping in C++.
- **`qx.ui.container.Composite`** $\rightarrow$ **`ville.ui.core.Box`** (`tier2_property_or_layout` · `1:1`): Accepts semantic HTML tag name (new ville.ui.core.Box('section' | 'nav' | 'header' | 'main' | 'aside' | 'div')) or a Ville layout manager (VBox, HBox, Grid, Dock, Grow); ville.ui.container.Composite is also available as a 1:1 alias.
- **`qx.ui.layout.Dock`** $\rightarrow$ **`ville.ui.layout.Dock`** (`tier1_drop_in` · `1:1`): Standards-backed QxLayout manager mapping north/south/west/east/center edges to CSS Grid template areas; for full application shells, consider ville.ui.layout.AppShell.
- **`qx.ui.layout.Canvas`** $\rightarrow$ **`ville.ui.layout.Canvas`** (`tier1_drop_in` · `1:1`): Standards-backed QxLayout manager mapping left/top/right/bottom/edge layout properties to native CSS positioned layout.
- **`qx.ui.layout.VBox`** $\rightarrow$ **`ville.ui.layout.VBox`** (`tier1_drop_in` · `1:1`): Standards-backed QxLayout manager (CSS flex-direction: column); for declarative containers without a separate layout object, use ville.ui.layout.VStack.
- **`qx.ui.container.Stack`** $\rightarrow$ **`ville.ui.container.Stack`** (`tier1_drop_in` · `1:1`): Direct 1:1 replacement (ville.ui.container.Stack) with optional View Transitions API cross-fade support.
- **`qx.ui.layout.HBox`** $\rightarrow$ **`ville.ui.layout.HBox`** (`tier1_drop_in` · `1:1`): Standards-backed QxLayout manager (CSS flex-direction: row); for declarative containers without a separate layout object, use ville.ui.layout.HGroup.
- **`qx.ui.container.Scroll`** $\rightarrow$ **`ville.ui.container.Scroll`** (`tier1_drop_in` · `1:1`): Direct 1:1 replacement backed by native CSS overflow: auto instead of synthetic JS scrollbars.
- **`qx.ui.toolbar.ToolBar`** $\rightarrow$ **`ville.ui.toolbar.ToolBar`** (`tier1_drop_in` · `1:1`): Renders semantic <div role='toolbar'> with consolidated MenuBar support.
- **`qx.ui.toolbar.Part`** $\rightarrow$ **`ville.ui.toolbar.Part`** (`tier1_drop_in` · `1:1`): Direct 1:1 toolbar grouping part.
- **`qx.ui.toolbar.Button`** $\rightarrow$ **`ville.ui.toolbar.Button`** (`tier1_drop_in` · `1:1`): Direct 1:1 toolbar button extending AbstractButton.
- **`qx.ui.toolbar.MenuButton`** $\rightarrow$ **`ville.ui.toolbar.MenuButton`** (`tier1_drop_in` · `1:1`): Direct 1:1 toolbar menu trigger wired to #top-layer Popover Menu.
- **`qx.ui.popup.Popup`** $\rightarrow$ **`ville.ui.overlay.Popup`** (`tier1_drop_in` · `1:1`): Consolidated under ville.ui.overlay.Popup; uses #top-layer popover='auto' and CSS Anchor Positioning MPlacement.
- **`qx.ui.menu.Menu`** $\rightarrow$ **`ville.ui.menu.Menu`** (`tier1_drop_in` · `1:1`): Uses W3C Popover API (popover='auto') and CSS Anchor Positioning in #top-layer instead of body-appended absolute divs.
- **`qx.ui.menu.Button`** $\rightarrow$ **`ville.ui.menu.Button`** (`tier1_drop_in` · `1:1`): Direct 1:1 menu item button with zero child-widget icon/shortcut overhead.
- **`qx.ui.basic.Atom`** $\rightarrow$ **`ville.ui.core.Box`** (`tier2_property_or_layout` · `1:Many`): Compose zero-widget icon via ville.ui.icon.Default.createElement() + ville.ui.basic.Label, or use ville.ui.navigation.NavLink / ville.ui.form.Button.
- **`qx.ui.form.Button`** $\rightarrow$ **`ville.ui.form.Button`** (`tier1_drop_in` · `1:1`): Renders native <button type='button'> with themeable variant ('filled', 'default', 'subtle', 'outline'), size, radius, and loading state.
- **`qx.ui.core.Spacer`** $\rightarrow$ **`ville.ui.core.Box`** (`tier2_property_or_layout` · `CSS-Replaced`): Replace synthetic Spacer widgets with CSS Flexbox justify ('space-between' / 'flex-end' on HGroup/HBox) or a flex: 1 Box.
- **`qx.bom.element.Animation`** $\rightarrow$ **`widget.animate() (W3C Web Animations API) or CSS @starting-style`** (`tier3_web_api_native` · `Web-API-Replaced`): Replace qx.bom.element.Animation.animate/animateReverse with accessible widget.animate(keyframes, options) (auto-respects prefers-reduced-motion) or declarative CSS @starting-style transitions.
- **`qx.bom.element.AnimationCss`** $\rightarrow$ **`widget.animate() (W3C Web Animations API) or CSS @starting-style`** (`tier3_web_api_native` · `Web-API-Replaced`): Replace qx.bom.element.AnimationCss with widget.animate() or Layer 1 CSS transitions (mechanics/dialog.css, mechanics/popover.css).
- **`qx.ui.basic.Label`** $\rightarrow$ **`ville.ui.basic.Label`** (`tier1_drop_in` · `1:1`): For semantic headings and body paragraphs, prefer ville.ui.typography.Title (<h1>-<h6>) and ville.ui.typography.Text (<p>).
- **`qx.ui.decoration.Decorator`** $\rightarrow$ **`3-Layer CSS Bundle & Appearance.js (cssUtilityClass / cssStates)`** (`tier3_web_api_native` · `CSS-Replaced`): Retire Decoration.js and runtime JS Decorator classes; define visual styles in theme Appearance.js + Layer 2 CSS tokens.
- **`qx.ui.form.CheckBox`** $\rightarrow$ **`ville.ui.form.CheckBox`** (`tier1_drop_in` · `1:1`): Renders semantic <label><input type='checkbox'><span>...</span></label>; use ville.ui.form.Switch for toggle switches.
- **`qx.ui.form.PasswordField`** $\rightarrow$ **`ville.ui.form.PasswordField`** (`tier1_drop_in` · `1:1`): Renders native <input type='password'> with optional visibility toggle.
- **`qx.ui.tabview.Page`** $\rightarrow$ **`ville.ui.tabview.Page`** (`tier1_drop_in` · `1:1`): Direct 1:1 replacement.
- **`qx.ui.window.Window`** $\rightarrow$ **`ville.ui.overlay.Modal`** (`tier2_property_or_layout` · `1:Many`): Use ville.ui.overlay.Modal (<dialog>.showModal()), ville.ui.overlay.Drawer / Sheet (for slide-over mobile/desktop drawers), or ville.ui.overlay.Window for floating windows.
- **`qx.ui.form.RadioGroup`** $\rightarrow$ **`ville.ui.form.RadioGroup`** (`tier1_drop_in` · `1:1`): Lightweight selection group controller synchronizing native radio inputs and reactive value/selection bindings without 29.8 KB SingleSelectionManager.
- **`qx.ui.form.TextField`** $\rightarrow$ **`ville.ui.form.TextField`** (`tier1_drop_in` · `1:1`): Renders native <input type='text'> participating in <form> FormData and HTML5 Constraint Validation.
- **`qx.ui.popup.Manager`** $\rightarrow$ **`Native W3C Popover API Light-Dismiss (popover='auto')`** (`tier3_web_api_native` · `Web-API-Replaced`): Remove qx.ui.popup.Manager.getInstance().hideAll() calls; browser #top-layer popover='auto' handles outside-click and Escape light-dismiss natively.
- **`qx.bom.Element`** $\rightarrow$ **`ville.html.Element / Native DOM addEventListener`** (`tier3_web_api_native` · `Web-API-Replaced`): Replace qx.bom.Element.addListener with widget.addListener() or native element.addEventListener().
- **`qx.bom.MediaQuery`** $\rightarrow$ **`window.matchMedia() & CSS @media / @container queries`** (`tier3_web_api_native` · `Web-API-Replaced`): Replace qx.bom.MediaQuery with native window.matchMedia('(max-width: 768px)') or declarative AppShell / Drawer responsive CSS.

### `../ville.Wax/source/class/ville/wax/demo/Composite.js`
- **`qx.ui.container.Composite`** $\rightarrow$ **`ville.ui.core.Box`** (`tier2_property_or_layout` · `1:1`): Accepts semantic HTML tag name (new ville.ui.core.Box('section' | 'nav' | 'header' | 'main' | 'aside' | 'div')) or a Ville layout manager (VBox, HBox, Grid, Dock, Grow); ville.ui.container.Composite is also available as a 1:1 alias.
- **`qx.ui.core.MBlocker`** $\rightarrow$ **`Native HTMLinert attribute & <dialog>::backdrop`** (`tier3_web_api_native` · `Web-API-Replaced`): Use native element inert property or ville.ui.overlay.Modal / Overlay instead of MBlocker.
- **`qx.ui.layout.Abstract`** $\rightarrow$ **`ville.ui.layout.Abstract`** (`tier1_drop_in` · `1:1`): Preserves custom renderLayout(availWidth, availHeight) subclasses, driven by a shared browser ResizeObserver instead of qx.ui.core.queue.Layout.

### `../ville.Wax/source/class/ville/wax/demo/MenuButton.js`
- **`qx.ui.form.RadioButton`** $\rightarrow$ **`ville.ui.form.RadioButton`** (`tier1_drop_in` · `1:1`): Pair with ville.ui.form.RadioGroup or ville.ui.form.RadioButtonGroup.
- **`qx.ui.form.IRadioItem`** $\rightarrow$ **`ville.ui.form.IRadioItem`** (`tier1_drop_in` · `1:1`): Direct 1:1 radio item interface.
- **`qx.ui.basic.Label`** $\rightarrow$ **`ville.ui.basic.Label`** (`tier1_drop_in` · `1:1`): For semantic headings and body paragraphs, prefer ville.ui.typography.Title (<h1>-<h6>) and ville.ui.typography.Text (<p>).
- **`qx.ui.core.Spacer`** $\rightarrow$ **`ville.ui.core.Box`** (`tier2_property_or_layout` · `CSS-Replaced`): Replace synthetic Spacer widgets with CSS Flexbox justify ('space-between' / 'flex-end' on HGroup/HBox) or a flex: 1 Box.

### `../ville.Wax/source/class/ville/wax/indicator/DonutBoolean.js`
- **`qx.ui.core.Widget`** $\rightarrow$ **`ville.ui.core.Widget`** (`tier1_drop_in` · `1:1`): Zero JS layout-queue calculation; delegates box geometry to native CSS Flexbox/Grid and Appearance theme utility classes + data-* state attributes.
- **`qx.ui.basic.Label`** $\rightarrow$ **`ville.ui.basic.Label`** (`tier1_drop_in` · `1:1`): For semantic headings and body paragraphs, prefer ville.ui.typography.Title (<h1>-<h6>) and ville.ui.typography.Text (<p>).
- **`qx.ui.container.Composite`** $\rightarrow$ **`ville.ui.core.Box`** (`tier2_property_or_layout` · `1:1`): Accepts semantic HTML tag name (new ville.ui.core.Box('section' | 'nav' | 'header' | 'main' | 'aside' | 'div')) or a Ville layout manager (VBox, HBox, Grid, Dock, Grow); ville.ui.container.Composite is also available as a 1:1 alias.
- **`qx.ui.layout.HBox`** $\rightarrow$ **`ville.ui.layout.HBox`** (`tier1_drop_in` · `1:1`): Standards-backed QxLayout manager (CSS flex-direction: row); for declarative containers without a separate layout object, use ville.ui.layout.HGroup.
- **`qx.ui.layout.Canvas`** $\rightarrow$ **`ville.ui.layout.Canvas`** (`tier1_drop_in` · `1:1`): Standards-backed QxLayout manager mapping left/top/right/bottom/edge layout properties to native CSS positioned layout.
- **`qx.ui.layout.VBox`** $\rightarrow$ **`ville.ui.layout.VBox`** (`tier1_drop_in` · `1:1`): Standards-backed QxLayout manager (CSS flex-direction: column); for declarative containers without a separate layout object, use ville.ui.layout.VStack.
- **`qx.ui.core.Spacer`** $\rightarrow$ **`ville.ui.core.Box`** (`tier2_property_or_layout` · `CSS-Replaced`): Replace synthetic Spacer widgets with CSS Flexbox justify ('space-between' / 'flex-end' on HGroup/HBox) or a flex: 1 Box.

### `../ville.Wax/source/class/ville/wax/scroll/AbstractScrollArea.js`
- **`qx.ui.core.Widget`** $\rightarrow$ **`ville.ui.core.Widget`** (`tier1_drop_in` · `1:1`): Zero JS layout-queue calculation; delegates box geometry to native CSS Flexbox/Grid and Appearance theme utility classes + data-* state attributes.
- **`qx.core.Environment`** $\rightarrow$ **`ville.core.Environment`** (`tier1_drop_in` · `1:1`): Drops legacy IE/Flash/VML/Silverlight checks; adds 21 memoized Baseline 2024–2026 _lazyChecks (webapi.navigation, webapi.popover, webapi.dialog, webapi.wasm, webapi.worker, css.baseSelect, css.anchorPositioning).
- **`qx.ui.layout.Canvas`** $\rightarrow$ **`ville.ui.layout.Canvas`** (`tier1_drop_in` · `1:1`): Standards-backed QxLayout manager mapping left/top/right/bottom/edge layout properties to native CSS positioned layout.
- **`qx.ui.layout.Grid`** $\rightarrow$ **`ville.ui.layout.Grid`** (`tier1_drop_in` · `1:1`): Standards-backed QxLayout manager mapping row/column/rowSpan/colSpan, setColumnFlex, and setRowFlex directly to native CSS Grid.
- **`qx.ui.core.scroll.ScrollPane`** $\rightarrow$ **`ville.ui.container.Scroll`** (`tier3_web_api_native` · `CSS-Replaced`): Eliminates synthetic ScrollPane geometry clip math in favor of native browser scrolling and overscroll-behavior.

### `../ville.Wax/source/class/ville/wax/scroll/Scroll.js`
- **`qx.ui.container.Scroll`** $\rightarrow$ **`ville.ui.container.Scroll`** (`tier1_drop_in` · `1:1`): Direct 1:1 replacement backed by native CSS overflow: auto instead of synthetic JS scrollbars.
- **`qx.ui.core.Widget`** $\rightarrow$ **`ville.ui.core.Widget`** (`tier1_drop_in` · `1:1`): Zero JS layout-queue calculation; delegates box geometry to native CSS Flexbox/Grid and Appearance theme utility classes + data-* state attributes.
- **`qx.ui.core.MContentPadding`** $\rightarrow$ **`ville.ui.core.MContentPadding`** (`tier1_drop_in` · `1:1`): Preserved 1:1 mixin forwarding contentPadding to the inner pane subcontrol via CSS padding tokens.
- **`qx.ui.core.LayoutItem`** $\rightarrow$ **`ville.ui.core.Widget`** (`tier1_drop_in` · `1:1`): Merged directly into ville.ui.core.Widget with CSS-backed width/height/min*/max*/alignX/alignY, setLayoutProperties(), setUserBounds(), and getBounds().

### `../ville.Wax/source/class/ville/wax/scroll/ScrollPane.js`
- **`qx.ui.core.Widget`** $\rightarrow$ **`ville.ui.core.Widget`** (`tier1_drop_in` · `1:1`): Zero JS layout-queue calculation; delegates box geometry to native CSS Flexbox/Grid and Appearance theme utility classes + data-* state attributes.
- **`qx.ui.core.MNativeOverflow`** $\rightarrow$ **`Native CSS overflow-x / overflow-y on ville.ui.core.Widget`** (`tier3_web_api_native` · `CSS-Replaced`): All Ville UI containers use native browser overflow by default; no separate MNativeOverflow mixin is required.
- **`qx.ui.layout.Grow`** $\rightarrow$ **`ville.ui.layout.Grow`** (`tier1_drop_in` · `1:1`): Standards-backed QxLayout manager (CSS Grid 1fr stretch).

### `../ville.Wax/source/class/ville/wax/theme/Appearance.js`
- **`qx.ui.mobile.basic.Image`** $\rightarrow$ **`ville.ui.basic.Image`** (`tier2_property_or_layout` · `1:1`): Retires qx.ui.mobile.*; use unified responsive ville.ui.basic.Image or inline SVG icons via ville.ui.icon.Default.
- **`qx.ui.basic.Image`** $\rightarrow$ **`ville.ui.basic.Image`** (`tier1_drop_in` · `1:1`): Renders a native <img loading='lazy' decoding='async'> without qx.io.ImageLoader.
