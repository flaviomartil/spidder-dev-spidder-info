/**
 * The spidder.ui components, as the components page shows them.
 *
 * Props, types and defaults are copied from the components in github.com/spidder-dev/components (as released in
 * spidder-ui 0.3.1, with spidder 0.8.3). Keep them in step with it: the page states them as fact. `since` is the
 * spidder version that added a component or prop; one equal to `site.nextVersion` is not on PyPI yet.
 */

export type Prop = {
  name: string;
  type: string;
  /** The default, as Python writes it. Missing means the prop is required. */
  default?: string;
  description: string;
  /** The version that added it, if after 0.3.0. */
  since?: string;
};

export type ComponentDoc = {
  id: string;
  name: string;
  /** Another name developers search for, shown beside the name. */
  alias?: string;
  summary: string;
  /**
   * The component's file name in spidder-dev/components: components/<file>.py, previewed in previews/<file>.py.
   * `pnpm demos` takes that preview, compiles it to public/live/components/<file>.js and copies its source beside it.
   */
  file: string;
  exportName: string;
  props: Prop[];
  notes: string[];
  /** The version that added the whole component, if after 0.3.0. */
  since?: string;
  /** When to use it, for a component whose use isn't obvious from its name: shown before the preview. */
  use?: { intro: string; examples: string[]; after: string[] };
  /** The file in spidder-dev/components that defines it, when it isn't components/<file>.py. */
  source?: string;
  /** Its preview is this site's (apps/web/spidder/components/<file>.py), not one from spidder-dev/components. */
  sitePreview?: boolean;
};

const children: Prop = { name: "children", type: "element or list", default: "None", description: "What goes inside." };

/** Every component's last prop: your classes, merged over its own (see the page's "Making it yours"). */
const className = (where = "its outer element"): Prop => ({
  name: "className",
  type: "str",
  default: '""',
  description: `Your Tailwind classes, put on ${where}. One that sets what the component sets replaces it; the rest are added.`,
  since: "0.4.0",
});

