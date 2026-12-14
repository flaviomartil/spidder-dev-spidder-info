import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Blocks, Inline, Tag } from "@/components/changelog/Blocks";
import { PagedLayout } from "@/components/docs/PagedLayout";
import { HashRedirect } from "@/components/docs/PagedNav";
import { changeCounts, changelogToc, readChangelog, releaseHref } from "@/lib/changelog";
import { site } from "@/lib/site";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Changelog",
  description: "What changed in each release of spidder: what was added, what changed and what was fixed.",
  path: "/changelog",
});

export default async function ChangelogPage() {
  const { intro, releases } = await readChangelog();
  const shipped = releases.filter((r) => r.version !== "Unreleased");
  // Old links to a release on the single page: /changelog#v0.4.0 and /changelog#unreleased.
  const oldAnchors = Object.fromEntries(releases.map((r) => [r.version === "Unreleased" ? "unreleased" : `v${r.version}`, releaseHref(r)]));

  return (
    <>
      <HashRedirect to={oldAnchors} />
      <PagedLayout
        toc={changelogToc(releases)}
        current="/changelog"
        eyebrow="Changelog"
        title="All releases"
      >
        <div className="[&_p]:mt-0 [&_p]:text-[16.5px]">
          <Blocks blocks={intro} />
        </div>
        <div className="mb-8 flex flex-wrap items-center gap-2.5 text-[12.5px]">
          <span className="rounded-full border border-white/10 px-2.5 py-1 font-mono text-silk-2">latest: {site.version}</span>
          <span className="rounded-full border border-white/10 px-2.5 py-1 text-silk-2">{shipped.length} releases</span>
        </div>
        <ol className="flex flex-col gap-3">
          {releases.map((release) => {
            const lead = release.summary.find((b) => b.kind === "p");
            return (
              <li key={release.id}>
                <Link
                  href={releaseHref(release)}
                  className="group block rounded-xl border border-white/[0.07] bg-white/[0.02] p-5 transition-colors hover:border-venom/40"
                >
                  <span className="flex items-center justify-between gap-3">
                    <span className="text-[19px] font-semibold tracking-tight text-silk">
                      {release.version === "Unreleased" ? "Unreleased" : <span className="font-mono">{release.version}</span>}
                      {release.version === "Unreleased" && <Tag>On main, not on PyPI yet</Tag>}
                      {release.version === site.version && <Tag accent>Latest</Tag>}
                    </span>
                    <ArrowRight className="size-4 shrink-0 text-silk-3 transition-colors group-hover:text-venom-bright" />
                  </span>
                  {lead?.kind === "p" && (
                    <span className="mt-2 block text-[14.5px] leading-relaxed text-silk-2">
                      <Inline text={lead.text} />
                    </span>
                  )}
                  <span className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[12.5px] text-silk-3">
                    {changeCounts(release).map(([kind, n]) => (
                      <span key={kind}>
                        {n} {kind.toLowerCase()}
                      </span>
                    ))}
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>
      </PagedLayout>
    </>
  );
}
