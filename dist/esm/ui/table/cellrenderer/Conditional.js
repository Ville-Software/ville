import { ville, qx } from "../../../kernel.js";
import __dep_0 from "./Default.js";

export const Conditional = /*#__PURE__*/ (() => {
  qx.$$keep(__dep_0);
  if (!globalThis.ville?.ui?.table?.cellrenderer?.Conditional) {
/**
 * Conditional Styling Table Data Cell Renderer (`ville.ui.table.cellrenderer.Conditional` / `qx.ui.table.cellrenderer.Conditional`).
 *
 * Supports Qooxdoo's full conditional formatting API:
 * - `new Conditional(align, color, style, weight)`
 * - `addNumericCondition(cond, value1, align, color, style, weight, target)`
 * - `addBetweenCondition(cond, value1, value2, align, color, style, weight, target)`
 * - `addRegex(regex, align, color, style, weight, target)`
 */
ville.Class.define("ville.ui.table.cellrenderer.Conditional", {
  extend: ville.ui.table.cellrenderer.Default,

  /**
   * @param {string} [align=""] Default text alignment (`"left"|"center"|"right"`).
   * @param {string} [color=""] Default text color.
   * @param {string} [style=""] Default font-style (`"italic"|"normal"`).
   * @param {string} [weight=""] Default font-weight (`"bold"|"normal"`).
   */
  construct(align = "", color = "", style = "", weight = "") {
    // @ts-ignore
    this.base(arguments);
    this.conditions = [];
    this.__defaultAlign = align || null;
    this.__defaultColor = color || null;
    this.__defaultStyle = style || null;
    this.__defaultWeight = weight || null;
  },

  members: {
    /** @type {Array<Object>|null} @protected */
    conditions: null,

    addNumericCondition(
      cond,
      value1,
      align = null,
      color = null,
      style = null,
      weight = null,
      target = null
    ) {
      this.conditions.push({
        type: "numeric",
        cond,
        value1,
        align,
        color,
        style,
        weight,
        target
      });
    },

    addBetweenCondition(
      cond,
      value1,
      value2,
      align = null,
      color = null,
      style = null,
      weight = null,
      target = null
    ) {
      this.conditions.push({
        type: "between",
        cond,
        value1,
        value2,
        align,
        color,
        style,
        weight,
        target
      });
    },

    addRegex(
      regex,
      align = null,
      color = null,
      style = null,
      weight = null,
      target = null
    ) {
      this.conditions.push({
        type: "regex",
        regex: regex instanceof RegExp ? regex : new RegExp(String(regex)),
        align,
        color,
        style,
        weight,
        target
      });
    },

    _evaluateCondition(rule, compareValue) {
      if (rule.type === "numeric") {
        switch (rule.cond) {
          case "==":
            return compareValue == rule.value1;
          case "===":
            return compareValue === rule.value1;
          case "!=":
            return compareValue != rule.value1;
          case "!==":
            return compareValue !== rule.value1;
          case ">":
            return compareValue > rule.value1;
          case ">=":
            return compareValue >= rule.value1;
          case "<":
            return compareValue < rule.value1;
          case "<=":
            return compareValue <= rule.value1;
        }
      } else if (rule.type === "between") {
        const lo = Math.min(rule.value1, rule.value2);
        const hi = Math.max(rule.value1, rule.value2);
        if (rule.cond === "between") {
          return compareValue >= lo && compareValue <= hi;
        }
        if (rule.cond === "!between") {
          return compareValue < lo || compareValue > hi;
        }
      } else if (rule.type === "regex" && rule.regex) {
        return rule.regex.test(String(compareValue ?? ""));
      }
      return false;
    },

    _getCellStyle(cellInfo) {
      let baseStyle = this.base(arguments, cellInfo) || "";
      let align = this.__defaultAlign;
      let color = this.__defaultColor;
      let fontStyle = this.__defaultStyle;
      let fontWeight = this.__defaultWeight;

      if (this.conditions && this.conditions.length > 0) {
        for (const rule of this.conditions) {
          let compareValue = cellInfo?.value;
          if (
            rule.target != null &&
            cellInfo?.table &&
            typeof cellInfo.table.getTableModel === "function"
          ) {
            const tm = cellInfo.table.getTableModel();
            if (tm) {
              const targetCol =
                typeof rule.target === "number"
                  ? rule.target
                  : tm.getColumnIndexById(rule.target);
              if (targetCol !== undefined) {
                compareValue = tm.getValue(targetCol, cellInfo.row);
              }
            }
          }
          if (this._evaluateCondition(rule, compareValue)) {
            if (rule.align) align = rule.align;
            if (rule.color) color = rule.color;
            if (rule.style) fontStyle = rule.style;
            if (rule.weight) fontWeight = rule.weight;
          }
        }
      }

      const styleParts = [];
      if (baseStyle) {
        styleParts.push(baseStyle.replace(/;+$/, ""));
      }
      if (align) styleParts.push(`text-align:${align}`);
      if (color) styleParts.push(`color:${color}`);
      if (fontStyle) styleParts.push(`font-style:${fontStyle}`);
      if (fontWeight) styleParts.push(`font-weight:${fontWeight}`);

      return styleParts.length > 0 ? styleParts.join(";") + ";" : "";
    }
  },

  destruct() {
    this.conditions = null;
  }
});

  }
  return globalThis.ville?.ui?.table?.cellrenderer?.Conditional;
})();
export default Conditional;
