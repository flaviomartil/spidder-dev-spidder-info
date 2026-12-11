/**
 * The spidder.ui components, as the components page shows them.
 *
 * Props, types and defaults are copied from python/spidder/ui.py in the compiler repo (spidder 0.2.0).
 * Keep them in step with it: the page states them as fact.
 */

export type Prop = {
  name: string;
  type: string;
  /** The default, as Python writes it. Missing means the prop is required. */
  default?: string;
  description: string;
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
};

const children: Prop = { name: "children", type: "element or list", default: "None", description: "What goes inside." };

export const componentDocs: Record<string, ComponentDoc> = {
  button: {
    id: "button",
    name: "Button",
    summary: "A button in four variants and three sizes. Pass `type=\"submit\"` to submit the form it is in.",
    file: "button",
    exportName: "ButtonDemo",
    props: [
      { name: "label", type: "str", description: "The text on the button." },
      { name: "on_click", type: "Callable[[], None]", default: "None", description: "Runs when it is clicked." },
      { name: "variant", type: "str", default: '"primary"', description: '`"primary"`, `"secondary"`, `"danger"` or `"ghost"`.' },
      { name: "size", type: "str", default: '"md"', description: '`"sm"`, `"md"` or `"lg"`.' },
      { name: "disabled", type: "bool", default: "False", description: "Greys it out and ignores clicks." },
      { name: "type", type: "str", default: '"button"', description: '`"submit"` submits its form; the page never reloads.' },
    ],
    notes: ["A visible focus ring shows for keyboard users only."],
  },
  card: {
    id: "card",
    name: "Card",
    summary: "A white panel with a border, an optional title and description, and your content below.",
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
    ],
    notes: ["It is a plain `div` with flex classes: use it to space other components without writing CSS."],
  },
  tabs: {
    id: "tabs",
    name: "Tabs",
    summary: "A row of tabs. It tells you which one was picked; you show that tab's content.",
    file: "tabs",
    exportName: "TabsDemo",
    props: [
      { name: "tabs", type: "list", description: "The tab names, a list of strings." },
      { name: "selected", type: "str", description: "The name of the tab that is selected." },
      { name: "on_select", type: "Callable[[str], None]", description: "Receives the name of the tab clicked." },
    ],
    notes: ["The row has `role=\"tablist\"` and each tab `role=\"tab\"` with `aria-selected`."],
  },
  "text-field": {
    id: "text-field",
    name: "TextField",
    alias: "input",
    summary: "A text box with an optional label above and hint below. It receives the text on every keystroke.",
    file: "text_field",
    exportName: "TextFieldDemo",
    props: [
      { name: "value", type: "str", description: "The text in the box. Pass your state." },
      { name: "on_input", type: "Callable[[str], None]", description: "Receives the text after every keystroke." },
      { name: "label", type: "str", default: '""', description: "Shown above the box, and read out by screen readers." },
      { name: "placeholder", type: "str", default: '""', description: "Grey text shown while it is empty." },
      { name: "type", type: "str", default: '"text"', description: '`"email"`, `"password"`, `"number"` and other input types.' },
      { name: "hint", type: "str", default: '""', description: "Small grey text below the box." },
    ],
    notes: [],
  },
  checkbox: {
    id: "checkbox",
    name: "Checkbox",
    summary: "A checkbox with its label. Clicking the label toggles it too.",
    file: "checkbox",
    exportName: "CheckboxDemo",
    props: [
      { name: "checked", type: "bool", description: "Whether it is ticked. Pass your state." },
      { name: "on_change", type: "Callable[[bool], None]", description: "Receives the new value, `True` or `False`." },
      { name: "label", type: "str", description: "The text beside it. Required, so it is never unlabelled." },
    ],
    notes: [],
  },
  switch: {
    id: "switch",
    name: "Switch",
    alias: "toggle",
    summary: "An on/off switch, for settings that take effect at once.",
    file: "switch",
    exportName: "SwitchDemo",
    props: [
      { name: "checked", type: "bool", description: "Whether it is on. Pass your state." },
      { name: "on_change", type: "Callable[[bool], None]", description: "Receives the new value." },
      { name: "label", type: "str", default: '""', description: "Read out by screen readers. Not shown: put visible text beside it." },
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
    summary: "A small rounded label, for a status or a count.",
    file: "badge",
    exportName: "BadgeDemo",
    props: [
      { name: "label", type: "str", description: "The text." },
      { name: "tone", type: "str", default: '"slate"', description: '`"slate"`, `"green"`, `"amber"`, `"red"` or `"blue"`.' },
    ],
    notes: [],
  },
  alert: {
    id: "alert",
    name: "Alert",
    summary: "A coloured message box with a bold title and your content below.",
    file: "alert",
    exportName: "AlertDemo",
    props: [
      { name: "title", type: "str", description: "The bold first line." },
      children,
      { name: "tone", type: "str", default: '"info"', description: '`"info"`, `"success"`, `"warning"` or `"error"`.' },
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
    props: [{ name: "label", type: "str", default: '"Loading"', description: "Shown beside it, and announced by screen readers." }],
    notes: ["It has `role=\"status\"`. `AsyncView` shows one for you while a `fetch` is loading."],
  },
  toast: {
    id: "toast",
    name: "Toast",
    alias: "notification",
    summary: "A message in the corner of the screen that closes itself after a few seconds, or when its × is clicked.",
    file: "toast",
    exportName: "ToastDemo",
    props: [
      { name: "message", type: "str", description: "The text." },
      { name: "on_close", type: "Callable[[], None]", description: "Runs when it closes, by its timer or its ×. Hide it here." },
      { name: "seconds", type: "float", default: "3", description: "How long it stays." },
      { name: "tone", type: "str", default: '"info"', description: '`"info"`, `"success"` or `"error"`.' },
    ],
    notes: [
      "Show it conditionally and hide it in `on_close`: `Toast(\"Saved\", on_close=lambda: set_saved(False)) if saved else None`.",
      "Its timer is an `after`, so it belongs to the toast: close it early and the timer is cancelled with it.",
    ],
  },
  "async-view": {
    id: "async-view",
    name: "AsyncView",
    summary: "What to show while data loads: a Spinner while loading, an Alert on error, and your content once it has arrived.",
    file: "async_view",
    exportName: "AsyncViewDemo",
    props: [
      { name: "loading", type: "bool", description: "The `loading` value from `fetch`." },
      { name: "error", type: "Optional[str]", default: "None", description: "The `error` value from `fetch`." },
      { name: "children", type: "element or list", default: "None", description: "Shown once the data is here." },
      { name: "label", type: "str", default: '"Loading"', description: "The Spinner's label." },
    ],
    notes: ["Made for the values `fetch` gives: `data, loading, error = fetch(url)`, then `AsyncView(loading, error, children=...)`."],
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
  { group: "Actions", items: [{ id: "button", label: "Button" }] },
  {
    group: "Layout",
    items: [
      { id: "card", label: "Card" },
      { id: "stack", label: "Stack" },
      { id: "tabs", label: "Tabs" },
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
      { id: "badge", label: "Badge" },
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
