import { ville, qx } from "../../kernel.js";
import __dep_0 from "../core/Box.js";
import __dep_1 from "../core/MRemoteChildrenHandling.js";
import __dep_2 from "../core/Widget.js";
import __dep_3 from "../form/MenuButton.js";
import __dep_4 from "../layout/HBox.js";
import __dep_5 from "./PartContainer.js";
import __dep_6 from "./Separator.js";

export const Part = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0, __dep_1, __dep_2, __dep_3, __dep_4, __dep_5, __dep_6);
  if (!globalThis.ville?.ui?.toolbar?.Part) {
/**
 * A part is a logical subdivision of a toolbar that groups logically related buttons.
 *
 * @childControl handle {ville.ui.core.Widget} Visual handle indicator of the toolbar part
 * @childControl container {ville.ui.toolbar.PartContainer} Holds the part's buttons
 */
ville.Class.define("ville.ui.toolbar.Part", {
  extend: ville.ui.core.Box,
  include: [ville.ui.core.MRemoteChildrenHandling],

  construct() {
    this.base(arguments, new ville.ui.layout.HBox());
    this.setAlignY("middle");

    this._createChildControl("handle");
    this._createChildControl("container");
  },

  properties: {
    appearance: {
      refine: true,
      init: "toolbar/part"
    },

    /** Spacing between every child of the toolbar part */
    spacing: {
      nullable: true,
      check: "Integer",
      init: 4,
      themeable: true,
      apply: "_applySpacing"
    },

    show: {
      init: "both",
      check: ["both", "label", "icon"],
      inheritable: true,
      apply: "_applyShow",
      event: "changeShow"
    }
  },

  members: {
    getChildrenContainer() {
      return this.getChildControl("container");
    },

    _createChildControlImpl(id) {
      let control;

      switch (id) {
        case "handle":
          control = new ville.ui.core.Widget();
          control.setAlignY("middle");
          this._add(control);
          break;

        case "container":
          control = new ville.ui.toolbar.PartContainer();
          this._add(control);
          break;
      }

      return control || this.base(arguments, id);
    },

    _applySpacing(value) {
      const layout = this.getChildControl("container").getLayout();
      if (layout && typeof layout.setSpacing === "function") {
        layout.setSpacing(value == null ? 0 : value);
      }
    },

    _applyShow(value) {
      this.getChildControl("container").setShow(value);
    },

    /**
     * Adds a separator to the toolbar part.
     */
    addSeparator() {
      this.add(new ville.ui.toolbar.Separator());
    },

    /**
     * Returns all nested menu buttons in this part.
     *
     * @return {ville.ui.form.MenuButton[]}
     */
    getMenuButtons() {
      const children = this.getChildren();
      const menuButtons = [];
      for (let i = 0; i < children.length; i++) {
        if (children[i] instanceof ville.ui.form.MenuButton) {
          menuButtons.push(children[i]);
        }
      }
      return menuButtons;
    }
  }
});

  }
  return globalThis.ville?.ui?.toolbar?.Part;
})();
export default Part;
