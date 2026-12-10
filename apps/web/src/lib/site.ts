/** Facts about spidder that the site states. Keep them true. */
export const site = {
  name: "spidder",
  tagline: "Python in. Surgical DOM out.",
  description:
    "Write web interfaces in plain Python. spidder compiles them ahead of time to JavaScript that updates exactly the DOM node that changed. No virtual DOM, no Python interpreter in the browser.",
  status: "Pre-alpha",
  /** The repo is private until launch: leave this null so no dead link ships. */
  github: null as string | null,
};

export const nav = [
  { href: "/#how", label: "How it works" },
  { href: "/#python", label: "Python" },
  { href: "/#lists", label: "Performance" },
  { href: "/#roadmap", label: "Roadmap" },
  { href: "/docs/learn", label: "Learn" },
  { href: "/docs", label: "Docs" },
];
