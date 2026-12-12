import type { Metadata } from "next";
import Link from "next/link";
import { PagedLayout } from "@/components/docs/PagedLayout";
import { HashRedirect } from "@/components/docs/PagedNav";
import { A, C, Callout, List, P, Strong } from "@/components/docs/prose";
import { allExamples, exampleGroups, examplesPagedToc } from "@/lib/examples";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Examples",
  description:
    "Small spidder apps, each running live beside the Python that made it and the JavaScript it compiles to.",
};

/** Old links to an example on the single page, /examples#team, go to its page now. */
const oldAnchors = Object.fromEntries(allExamples.map((e) => [e.id, `/examples/${e.id}`]));

export default function ExamplesPage() {
  return (
    <>
      <HashRedirect to={oldAnchors} />
      <PagedLayout
        toc={examplesPagedToc}
        current="/examples"
        eyebrow="Introduction"
        title="How to use these"
        hero={
          <>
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
          </>
        }
      >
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
          To run one yourself, set up as in the <A href="/docs/quick-start">Quick start</A>, save the code in a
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
                    <Link
                      href={`/examples/${e.id}`}
                      className="flex items-baseline justify-between gap-3 rounded-lg border border-white/[0.07] bg-white/[0.02] px-3.5 py-2.5 transition-colors hover:border-venom/40"
                    >
                      <span className="text-[14px] text-silk">{e.title}</span>
                      <span className="font-mono text-[11.5px] text-silk-3">{e.id}.py</span>
                    </Link>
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
      </PagedLayout>
    </>
  );
}
