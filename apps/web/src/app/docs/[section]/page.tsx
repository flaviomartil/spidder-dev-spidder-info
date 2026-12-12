import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { docsContent, loadDocsData } from "@/components/docs/content";
import { PagedLayout } from "@/components/docs/PagedLayout";
import { docsGroupOf, docsHref, docsPagedToc, docsSections, type DocsSectionId } from "@/lib/docs";

type Props = { params: Promise<{ section: string }> };

/** Every section but the first, which is /docs itself. */
const paged = docsSections.filter((s) => s.id !== "overview");

export function generateStaticParams() {
  return paged.map((s) => ({ section: s.id }));
}

function find(id: string) {
  return paged.find((s) => s.id === id)?.id as DocsSectionId | undefined;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const id = find((await params).section);
  return id ? { title: `${docsContent[id].title} · Docs` } : {};
}

export default async function DocsSectionPage({ params }: Props) {
  const id = find((await params).section);
  if (!id) notFound();
  const data = await loadDocsData();
  const section = docsContent[id];

  return (
    <PagedLayout toc={docsPagedToc} current={docsHref(id)} eyebrow={docsGroupOf(id)} title={section.title}>
      {section.body(data)}
    </PagedLayout>
  );
}
