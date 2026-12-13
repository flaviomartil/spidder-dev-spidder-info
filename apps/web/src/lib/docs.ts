/** The docs page's sections, in order. The sidebar and the page both read this, so they can't disagree. */
export const docsToc = [
  {
    group: "Introduction",
    items: [
      { id: "overview", label: "What is spidder?" },
      { id: "features", label: "Features" },
      { id: "mental-model", label: "How it works" },
      { id: "comparison", label: "Compared with React" },
      { id: "status", label: "Status and requirements" },
    ],
  },
  {
    group: "Getting started",
    items: [
      { id: "quick-start", label: "Quick start" },
      { id: "projects", label: "Projects and builds" },
      { id: "styling", label: "Styling with Tailwind" },
      { id: "tutorials", label: "Tutorial: first component" },
    ],
  },
  {
    group: "Guide",
    items: [
      { id: "components", label: "Components" },
      { id: "state", label: "State" },
      { id: "computed", label: "Computed values" },
      { id: "elements", label: "Elements and attributes" },
      { id: "events", label: "Events" },
      { id: "forms", label: "Forms and input" },
      { id: "conditionals", label: "Conditional rendering" },
      { id: "lists", label: "Lists and keys" },
      { id: "helpers", label: "Helpers and constants" },
    ],
  },
  {
    group: "Composition",
    items: [
      { id: "props", label: "Props" },
      { id: "children", label: "Children" },
      { id: "callbacks", label: "Callbacks" },
      { id: "builders", label: "Props that build elements" },
    ],
  },
  {
    group: "Time and data",
    items: [
      { id: "lifetime", label: "Lifetime" },
      { id: "fetching", label: "Fetching data" },
      { id: "sending", label: "Sending data" },
      { id: "uploads", label: "Files and uploads" },
    ],
  },
  {
    group: "Apps",
    items: [
      { id: "imports", label: "Multiple files" },
      { id: "pages", label: "Pages" },
      { id: "release", label: "Release builds" },
      { id: "library", label: "Component library" },
    ],
  },
  {
    group: "Reference",
    items: [
      { id: "expressions", label: "Supported Python" },
      { id: "python-semantics", label: "Python semantics" },
      { id: "errors", label: "Compiler errors" },
      { id: "cli", label: "CLI: spidder" },
      { id: "limitations", label: "Limitations" },
      { id: "glossary", label: "Glossary" },
    ],
  },
] as const;

export type DocsSectionId = (typeof docsToc)[number]["items"][number]["id"];

/** Every section, flattened, for lookups by id. */
export const docsSections: readonly { id: DocsSectionId; label: string }[] = docsToc.flatMap((g) => [...g.items]);

/** Where a section's page is: the first is /docs itself, the rest /docs/<id>. */
export function docsHref(id: DocsSectionId): string {
  return id === "overview" ? "/docs" : `/docs/${id}`;
}

/** The sidebar's list of pages. */
export const docsPagedToc = docsToc.map((g) => ({
  group: g.group,
  items: g.items.map((item) => ({ href: docsHref(item.id), label: item.label })),
}));

/** The group a section is in, for the eyebrow over its title. */
export function docsGroupOf(id: DocsSectionId): string {
  return docsToc.find((g) => g.items.some((item) => item.id === id))!.group;
}
