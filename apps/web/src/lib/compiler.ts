/**
 * The compiler's own lists, copied from crates/spidder-compiler/src/analyse.rs
 * (ELEMENTS and PASSTHROUGH_ATTRS). Update them when the compiler's change.
 */
export const elements = [
  "div", "span", "p", "h1", "h2", "h3", "h4", "h5", "h6", "button", "input", "textarea", "label",
  "a", "ul", "ol", "li", "section", "header", "footer", "nav", "main", "form", "img", "table",
  "thead", "tbody", "tr", "td", "th", "select", "option", "fieldset", "legend", "strong", "em",
  "small", "code", "pre", "hr", "article", "aside", "dialog", "kbd", "svg", "path", "circle",
];

/** Attribute names accepted as written. Any `aria_*` or `data_*` name is accepted too. */
export const attributes = [
  "placeholder", "type", "value", "href", "src", "alt", "id", "name", "disabled", "checked",
  "rows", "cols", "target", "rel", "for_", "aria_label", "min", "max", "step", "required",
  "selected", "title", "role", "maxlength", "autocomplete", "autofocus", "tabindex", "colspan",
  "rowspan", "scope", "style", "width", "height",
  // SVG, for icons.
  "view_box", "d", "fill", "stroke", "stroke_width", "stroke_linecap", "stroke_linejoin", "cx",
  "cy", "r",
];
