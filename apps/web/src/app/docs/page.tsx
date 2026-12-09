import type { Metadata } from "next";
import { InProgress } from "@/components/site/InProgress";

export const metadata: Metadata = { title: "Docs" };

export default function DocsPage() {
  return (
    <InProgress eyebrow="Docs" title="The docs are being written.">
      They&apos;ll start from Python you already know and build up to full apps, with a tutorial track for students.
      Until then, the overview covers what spidder does today.
    </InProgress>
  );
}
