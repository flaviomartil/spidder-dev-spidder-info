import type { Metadata } from "next";
import type { ReactNode } from "react";
import { CodeBlock } from "@/components/docs/CodeBlock";
import { DocsMobileToc, DocsSidebar } from "@/components/docs/DocsToc";
import { LiveExample } from "@/components/docs/LiveExample";
import { A, C, Callout, List, P, Strong } from "@/components/docs/prose";
import { Footer } from "@/components/site/Footer";
import { readDemo } from "@/lib/demos";
import { allExamples, exampleGroups, examplesToc, type Example } from "@/lib/examples";
import { chapterHref, chapterIndex, chapters } from "@/lib/learn";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Examples",
  description:
    "Small spidder apps, each running live beside the Python that made it and the JavaScript it compiles to.",
};

/** Render `code` spans in a short string. */
function Inline({ text }: { text: string }) {
  return <>{text.split(/(`[^`]+`)/).map((part, i) => (part.startsWith("`") ? <C key={i}>{part.slice(1, -1)}</C> : part))}</>;
}

function kb(bytes: number) {
  return `${(bytes / 1024).toFixed(1)} KB`;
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

async function ExampleSection({ example, group, size }: { example: Example; group: string; size: number }) {
  const file = `${example.id}.py`;
  const others = example.files ?? [];
  const [python, compiled, ...otherSources] = await Promise.all([
    readDemo(`spidder/examples/${file}`),
    readDemo(`public/live/examples/${example.id}.js`),
    ...others.map((other) => readDemo(`spidder/examples/${other}`)),
  ]);
  const data = example.id === "team" ? await readDemo("public/team.json") : null;

  return (
    <Section id={example.id} eyebrow={group} title={example.title}>
      <P>{example.summary}</P>
      <LiveExample src={`/live/examples/${example.id}.js`} exportName={example.exportName} light title={`${file}, live`} />
      <CodeBlock code={python.trimEnd()} lang="python" title={file} />
      {others.map((other, i) => (
        <CodeBlock key={other} code={otherSources[i].trimEnd()} lang="python" title={other} />
      ))}
      {data && (
        <>
          <P>
            The server is played by JSON files. <C>spidder dev</C> serves them from a <C>public/</C> folder beside the
            app: <C>public/team.json</C> is the list, and <C>public/team/1.json</C> to <C>3.json</C> are the details.
          </P>
          <CodeBlock code={data.trimEnd()} lang="javascript" title="public/team.json" numbers={false} />
        </>
      )}

      <h3 className="mt-8 mb-1 text-[16px] font-semibold tracking-tight text-silk">What to notice</h3>
      <List>
        {example.notice.map((line) => (
          <li key={line}>
            <Inline text={line} />
          </li>
        ))}
      </List>

      <div className="mt-6 grid gap-3 rounded-xl border border-white/[0.07] bg-white/[0.02] px-5 py-4 text-[14px] text-silk-2 sm:grid-cols-[auto_1fr] sm:gap-x-6">
        <span className="text-silk-3">Run it</span>
        <span>
          <C>spidder dev {file}</C>
          {others.length > 0 && (
            <>
              {" "}
              with{" "}
              {others.map((other, i) => (
                <span key={other}>
                  {i > 0 && " and "}
                  <C>{other}</C>
                </span>
              ))}{" "}
              beside it
            </>
          )}
          {data && (
            <>
              {" "}
              with the <C>public/</C> folder beside it
            </>
          )}
        </span>
        <span className="text-silk-3">Release build</span>
        <span>{kb(size)} gzipped, runtime included</span>
        <span className="text-silk-3">Learn it</span>
        <span className="flex flex-wrap gap-x-4 gap-y-1">
          {example.chapters.map((slug) => (
            <A key={slug} href={chapterHref(slug)}>
              {chapterIndex(slug) + 1}. {chapters[chapterIndex(slug)].title}
            </A>
          ))}
        </span>
      </div>

      <details className="mt-6 rounded-xl border border-white/[0.07] bg-white/[0.02] px-5 py-3">
        <summary className="cursor-pointer text-[14px] font-medium text-silk-2 select-none">The JavaScript it compiles to</summary>
        <P className="mt-3">
          A development build of <C>{file}</C>, as <C>spidder dev</C> serves it. Each value that changes has its own
          small update, and nothing else is ever rewritten.
        </P>
        <CodeBlock code={compiled.trimEnd()} lang="javascript" title={`${example.id}.js`} />
      </details>
    </Section>
  );
}

export default async function ExamplesPage() {
  const sizes = JSON.parse(await readDemo("public/live/examples/sizes.json")) as Record<string, number>;

  return (
    <>
      <main className="relative isolate pt-32 pb-24 sm:pt-36">
        <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-[520px] bg-grid [mask-image:radial-gradient(60%_70%_at_50%_0%,black,transparent)]" />
        <div aria-hidden className="absolute top-[-280px] left-1/2 -z-10 h-[460px] w-[820px] -translate-x-1/2 rounded-full bg-venom/[0.10] blur-[130px]" />

        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <header className="max-w-3xl">
            <p className="eyebrow">Examples</p>
            <h1 className="mt-4 text-[clamp(2.3rem,5.2vw,3.6rem)] leading-[1.02] font-semibold tracking-[-0.04em] text-balance">
              Small apps to read, run and change.
            </h1>
            <p className="mt-5 text-[17px] leading-relaxed text-pretty text-silk-2">
              {allExamples.length} apps, from a counter to a table with a dialog. Each one runs live on this page, beside
              the Python that made it and the JavaScript it compiles to.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-2.5 text-[12.5px]">
              <span className="rounded-full border border-white/10 px-2.5 py-1 font-mono text-silk-2">spidder {site.version}</span>
              <span className="rounded-full border border-white/10 px-2.5 py-1 text-silk-2">{allExamples.length} examples</span>
              <span className="rounded-full border border-white/10 px-2.5 py-1 text-silk-2">Compiled by the real compiler</span>
            </div>
          </header>

          <div className="mt-14 grid gap-12 lg:grid-cols-[220px_minmax(0,1fr)] xl:gap-16">
            <DocsSidebar toc={examplesToc} />

            <article className="min-w-0 max-w-[760px]">
              <DocsMobileToc toc={examplesToc} />

              <Section id="start" eyebrow="Introduction" title="How to use these">
                <P>They go from simple to real, so reading them in order works as a tour. Each one has:</P>
                <List>
                  <li>
                    <Strong>the app, running</Strong>. Click around: the count in its corner is how many times it has
                    written to the page, so you can watch one click make one write;
                  </li>
                  <li>
                    <Strong>its Python</Strong>, ready to copy, and what to notice in it;
                  </li>
                  <li>
                    <Strong>the JavaScript it compiles to</Strong>, and how big its release build is.
                  </li>
                </List>
                <P>
                  To run one yourself, set up as in the <A href="/docs#quick-start">Quick start</A>, save the code in a
                  file of the same name, and run <C>spidder dev</C> with that name. Change something and save: the page
                  reloads with it.
                </P>
                <div className="my-8 grid gap-6 sm:grid-cols-3">
                  {exampleGroups.map((g) => (
                    <div key={g.group}>
                      <p className="text-[11px] font-medium tracking-[0.12em] text-silk-3 uppercase">{g.group}</p>
                      <p className="mt-1.5 text-[13px] leading-relaxed text-silk-3">{g.intro}</p>
                      <ul className="mt-3 flex flex-col gap-2">
                        {g.examples.map((e) => (
                          <li key={e.id}>
                            <a
                              href={`#${e.id}`}
                              className="flex items-baseline justify-between gap-3 rounded-lg border border-white/[0.07] bg-white/[0.02] px-3.5 py-2.5 transition-colors hover:border-venom/40"
                            >
                              <span className="text-[14px] text-silk">{e.title}</span>
                              <span className="font-mono text-[11.5px] text-silk-3">{e.id}.py</span>
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
                <Callout kind="note" title="Straight from spidder's source">
                  These are the files in the <C>examples/</C> folder of the spidder repository, copied in and compiled
                  by the real compiler when the site is built. The page runs exactly the code it shows.
                </Callout>
              </Section>

              {exampleGroups.map((g) =>
                g.examples.map((example) => (
                  <ExampleSection key={example.id} example={example} group={g.group} size={sizes[example.id]} />
                )),
              )}
            </article>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
