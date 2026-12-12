import clsx from "clsx";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { CodeBlock } from "@/components/docs/CodeBlock";
import { DocsMobileToc, DocsSidebar, type Toc } from "@/components/docs/DocsToc";
import { A, C, List, P, Strong } from "@/components/docs/prose";
import { Footer } from "@/components/site/Footer";
import { readChangelog, type Block } from "@/lib/changelog";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Changelog",
  description: "What changed in each release of spidder: what was added, what changed and what was fixed.",
};

/** **bold**, `code` and [links](url) in one line of the changelog. */
function Inline({ text }: { text: string }) {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/);
  return (
    <>
      {parts.map((part, i) => {
        if (part.startsWith("`") && part.endsWith("`") && part.length > 1) return <C key={i}>{part.slice(1, -1)}</C>;
        if (part.startsWith("**") && part.endsWith("**") && part.length > 4)
          return (
            <Strong key={i}>
              <Inline text={part.slice(2, -2)} />
            </Strong>
          );
        const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
        if (link)
          return (
            <A key={i} href={link[2]}>
              {link[1]}
            </A>
          );
        return part;
      })}
    </>
  );
}

const codeLangs = ["python", "javascript", "tsx", "bash"] as const;

function Blocks({ blocks, nested }: { blocks: Block[]; nested?: boolean }) {
  return (
    <>
      {blocks.map((block, i) => {
        if (block.kind === "p") return <P key={i}>{<Inline text={block.text} />}</P>;
        if (block.kind === "code") {
          const lang = codeLangs.find((l) => l === block.lang) ?? "python";
          return <CodeBlock key={i} code={block.code} lang={lang} numbers={false} className="my-3" />;
        }
        return (
          <div key={i} className={clsx(nested && "[&>ul]:my-2")}>
            <List>
              {block.items.map((item, j) => {
                // The item's first paragraph is its text; anything after it (a nested list, code) follows.
                const [first, ...rest] = item[0]?.kind === "p" ? item : [null, ...item];
                return (
                  <li key={j}>
                    {first?.kind === "p" && <Inline text={first.text} />}
                    {rest.length > 0 && <Blocks blocks={rest as Block[]} nested />}
                  </li>
                );
              })}
            </List>
          </div>
        );
      })}
    </>
  );
}

const kindStyle: Record<string, string> = {
  Added: "border-emerald-400/25 bg-emerald-400/[0.06] text-emerald-300",
  Changed: "border-sky-400/25 bg-sky-400/[0.06] text-sky-300",
  Fixed: "border-venom/30 bg-venom/[0.07] text-venom-bright",
};

function Kind({ title }: { title: string }) {
  return (
    <h3 className="mt-8 mb-1">
      <span
        className={clsx(
          "inline-flex rounded-full border px-2.5 py-0.5 text-[12px] font-medium tracking-wide",
          kindStyle[title] ?? "border-white/10 text-silk-2",
        )}
      >
        {title}
      </span>
    </h3>
  );
}

function Tag({ children, accent }: { children: ReactNode; accent?: boolean }) {
  return (
    <span
      className={clsx(
        "ml-3 inline-flex translate-y-[-4px] rounded-full border px-2.5 py-0.5 align-middle text-[12px] font-medium tracking-normal",
        accent ? "border-venom/40 bg-venom/[0.08] text-venom-bright" : "border-white/10 text-silk-3",
      )}
    >
      {children}
    </span>
  );
}

export default async function ChangelogPage() {
  const { intro, releases } = await readChangelog();
  const unreleased = releases.find((r) => r.version === "Unreleased");
  const shipped = releases.filter((r) => r !== unreleased);
  const toc: Toc = [
    ...(unreleased ? [{ group: "Coming next", items: [{ id: unreleased.id, label: "Unreleased" }] }] : []),
    { group: "Releases", items: shipped.map((r) => ({ id: r.id, label: r.version })) },
  ];

  return (
    <>
      <main className="relative isolate pt-32 pb-24 sm:pt-36">
        <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-[520px] bg-grid [mask-image:radial-gradient(60%_70%_at_50%_0%,black,transparent)]" />
        <div aria-hidden className="absolute top-[-280px] left-1/2 -z-10 h-[460px] w-[820px] -translate-x-1/2 rounded-full bg-venom/[0.10] blur-[130px]" />

        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <header className="max-w-3xl">
            <p className="eyebrow">Changelog</p>
            <h1 className="mt-4 text-[clamp(2.3rem,5.2vw,3.6rem)] leading-[1.02] font-semibold tracking-[-0.04em] text-balance">
              What changed in each release.
            </h1>
            <div className="mt-5 text-[17px] leading-relaxed text-pretty text-silk-2 [&_p]:my-0 [&_p]:text-[17px]">
              <Blocks blocks={intro} />
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-2.5 text-[12.5px]">
              <span className="rounded-full border border-white/10 px-2.5 py-1 font-mono text-silk-2">latest: {site.version}</span>
              <span className="rounded-full border border-white/10 px-2.5 py-1 text-silk-2">{shipped.length} releases</span>
            </div>
          </header>

          <div className="mt-14 grid gap-12 lg:grid-cols-[220px_minmax(0,1fr)] xl:gap-16">
            <DocsSidebar toc={toc} />

            <article className="min-w-0 max-w-[760px]">
              <DocsMobileToc toc={toc} />

              {releases.map((release) => (
                <section
                  key={release.id}
                  id={release.id}
                  data-doc-section
                  className="scroll-mt-28 border-t border-white/[0.06] pt-14 pb-4 first-of-type:border-t-0 first-of-type:pt-0"
                >
                  <h2 className="group text-[clamp(1.6rem,3vw,2.1rem)] leading-tight font-semibold tracking-[-0.03em]">
                    <a href={`#${release.id}`} className="no-underline">
                      {release === unreleased ? "Unreleased" : <span className="font-mono">{release.version}</span>}
                    </a>
                    {release === unreleased && <Tag>On main, not on PyPI yet</Tag>}
                    {release.version === site.version && <Tag accent>Latest</Tag>}
                  </h2>
                  {release.summary.length > 0 && (
                    <div className="[&_p]:text-[16.5px] [&_p]:text-silk">
                      <Blocks blocks={release.summary} />
                    </div>
                  )}
                  {release.sections.map((section, i) => (
                    <div key={i}>
                      {section.title && <Kind title={section.title} />}
                      <Blocks blocks={section.blocks} />
                    </div>
                  ))}
                </section>
              ))}
            </article>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
