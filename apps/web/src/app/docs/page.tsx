import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CodeBlock } from "@/components/docs/CodeBlock";
import { DocsMobileToc, DocsSidebar } from "@/components/docs/DocsToc";
import { LiveExample } from "@/components/docs/LiveExample";
import { A, C, Callout, DocSection, H3, List, P, Step, Strong, Table } from "@/components/docs/prose";
import { ErrorTerminal, type CapturedError } from "@/components/sections/ErrorTerminal";
import { Footer } from "@/components/site/Footer";
import { readDemo } from "@/lib/demos";
import { lineOf } from "@/lib/highlight";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Docs",
  description: "Learn spidder: build web interfaces in plain Python, compiled ahead of time to surgical DOM updates.",
};

const errorCases = [
  { id: "typo", label: "A typo", file: "typo.py" },
  { id: "mutation", label: "Mutating state", file: "mutation.py" },
  { id: "statement_if", label: "An if statement", file: "statement_if.py" },
];

/** The compiler's own lists, from crates/spidder-compiler/src/analyse.rs. */
const elements = [
  "div", "span", "p", "h1", "h2", "h3", "h4", "h5", "h6", "button", "input", "textarea", "label", "a", "ul",
  "ol", "li", "section", "header", "footer", "nav", "main", "form", "img", "table", "thead", "tbody", "tr", "td", "th",
];
const attributes = [
  "id", "type", "value", "name", "placeholder", "href", "src", "alt", "target", "rel", "disabled", "checked", "rows",
  "cols", "for_", "aria_label",
];

const features = [
  ["Just Python", "Conditionals are `x if cond else y`, lists are comprehensions. No new syntax and no JSX."],
  ["Surgical updates", "Each value is wired to the nodes it feeds at build time. A change writes only those nodes."],
  ["No virtual DOM", "Your component body runs once. Nothing re-renders, so nothing needs diffing."],
  ["Errors at build time", "Unsupported code is rejected with a file, line, column and a suggested fix."],
  ["Python semantics", "`[]` is falsy, `==` compares lists by value, `sorted()` sorts numbers as numbers."],
  ["Keyed lists", "Rows keep their identity across changes, and the runtime moves the fewest nodes it can."],
  ["Readable output", "The generated JavaScript is plain code you can read and step through in DevTools."],
  ["Bring your own CSS", "`className` takes any classes. The examples use Tailwind CSS."],
];

