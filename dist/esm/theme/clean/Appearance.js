import { ville, qx } from "../../kernel.js";
import __dep_0 from "../ville/Appearance.js";

export const Appearance = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0);
  if (!globalThis.ville?.theme?.clean?.Appearance) {
/**
 * ville.Clean Complete 65-Widget Appearance Theme (`ville.theme.clean.Appearance`).
 *
 * Semantic UI-inspired appearance mapping across Ville UI's complete widget catalog
 * and 4-Tier states (`disabled`, `loading`, `invalid`, `checked`, `active`, `opened`,
 * `expanded`, `variant-*`, `size-*`, `radius-*`, `gap-*`, `justify-*`, `align-*`).
 * Emits Semantic UI-flavored `.ui-*` slot classes alongside `.ville-*` semantic hooks
 * backed by `source/resource/ville/css/vendors/clean/{tokens,components}.css` across
 * all three variants (`Clean - Default`, `Clean - Raised`, `Clean - Classic`) in
 * both Light and Dark modes.
 */
ville.Theme.define("ville.theme.clean.Appearance", {
  extend: ville.theme.ville.Appearance,

  appearances: {
    widget: {},
    root: {},
    label: {},
    form: {},
    "form-renderer-label": "label",

    /* --- AppShell & Layout Slots --- */
    appshell: {
      style() {
        return {
          cssUtilityClass: "ui-AppShell ville-appshell"
        };
      }
    },
    "appshell-header": {
      style() {
        return {
          cssUtilityClass: "ui-TopMenu ville-appshell-header"
        };
      }
    },
    "appshell-header-inner": {
      include: "hgroup",
      style() {
        return {
          cssStates: {
            "set-styles": {
              "padding-inline": "1.25rem",
              height: "100%"
            }
          }
        };
      }
    },
    "appshell-logo-text": {
      style() {
        return {
          cssUtilityClass: "ui-Header",
          cssStates: {
            "set-styles": {
              "font-family": "var(--clean-font-sans)",
              "font-weight": "700",
              "font-size": "1.125rem",
              "letter-spacing": "-0.01em"
            }
          }
        };
      }
    },
    "appshell-navbar": {
      style() {
        return {
          cssUtilityClass: "ui-VerticalMenu ville-appshell-navbar"
        };
      }
    },
    "appshell-aside": {
      style() {
        return {
          cssUtilityClass: "ui-Rail ville-appshell-aside"
        };
      }
    },
    "appshell-footer": {
      style() {
        return {
          cssUtilityClass: "ui-FooterSegment ville-appshell-footer"
        };
      }
    },
    "appshell-main": {
      style() {
        return {
          cssUtilityClass: "ui-ContainerMain ville-appshell-main"
        };
      }
    },

    /* --- Declarative Layout Containers --- */
    hgroup: {
      style(states) {
        const setStyles = {};
        for (const justify of ["center", "flex-start", "flex-end", "space-between", "space-around"]) {
          if (states["justify-" + justify]) {
            setStyles["--group-justify"] = justify;
            break;
          }
        }
        for (const align of ["stretch", "center", "flex-start", "flex-end", "baseline"]) {
          if (states["align-" + align]) {
            setStyles["--group-align"] = align;
            break;
          }
        }
        for (const gap of ["xs", "sm", "md", "lg", "xl"]) {
          if (states["gap-" + gap]) {
            setStyles["--group-gap"] = `var(--ville-spacing-${gap})`;
            break;
          }
        }
        return {
          cssUtilityClass: "ui-HGroup ville-hgroup",
          cssStates: {
            "set-styles": setStyles
          }
        };
      }
    },

    vstack: {
      style(states) {
        const setStyles = {};
        for (const align of ["stretch", "center", "flex-start", "flex-end"]) {
          if (states["align-" + align]) {
            setStyles["--stack-align"] = align;
            break;
          }
        }
        for (const justify of ["center", "flex-start", "flex-end", "space-between", "space-around"]) {
          if (states["justify-" + justify]) {
            setStyles["--stack-justify"] = justify;
            break;
          }
        }
        for (const gap of ["xs", "sm", "md", "lg", "xl"]) {
          if (states["gap-" + gap]) {
            setStyles["--stack-gap"] = `var(--ville-spacing-${gap})`;
            break;
          }
        }
        return {
          cssUtilityClass: "ui-VStack ville-vstack",
          cssStates: {
            "set-styles": setStyles
          }
        };
      }
    },

    "layout-center": {
      style() {
        return {
          cssUtilityClass: "ville-center"
        };
      }
    },
    "layout-container": {
      style() {
        return {
          cssUtilityClass: "ui-Container ville-container"
        };
      }
    },
    "layout-flex": {
      style() {
        return {
          cssUtilityClass: "ville-flex"
        };
      }
    },
    simplegrid: {
      style() {
        return {
          cssUtilityClass: "ui-Grid ville-simplegrid"
        };
      }
    },
    "move-frame": "widget",
    "resize-frame": "widget",

    paper: {
      style() {
        return {
          cssUtilityClass: "ui-Segment ville-card"
        };
      }
    },

    divider: {
      style(states) {
        const setStyles = {};
        const sizeMap = { xs: "1px", sm: "1px", md: "2px", lg: "3px", xl: "4px" };
        for (const [token, px] of Object.entries(sizeMap)) {
          if (states["size-" + token]) {
            setStyles["--divider-size"] = px;
            break;
          }
        }
        return {
          cssUtilityClass: "ui-Divider ville-divider",
          cssStates: {
            "set-styles": setStyles
          }
        };
      }
    },
    "divider/label": {},

    /* --- Typography & Navigation --- */
    "typography-title": {
      style() {
        return {
          cssUtilityClass: "ui-Header ville-title"
        };
      }
    },
    "typography-text": {
      style() {
        return {
          cssUtilityClass: "ui-Text ville-text"
        };
      }
    },
    typography: {
      style() {
        return {
          cssUtilityClass: "ui-Prose ville-typography"
        };
      }
    },
    anchor: {
      style() {
        return {
          cssUtilityClass: "ui-Link ville-anchor"
        };
      }
    },
    breadcrumbs: {
      style() {
        return {
          cssUtilityClass: "ui-Breadcrumb ville-breadcrumbs"
        };
      }
    },
    image: {},

    /* --- Buttons & Menus (Semantic UI `.ui-Button`) --- */
    "button-frame": {
      style() {
        return {
          cssUtilityClass: "ui-Button ville-btn"
        };
      }
    },

    button: {
      include: "button-frame",
      style(states) {
        const attrs = {};
        const styles = {};
        const classes = [];

        if (states.disabled) {
          classes.push("ui-Button--disabled");
          attrs["data-disabled"] = "true";
        }
        if (states.loading) {
          attrs["data-loading"] = "true";
        }
        if (states.fullWidth) {
          attrs["data-block"] = "true";
        }
        if (states.hasIcon) {
          attrs["data-icon-position"] = states["iconPosition-right"] ? "right" : "left";
        }

        let variant = "default";
        for (const stateName in states) {
          if (stateName.startsWith("variant-")) {
            variant = stateName.slice(8);
          } else if (stateName.startsWith("radius-")) {
            const r = stateName.slice(7);
            const rMap = {
              xs: "2px",
              sm: "var(--clean-radius-sm)",
              md: "var(--clean-radius)",
              lg: "var(--clean-radius-lg)",
              xl: "9999px"
            };
            styles["--button-radius"] = rMap[r] || "var(--clean-radius)";
          }
        }
        attrs["data-variant"] = variant;

        if (variant === "filled" || variant === "primary") {
          classes.push("ui-Button--primary");
        } else if (variant === "outline") {
          classes.push("ui-Button--basic");
        } else if (variant === "subtle" || variant === "ghost" || variant === "transparent") {
          classes.push("ui-Button--subtle");
        } else if (variant === "danger" || variant === "destructive") {
          classes.push("ui-Button--negative");
        } else {
          classes.push("ui-Button--default");
        }

        const heightMap = {
          xs: "1.75rem",
          sm: "2rem",
          md: "2.25rem",
          lg: "2.625rem",
          xl: "3rem",
          "compact-xs": "1.5rem",
          "compact-sm": "1.75rem",
          "compact-md": "2rem",
          "compact-lg": "2.25rem",
          "compact-xl": "2.5rem"
        };
        for (const [token, h] of Object.entries(heightMap)) {
          if (states["size-" + token]) {
            attrs["data-size"] = token;
            styles["--button-height"] = h;
            break;
          }
        }

        return {
          cssStates: {
            "set-classes": classes,
            "set-attributes": attrs,
            "set-styles": styles
          }
        };
      }
    },

    "hover-button": "button",

    splitbutton: {
      style() {
        return {
          cssUtilityClass: "ui-Buttons ville-splitbutton ville-hgroup"
        };
      }
    },

    menubutton: {
      include: "button",
      style(states) {
        return {
          cssUtilityClass: "ui-DropdownButton ui-Button ville-btn",
          cssStates: {
            "set-attributes": {
              "data-expanded": states.expanded ? "true" : null
            }
          }
        };
      }
    },

    menu: {
      style(states) {
        return {
          cssUtilityClass: "ui-DropdownMenu ville-menu ville-menu-dropdown",
          cssStates: {
            "set-attributes": {
              "data-open": states.open ? "true" : null,
              "data-submenu": states.submenu ? "true" : null,
              "data-contextmenu": states.contextmenu ? "true" : null
            }
          }
        };
      }
    },

    "menu-button": {
      style(states) {
        return {
          cssUtilityClass: "ui-MenuItem ville-menu-item-el ville-menu-item",
          cssStates: {
            "set-attributes": {
              "data-disabled": states.disabled ? "true" : null
            }
          }
        };
      }
    },
    "menu-checkbox": {
      include: "menu-button",
      style() {
        return {
          cssUtilityClass: "ui-MenuItemCheckbox ui-MenuItem ville-menu-item-el ville-menu-item"
        };
      }
    },
    "menu-radiobutton": {
      include: "menu-button",
      style() {
        return {
          cssUtilityClass: "ui-MenuItemRadio ui-MenuItem ville-menu-item-el ville-menu-item"
        };
      }
    },

    "menu-separator": {
      style() {
        return {
          cssUtilityClass: "ui-MenuDivider ville-menu-separator"
        };
      }
    },

    /* --- Forms & Inputs --- */
    fieldset: {
      style() {
        return {
          cssUtilityClass: "ui-Fieldset ville-fieldset"
        };
      }
    },
    "fieldset/legend": {
      style() {
        return {
          cssUtilityClass: "ui-Label ville-fieldset-legend"
        };
      }
    },

    "form-label": {
      style() {
        return {
          cssUtilityClass: "ui-Label ville-label"
        };
      }
    },

    input: {
      style(states) {
        const classes = [];
        const attrs = {};
        if (states.invalid) {
          classes.push("ui-Input--error", "ville-input-invalid");
          attrs["data-invalid"] = "true";
        }
        if (states.disabled) {
          classes.push("ui-Input--disabled");
          attrs["data-disabled"] = "true";
        }
        return {
          cssUtilityClass: "ui-Input ville-input",
          cssStates: {
            "set-classes": classes,
            "set-attributes": attrs
          }
        };
      }
    },
    textfield: "input",
    textarea: {
      include: "input",
      style() {
        return {
          cssUtilityClass: "ui-Textarea ui-Input ville-input"
        };
      }
    },
    "input-group": {
      style(states) {
        return {
          cssUtilityClass: "ui-InputGroup ville-input-group",
          cssStates: {
            "set-attributes": {
              "data-invalid": states.invalid ? "true" : null,
              "data-disabled": states.disabled ? "true" : null
            }
          }
        };
      }
    },
    "pin-input": {
      style(states) {
        return {
          cssUtilityClass: "ui-PinInput ville-pin-input",
          cssStates: {
            "set-attributes": {
              "data-invalid": states.invalid ? "true" : null,
              "data-disabled": states.disabled ? "true" : null
            }
          }
        };
      }
    },
    fileupload: {
      style(states) {
        return {
          cssUtilityClass: "ui-FileUpload ui-Segment ville-file-upload",
          cssStates: {
            "set-attributes": {
              "data-disabled": states.disabled ? "true" : null
            }
          }
        };
      }
    },
    tag: {
      style(states) {
        return {
          cssUtilityClass: "ui-LabelTag ville-tag",
          cssStates: {
            "set-attributes": {
              "data-disabled": states.disabled ? "true" : null
            }
          }
        };
      }
    },

    /* --- Actions, Toggles, Navigation & Form Controls --- */
    actionicon: {
      include: "button",
      style() {
        return {
          cssUtilityClass: "ui-Button ui-Button--iconOnly ville-btn",
          cssStates: {
            "set-styles": {
              "padding-inline": "0",
              width: "var(--button-height, 2.25rem)",
              "min-width": "var(--button-height, 2.25rem)"
            }
          }
        };
      }
    },
    "toggle-button": {
      include: "button",
      style(states) {
        return {
          cssUtilityClass: "ui-ToggleButton ui-Button ville-btn",
          cssStates: {
            "set-attributes": {
              "data-active": states.checked ? "true" : null,
              "data-variant": states.checked ? "filled" : "default"
            }
          }
        };
      }
    },
    "toggle-actionicon": "toggle-button",
    burger: {
      style(states) {
        return {
          cssUtilityClass: "ui-Burger ville-burger",
          cssStates: {
            "set-attributes": {
              "data-opened": states.opened ? "true" : null
            }
          }
        };
      }
    },
    navlink: {
      style(states) {
        return {
          cssUtilityClass: "ui-NavItem ville-navlink",
          cssStates: {
            "set-attributes": {
              "data-active": states.active ? "true" : null,
              "data-opened": states.opened ? "true" : null
            }
          }
        };
      }
    },
    checkbox: {
      style() {
        return {
          cssUtilityClass: "ui-Checkbox ville-checkbox"
        };
      }
    },
    switch: {
      style() {
        return {
          cssUtilityClass: "ui-ToggleCheckbox ville-switch"
        };
      }
    },
    radiobutton: {
      style() {
        return {
          cssUtilityClass: "ui-RadioCheckbox ville-radiobutton"
        };
      }
    },
    radiobuttongroup: {
      style() {
        return {
          cssUtilityClass: "ui-RadioGroup"
        };
      }
    },

    /* --- Disclosures, Overlays, Drawers, Sheets & Notifications --- */
    disclosure: {
      style(states) {
        return {
          cssUtilityClass: "ui-AccordionItem ville-disclosure",
          cssStates: {
            "set-attributes": {
              "data-expanded": states.expanded ? "true" : null,
              "data-disabled": states.disabled ? "true" : null
            }
          }
        };
      }
    },
    accordion: {
      style() {
        return {
          cssUtilityClass: "ui-Accordion ville-accordion"
        };
      }
    },
    popup: {
      style() {
        return {
          cssUtilityClass: "ui-Popup ville-popover"
        };
      }
    },
    tooltip: {
      style() {
        return {
          cssUtilityClass: "ui-Tooltip ville-tooltip"
        };
      }
    },
    modal: {
      style() {
        return {
          cssUtilityClass: "ui-Modal ville-modal"
        };
      }
    },
    "modal/header": "hgroup",
    "modal/title": "typography-title",
    "modal/close-button": "actionicon",
    "modal/pane": "vstack",
    window: {
      style() {
        return {
          cssUtilityClass: "ui-Modal ville-window"
        };
      }
    },
    "window/header": "hgroup",
    "window/title": "typography-title",
    "window/close-button": "actionicon",
    "window/pane": "vstack",
    drawer: {
      style() {
        return {
          cssUtilityClass: "ui-SidebarDrawer ville-drawer"
        };
      }
    },
    "drawer/header": "hgroup",
    "drawer/title": "typography-title",
    "drawer/close-button": "actionicon",
    "drawer/body": "vstack",
    "drawer/footer": "hgroup",
    sheet: {
      style() {
        return {
          cssUtilityClass: "ui-SidebarDrawer ui-Sheet ville-drawer ville-sheet"
        };
      }
    },
    notification: {
      style() {
        return {
          cssUtilityClass: "ui-ToastStack ville-toast-stack"
        };
      }
    },
    affix: {
      style() {
        return {
          cssUtilityClass: "ville-affix"
        };
      }
    },
    floatingindicator: {
      style() {
        return {
          cssUtilityClass: "ville-floating-indicator"
        };
      }
    },
    overlay: {
      style() {
        return {
          cssUtilityClass: "ui-Dimmer ville-overlay"
        };
      }
    },

    /* --- SelectBox, ComboBox, Pickers & Indicators --- */
    selectbox: {
      style() {
        return {
          cssUtilityClass: "ui-Dropdown ville-selectbox"
        };
      }
    },
    "selectbox/button": "button",
    "selectbox/popup": "popup",
    "selectbox/list": {
      style() {
        return {
          cssUtilityClass: "ui-SelectionList ville-dataview-list"
        };
      }
    },
    "selectbox-item": {
      style() {
        return {
          cssUtilityClass: "ui-SelectionItem ville-dataview-item"
        };
      }
    },
    "checked-selectbox": {
      style(states) {
        return {
          cssUtilityClass: "ui-Dropdown ui-MultipleDropdown ville-checked-selectbox",
          cssStates: {
            "set-attributes": {
              "data-disabled": states.disabled ? "true" : null,
              "data-invalid": states.invalid ? "true" : null
            }
          }
        };
      }
    },
    "checked-selectbox/button": "button",
    "checked-selectbox/popup": "popup",
    "checked-selectbox/list": "checked-list",
    "checked-list": {
      style() {
        return {
          cssUtilityClass: "ui-SelectionList ville-checkedlist ville-dataview-list"
        };
      }
    },
    listitem: "selectbox-item",
    combobox: {
      style() {
        return {
          cssUtilityClass: "ui-SearchDropdown ville-combobox"
        };
      }
    },
    "combobox/textfield": "textfield",
    "combobox/button": "actionicon",
    "combobox/popup": "popup",
    "combobox/list": "selectbox/list",
    "combobox-item": "selectbox-item",
    spinner: {
      style() {
        return {
          cssUtilityClass: "ui-Spinner ville-spinner"
        };
      }
    },
    "spinner/textfield": "textfield",
    "spinner/controls": {},
    "spinner/upbutton": "button",
    "spinner/downbutton": "button",
    slider: {
      style() {
        return {
          cssUtilityClass: "ui-Slider ville-slider"
        };
      }
    },
    datefield: {
      style() {
        return {
          cssUtilityClass: "ville-datefield"
        };
      }
    },
    "datefield/textfield": "textfield",
    "datefield/button": "actionicon",
    "datefield/popup": "popup",
    "datefield/list": "datechooser",
    datechooser: {
      style() {
        return {
          cssUtilityClass: "ui-Calendar ville-datechooser"
        };
      }
    },
    "datechooser/navigation-bar": "hgroup",
    "datechooser/prev-month-button": "actionicon",
    "datechooser/next-month-button": "actionicon",
    "datechooser/month-year-label": "label",
    "datechooser/date-pane": {},
    colorselector: {
      style() {
        return {
          cssUtilityClass: "ui-ColorPicker ville-colorselector"
        };
      }
    },
    "colorselector/color-well": {},
    "colorselector/hex-field": "textfield",
    "colorselector/preset-grid": "hgroup",
    colorpopup: "popup",
    "colorpopup/colorselector": "colorselector",
    progressbar: {
      style() {
        return {
          cssUtilityClass: "ui-Progress ville-progressbar"
        };
      }
    },
    meter: {
      style() {
        return {
          cssUtilityClass: "ui-Progress ville-meter"
        };
      }
    },

    /* --- TabView, ToolBar, MenuBar & SplitPane --- */
    tabview: {
      style() {
        return {
          cssUtilityClass: "ui-TabView ville-tabview"
        };
      }
    },
    "tabview/bar": {
      style() {
        return {
          cssUtilityClass: "ui-TabularMenu ville-tabview-bar"
        };
      }
    },
    "tabview/pane": {
      style() {
        return {
          cssUtilityClass: "ui-TabSegment ville-tabview-pane"
        };
      }
    },
    "tabview-page": "widget",
    "tabview-page/button": {
      include: "button",
      style(states) {
        return {
          cssUtilityClass: "ui-TabItem ui-Button ville-btn ville-tabview-button",
          cssStates: {
            "set-attributes": {
              "data-active": states.checked ? "true" : null,
              "data-variant": "subtle"
            }
          }
        };
      }
    },
    toolbar: {
      style() {
        return {
          cssUtilityClass: "ui-MenuToolbar ville-toolbar"
        };
      }
    },
    "toolbar/part": "hgroup",
    "toolbar/part/container": "hgroup",
    "toolbar/part/handle": "widget",
    "toolbar-separator": "divider",
    "toolbar-button": "button",
    "toolbar-menubutton": "menubutton",
    "toolbar-splitbutton": "button",
    menubar: "toolbar",
    "menubar-button": "menubutton",
    splitpane: {
      style() {
        return {
          cssUtilityClass: "ui-SplitPane ville-splitpane"
        };
      }
    },
    "splitpane/splitter": {
      style(states) {
        return {
          cssUtilityClass: `ui-SplitPane-divider ville-splitpane-splitter${states.horizontal ? " horizontal" : states.vertical ? " vertical" : ""}`,
          cssStates: {
            "set-attributes": {
              "data-active": states.pressed ? "true" : null
            }
          }
        };
      }
    },
    "splitpane/splitter/knob": "widget",
    "splitpane/slider": "widget",
    scrollarea: "widget",
    slidebar: "hgroup",
    "slidebar/button-forward": "button",
    "slidebar/button-backward": "button",
    "slidebar/content": "widget",
    resizer: "widget",

    /* --- Data Views (`NativeSelect`, `SimpleList`, `SimpleTable`, `Table`, `List`, `Tree`) --- */
    nativeselect: {
      include: "input",
      style() {
        return {
          cssUtilityClass: "ui-Select ui-Input ville-input ville-nativeselect"
        };
      }
    },
    simplelist: {
      style() {
        return {
          cssUtilityClass: "ui-List ville-simplelist"
        };
      }
    },
    simpletable: {
      style() {
        return {
          cssUtilityClass: "ui-Table ville-simpletable"
        };
      }
    },
    table: {
      style() {
        return {
          cssUtilityClass: "ui-DataTable ville-table"
        };
      }
    },
    "table/scroll-viewport": {
      style() {
        return {
          cssUtilityClass: "ui-TableViewport ville-table-viewport"
        };
      }
    },
    "table/table-el": "simpletable",
    "table/statusbar": {
      style() {
        return {
          cssUtilityClass: "ui-TableFooter ville-table-statusbar"
        };
      }
    },
    list: {
      style() {
        return {
          cssUtilityClass: "ui-List ville-list ville-dataview-list"
        };
      }
    },
    "list-item": "selectbox-item",
    tree: {
      style() {
        return {
          cssUtilityClass: "ui-Tree ville-tree"
        };
      }
    },
    "tree-folder": {
      style() {
        return {
          cssUtilityClass: "ui-TreeItem ui-TreeItem--branch"
        };
      }
    },
    "tree-file": {
      style() {
        return {
          cssUtilityClass: "ui-TreeItem ui-TreeItem--leaf"
        };
      }
    },
    alert: {
      style() {
        return {
          cssUtilityClass: "ui-Alert ville-alert"
        };
      }
    },
    avatar: {
      style() {
        return {
          cssUtilityClass: "ui-Avatar ville-avatar"
        };
      }
    },
    badge: {
      style() {
        return {
          cssUtilityClass: "ui-Badge ville-badge"
        };
      }
    },
    loader: {
      style() {
        return {
          cssUtilityClass: "ui-Loader ville-loader"
        };
      }
    },
    skeleton: {
      style() {
        return {
          cssUtilityClass: "ui-Skeleton ville-skeleton"
        };
      }
    },
    card: {
      style() {
        return {
          cssUtilityClass: "ui-Card ville-card"
        };
      }
    },
    pagination: {
      style() {
        return {
          cssUtilityClass: "ui-Pagination ville-pagination"
        };
      }
    },
    stepper: {
      style() {
        return {
          cssUtilityClass: "ui-Stepper ville-stepper"
        };
      }
    },
    alertdialog: {
      style() {
        return {
          cssUtilityClass: "ui-Dialog ville-modal ville-alert-dialog"
        };
      }
    },
    buttongroup: {
      style() {
        return {
          cssUtilityClass: "ville-button-group"
        };
      }
    },
    emptystate: {
      style() {
        return {
          cssUtilityClass: "ville-empty-state"
        };
      }
    },
    searchfield: {
      style() {
        return {
          cssUtilityClass: "ville-search-field"
        };
      }
    },
    segmentedcontrol: {
      style() {
        return {
          cssUtilityClass: "ville-segmented-control"
        };
      }
    },
    lightbox: {
      style() {
        return {
          cssUtilityClass: "ville-modal ville-lightbox"
        };
      }
    },
    spotlight: {
      style() {
        return {
          cssUtilityClass: "ui-Dialog ville-modal ville-spotlight"
        };
      }
    },
    fielderror: {
      style() {
        return {
          cssUtilityClass: "ville-field-error"
        };
      }
    }
  }
});

  }
  return globalThis.ville?.theme?.clean?.Appearance;
})();
export default Appearance;
