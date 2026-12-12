/** Facts about spidder that the site states. Keep them true. */
export const site = {
  name: "spidder",
  tagline: "Web UIs in Python. Updated surgically.",
  description:
    "Write web interfaces in plain Python. spidder compiles them ahead of time to JavaScript that updates exactly the DOM node that changed. No virtual DOM, no Python interpreter in the browser.",
  status: "Pre-alpha",
  /** The version on PyPI. */
  version: "0.4.0",
  /** The next release: what is on the compiler's main line but not on PyPI yet. */
  nextVersion: "0.5.0",
  install: "pip install spidder",
  pypi: "https://pypi.org/project/spidder/",
  /** The organization's public page. The compiler's repo inside it is still private. */
  githubOrg: "https://github.com/spidder-dev",
  /** The repo is private until launch: leave this null so no dead link ships. */
  github: null as string | null,
};

export const nav = [
  { href: "/#how", label: "How it works" },
  { href: "/#lists", label: "Performance" },
  { href: "/#roadmap", label: "Roadmap" },
  { href: "/docs/learn", label: "Learn" },
  { href: "/docs", label: "Docs" },
  { href: "/components", label: "Components" },
  { href: "/examples", label: "Examples" },
];