/** Render `code` spans in a short string. */
function Inline({ text }: { text: string }) {
  return <>{text.split(/(`[^`]+`)/).map((part, i) => (part.startsWith("`") ? <C key={i}>{part.slice(1, -1)}</C> : part))}</>;
}

export default async function DocsPage() {
  // The tutorial shows the exact files its live example runs.
  const [tutorialPy, tutorialJs] = await Promise.all([
    readDemo("spidder/docs_counter.py"),
    readDemo("public/live/docs_counter.js"),
  ]);
  const errors: CapturedError[] = await Promise.all(
    errorCases.map(async (c) => ({ ...c, output: (await readDemo(`public/live/errors/${c.id}.txt`)).trimEnd() })),
  );

  return (
    <>
      <main className="relative isolate pt-32 pb-24 sm:pt-36">
        <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-[520px] bg-grid [mask-image:radial-gradient(60%_70%_at_50%_0%,black,transparent)]" />
        <div aria-hidden className="absolute top-[-280px] left-1/2 -z-10 h-[460px] w-[820px] -translate-x-1/2 rounded-full bg-venom/[0.10] blur-[130px]" />

        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <header className="max-w-3xl">
            <p className="eyebrow">Documentation</p>
            <h1 className="mt-4 text-[clamp(2.3rem,5.2vw,3.6rem)] leading-[1.02] font-semibold tracking-[-0.04em] text-balance">
              Build for the web in the Python you already know.
            </h1>
            <p className="mt-5 text-[17px] leading-relaxed text-pretty text-silk-2">
              Everything spidder does today: what it is, how to compile your first component, a guide to each feature,
              and a reference for every rule the compiler enforces.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-2.5 text-[12.5px]">
              <span className="rounded-full bg-venom/15 px-2.5 py-1 font-medium text-venom-bright">{site.status}</span>
              <span className="rounded-full border border-white/10 px-2.5 py-1 font-mono text-silk-2">spidder 0.1.0</span>
              <span className="rounded-full border border-white/10 px-2.5 py-1 text-silk-2">Covers Phase 0 and Phase 1</span>
            </div>
          </header>

          <div className="mt-14 grid gap-12 lg:grid-cols-[220px_minmax(0,1fr)] xl:gap-16">
            <DocsSidebar />

            <article className="min-w-0 max-w-[760px]">
              <DocsMobileToc />

              {/* ---------------- Introduction ---------------- */}

              <DocSection id="overview" eyebrow="Introduction" title="What is spidder?">
                <P>
                  spidder is a <Strong>compiler for building web user interfaces in Python</Strong>. You write components
                  as ordinary Python functions. Before anything reaches the browser, spidder turns them into small,
                  readable JavaScript that builds the page and then updates{" "}
                  <Strong>exactly the DOM node whose value changed</Strong>.
                </P>
                <P>
                  There is no virtual DOM, no diffing, and no Python interpreter shipped to the browser. The browser
                  receives only the compiled module and a runtime of about 5 KB gzipped.
                </P>
                <CodeBlock
                  lang="python"
                  title="counter.py"
                  code={`from spidder import component, state, div, h1, button


@component
def Counter():
    count, set_count = state(0)

    return div(
        h1(f"Clicks: {count}", className="text-4xl font-bold"),
        button("Increment", on_click=lambda: set_count(count + 1)),
    )`}
                />
                <P>
                  That is a complete spidder app. When the button is clicked, the one text node inside the{" "}
                  <C>&lt;h1&gt;</C> is rewritten. Nothing else on the page is touched or even looked at.
                </P>
                <H3>Who it is for</H3>
                <List>
                  <li>
                    <Strong>Python developers</Strong> who want a fast front end without switching to JavaScript and its
                    tooling.
                  </li>
                  <li>
                    <Strong>Students</Strong> who know Python and are meeting the web for the first time.
                  </li>
                  <li>
                    <Strong>Data and ML teams</Strong> whose back end is already Python and who want the UI in the same
                    language.
                  </li>
                </List>
              </DocSection>

              <DocSection id="features" title="Features">
                <div className="my-6 grid gap-3 sm:grid-cols-2">
                  {features.map(([title, body]) => (
                    <div key={title} className="rounded-xl border border-white/[0.07] bg-ink-900 p-5">
                      <h3 className="text-[15px] font-semibold text-silk">{title}</h3>
                      <p className="mt-1.5 text-[14px] leading-relaxed text-silk-2">
                        <Inline text={body} />
                      </p>
                    </div>
                  ))}
                </div>
              </DocSection>

              <DocSection id="mental-model" title="How it works">
                <P>
                  The one idea to hold on to: <Strong>a component body runs exactly once</Strong>, when the component is
                  created. It builds real DOM nodes and connects each reactive value to the nodes that show it. It is
                  never called again.
                </P>
                <P>
                  React re-runs your component on every change, builds a new virtual tree, and compares it with the old
                  one to find what to update. spidder works out those connections ahead of time instead, so at run time
                  there is nothing to compare. This is the model Solid.js and Leptos use, reached from Python.
                </P>
                <H3>The compiler pipeline</H3>
                <Table
                  head={["Stage", "What happens"]}
                  rows={[
                    [<Strong key="a">1. Parse</Strong>, <>Your <C>.py</C> file is parsed by <C>ruff_python_parser</C>, the parser Ruff uses.</>],
                    [<Strong key="b">2. Analyse</Strong>, <>spidder checks the code stays inside the supported subset, then records which DOM node every value feeds (the <C>ComponentIR</C>).</>],
                    [<Strong key="c">3. Generate</Strong>, <>The IR becomes a JavaScript module. A WebAssembly back end is planned; it replaces only this stage.</>],
                  ]}
                />
                <H3>What runs in the browser</H3>
                <P>
                  Each piece of state becomes a <Strong>signal</Strong>: a value that remembers who reads it. Each place a
                  value is shown becomes an <Strong>effect</Strong>: a tiny function that writes one node. Setting a
                  signal re-runs only the effects that read it. Static text gets no effect at all.
                </P>
                <Callout kind="note" title="Your Python never runs">
                  The <C>spidder</C> package you import from holds declarations only, so editors can autocomplete and
                  type-check your components. Running the file with Python raises an error telling you to compile it with{" "}
                  <C>spidderc</C> instead.
                </Callout>
              </DocSection>

              <DocSection id="comparison" title="Compared with React">
                <P>If you have used React, most ideas map across directly.</P>
                <Table
                  head={["", "React", "spidder"]}
                  rows={[
                    ["Language", "JavaScript or TypeScript, plus JSX", "Python"],
                    ["Component runs", "On every update", "Once"],
                    ["Finding changes", "Virtual DOM diff at run time", "Worked out at build time"],
                    ["State", <C key="s1">const [n, setN] = useState(0)</C>, <C key="s2">n, set_n = state(0)</C>],
                    ["Conditionals", <C key="c1">{"{ok ? <A/> : <B/>}"}</C>, <C key="c2">a() if ok else b()</C>],
                    ["Lists", <C key="l1">{"items.map(i => <li key={i.id}>…</li>)"}</C>, <C key="l2">{'[li(…, key=i["id"]) for i in items]'}</C>],
                    ["Effect dependencies", "Dependency arrays, written by hand", "Found by the compiler"],
                    ["Mutating state in place", "Compiles, then the UI silently goes stale", "Rejected at build time"],
                  ]}
                />
                <Callout kind="tip" title="Where the speed comes from">
                  The win over React comes from skipping the virtual DOM, not from WebAssembly. WASM cannot touch the DOM
                  directly; it goes through JavaScript either way. That is why version 1 emits JavaScript.
                </Callout>
              </DocSection>

              <DocSection id="status" title="Status and requirements">
                <P>
                  spidder is <Strong>pre-alpha</Strong>. It compiles a deliberately small part of Python and is not ready
                  for production. What it accepts is tested hard: 48 compiler tests, 56 checks in a real headless Chrome,
                  and a seeded stress test of 5,200 random list operations.
                </P>
                <Table
                  head={["You need", "For"]}
                  rows={[
                    [<>Rust <C key="r">1.98+</C></>, "Building the compiler, until it ships inside a Python wheel"],
                    ["Any static file server", <>Serving the output, e.g. <C key="h">python3 -m http.server</C></>],
                    ["A modern browser", "Running it. The output is an ES module."],
                    [<>Python <C key="p">3.10+</C>, optional</>, <>Editor support from the <C key="s">spidder</C> package</>],
                  ]}
                />
                <Callout kind="note" title="Installing">
                  spidder is not on PyPI yet. The plan is <C>pip install spidder</C>, with the compiler bundled in the
                  wheel so you never install Rust. Until then, build it from the repository as shown below.
                </Callout>
              </DocSection>

              {/* ---------------- Getting started ---------------- */}

              <DocSection id="quick-start" eyebrow="Getting started" title="Quick start">
                <P>From a checkout of the spidder repository:</P>
                <CodeBlock
                  lang="bash"
                  title="Terminal"
                  code={`# Compile a component. Writes dist/counter.js and dist/runtime.js
cargo run --bin spidderc -- examples/counter.py --out-dir dist

# Serve the folder, then open http://localhost:8000
python3 -m http.server -d dist`}
                />
                <P>
                  The output is an ES module that exports the component as a function. Call it with the element to mount
                  into:
                </P>
                <CodeBlock
                  lang="tsx"
                  title="dist/index.html"
                  code={`<div id="app"></div>
<script type="module">
  import { Counter } from "./counter.js";
  Counter(document.getElementById("app"));
</script>`}
                />
                <P>
                  The examples style themselves with Tailwind, so their page loads Tailwind too. spidder itself needs no
                  CSS.
                </P>
              </DocSection>

              <DocSection id="tutorials" title="Tutorial: your first component">
                <P>
                  Build a counter with an increment and a reset button, compile it, and read exactly what spidder
                  generates. About five minutes.
                </P>

                <Step n={1} title="Write the component">
                  <P>
                    Create <C>counter.py</C>. A component is a function decorated with <C>@component</C> that returns one
                    element.
                  </P>
                  <CodeBlock lang="python" title="counter.py" code={tutorialPy} />
                  <List>
                    <li>
                      <C>state(0)</C> declares a reactive value and returns it with its setter.
                    </li>
                    <li>
                      Positional arguments are children. <C>children=[...]</C> does the same, and reads better for long
                      lists.
                    </li>
                    <li>
                      <C>on_click</C> takes a <C>lambda</C> that calls a setter.
                    </li>
                  </List>
                </Step>

                <Step n={2} title="Compile it">
                  <CodeBlock
                    lang="bash"
                    title="Terminal"
                    code={`cargo run --bin spidderc -- counter.py --out-dir dist
# compiled counter.py -> dist/counter.js`}
                  />
                </Step>

                <Step n={3} title="Mount it">
                  <P>
                    Add a <C>dist/index.html</C> that imports <C>Counter</C> and calls it with a target element, as in
                    the <A href="#quick-start">quick start</A>, then serve the folder.
                  </P>
                </Step>

                <Step n={4} title="Try it">
                  <P>
                    Here is that exact file, compiled by <C>spidderc</C> and running on this page. The count in the
                    frame&apos;s header goes up by one per click: one text node written, nothing else.
                  </P>
                  <LiveExample src="/live/docs_counter.js" exportName="Counter" title="counter.py, compiled and running" />
                </Step>

                <Step n={5} title="Read what it generated">
                  <P>
                    The full output, unedited. The marked line is the only one that runs again when you click: one effect,
                    writing one text node. The button labels get plain text nodes and no effect, because they never
                    change.
                  </P>
                  <CodeBlock lang="javascript" title="dist/counter.js" code={tutorialJs} mark={[lineOf(tutorialJs, "__rt.effect(")]} />
                </Step>
              </DocSection>

              {/* ---------------- Guide ---------------- */}

              <DocSection id="components" eyebrow="Guide" title="Components">
                <P>
                  A component is a Python function decorated with <C>@component</C>. Its body holds{" "}
                  <C>state(...)</C> declarations followed by one <C>return</C> of a single element.
                </P>
                <CodeBlock
                  lang="python"
                  code={`from spidder import component, state, div, p


@component
def Greeting():
    name, set_name = state("world")
    return div(p(f"Hello, {name}!"))`}
                />
                <Table
                  head={["Rule", "Detail"]}
                  rows={[
                    ["The body runs once", <>Anything that changes belongs in the view, as an expression.</>],
                    [<>Only <C key="s">state(...)</C> before <C key="r">return</C></>, <>Other statements, like <C key="t">total = n + 1</C> or an <C key="i">if</C>, are rejected with an explanation.</>],
                    ["One component per file", <>The compiler compiles the first <C key="c">@component</C> it finds.</>],
                    ["Export name = function name", <><C key="d">def Counter()</C> becomes <C key="e">export function Counter(target)</C>.</>],
                  ]}
                />
                <Callout kind="warning">
                  Only the <Strong>first</Strong> <C>@component</C> in a file is compiled. A second one is skipped without
                  an error, so keep one component per file.
                </Callout>
              </DocSection>

              <DocSection id="state" title="State">
                <P>
                  <C>state(initial)</C> declares a reactive value. Unpack it into exactly two names: the value and its
                  setter.
                </P>
                <CodeBlock
                  lang="python"
                  code={`count, set_count = state(0)          # number
is_open, set_open = state(False)     # bool
name, set_name = state("Ada")        # string
todos, set_todos = state([])         # list
user, set_user = state({"id": 1})    # dict`}
                />
                <List>
                  <li>
                    <Strong>Reading</Strong> a value in the view subscribes that one node to it. There are no dependency
                    arrays.
                  </li>
                  <li>
                    <Strong>Writing</Strong> happens only through the setter, called from an event handler:{" "}
                    <C>set_count(count + 1)</C>.
                  </li>
                  <li>
                    <Strong>The initial value decides the kind</Strong> (scalar, list or dict). The compiler uses it to
                    apply Python&apos;s rules where JavaScript&apos;s differ. See{" "}
                    <A href="#python-semantics">Python semantics</A>.
                  </li>
                </List>
                <H3>Treat state as immutable</H3>
                <P>
                  To change a list or dict, build a new one and pass it to the setter. Changing it in place, as in{" "}
                  <C>todos.append(x)</C>, would never notify the UI, so the compiler rejects it.
                </P>
                <CodeBlock
                  lang="python"
                  code={`set_todos(todos + [new_todo])                                         # add
set_todos([t for t in todos if t["id"] != todo["id"]])                # remove
set_todos([{**t, "done": True} if t["id"] == todo["id"] else t
           for t in todos])                                           # update one
set_todos(list(reversed(todos)))                                      # reorder`}
                />
              </DocSection>

              <DocSection id="elements" title="Elements and attributes">
                <P>
                  Import an element by its HTML tag name. Positional arguments are children. Keyword arguments are{" "}
                  <C>className</C>, attributes, <C>on_*</C> handlers, <C>key</C>, or <C>children</C>.
                </P>
                <CodeBlock
                  lang="python"
                  code={`div(
    h2("Sign up", className="text-xl font-semibold"),
    label("Name", for_="name"),                        # for_ becomes for
    input(id="name", type="text", placeholder="Your name"),
    a("Read the docs", href="/docs", className="underline"),
    button("Close", aria_label="Close dialog"),        # aria_label becomes aria-label
    className="flex flex-col gap-3",
)`}
                />
                <H3>Children</H3>
                <P>
                  A child can be a string, an f-string or other text expression, an element, a conditional, or a list
                  comprehension. These two lines are the same:
                </P>
                <CodeBlock
                  lang="python"
                  code={`div(h1("Title"), p("Body"))
div(children=[h1("Title"), p("Body")])`}
                />
                <H3>Elements</H3>
                <div className="my-4 flex flex-wrap gap-1.5">
                  {elements.map((e) => (
                    <C key={e}>{e}</C>
                  ))}
                </div>
                <H3>Attributes</H3>
                <div className="my-4 flex flex-wrap gap-1.5">
                  {attributes.map((a) => (
                    <C key={a}>{a}</C>
                  ))}
                </div>
                <P>
                  <C>for_</C> has a trailing underscore because <C>for</C> is a Python keyword. Any other attribute name is
                  a compile error.
                </P>
                <Callout kind="warning" title="className and attribute values must be literal strings">
                  <C>className=&quot;a&quot; if on else &quot;b&quot;</C> is rejected; dynamic <C>className</C> is the
                  next milestone. Attribute values must be literal strings too: <C>href=url</C> is not supported yet.
                </Callout>
              </DocSection>

              <DocSection id="events" title="Events">
                <P>
                  A keyword starting with <C>on_</C> binds the DOM event of that name: <C>on_click</C> listens for{" "}
                  <C>click</C>, <C>on_submit</C> for <C>submit</C>, and so on.
                </P>
                <CodeBlock
                  lang="python"
                  code={`button("+1", on_click=lambda: set_count(count + 1))
button("Reset", on_click=lambda: set_count(0))
button("Toggle", on_click=lambda: set_open(not is_open))`}
                />
                <P>
                  A handler must be a <C>lambda</C> whose body is one call to a setter, with one argument.
                </P>
                <Table
                  head={["Handler", "Result"]}
                  rows={[
                    [<C key="1">lambda: set_count(count + 1)</C>, "OK"],
                    [<C key="2">lambda: (set_a(1), set_b(2))</C>, "Rejected: one setter call per handler"],
                    [<C key="3">lambda: todos.append(x)</C>, "Rejected: changes state in place (the error shows the fix)"],
                    [<C key="4">lambda e: set_name(e.target.value)</C>, "Rejected: reading the event isn't supported yet"],
                  ]}
                />
              </DocSection>

              <DocSection id="conditionals" title="Conditional rendering">
                <P>Use Python&apos;s conditional expression. There is no separate API.</P>
                <CodeBlock
                  lang="python"
                  code={`div(
    p("Details") if is_open else p("Hidden"),          # swap subtrees
    span("Too many clicks") if count >= 3 else None,   # None renders nothing
    button("Hide" if is_open else "Show"),             # text only: one node, rewritten
)`}
                />
                <List>
                  <li>
                    <Strong>Only truthiness is tracked.</Strong> When <C>count</C> goes from 3 to 4,{" "}
                    <C>count &gt;= 3</C> stays true and the branch is left alone.
                  </li>
                  <li>
                    <Strong>A hidden branch is never built.</Strong> It costs nothing until it is shown.
                  </li>
                  <li>
                    <Strong>A removed branch is disposed.</Strong> Its effects stop, so it never updates off screen.
                  </li>
                  <li>When both sides are text, no elements are swapped: the one text node is rewritten.</li>
                  <li>Conditionals nest, and a branch can hold lists and other conditionals.</li>
                </List>
                <Callout kind="tip" title="Why not an if statement?">
                  The body runs once, so an <C>if</C> before <C>return</C> would be decided once and never again. The
                  compiler rejects it and suggests the expression form.
                </Callout>
              </DocSection>

              <DocSection id="lists" title="Lists and keys">
                <P>A list comprehension in child position renders one row per item.</P>
                <CodeBlock
                  lang="python"
                  code={`ul([li(todo["text"], key=todo["id"]) for todo in todos])

# Filtered
ul([li(t["text"], key=t["id"]) for t in todos if not t["done"]])`}
                />
                <H3>Keys</H3>
                <P>
                  <C>key=</C> on the row element gives each row a stable identity, so spidder can tell a moved row from a
                  new one. Without <C>key</C>, rows are keyed by the item itself, which suits lists of plain strings or
                  numbers.
                </P>
                <List>
                  <li>Use a stable, unique value such as an id, never the position in the list.</li>
                  <li>
                    <C>key</C> is allowed only on the row element of a list comprehension.
                  </li>
                  <li>Duplicate explicit keys still render, and the runtime warns once in the console.</li>
                </List>
                <H3>What happens when the list changes</H3>
                <List ordered>
                  <li>Rows whose keys still exist are kept and given their new item.</li>
                  <li>Rows whose keys are gone are disposed.</li>
                  <li>Rows are built only for new keys.</li>
                  <li>
                    Rows already in order stay put, and only the rest move (a longest-increasing-subsequence pass, as in
                    Vue 3 and Inferno).
                  </li>
                </List>
                <P>Measured on 1,000 rows:</P>
                <Table
                  head={["Change", "Nodes moved", "Elements created"]}
                  rows={[
                    ["Swap two rows", "2", "0"],
                    ["Append one row", "1 inserted", "1"],
                    ["Edit one row's text", "0", "0"],
                    ["Move last row to front", "1", "0"],
                    ["Reverse all", "999 (the minimum)", "0"],
                  ]}
                />
                <P>
                  Each row&apos;s item is reactive. Replace one dict with an edited copy that has the same key, and the
                  row is kept while only its changed text is rewritten.
                </P>
              </DocSection>

              {/* ---------------- Reference ---------------- */}

              <DocSection id="expressions" eyebrow="Reference" title="Supported Python">
                <P>
                  Everything the compiler accepts in a component today. Anything else is a compile error with a line
                  number.
                </P>
                <Table
                  head={["Category", "Supported"]}
                  rows={[
                    ["Literals", <>strings, f-strings, numbers, <C key="b">True</C>, <C key="f">False</C>, <C key="n">None</C>, lists, dicts, <C key="s">{"{**d}"}</C></>],
                    ["Operators", <><C key="p">+</C> on strings, numbers and lists; <C key="m">-</C> before a number literal</>],
                    ["Comparisons", <><C key="1">==</C> <C key="2">!=</C> <C key="3">&lt;</C> <C key="4">&lt;=</C> <C key="5">&gt;</C> <C key="6">&gt;=</C> <C key="7">in</C>, and chains like <C key="8">0 &lt; n &lt; 10</C></>],
                    ["Logic", <><C key="n">not</C>, <C key="a">and</C>, <C key="o">or</C>, <C key="c">a if cond else b</C></>],
                    ["Indexing", <>with literal keys: <C key="d">d[&quot;k&quot;]</C>, <C key="x">xs[0]</C>, <C key="y">xs[-1]</C></>],
                    ["Comprehensions", <>list comprehensions, with <C key="i">if</C> filters</>],
                    ["Builtins", <><C key="l">len</C>, <C key="li">list</C>, <C key="r">reversed</C>, <C key="s">sorted</C></>],
                  ]}
                />
                <P>
                  Not yet: arithmetic other than <C>+</C> (so <C>n - 1</C> and <C>n * 2</C> are errors), other builtins
                  such as <C>range</C>, <C>enumerate</C>, <C>str</C> and <C>max</C>, attribute access, slicing, and
                  method calls.
                </P>
              </DocSection>

              <DocSection id="python-semantics" title="Python semantics">
                <P>
                  Your code behaves as Python, not as the JavaScript it compiles to. Where the two languages disagree,
                  spidder follows Python:
                </P>
                <Table
                  head={["Python code", "spidder (like Python)", "Plain JavaScript"]}
                  rows={[
                    [<C key="1">not []</C>, <C key="1b">True</C>, <><C key="1c">false</C>: arrays are truthy</>],
                    [<C key="2">[1] == [1]</C>, <C key="2b">True</C>, <><C key="2c">false</C>: compared by reference</>],
                    [<C key="3">[] or &quot;default&quot;</C>, <C key="3b">&quot;default&quot;</C>, <C key="3c">[]</C>],
                    [<C key="4">sorted([10, 9, 100])</C>, <C key="4b">[9, 10, 100]</C>, <><C key="4c">[10, 100, 9]</C>: sorted as text</>],
                    [<C key="5">{'f"{flag}"'}</C>, <C key="5b">True</C>, <C key="5c">true</C>],
                    [<C key="6">{'f"{[\'a\', 1, None]}"'}</C>, <C key="6b">{"['a', 1, None]"}</C>, <C key="6c">a,1,</C>],
                    [<C key="7">xs[-1]</C>, "the last item", <C key="7c">undefined</C>],
                  ]}
                />
                <P>
                  Where JavaScript already agrees, as for booleans, numbers and strings, the compiler emits plain
                  JavaScript and skips the helpers, so the output stays fast and readable.
                </P>
              </DocSection>

              <DocSection id="errors" title="Compiler errors">
                <P>
                  Every rejection names the file, line and column, points at the code, and usually suggests the fix. These
                  are real <C>spidderc</C> outputs, captured when this site was built:
                </P>
                <div className="my-6">
                  <ErrorTerminal errors={errors} />
                </div>
                <Table
                  head={["You wrote", "Do this instead"]}
                  rows={[
                    ["A name that isn't defined", <>Fix the spelling, or declare it with <C key="s">state(...)</C></>],
                    [<><C key="a">todos.append(x)</C> or another in-place change</>, <>Build a new value: <C key="b">set_todos(todos + [x])</C></>],
                    [<>An <C key="c">if</C> statement in the body</>, <>Use an expression: <C key="d">a() if ok else b()</C></>],
                    [<>An assignment other than <C key="e">state(...)</C></>, "Write the expression inline in the view"],
                    ["An unknown element or attribute", <>Use one from <A key="l" href="#elements">the supported lists</A></>],
                    [<>A dynamic <C key="f">className</C></>, "Use a literal string for now"],
                  ]}
                />
              </DocSection>

              <DocSection id="cli" title="CLI: spidderc">
                <CodeBlock lang="bash" title="Usage" code={`spidderc <component.py> [--out-dir DIR]`} />
                <Table
                  head={["Argument", "Meaning"]}
                  rows={[
                    [<C key="a">component.py</C>, <>The file to compile. Its first <C key="c">@component</C> is compiled.</>],
                    [<C key="b">--out-dir DIR</C>, <>Where to write the output. Default: <C key="d">dist</C>.</>],
                  ]}
                />
                <P>It writes two files:</P>
                <List>
                  <li>
                    <C>DIR/&lt;name&gt;.js</C>: your component as an ES module, named after the input file.
                  </li>
                  <li>
                    <C>DIR/runtime.js</C>: the shared runtime it imports (signals, effects, conditionals, lists).
                  </li>
                </List>
                <Table
                  head={["Exit status", "Meaning"]}
                  rows={[
                    [<C key="0">0</C>, "Compiled"],
                    [<C key="1">1</C>, "A compile error or a file error; the report is on stderr"],
                    [<C key="2">2</C>, "Bad arguments"],
                  ]}
                />
                <P>
                  Until the Python CLI ships, run it from the repository with{" "}
                  <C>cargo run --bin spidderc -- &lt;file&gt;</C>.
                </P>
              </DocSection>

              <DocSection id="limitations" title="Limitations">
                <H3>Not supported yet</H3>
                <P>The next milestones, roughly in order:</P>
                <List ordered>
                  <li>Props and component composition (using one component inside another)</li>
                  <li>
                    Dynamic <C>className</C>
                  </li>
                  <li>
                    Arithmetic beyond <C>+</C>, and <C>enumerate</C>
                  </li>
                  <li>Lifecycle hooks</li>
                  <li>A router</li>
                  <li>The WebAssembly back end</li>
                </List>
                <H3>Known gaps</H3>
                <List>
                  <li>
                    <Strong>Bundle size.</Strong> Every app ships the whole runtime, unminified: about 5 KB gzipped
                    (about 2.6 KB without comments).
                  </li>
                  <li>
                    <Strong>
                      <C>+</C> on two values of unknown type
                    </Strong>
                    , such as <C>a[&quot;tags&quot;] + b[&quot;tags&quot;]</C>, uses JavaScript&apos;s <C>+</C>, which
                    is wrong if both are lists. Literals and <C>state([])</C> values are handled.
                  </li>
                  <li>
                    <Strong>Floats</Strong> display as JavaScript prints them: <C>1.0</C> shows as <C>1</C>.
                  </li>
                  <li>
                    <Strong>Missing dict keys</Strong> give <C>None</C> instead of raising <C>KeyError</C>.
                  </li>
                </List>
                <H3>By design</H3>
                <List>
                  <li>The UI layer is a typed subset of Python, not the whole dynamic language.</li>
                  <li>
                    <C>pandas</C>, <C>numpy</C> and PyTorch are C-backed and cannot run in the browser. Run them on your
                    server and call them from the UI.
                  </li>
                  <li>
                    A small generated JavaScript layer ships. The promise is no JavaScript <em>you</em> write, not no
                    JavaScript at all.
                  </li>
                </List>
              </DocSection>

              <DocSection id="glossary" title="Glossary">
                <Table
                  head={["Term", "Meaning"]}
                  rows={[
                    ["Signal", "A reactive value that remembers which effects read it. Each state(...) becomes one."],
                    ["Effect", "A small function that writes one DOM node, re-run when a signal it reads changes."],
                    ["Surgical update", "Writing only the node whose value changed, with no diffing."],
                    ["Branch", "One side of a conditional: what shows when the condition is true, or false."],
                    ["Ownership", "Every effect belongs to the part of the page that made it, and stops when that part is removed."],
                    ["Key", "A row's identity, used to tell a moved row from a new one."],
                    ["Reconciliation", "Working out which rows to keep, move, remove and build when a list changes."],
                    ["Truthiness", "Whether a value counts as true. Python and JavaScript disagree for empty lists and dicts."],
                  ]}
                />
                <div className="mt-12 flex flex-col gap-4 rounded-2xl border border-white/[0.07] bg-ink-900 p-6 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-[16px] font-semibold text-silk">Want to know when you can install it?</p>
                    <p className="mt-1 text-[14px] text-silk-2">Join the waitlist and we&apos;ll write when there is a release.</p>
                  </div>
                  <Link
                    href="/#waitlist"
                    className="flex h-11 shrink-0 items-center gap-2 rounded-xl bg-venom px-5 text-[14px] font-medium text-white hover:bg-[#f0182a]"
                  >
                    Join the waitlist
                    <ArrowRight className="size-4" />
                  </Link>
                </div>
              </DocSection>
            </article>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
