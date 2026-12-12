import type { Metadata } from "next";
import type { ReactNode } from "react";
import { CodeBlock } from "@/components/docs/CodeBlock";
import { DocsMobileToc, DocsSidebar } from "@/components/docs/DocsToc";
import { AccentPicker } from "@/components/docs/AccentPicker";
import { LiveExample } from "@/components/docs/LiveExample";
import { A, C, Callout, H3, List, P, Strong, Table } from "@/components/docs/prose";
import { Footer } from "@/components/site/Footer";
import { componentDocs, componentsToc, type ComponentDoc } from "@/lib/components";
import { readDemo } from "@/lib/demos";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Components",
  description:
    "Every spidder.ui component in one place: a live preview, the code to copy, and every prop with its type and default.",
};

/** Render `code` spans in a short string. */
function Inline({ text }: { text: string }) {
  return <>{text.split(/(`[^`]+`)/).map((part, i) => (part.startsWith("`") ? <C key={i}>{part.slice(1, -1)}</C> : part))}</>;
}

/** Marks what is new in the next release: on the compiler's main line, not on PyPI yet. */
function NextTag({ title }: { title: string }) {
  return (
    <span
      title={title}
      className="ml-2 inline-block rounded-full border border-venom/40 bg-venom/10 px-2 py-0.5 align-middle font-mono text-[11px] font-normal tracking-normal text-venom-bright"
    >
      {site.nextVersion}
    </span>
  );
}

function Section({ id, eyebrow, title, children }: { id: string; eyebrow?: string; title: ReactNode; children: ReactNode }) {
  return (
    <section id={id} data-doc-section className="scroll-mt-28 border-t border-white/[0.06] pt-14 pb-4 first-of-type:border-t-0 first-of-type:pt-0">
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h2 className="group mt-3 text-[clamp(1.6rem,3vw,2.1rem)] leading-tight font-semibold tracking-[-0.03em]">
        <a href={`#${id}`} className="no-underline">
          {title}
          <span aria-hidden className="ml-2 text-silk-3 opacity-0 transition-opacity group-hover:opacity-100">
            #
          </span>
        </a>
      </h2>
      <div className="mt-5">{children}</div>
    </section>
  );
}

async function ComponentSection({ doc, group }: { doc: ComponentDoc; group: string }) {
  const code = await readDemo(`spidder/components/${doc.file}.py`);
  return (
    <Section
      id={doc.id}
      eyebrow={group}
      title={
        <>
          <span className="font-mono">{doc.name}</span>
          {doc.alias && <span className="ml-3 align-middle text-[14px] font-normal tracking-normal text-silk-3">also called {doc.alias}</span>}
          {doc.next && <NextTag title={`New in ${site.nextVersion}, not on PyPI yet`} />}
        </>
      }
    >
      <P>
        <Inline text={doc.summary} />
      </P>
      <LiveExample src={`/live/components/${doc.file}.js`} exportName={doc.exportName} light showWrites={false} title={`${doc.name}, live`} />
      <CodeBlock code={code} lang="python" title={`${doc.file}.py`} />
      <h3 className="mt-8 mb-1 text-[16px] font-semibold tracking-tight text-silk">Props</h3>
      <Table
        head={["Prop", "Type", "Default", "Description"]}
        rows={doc.props.map((p) => [
          <span key="n" className="whitespace-nowrap">
            <C>{p.name}</C>
            {p.next && <NextTag title={`New in ${site.nextVersion}, not on PyPI yet`} />}
          </span>,
          <span key="t" className="font-mono text-[12.5px] whitespace-nowrap text-silk-3">
            {p.type}
          </span>,
          p.default ? (
            <C key="d">{p.default}</C>
          ) : (
            <span key="d" className="text-[12.5px] font-medium text-venom-bright">
              required
            </span>
          ),
          <Inline key="x" text={p.description} />,
        ])}
      />
      {doc.notes.length > 0 && (
        <List>
          {doc.notes.map((n) => (
            <li key={n}>
              <Inline text={n} />
            </li>
          ))}
        </List>
      )}
    </Section>
  );
}

export default function ComponentsPage() {
  const groups = componentsToc.slice(1);
  const count = Object.keys(componentDocs).length;
  const newCount = Object.values(componentDocs).filter((d) => d.next).length;

  return (
    <>
      <main className="relative isolate pt-32 pb-24 sm:pt-36">
        <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-[520px] bg-grid [mask-image:radial-gradient(60%_70%_at_50%_0%,black,transparent)]" />
        <div aria-hidden className="absolute top-[-280px] left-1/2 -z-10 h-[460px] w-[820px] -translate-x-1/2 rounded-full bg-venom/[0.10] blur-[130px]" />

        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <header className="max-w-3xl">
            <p className="eyebrow">Components</p>
            <h1 className="mt-4 text-[clamp(2.3rem,5.2vw,3.6rem)] leading-[1.02] font-semibold tracking-[-0.04em] text-balance">
              Ready-made components, in plain Python.
            </h1>
            <p className="mt-5 text-[17px] leading-relaxed text-pretty text-silk-2">
              All {count} components of <C>spidder.ui</C> in one place. Each one has a live preview, the code that made it,
              ready to copy, and every prop with its type and default.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-2.5 text-[12.5px]">
              <span className="rounded-full border border-white/10 px-2.5 py-1 font-mono text-silk-2">spidder {site.version}</span>
              <span className="rounded-full border border-white/10 px-2.5 py-1 text-silk-2">{count} components</span>
              <span className="rounded-full border border-white/10 px-2.5 py-1 text-silk-2">Styled with Tailwind</span>
            </div>
            <div className="mt-8">
              <p className="mb-2.5 text-[12.5px] text-silk-3">
                Try an accent on every preview below, as <A href="#customise">one line in pyproject.toml</A> sets it:
              </p>
              <AccentPicker />
            </div>
          </header>

          <div className="mt-14 grid gap-12 lg:grid-cols-[220px_minmax(0,1fr)] xl:gap-16">
            <DocsSidebar toc={componentsToc} />

            <article className="min-w-0 max-w-[760px]">
              <DocsMobileToc toc={componentsToc} />

              <Section id="overview" eyebrow="Introduction" title="Overview">
                <P>
                  <C>spidder.ui</C> ships with spidder: there is nothing else to install. The components are ordinary
                  spidder components, written in the same Python you write, so the compiler checks every call. A prop a
                  component doesn&apos;t have, or a value of the wrong type, is an error at your line. A release build
                  includes only the components you use.
                </P>
                <div className="my-8 grid gap-6 sm:grid-cols-2">
                  {groups.map((g) => (
                    <div key={g.group}>
                      <p className="text-[11px] font-medium tracking-[0.12em] text-silk-3 uppercase">{g.group}</p>
                      <ul className="mt-2.5 flex flex-col gap-2">
                        {g.items.map((item) => (
                          <li key={item.id}>
                            <a
                              href={`#${item.id}`}
                              className="group flex items-baseline justify-between gap-3 rounded-lg border border-white/[0.07] bg-white/[0.02] px-3.5 py-2.5 transition-colors hover:border-venom/40"
                            >
                              <span className="font-mono text-[14px] text-silk">
                                {item.label}
                                {componentDocs[item.id].next && (
                                  <span className="ml-2 font-mono text-[11px] text-venom-bright">{site.nextVersion}</span>
                                )}
                              </span>
                              <span className="truncate text-[12.5px] text-silk-3">{componentDocs[item.id].alias ?? ""}</span>
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
                <P>
                  They share one look: one accent colour (near-black unless you{" "}
                  <A href="#customise">set your own</A>), surfaces lifted by a hairline edge and two soft shadows, tinted
                  icon tiles, dark glass toasts, and key-cap shortcuts in menus. Motion is short and has a purpose: a sweep of light across a primary button, a switch that
                  springs, a dialog that settles into place. It all stops for people who ask their system to reduce
                  motion. Every control has a focus ring for keyboard users, the ARIA roles screen readers need, and
                  keyboard support: Escape closes a dialog or a menu, and the arrow keys move through a menu. They are
                  made for a light page, which is why the previews below have a light background.
                </P>
                <Callout kind="note" title={`New in ${site.nextVersion}`}>
                  <P>
                    The components and props marked{" "}
                    <span className="font-mono text-[12.5px] text-venom-bright">{site.nextVersion}</span>, this look, the
                    accent setting and <C>className=</C> ship in {site.nextVersion}. <C>pip install spidder</C> gives you{" "}
                    {site.version} today, which has the other {count - newCount} components in a plainer slate style.
                    The previews run the new version.
                  </P>
                </Callout>
              </Section>

              <Section id="usage" eyebrow="Introduction" title="Using a component">
                <P>Import the ones you need from <C>spidder.ui</C> and call them like any other component:</P>
                <CodeBlock
                  lang="python"
                  title="app.py"
                  code={`from spidder import component, state, div
from spidder.ui import Button, Card, TextField


@component
def Signup():
    email, set_email = state("")

    return Card(
        "Join the beta",
        description="We'll email you when it's ready.",
        children=div(
            className="flex flex-col gap-3",
            children=[
                TextField(email, on_input=set_email, label="Email"),
                Button("Sign up", on_click=lambda: set_email("")),
            ],
        ),
    )
`}
                />
                <Callout kind="tip" title="Pass a setter straight in">
                  <P>
                    A callback prop that gives a value accepts a setter: <C>on_input=set_email</C> is short for{" "}
                    <C>on_input=lambda text: set_email(text)</C>. For one that gives no value, such as a button&apos;s{" "}
                    <C>on_click</C>, write the lambda with the value to set: <C>on_click=lambda: set_email(&quot;&quot;)</C>.
                  </P>
                </Callout>
                <P>
                  <Strong>Styles.</Strong> The components are styled with Tailwind classes. <C>spidder dev</C> and{" "}
                  <C>spidder build</C> handle that for you, and a build includes only the CSS the components you use
                  need. See <A href="/docs#styling">Styling with Tailwind</A>.
                </P>
                <P>
                  <Strong>Learn more.</Strong> The tutorial&apos;s <A href="/docs/learn/library">component library</A>{" "}
                  chapter builds a settings page from these components, and{" "}
                  <A href="/docs/learn/fetching">Loading data with fetch</A> uses <C>AsyncView</C> and <C>Toast</C>.
                </P>
              </Section>

              <Section id="customise" eyebrow="Introduction" title="Making it yours">
                <P>
                  Two settings make the library yours, and neither needs a stylesheet: <Strong>one accent colour</Strong>{" "}
                  for every component, set once for the project, and <Strong>
                    <C>className=</C>
                  </Strong>{" "}
                  on any one component, to change just that call. Both are new in {site.nextVersion}.
                </P>

                <H3>The accent</H3>
                <P>
                  The accent is the colour of primary buttons, ticked checkboxes, switches that are on, focus rings,
                  progress bars and the dots of a loading spinner. It is near-black unless you set it in your
                  project&apos;s <C>pyproject.toml</C>:
                </P>
                <AccentPicker showSetting className="my-6" />
                <P>
                  Pick a swatch and every preview on this page changes, because the previews read the same CSS variable,{" "}
                  <C>--color-accent</C>, that the setting writes. The library&apos;s lighter, darker and soft shades are
                  mixed from it, so a hover state or a soft button always matches.
                </P>
                <Table
                  head={["You write", "What it means"]}
                  rows={[
                    [<C key="a">accent = &quot;blue-600&quot;</C>, <>A Tailwind colour: a hue and a shade from 50 to 950.</>],
                    [<C key="a">accent = &quot;#2563eb&quot;</C>, <>Any CSS colour: hex, <C key="b">rgb(...)</C>, <C key="c">oklch(...)</C> and the rest.</>],
                    ["Nothing", "Near-black, Tailwind's zinc-900."],
                    [<C key="a">{`accent = "red; }"`}</C>, <>Refused: <C key="b">spidder build</C> stops with an error, and <C key="c">spidder dev</C> warns and keeps the default. A value that isn&apos;t a colour never reaches the CSS.</>],
                  ]}
                />
                <P>
                  <C>spidder new</C> writes the line for you, commented out. <C>spidder dev</C> and <C>spidder build</C>{" "}
                  both read it, so development looks like production.
                </P>

                <H3>
                  <C>className=</C> on any component
                </H3>
                <P>
                  Every component takes <C>className</C>. Pass Tailwind classes and they go on the element you would want
                  to restyle: the outer element of most components, the text box of a <C>TextField</C> or{" "}
                  <C>Select</C>, the panel of a <C>Dialog</C>, the button of a <C>Menu</C>. Each component&apos;s props
                  table below says where.
                </P>
                <LiveExample src="/live/components/class_name.js" exportName="ClassNameDemo" light showWrites={false} title="className=, live" />
                <CodeBlock
                  lang="python"
                  code={`Button("Subscribe", className="bg-emerald-600 rounded-full px-6")   # a green pill
TextField(email, on_input=set_email, className="h-12 rounded-full px-5")
Card("Made yours", className="p-8 ring-2 ring-amber-400")
Badge("New", tone="amber", className="uppercase tracking-wider")`}
                />

                <H3>Yours win, and nothing is left fighting</H3>
                <P>
                  Simply adding your classes after the component&apos;s wouldn&apos;t work. With{" "}
                  <C>bg-zinc-900 bg-emerald-600</C> on one element, Tailwind decides which wins by the order it wrote its
                  CSS in, not the order of your classes. So spidder <Strong>merges</Strong>: where one of your classes sets
                  what one of the component&apos;s sets, under the same variants such as <C>hover:</C>, the
                  component&apos;s is dropped. Type your own classes below and watch the merge:
                </P>
                <LiveExample src="/live/components/merge.js" exportName="MergeDemo" light showWrites={false} title="merge_classes, live" />
                <Callout kind="note" title="The merge is real; the paint may not be">
                  The merged list above comes from spidder&apos;s own runtime, whatever you type. This page can only paint
                  classes its stylesheet already has, though, so a class nothing on the site uses won&apos;t show on the
                  button. In your app, <C>spidder build</C> generates CSS for every class you write.
                </Callout>
                <P>The rules, each checked by the compiler&apos;s tests in both the development and release runtime:</P>
                <Table
                  head={["Ours", "Yours", "Result", "Why"]}
                  rows={[
                    [<C key="a">px-3 bg-zinc-900 text-white</C>, <C key="b">bg-blue-600</C>, <C key="c">px-3 text-white bg-blue-600</C>, "A background replaces ours"],
                    [<C key="a">text-sm text-zinc-900</C>, <C key="b">text-red-600</C>, <C key="c">text-sm text-red-600</C>, "A text colour leaves the text size"],
                    [<C key="a">text-sm text-zinc-900</C>, <C key="b">text-lg</C>, <C key="c">text-zinc-900 text-lg</C>, "A text size leaves the colour"],
                    [<C key="a">hover:bg-zinc-50 bg-white</C>, <C key="b">bg-black</C>, <C key="c">hover:bg-zinc-50 bg-black</C>, "Variants are separate"],
                    [<C key="a">hover:bg-zinc-50 bg-white</C>, <C key="b">hover:bg-red-50</C>, <C key="c">bg-white hover:bg-red-50</C>, "A variant replaces the same variant"],
                    [<C key="a">px-3 py-2</C>, <C key="b">p-4</C>, <C key="c">p-4</C>, "Padding replaces both directions"],
                    [<C key="a">p-6</C>, <C key="b">px-2</C>, <C key="c">p-6 px-2</C>, "A narrower one only adds"],
                    [<C key="a">w-9 h-9 rounded-full</C>, <C key="b">size-12</C>, <C key="c">rounded-full size-12</C>, "Size replaces width and height"],
                    [<C key="a">ring-1 ring-zinc-950/10</C>, <C key="b">ring-2</C>, <C key="c">ring-zinc-950/10 ring-2</C>, "Ring width leaves ring colour"],
                    [<C key="a">font-medium font-sans</C>, <C key="b">font-bold</C>, <C key="c">font-sans font-bold</C>, "Weight leaves the family"],
                    [<C key="a">flex items-center</C>, <C key="b">hidden</C>, <C key="c">items-center hidden</C>, "Display replaces display"],
                    [<C key="a">bg-linear-to-b from-zinc-700 to-zinc-900</C>, <C key="b">from-sky-400 to-blue-600</C>, <C key="c">bg-linear-to-b from-sky-400 to-blue-600</C>, "Gradient stops replace ours"],
                    [<C key="a">text-xs</C>, <C key="b">!text-base</C>, <C key="c">!text-base</C>, "The important mark still matches"],
                  ]}
                />

                <H3>The same for your own components</H3>
                <P>
                  The library does this with <C>merge_classes</C>, and you can import it from <C>spidder</C> for your own
                  components, so they take <C>className=</C> the same way:
                </P>
                <CodeBlock
                  lang="python"
                  title="ui.py"
                  code={`from spidder import component, merge_classes, span


@component
def Pill(label: str, className: str = ""):
    return span(label, className=merge_classes("rounded-full bg-zinc-100 px-3 py-1 text-sm", className))


Pill("Draft")                                   # grey
Pill("Live", className="bg-emerald-100 px-4")   # green, wider: bg-zinc-100 and px-3 are dropped`}
                />
                <List>
                  <li>
                    <C>merge_classes(ours, yours)</C> takes two strings and returns one. With <C>yours</C> empty it returns{" "}
                    <C>ours</C> unchanged.
                  </li>
                  <li>
                    It works from the class names, by Tailwind&apos;s conventions: colours, sizes, spacing, borders,
                    rings, shadows, gradients and the rest. A class of yours that sets nothing of ours is simply added.
                  </li>
                  <li>
                    It ships only in apps that use it. Every library component uses it, which is about 2 KB of a library
                    app&apos;s bundle, gzipped.
                  </li>
                </List>
              </Section>

              {groups.flatMap((g) =>
                g.items.map((item) => <ComponentSection key={item.id} doc={componentDocs[item.id]} group={g.group} />),
              )}
            </article>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

