import type { Metadata } from "next";
import { InProgress } from "@/components/site/InProgress";

export const metadata: Metadata = { title: "Examples" };

export default function ExamplesPage() {
  return (
    <InProgress eyebrow="Examples" title="Runnable examples are on the way.">
      Each one will show the Python source, the compiled output and the app running live, side by side. Two of them
      already run on the overview page.
    </InProgress>
  );
}
