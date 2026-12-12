import type { ChapterSlug } from "./learn";

/**
 * The examples page: apps from the compiler repo's examples/ folder, which
 * `pnpm demos` copies into spidder/examples/ and compiles. The notes below
 * describe that code: keep them true when the examples change.
 */
export type Example = {
  /** The file name without `.py`, and the section's id. */
  id: string;
  title: string;
  /** The component the page mounts: the file's last one. */
  exportName: string;
  /** One line: what the app is. */
  summary: string;
  /** What to look at in the code. `code` spans are written in backticks. */
  notice: string[];
  /** Other files it needs, relative to spidder/examples/, shown after the entry. */
  files?: string[];
  /** Tutorial chapters that teach what it uses. */
  chapters: ChapterSlug[];
};

export const exampleGroups: { group: string; intro: string; examples: Example[] }[] = [
  {
    group: "First steps",
    intro: "One component each: state, events, showing and hiding, and lists.",
    examples: [
      {
        id: "counter",
        title: "Counter",
        exportName: "Counter",
        summary: "A number and a button: the smallest app that changes.",
        notice: [
          "`state(0)` gives the value and its setter: `count, set_count`.",
          "`on_click=lambda: set_count(count + 1)` is the whole event handler.",
          "A click writes one thing: the heading's text. The button and the page around it are built once and never written again.",
        ],
        chapters: ["first-component", "live-values", "events"],
      },
      {
        id: "toggle",
        title: "Show and hide",
        exportName: "Toggle",
        summary: "A details panel that opens and closes, and a message that appears after three clicks.",
        notice: [
          "`a if is_open else b` in the children swaps a whole part of the page.",
          "`else None` shows nothing at all.",
          "Only flipping between shown and hidden rebuilds; the count inside the panel still updates one text node.",
        ],
        chapters: ["conditionals"],
      },
      {
        id: "todos",
        title: "Todo list",
        exportName: "Todos",
        summary: "Add, tick, delete, reverse and clear: a list kept in state.",
        notice: [
          "A list is a value: build a new one, such as `todos + [new]`, and pass it to the setter.",
          "`key=todo[\"id\"]` on each row lets reversing the list move rows instead of rebuilding them.",
          "`[t for t in todos if not t[\"done\"]]` clears the finished ones.",
        ],
        chapters: ["lists", "python"],
      },
    ],
  },
  {
    group: "Building up",
    intro: "Components of your own, values worked out from state, and an app split into files.",
    examples: [
      {
        id: "tasks",
        title: "Tasks, with components",
        exportName: "Tasks",
        summary: "A task list built from small components: Badge, Button, Card and a row per task.",
        notice: [
          "`TaskRow(task, on_toggle=..., on_delete=...)` passes data down and callbacks up.",
          "`Card(\"Actions\", children=...)` places what it is given wherever its body puts `children`.",
          "Typed parameters, such as `on_toggle: Callable[[int], None]`, are checked at every call.",
        ],
        chapters: ["props", "children-callbacks"],
      },
      {
        id: "cart",
        title: "Cart totals",
        exportName: "Cart",
        summary: "Item count, total and tax, worked out from the items.",
        notice: [
          "`total = sum(...)` in the component body is a live value: it is worked out again when `items` changes.",
          "No dependency list: spidder sees what each value reads.",
          "`{total:.2f}` formats the way Python does.",
        ],
        chapters: ["computed", "python"],
      },
      {
        id: "dashboard",
        title: "Dashboard, in three files",
        exportName: "Dashboard",
        summary: "Two goals with progress, using components imported from other files.",
        notice: [
          "`from ui import Button, Card` and `from widgets.stat import Stat` import the Python way.",
          "Each file is compiled with the app and checked against the others: a wrong prop is an error at your line.",
        ],
        files: ["ui.py", "widgets/stat.py"],
        chapters: ["files", "props"],
      },
    ],
  },
  {
    group: "Real apps",
    intro: "Data from a server, timers, and the component library that ships with spidder.",
    examples: [
      {
        id: "team",
        title: "Team, loaded from a server",
        exportName: "Team",
        summary: "A list fetched as JSON, details fetched for whoever you pick, and a clock that ticks.",
        notice: [
          "`team, loading, error, reload = fetch(\"/team.json\")` gives the data and its state.",
          "`fetch(f\"/team/{member_id}.json\")` reads a prop, so picking someone else fetches again by itself.",
          "`every(1, ...)` ticks while the clock is on the page and stops when it leaves.",
          "`AsyncView` shows a spinner, an error or the list.",
        ],
        chapters: ["fetching", "lifetime", "library"],
      },
      {
        id: "gallery",
        title: "Settings page",
        exportName: "Gallery",
        summary: "Tabs, text fields, a select, a checkbox and a switch, with no classes of its own.",
        notice: [
          "Every control comes from `spidder.ui`, already styled and accessible.",
          "`on_input=lambda v: (set_name(v), set_saved(False))` runs two setters in order.",
        ],
        chapters: ["library", "forms"],
      },
      {
        id: "projects",
        title: "Projects table",
        exportName: "Projects",
        summary: "A sortable table, a menu of actions, and a dialog that asks before deleting everything.",
        notice: [
          "`Table(COLUMNS, projects)` sorts when you click a header.",
          "`Dialog(...) if confirming else None`: the dialog exists only while it is open.",
          "`open_tasks = sum(...)` keeps the badge's total right, even after Delete all.",
          "`Toast(notice, ...) if notice else None` shows a message, and hides it again.",
        ],
        chapters: ["library", "computed"],
      },
    ],
  },
];

export const allExamples = exampleGroups.flatMap((g) => g.examples);

/** The examples as pages: the introduction at /examples, then one page each. */
export const examplesPagedToc = [
  { group: "Introduction", items: [{ href: "/examples", label: "How to use these" }] },
  ...exampleGroups.map((g) => ({ group: g.group, items: g.examples.map((e) => ({ href: `/examples/${e.id}`, label: e.title })) })),
];