export const componentDocs: Record<string, ComponentDoc> = {
  button: {
    id: "button",
    name: "Button",
    summary: "A button in six variants and three sizes, with an optional icon on either side and a loading state. Pass `type=\"submit\"` to submit the form it is in.",
    file: "button",
    exportName: "ButtonDemo",
    props: [
      { name: "label", type: "str", description: "The text on the button." },
      { name: "on_click", type: "Callable[[], None]", default: "None", description: "Runs when it is clicked." },
      { name: "variant", type: "str", default: '"primary"', description: '`"primary"`, `"secondary"`, `"soft"`, `"ghost"`, `"danger"` or `"beam"`, where light travels round the border: for the one action a page is about. `"soft"` and `"beam"` are new in 0.4.0.' },
      { name: "size", type: "str", default: '"md"', description: '`"sm"`, `"md"` or `"lg"`.' },
      { name: "disabled", type: "bool", default: "False", description: "Greys it out and ignores clicks." },
      { name: "type", type: "str", default: '"button"', description: '`"submit"` submits its form; the page never reloads.' },
      { name: "icon", type: "str", default: '""', description: "An `Icon` name, shown before the label.", since: "0.4.0" },
      { name: "loading", type: "bool", default: "False", description: "Shows a spinner in place of the icon and disables the button. Made for `loading=saving` with `post`.", since: "0.4.0" },
      { name: "end_icon", type: "str", default: '""', description: 'An `Icon` name, shown after the label, such as `"chevron-down"`.', since: "0.4.0" },
      className(),
    ],
    notes: [
      "A visible focus ring shows for keyboard users only.",
      "Primary and danger buttons catch a sweep of light on hover. All motion stops when the system asks for reduced motion.",
      "While `loading`, it has `aria-busy=\"true\"`, so screen readers know it is working.",
    ],
  },
  card: {
    id: "card",
    name: "Card",
    summary: "A white panel with an optional title, description and icon, and your content below. One card can be highlighted, with light travelling round its border.",
    file: "card",
    exportName: "CardDemo",
    props: [
      { name: "title", type: "str", default: '""', description: "The heading. Leave it empty for a card without one." },
      children,
      { name: "description", type: "str", default: '""', description: "A line of grey text under the title." },
      { name: "icon", type: "str", default: '""', description: "An `Icon` name, shown in a tinted tile beside the title.", since: "0.4.0" },
      { name: "highlight", type: "bool", default: "False", description: "Sends light round its border and gives it a soft glow, to set one card apart, such as the plan you recommend.", since: "0.4.0" },
      className(),
    ],
    notes: ["The title is an `h3`, so it fits a page whose sections use `h2`.", "Use `highlight` on one card per page at most: it is meant to draw the eye."],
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
      { name: "justify", type: "str", default: '"start"', description: '`"start"`, `"center"`, `"end"` or `"between"`. `Stack(horizontal=True, justify="end")` lines up a dialog\'s buttons on the right.', since: "0.4.0" },
      className(),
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
      { name: "variant", type: "str", default: '"pills"', description: '`"pills"`, a segmented control, or `"underline"`.', since: "0.4.0" },
      className("the row of tabs"),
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
    since: "0.4.0",
    props: [
      { name: "title", type: "str", description: "The heading, and the name screen readers announce." },
      { name: "on_close", type: "Callable[[], None]", description: "Runs on its close button, on Escape and on a click outside it. Hide it here." },
      children,
      { name: "description", type: "str", default: '""', description: "A line of grey text under the title." },
      { name: "size", type: "str", default: '"md"', description: '`"sm"`, `"md"` or `"lg"`: how wide it can grow.' },
      { name: "icon", type: "str", default: '""', description: "An `Icon` name, shown in a glowing badge beside the title." },
      { name: "tone", type: "str", default: '"default"', description: '`"danger"` makes the icon badge red, for something that can\'t be undone.' },
      className("the panel"),
    ],
    notes: [
      "Show it conditionally and hide it in `on_close`: `Dialog(\"Delete?\", on_close=lambda: set_asking(False), children=...) if asking else None`.",
      "It is the browser's own `dialog`, opened with `showModal()`. Focus moves to its panel, so no focus ring shows until Tab is pressed, and when it closes, by any of the three routes, focus goes back to what opened it.",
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
    since: "0.4.0",
    props: [
      { name: "label", type: "str", description: "The text on its button." },
      { name: "items", type: "list", description: 'A list of dicts: `{"label": "Edit"}`, plus optional `"icon"` (an `Icon` name), `"shortcut"` (shown on the right as a key) and `"danger": True` (red).' },
      { name: "on_select", type: "Callable[[str], None]", description: "Receives the label of the item picked." },
      { name: "align", type: "str", default: '"start"', description: '`"end"` lines the list up with the button\'s right edge, for a menu at the right of a row.' },
      { name: "variant", type: "str", default: '"secondary"', description: "Its button's variant, as on `Button`." },
      { name: "icon", type: "str", default: '"chevron-down"', description: "The icon after its button's label." },
      className("its button"),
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
      { name: "error", type: "str", default: '""', description: "Turns the box red and shows the message below it, in place of the hint.", since: "0.4.0" },
      { name: "icon", type: "str", default: '""', description: 'An `Icon` name, shown inside the box on the left, such as `"search"`.', since: "0.4.0" },
      className("the text box"),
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
      { name: "description", type: "str", default: '""', description: "A line of grey text under the label.", since: "0.4.0" },
      { name: "disabled", type: "bool", default: "False", description: "Locks it as it is: dimmed, and neither mouse nor keyboard can toggle it. From spidder-ui 0.2.0.", since: "0.7.0" },
      className(),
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
      { name: "description", type: "str", default: '""', description: "A line of grey text under the label.", since: "0.4.0" },
      { name: "disabled", type: "bool", default: "False", description: "Locks it as it is: dimmed, and neither a click, the keyboard nor a click on its label toggles it. From spidder-ui 0.4.0, which spidder 0.10.0 installs.", since: "0.10.0" },
      className(),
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
      className("the drop-down box"),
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
      { name: "dot", type: "bool", default: "False", description: "A coloured dot before the label. A green one gently pulses, for something live.", since: "0.4.0" },
      className(),
    ],
    notes: [],
  },
  icon: {
    id: "icon",
    name: "Icon",
    summary: "One of 27 icons, drawn in the current text colour. Button, TextField and Menu take icon names too.",
    file: "icon",
    exportName: "IconDemo",
    since: "0.4.0",
    props: [
      { name: "name", type: "str", description: "One of the 27 names shown above." },
      { name: "size", type: "str", default: '"md"', description: '`"sm"`, `"md"` or `"lg"`.' },
      className("the `svg`"),
    ],
    notes: [
      "It is an inline `svg` with `aria-hidden`: put the meaning in text beside it, or in a label.",
      "The set is one dict, so an app that uses any icon ships all 27 (about 740 B gzipped).",
      "`upload`, `file` and `image` are new in 0.8.1, for the file pickers.",
    ],
  },
  table: {
    id: "table",
    name: "Table",
    alias: "data table",
    summary: "Rows of dicts under labelled columns, with avatar and status-badge columns. Click a header to sort by it, again to reverse, and a third time for the original order.",
    file: "table",
    exportName: "TableDemo",
    since: "0.4.0",
    props: [
      { name: "columns", type: "list", description: 'A list of dicts: `{"key": "age", "label": "Age"}`, plus any of `"align": "right"` for numbers, `"sortable": False`, `"avatar": True` to show a name with its `Avatar`, and `"badge": {"Active": "green", "Away": "amber"}` to show the value as a `Badge` in that tone (others are grey).' },
      { name: "rows", type: "list", description: "A list of dicts, one per row. Each column's `key` picks the value shown." },
      { name: "empty", type: "str", default: '"Nothing here yet"', description: "Shown when there are no rows." },
      { name: "striped", type: "bool", default: "False", description: "Shades every other row." },
      { name: "cell", type: "Callable[[dict, str], Element]", default: "None", description: 'Your own elements in cells: a lambda given the row and the column\'s key, which returns elements for that cell, or `None` for the table\'s own. `cell=lambda row, key: Button("Remove", ...) if key == "actions" else None`. The lambda can use your state. From spidder-ui 0.2.0; see [Props that build elements](/docs/builders).', since: "0.7.0" },
      className(),
    ],
    notes: [
      "It sorts as Python's `sorted` does: numbers as numbers, and rows with equal values keep their order, reversed too. In the demo, Ada and Linus are both 36 and never swap.",
      "Sorting moves the rows' elements; it doesn't rebuild them. The sorted column has `aria-sort`.",
      "A bar marks the row under the pointer.",
      "Without `cell`, a cell shows `str(value)`, or its `Avatar` or `Badge`. A column only your `cell` lambda fills, such as `{\"key\": \"actions\", \"label\": \"\", \"sortable\": False}`, needs no value in the rows if it isn't sortable.",
      "`TableCell(column, row)` is what the table shows in a cell when `cell` gives `None`: text, an `Avatar` or a `Badge`, as the column says. Put it in your lambda to show the table's own cell beside a button of yours: `div(TableCell(STATUS, row), Button(...))`.",
      "When a row's data changes, what your lambda built is updated in place; it is rebuilt only when the lambda's choice for that cell changes.",
      "There is no pagination and no selection yet. A column mixing numbers and text can't be sorted, as in Python.",
    ],
  },
  avatar: {
    id: "avatar",
    name: "Avatar",
    summary: "A person's initials in a coloured circle. The colour comes from the name, so the same person always gets the same one.",
    file: "avatar",
    exportName: "AvatarDemo",
    since: "0.4.0",
    props: [
      { name: "name", type: "str", description: "The person's name. The first letters of its first two words are shown." },
      { name: "size", type: "str", default: '"md"', description: '`"sm"`, `"md"` or `"lg"`.' },
      className(),
    ],
    notes: ["It has `role=\"img\"` with the full name as its label, and shows the name on hover.", "A `Table` column with `\"avatar\": True` puts one beside each name."],
  },
  "file-picker": {
    id: "file-picker",
    name: "FilePicker",
    alias: "file upload, dropzone",
    summary: "Pick one file, by clicking or by dropping it on the picker. Once picked, it shows as a card with its picture, name and size, and buttons to replace or remove it. The preview below has both pickers and `FileThumbnail`; Upload pretends to send.",
    file: "file_picker",
    exportName: "FilePickerDemo",
    since: "0.8.1",
    props: [
      { name: "file", type: "Optional[dict]", description: "The picked file, or `None`: a dict of `\"name\"`, `\"size\"` and `\"type\"`, as a file input or `on_drop` gives it." },
      { name: "on_change", type: "Callable[[Optional[dict]], None]", description: "Receives the new file, or `None` when it is removed. A setter works: `set_photo`." },
      { name: "label", type: "str", default: '""', description: "The label above the picker." },
      { name: "accept", type: "str", default: '""', description: 'The types it takes, as for an input: `".pdf"`, `"image/*"`, `".png,.jpg"`. Checked for dropped files too.' },
      { name: "hint", type: "str", default: '""', description: 'The line under the prompt, such as `"PNG or JPG, up to 5 MB"`.' },
      { name: "max_size", type: "int", default: "0", description: "The largest file in bytes: `5_000_000` is 5 MB. `0` means no limit." },
      { name: "uploading", type: "bool", default: "False", description: "Shows the upload bar and locks the picker: pass `post`'s second name." },
      { name: "progress", type: "float", default: "0", description: "From 0 to 100, for the bar: `post`'s fifth name." },
      { name: "error", type: "str", default: '""', description: "Shows the picker in red, with the message under it: `error or \"\"` from `post`." },
      { name: "disabled", type: "bool", default: "False", description: "Locks it." },
      className(),
    ],
    notes: [
      "A file of the wrong type or size is turned away with a message that names it, such as \"report.docx can't be used: it isn't an accepted type.\" The file already picked stays.",
      "An image shows itself, through `preview()`. Any other file shows a page with its extension on it, such as PDF.",
      "Send the file with `post`: `upload({\"photo\": file})` sends a form, or `upload(file)` the file on its own. See [Files and uploads](/docs/uploads).",
      "The drop area lights up while a file is held over it, without flickering as the drag crosses the text inside, and a file dropped beside it doesn't replace the page.",
      "It is a real file input underneath, so it works from the keyboard, with a focus ring, and screen readers announce it by its label. Picking the file just removed picks it again.",
    ],
  },
  "multi-file-picker": {
    id: "multi-file-picker",
    name: "MultiFilePicker",
    alias: "multiple file upload",
    summary: "Pick several files, by clicking or by dropping them, a few at a time. Each shows with its picture, name and size and a button to remove it, as rows or as a grid of tiles; a header counts them and clears them all.",
    file: "file_picker",
    exportName: "FilePickerDemo",
    since: "0.8.1",
    props: [
      { name: "files", type: "list", description: "The files picked so far, each a dict of `\"name\"`, `\"size\"` and `\"type\"`. Start with `state([])`." },
      { name: "on_change", type: "Callable[[list], None]", description: "Receives the new list: with files added, one removed, or none after Clear." },
      { name: "label", type: "str", default: '""', description: "The label above the picker." },
      { name: "accept", type: "str", default: '""', description: 'The types it takes, as for an input: `".pdf"`, `"image/*"`. Checked for dropped files too.' },
      { name: "hint", type: "str", default: '""', description: "The line under the prompt." },
      { name: "max_size", type: "int", default: "0", description: "The largest each file can be, in bytes. `0` means no limit." },
      { name: "max_files", type: "int", default: "0", description: "How many files there can be. `0` means no limit. When it is full, the drop area says so." },
      { name: "view", type: "str", default: '"list"', description: '`"list"`, rows with a thumbnail, or `"grid"`, square tiles: for photos.' },
      { name: "uploading", type: "bool", default: "False", description: "Shows the upload bar under the files and locks them: `post`'s second name." },
      { name: "progress", type: "float", default: "0", description: "From 0 to 100: `post`'s fifth name." },
      { name: "error", type: "str", default: '""', description: "Shows the picker in red, with the message under it." },
      { name: "disabled", type: "bool", default: "False", description: "Locks it." },
      className(),
    ],
    notes: [
      "New files are added to the list, not put in its place. A file already in it, with the same name and size, isn't added twice.",
      "Files that break `accept` or `max_size` are left out, and the rest are added. A message says which and why: \"notes.txt wasn't added: it isn't an accepted type.\", or for several, how many. Past `max_files` it says \"You can add up to 5 files.\"",
      "The header shows how many files there are and their total size, such as \"3 files · 4.2 MB\". Sizes count in thousands, as `max_size` is written.",
      "Send them with `post`: `upload({\"photos\": files})` sends a form with a `photos` field per file. See [Files and uploads](/docs/uploads).",
      "While uploading, the remove buttons and Clear are hidden or disabled, so the list can't change under an upload.",
    ],
  },
  "file-thumbnail": {
    id: "file-thumbnail",
    name: "FileThumbnail",
    summary: "A picked file's picture: the image itself, or a page with the file's extension on it. The pickers use it; use it to show picked files anywhere else, such as beside a message being written.",
    file: "file_thumbnail",
    exportName: "FileThumbnailDemo",
    since: "0.8.1",
    source: "file_picker",
    sitePreview: true,
    use: {
      intro:
        "When you build your own screen for picked files and want each file shown as a small square, the way a chat app shows attachments above the text box before you press send: a photo as the photo, a PDF as a page marked PDF. Without it, that square is about fifteen lines: check whether the file is an image, call `preview()`, fit the picture, or draw a page with the extension. `FileThumbnail(file)` is those lines, and only those: it draws the square, and nothing else. Names, sizes, buttons and anything else beside it are yours. For example:",
      examples: [
        "A message, comment or support-ticket box with attachments, as in the preview below.",
        "A step to check before sending: \"You're about to send these 3 files\", with each one shown.",
        "The picked file shown where it will go, such as a new product's photo in a preview of the product's card, beside the form.",
      ],
      after: [
        "With `FilePicker` or `MultiFilePicker` you don't need it: they already show each file with it.",
        "It shows only files picked on this page. An image already on your server can't be shown with it, as `preview()` takes only a picked file: use `img(src=...)` for those.",
      ],
    },
    props: [
      { name: "file", type: "dict", description: "A picked file, from a file input, `on_drop` or a picker." },
      { name: "size", type: "str", default: '"md"', description: '`"md"`, a 44px square for a row, or `"fill"`, the whole of its box, for a tile.' },
      className("the box"),
    ],
    notes: [
      "It is always one element, so it can be a list row of its own: `[FileThumbnail(f, key=f[\"name\"]) for f in files]`. Give each a `key`.",
      "Images are shown with `preview()`, which frees the picture's memory when the file changes or the thumbnail leaves the page.",
      "A hairline edge is drawn over the picture, so a white image keeps its shape on a white page.",
    ],
  },
  progress: {
    id: "progress",
    name: "Progress",
    alias: "progress bar",
    summary: "A progress bar, with an optional label and the percentage above it.",
    file: "progress",
    exportName: "ProgressDemo",
    since: "0.4.0",
    props: [
      { name: "value", type: "float", description: "From 0 to 100. Values outside are clamped." },
      { name: "label", type: "str", default: '""', description: "Shown above the bar with the percentage, and read out by screen readers." },
      { name: "tone", type: "str", default: '"accent"', description: '`"accent"` or `"green"`, for done.' },
      className(),
    ],
    notes: ["It has `role=\"progressbar\"` with `aria-valuenow`, so screen readers announce the value.", "The bar slides to a new value, and a light shimmers across it."],
  },
  skeleton: {
    id: "skeleton",
    name: "Skeleton",
    alias: "placeholder",
    summary: "A shimmering placeholder in the shape of content that is still loading.",
    file: "skeleton",
    exportName: "SkeletonDemo",
    since: "0.4.0",
    props: [
      { name: "width", type: "str", default: '"100%"', description: 'Any CSS width: `"60%"` for a line of text, `"2.5rem"` for an avatar.' },
      { name: "height", type: "str", default: '"1rem"', description: "Any CSS height." },
      { name: "round", type: "bool", default: "False", description: "A circle or pill instead of a rounded rectangle." },
      className(),
    ],
    notes: ["It is hidden from screen readers: announce the loading with a `Spinner` or in the page."],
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
      className(),
    ],
    notes: ["It has `role=\"alert\"`: a screen reader announces it as soon as it appears."],
  },
  spinner: {
    id: "spinner",
    name: "Spinner",
    alias: "loader",
    summary: "A loading indicator with a label: a spinning ring, or three dots bouncing in a wave.",
    file: "spinner",
    exportName: "SpinnerDemo",
    props: [
      { name: "label", type: "str", default: '"Loading"', description: 'Shown beside it, and announced by screen readers. From 0.4.0, `""` shows the spinner alone, still announced as "Loading".' },
      { name: "size", type: "str", default: '"md"', description: '`"sm"`, `"md"` or `"lg"`.', since: "0.4.0" },
      { name: "variant", type: "str", default: '"ring"', description: '`"ring"`, a spinning arc, or `"dots"`, three dots bouncing in a wave.', since: "0.4.0" },
      className(),
    ],
    notes: [
      "It has `role=\"status\"`. `AsyncView` shows the dots for you while a `fetch` is loading.",
      "With reduced motion, the ring turns slowly and the dots pulse gently instead.",
    ],
  },
  toast: {
    id: "toast",
    name: "Toast",
    alias: "notification",
    summary: "A dark glass message in the corner of the screen that closes itself after a few seconds, with a thin bar showing the time left, or when its × is clicked.",
    file: "toast",
    exportName: "ToastDemo",
    props: [
      { name: "message", type: "str", description: "The text." },
      { name: "on_close", type: "Callable[[], None]", description: "Runs when it closes, by its timer or its ×. Hide it here." },
      { name: "seconds", type: "float", default: "3", description: "How long it stays." },
      { name: "tone", type: "str", default: '"info"', description: '`"info"`, `"success"` or `"error"`.' },
      { name: "title", type: "str", default: '""', description: "A bold line above the message.", since: "0.4.0" },
      className("the toast"),
    ],
    notes: [
      "Show it conditionally and hide it in `on_close`: `Toast(\"Saved\", on_close=lambda: set_saved(False)) if saved else None`.",
      "Its timer is an `after`, so it belongs to the toast: close it early and the timer is cancelled with it.",
    ],
  },
  "async-view": {
    id: "async-view",
    name: "AsyncView",
    summary: "What to show while data loads: bouncing dots while loading, an Alert on error (with a Try again button if you want one), and your content once it has arrived.",
    file: "async_view",
    exportName: "AsyncViewDemo",
    props: [
      { name: "loading", type: "bool", description: "The `loading` value from `fetch`." },
      { name: "error", type: "Optional[str]", default: "None", description: "The `error` value from `fetch`." },
      { name: "children", type: "element or list", default: "None", description: "Shown once the data is here." },
      { name: "label", type: "str", default: '"Loading"', description: "The Spinner's label." },
      { name: "on_retry", type: "Callable[[], None]", default: "None", description: "Adds a Try again button to the error. Pass `fetch`'s `reload`.", since: "0.4.0" },
      className("the element around what it shows"),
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
      { id: "customise", label: "Making it yours" },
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
    group: "Files",
    items: [
      { id: "file-picker", label: "FilePicker" },
      { id: "multi-file-picker", label: "MultiFilePicker" },
      { id: "file-thumbnail", label: "FileThumbnail" },
    ],
  },
  {
    group: "Display",
    items: [
      { id: "table", label: "Table" },
      { id: "badge", label: "Badge" },
      { id: "avatar", label: "Avatar" },
      { id: "icon", label: "Icon" },
      { id: "alert", label: "Alert" },
    ],
  },
  {
    group: "Feedback",
    items: [
      { id: "spinner", label: "Spinner" },
      { id: "progress", label: "Progress" },
      { id: "skeleton", label: "Skeleton" },
      { id: "toast", label: "Toast" },
      { id: "async-view", label: "AsyncView" },
    ],
  },
] as const;

/** Where a page of the components section is: the overview is /components, the rest /components/<id>. */
export function componentsHref(id: string): string {
  return id === "overview" ? "/components" : `/components/${id}`;
}

/** The components as pages, for the sidebar and Previous and Next. */
export const componentsPagedToc = componentsToc.map((g) => ({
  group: g.group,
  items: g.items.map((item) => ({ href: componentsHref(item.id), label: item.label })),
}));

/** An old link to a part of the single page, /components#dialog, and its page now. */
export const componentsAnchors: Record<string, string> = Object.fromEntries(
  componentsToc.flatMap((g) => g.items.map((item) => [item.id, componentsHref(item.id)])),
);
