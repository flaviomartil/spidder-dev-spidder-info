import type { Metadata } from "next";
import type { ReactNode } from "react";
import { CodeBlock } from "@/components/docs/CodeBlock";
import { DocsMobileToc, DocsSidebar } from "@/components/docs/DocsToc";
import { LiveExample } from "@/components/docs/LiveExample";
import { A, C, Callout, List, P, Strong, Table } from "@/components/docs/prose";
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
                  They share one look, with a character of its own: an indigo-to-violet accent, surfaces lifted by a
                  hairline edge and two soft shadows, tinted icon tiles, dark glass toasts, and key-cap shortcuts in
                  menus. Motion is short and has a purpose: a sweep of light across a primary button, a switch that
                  springs, a dialog that settles into place. It all stops for people who ask their system to reduce
                  motion. Every control has a focus ring for keyboard users, the ARIA roles screen readers need, and
                  keyboard support: Escape closes a dialog or a menu, and the arrow keys move through a menu. They are
                  made for a light page, which is why the previews below have a light background.
                </P>
                <Callout kind="note" title={`New in ${site.nextVersion}`}>
                  <P>
                    The components and props marked{" "}
                    <span className="font-mono text-[12.5px] text-venom-bright">{site.nextVersion}</span>, and this look,
                    ship in {site.nextVersion}. <C>pip install spidder</C> gives you{" "}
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

