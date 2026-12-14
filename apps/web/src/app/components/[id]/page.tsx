import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ComponentBody, ComponentTitle, componentsIntro } from "@/components/docs/components-content";
import { PagedLayout } from "@/components/docs/PagedLayout";
import { componentDocs, componentsHref, componentsPagedToc, componentsToc } from "@/lib/components";
import { pageMetadata, plainText, shorten } from "@/lib/metadata";

type Props = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return componentsToc.flatMap((g) => g.items.filter((i) => i.id !== "overview").map((i) => ({ id: i.id })));
}

function find(id: string) {
  for (const g of componentsToc) {
    const item = g.items.find((i) => i.id === id && i.id !== "overview");
    if (item) return { item, group: g.group };
  }
}

/** The intro pages' lines in search results and link previews; each component's comes from its summary. */
const introDescriptions: Record<string, string> = {
  usage:
    "Import components from spidder.ui and call them like any other component: props, callbacks that take a setter, and how their styles work.",
  customise:
    "Make the component library yours with no stylesheet: one accent colour for every component, and className on any single call.",
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = find((await params).id);
  if (!found) return {};
  const { id, label } = found.item;
  const description = componentDocs[id] ? shorten(plainText(componentDocs[id].summary)) : introDescriptions[id];
  return pageMetadata({ title: `${label} · Components`, description, path: componentsHref(id) });
}

export default async function ComponentPage({ params }: Props) {
  const found = find((await params).id);
  if (!found) notFound();
  const { item, group } = found;
  const count = Object.keys(componentDocs).length;
  const newCount = Object.values(componentDocs).filter((d) => d.since).length;

  if (item.id === "usage" || item.id === "customise") {
    const section = componentsIntro[item.id];
    return (
      <PagedLayout toc={componentsPagedToc} current={componentsHref(item.id)} eyebrow={group} title={section.title}>
        {section.body(count, newCount)}
      </PagedLayout>
    );
  }

  const doc = componentDocs[item.id as keyof typeof componentDocs];
  return (
    <PagedLayout toc={componentsPagedToc} current={componentsHref(item.id)} eyebrow={group} title={<ComponentTitle doc={doc} />}>
      <ComponentBody doc={doc} />
    </PagedLayout>
  );
}
