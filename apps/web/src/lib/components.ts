/**
 * The spidder.ui components, as the components page shows them.
 *
 * Props, types and defaults are copied from python/spidder/ui.py in the compiler repo (the phase-10 branch). Keep
 * them in step with it: the page states them as fact. Anything marked `next` is not on PyPI yet: it ships in
 * `site.nextVersion`.
 */

export type Prop = {
  name: string;
  type: string;
  /** The default, as Python writes it. Missing means the prop is required. */
  default?: string;
  description: string;
  /** New in the next release, not on PyPI yet. */
  next?: boolean;
};

export type ComponentDoc = {
  id: string;
  name: string;
  /** Another name developers search for, shown beside the name. */
  alias?: string;
  summary: string;
  /** The demo's file under spidder/components/, compiled to public/live/components/. */
  file: string;
  exportName: string;
  props: Prop[];
  notes: string[];
  /** The whole component is new in the next release, not on PyPI yet. */
  next?: boolean;
};

const children: Prop = { name: "children", type: "element or list", default: "None", description: "What goes inside." };

export const componentDocs: Record<string, ComponentDoc> = {
  button: {
    id: "button",
    name: "Button",
    summary: "A button in five variants and three sizes, with an optional icon on either side and a loading state. Pass `type=\"submit\"` to submit the form it is in.",
    file: "button",
    exportName: "ButtonDemo",
    props: [
      { name: "label", type: "str", description: "The text on the button." },
      { name: "on_click", type: "Callable[[], None]", default: "None", description: "Runs when it is clicked." },
      { name: "variant", type: "str", default: '"primary"', description: '`"primary"`, `"secondary"`, `"soft"`, `"ghost"` or `"danger"`. `"soft"` is new in 0.4.0.' },
      { name: "size", type: "str", default: '"md"', description: '`"sm"`, `"md"` or `"lg"`.' },
      { name: "disabled", type: "bool", default: "False", description: "Greys it out and ignores clicks." },
      { name: "type", type: "str", default: '"button"', description: '`"submit"` submits its form; the page never reloads.' },
      { name: "icon", type: "str", default: '""', description: "An `Icon` name, shown before the label.", next: true },
      { name: "loading", type: "bool", default: "False", description: "Shows a spinner in place of the icon and disables the button. Made for `loading=saving` with `post`.", next: true },
      { name: "end_icon", type: "str", default: '""', description: 'An `Icon` name, shown after the label, such as `"chevron-down"`.', next: true },
    ],
    notes: [
      "A visible focus ring shows for keyboard users only.",
      "While `loading`, it has `aria-busy=\"true\"`, so screen readers know it is working.",
    ],
  },
  card: {
    id: "card",
    name: "Card",
    summary: "A white panel with a soft shadow, an optional title and description, and your content below.",
    file: "card",
    exportName: "CardDemo",
    props: [
      { name: "title", type: "str", default: '""', description: "The heading. Leave it empty for a card without one." },
      children,
      { name: "description", type: "str", default: '""', description: "A line of grey text under the title." },
    ],
    notes: ["The title is an `h3`, so it fits a page whose sections use `h2`."],
  },
  stack: {
    id: "stack",
    name: "Stack",
    summary: "Lays its children out in a column, or in a row that wraps, with even gaps.",
    file: "stack",
    exportName: "StackDemo",
    props: [
      children,
      { name: "gap", type: "str", default: '"md"', description: '`"sm"`, `"md"` or `"lg"`.' },
      { name: "horizontal", type: "bool", default: "False", description: "A row instead of a column. Items are centred and wrap." },
      { name: "justify", type: "str", default: '"start"', description: '`"start"`, `"center"`, `"end"` or `"between"`. `Stack(horizontal=True, justify="end")` lines up a dialog\'s buttons on the right.', next: true },
    ],
    notes: ["It is a plain `div` with flex classes: use it to space other components without writing CSS."],
  },
  tabs: {
    id: "tabs",
    name: "Tabs",
    summary: "A row of tabs, as a segmented control or underlined. It tells you which one was picked; you show that tab's content.",
    file: "tabs",
    exportName: "TabsDemo",
    props: [
      { name: "tabs", type: "list", description: "The tab names, a list of strings." },
      { name: "selected", type: "str", description: "The name of the tab that is selected." },
      { name: "on_select", type: "Callable[[str], None]", description: "Receives the name of the tab clicked." },
      { name: "variant", type: "str", default: '"pills"', description: '`"pills"`, a segmented control, or `"underline"`.', next: true },
    ],
    notes: ["The row has `role=\"tablist\"` and each tab `role=\"tab\"` with `aria-selected`."],
  },
  dialog: {
    id: "dialog",
    name: "Dialog",
    alias: "modal",
    summary: "A window over the page, to confirm something or ask for a few details. The page behind is dimmed and can't be clicked or tabbed to while it is open.",
    file: "dialog",
    exportName: "DialogDemo",
    next: true,
    props: [
      { name: "title", type: "str", description: "The heading, and the name screen readers announce." },
      { name: "on_close", type: "Callable[[], None]", description: "Runs on its close button, on Escape and on a click outside it. Hide it here." },
      children,
      { name: "description", type: "str", default: '""', description: "A line of grey text under the title." },
      { name: "size", type: "str", default: '"md"', description: '`"sm"`, `"md"` or `"lg"`: how wide it can grow.' },
    ],
    notes: [
      "Show it conditionally and hide it in `on_close`: `Dialog(\"Delete?\", on_close=lambda: set_asking(False), children=...) if asking else None`.",
      "It is the browser's own `dialog`, opened with `showModal()`. Focus moves into it, and when it closes, by any of the three routes, focus goes back to what opened it.",
      "A click inside it doesn't close it. Each way of closing runs `on_close` once.",
    ],
  },
  menu: {
    id: "menu",
    name: "Menu",
    alias: "dropdown menu",
    summary: "A button that opens a list of actions, with icons, keyboard shortcuts and red items for the dangerous ones.",
    file: "menu",
    exportName: "MenuDemo",
    next: true,
    props: [
      { name: "label", type: "str", description: "The text on its button." },
      { name: "items", type: "list", description: 'A list of dicts: `{"label": "Edit"}`, plus optional `"icon"` (an `Icon` name), `"shortcut"` (shown on the right) and `"danger": True` (red).' },
      { name: "on_select", type: "Callable[[str], None]", description: "Receives the label of the item picked." },
      { name: "align", type: "str", default: '"start"', description: '`"end"` lines the list up with the button\'s right edge, for a menu at the right of a row.' },
      { name: "variant", type: "str", default: '"secondary"', description: "Its button's variant, as on `Button`." },
      { name: "icon", type: "str", default: '"chevron-down"', description: "The icon after its button's label." },
    ],
    notes: [
      "Keyboard first: Enter or Space on its button opens it, Up and Down move (wrapping round), Home and End jump, Enter or Space picks, and Escape or Tab close it. Focus goes back to its button.",
      "The arrow keys and Space don't scroll the page while the menu has them.",
      "Not a full ARIA menu yet: screen readers aren't told which item is active as it moves. No submenus, no jumping by typing a letter, and items can't be disabled.",
    ],
  },
  "text-field": {
    id: "text-field",
    name: "TextField",
    alias: "input",
    summary: "A text box with an optional label above, hint or error below, and icon inside. It receives the text on every keystroke.",
    file: "text_field",
    exportName: "TextFieldDemo",
    props: [
      { name: "value", type: "str", description: "The text in the box. Pass your state." },
      { name: "on_input", type: "Callable[[str], None]", description: "Receives the text after every keystroke." },
      { name: "label", type: "str", default: '""', description: "Shown above the box, and read out by screen readers." },
      { name: "placeholder", type: "str", default: '""', description: "Grey text shown while it is empty." },
      { name: "type", type: "str", default: '"text"', description: '`"email"`, `"password"`, `"number"` and other input types.' },
      { name: "hint", type: "str", default: '""', description: "Small grey text below the box." },
      { name: "error", type: "str", default: '""', description: "Turns the box red and shows the message below it, in place of the hint.", next: true },
      { name: "icon", type: "str", default: '""', description: 'An `Icon` name, shown inside the box on the left, such as `"search"`.', next: true },
    ],
    notes: ["With an `error`, the box has `aria-invalid=\"true\"`."],
  },
  checkbox: {
    id: "checkbox",
    name: "Checkbox",
    summary: "A checkbox with its label, and an optional description. Clicking anywhere on it toggles it.",
    file: "checkbox",
    exportName: "CheckboxDemo",
    props: [
      { name: "checked", type: "bool", description: "Whether it is ticked. Pass your state." },
      { name: "on_change", type: "Callable[[bool], None]", description: "Receives the new value, `True` or `False`." },
      { name: "label", type: "str", description: "The text beside it. Required, so it is never unlabelled." },
      { name: "description", type: "str", default: '""', description: "A line of grey text under the label.", next: true },
    ],
    notes: ["A real checkbox is underneath, so keyboards and forms treat it as one."],
  },
  switch: {
    id: "switch",
    name: "Switch",
    alias: "toggle",
    summary: "An on/off switch with its label beside it, for settings that take effect at once.",
    file: "switch",
    exportName: "SwitchDemo",
    props: [
      { name: "checked", type: "bool", description: "Whether it is on. Pass your state." },
      { name: "on_change", type: "Callable[[bool], None]", description: "Receives the new value." },
      { name: "label", type: "str", default: '""', description: "Shown beside it, and read out by screen readers. Clicking it toggles the switch. Shown since 0.4.0; in 0.3.0 it is only read out." },
      { name: "description", type: "str", default: '""', description: "A line of grey text under the label.", next: true },
    ],
    notes: ["It is a `button` with `role=\"switch\"` and `aria-checked`, so it works from the keyboard."],
  },
  select: {
    id: "select",
    name: "Select",
    alias: "drop-down",
    summary: "A drop-down list of options, with an optional label.",
    file: "select",
    exportName: "SelectDemo",
    props: [
      { name: "value", type: "str", description: "The option that is picked. Pass your state." },
      { name: "options", type: "list", description: "The choices, a list of strings." },
      { name: "on_change", type: "Callable[[str], None]", description: "Receives the option picked." },
      { name: "label", type: "str", default: '""', description: "Shown above it, and read out by screen readers." },
    ],
    notes: ["It is the browser's own `select`, so it opens the phone's native picker on mobile."],
  },
  badge: {
    id: "badge",
    name: "Badge",
    alias: "tag",
    summary: "A small rounded label, for a status or a count, with an optional status dot.",
    file: "badge",
    exportName: "BadgeDemo",
    props: [
      { name: "label", type: "str", description: "The text." },
      { name: "tone", type: "str", default: '"slate"', description: '`"slate"`, `"green"`, `"amber"`, `"red"`, `"blue"` or `"indigo"`. `"indigo"` is new in 0.4.0.' },
      { name: "dot", type: "bool", default: "False", description: "A coloured dot before the label.", next: true },
    ],
    notes: [],
  },
  icon: {
    id: "icon",
    name: "Icon",
    summary: "One of 24 icons, drawn in the current text colour. Button, TextField and Menu take icon names too.",
    file: "icon",
    exportName: "IconDemo",
    next: true,
    props: [
      { name: "name", type: "str", description: "One of the 24 names shown above." },
      { name: "size", type: "str", default: '"md"', description: '`"sm"`, `"md"` or `"lg"`.' },
    ],
    notes: [
      "It is an inline `svg` with `aria-hidden`: put the meaning in text beside it, or in a label.",
      "The set is one dict, so an app that uses any icon ships all 24 (about 600 B gzipped).",
    ],
  },
  table: {
    id: "table",
    name: "Table",
    alias: "data table",
    summary: "Rows of dicts under labelled columns. Click a header to sort by it, again to reverse, and a third time for the original order.",
    file: "table",
    exportName: "TableDemo",
    next: true,
    props: [
      { name: "columns", type: "list", description: 'A list of dicts: `{"key": "age", "label": "Age"}`, plus optional `"align": "right"` for numbers and `"sortable": False`.' },
      { name: "rows", type: "list", description: "A list of dicts, one per row. Each column's `key` picks the value shown." },
      { name: "empty", type: "str", default: '"Nothing here yet"', description: "Shown when there are no rows." },
      { name: "striped", type: "bool", default: "False", description: "Shades every other row." },
    ],
    notes: [
      "It sorts as Python's `sorted` does: numbers as numbers, and rows with equal values keep their order, reversed too. In the demo, Ada and Linus are both 36 and never swap.",
      "Sorting moves the rows' elements; it doesn't rebuild them. The sorted column has `aria-sort`.",
      "A cell shows `str(value)`. Custom cells, such as a badge in a row, pagination and selection aren't there yet. A column mixing numbers and text can't be sorted, as in Python.",
    ],
  },
  alert: {
    id: "alert",
    name: "Alert",
    summary: "A coloured message box with an icon, a bold title and your content below.",
    file: "alert",
    exportName: "AlertDemo",
    props: [
      { name: "title", type: "str", description: "The bold first line." },
      children,
      { name: "tone", type: "str", default: '"info"', description: '`"info"`, `"success"`, `"warning"` or `"error"`. Each has its own icon.' },
    ],
    notes: ["It has `role=\"alert\"`: a screen reader announces it as soon as it appears."],
  },
  spinner: {
    id: "spinner",
    name: "Spinner",
    alias: "loader",
    summary: "A spinning indicator with a label, for while something loads.",
    file: "spinner",
    exportName: "SpinnerDemo",
    props: [
      { name: "label", type: "str", default: '"Loading"', description: 'Shown beside it, and announced by screen readers. From 0.4.0, `""` shows the spinner alone, still announced as "Loading".' },
      { name: "size", type: "str", default: '"md"', description: '`"sm"`, `"md"` or `"lg"`.', next: true },
    ],
    notes: ["It has `role=\"status\"`. `AsyncView` shows one for you while a `fetch` is loading."],
  },
  toast: {
    id: "toast",
    name: "Toast",
    alias: "notification",
    summary: "A message in the corner of the screen that closes itself after a few seconds, with a thin bar showing the time left, or when its × is clicked.",
    file: "toast",
    exportName: "ToastDemo",
    props: [
      { name: "message", type: "str", description: "The text." },
      { name: "on_close", type: "Callable[[], None]", description: "Runs when it closes, by its timer or its ×. Hide it here." },
      { name: "seconds", type: "float", default: "3", description: "How long it stays." },
      { name: "tone", type: "str", default: '"info"', description: '`"info"`, `"success"` or `"error"`.' },
      { name: "title", type: "str", default: '""', description: "A bold line above the message.", next: true },
    ],
    notes: [
      "Show it conditionally and hide it in `on_close`: `Toast(\"Saved\", on_close=lambda: set_saved(False)) if saved else None`.",
      "Its timer is an `after`, so it belongs to the toast: close it early and the timer is cancelled with it.",
    ],
  },
  "async-view": {
    id: "async-view",
    name: "AsyncView",
    summary: "What to show while data loads: a Spinner while loading, an Alert on error (with a Retry button if you want one), and your content once it has arrived.",
    file: "async_view",
    exportName: "AsyncViewDemo",
    props: [
      { name: "loading", type: "bool", description: "The `loading` value from `fetch`." },
      { name: "error", type: "Optional[str]", default: "None", description: "The `error` value from `fetch`." },
      { name: "children", type: "element or list", default: "None", description: "Shown once the data is here." },
      { name: "label", type: "str", default: '"Loading"', description: "The Spinner's label." },
      { name: "on_retry", type: "Callable[[], None]", default: "None", description: "Adds a Retry button to the error. Pass `fetch`'s `reload`.", next: true },
    ],
    notes: ["Made for the values `fetch` gives: `data, loading, error, reload = fetch(url)`, then `AsyncView(loading, error, on_retry=reload, children=...)`."],
  },
};

/** The page's sidebar: an introduction, then the components in groups. */
export const componentsToc = [
  {
    group: "Introduction",
    items: [
      { id: "overview", label: "Overview" },
      { id: "usage", label: "Using a component" },
    ],
  },
  { group: "Actions", items: [{ id: "button", label: "Button" }, { id: "menu", label: "Menu" }] },
  {
    group: "Layout",
    items: [
      { id: "card", label: "Card" },
      { id: "stack", label: "Stack" },
      { id: "tabs", label: "Tabs" },
      { id: "dialog", label: "Dialog" },
    ],
  },
  {
    group: "Forms",
    items: [
      { id: "text-field", label: "TextField" },
      { id: "checkbox", label: "Checkbox" },
      { id: "switch", label: "Switch" },
      { id: "select", label: "Select" },
    ],
  },
  {
    group: "Display",
    items: [
      { id: "table", label: "Table" },
      { id: "badge", label: "Badge" },
      { id: "icon", label: "Icon" },
      { id: "alert", label: "Alert" },
    ],
  },
  {
    group: "Feedback",
    items: [
      { id: "spinner", label: "Spinner" },
      { id: "toast", label: "Toast" },
      { id: "async-view", label: "AsyncView" },
    ],
  },
] as const;
