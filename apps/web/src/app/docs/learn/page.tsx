import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CourseChapters } from "@/components/learn/ChapterNav";
import { Footer } from "@/components/site/Footer";
import { chapterHref, chapters, totalMinutes } from "@/lib/learn";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Learn spidder",
  description: "A step-by-step course: every spidder concept explained, then built, with live examples you can click.",
  path: "/docs/learn",
});

const rhythm = [
  { title: "Concept", body: "Each idea is explained first, in plain words, with what it means and why it is that way." },
  { title: "Build it", body: "Then you build it: real code, compiled by the real compiler and running on the page." },
  { title: "See the wires", body: "spidder explain shows what every value writes, so you can check your understanding." },
  { title: "Check yourself", body: "A few questions and a recap close each chapter. Mark it done and move on." },
];

export default function LearnPage() {
  return (
    <>
      <main id="main" tabIndex={-1} className="relative isolate overflow-x-clip pt-32 pb-24 scroll-mt-20 sm:pt-36">
        <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-[520px] bg-grid [mask-image:radial-gradient(60%_70%_at_50%_0%,black,transparent)]" />
        <div aria-hidden className="absolute top-[-280px] left-1/2 -z-10 h-[460px] w-[820px] -translate-x-1/2 rounded-full bg-venom/[0.10] blur-[130px]" />

        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <header className="max-w-3xl">
            <p className="eyebrow">Learn spidder</p>
            <h1 className="mt-4 text-[clamp(2.3rem,5.2vw,3.6rem)] leading-[1.02] font-semibold tracking-[-0.04em] text-balance">
              From your first component to a working app.
            </h1>
            <p className="mt-5 text-[17px] leading-relaxed text-pretty text-silk-2">
              {chapters.length} short chapters, about {Math.round(totalMinutes / 60)} hours in all. You need to know
              Python: functions, lists, dicts and comprehensions. You don&apos;t need to know JavaScript, React or how
              browsers work. Every example on these pages is real compiler output, running live.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href={chapterHref(chapters[0].slug)}
                className="flex h-11 items-center gap-2 rounded-xl bg-venom px-5 text-[14px] font-medium text-on-venom hover:bg-[#f0182a]"
              >
                Start with chapter 1
                <ArrowRight className="size-4" />
              </Link>
              <Link
                href="/docs"
                className="flex h-11 items-center rounded-xl border border-white/10 px-5 text-[14px] text-silk-2 hover:border-white/20 hover:text-silk"
              >
                Looking something up? The reference
              </Link>
            </div>
          </header>

          <section className="mt-16">
            <h2 className="text-[13px] font-medium tracking-wide text-silk-3 uppercase">How every chapter works</h2>
            <ol className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {rhythm.map((r, i) => (
                <li key={r.title} className="rounded-xl border border-white/[0.07] bg-ink-900 p-5">
                  <span className="font-mono text-[12px] text-venom-bright">0{i + 1}</span>
                  <p className="mt-2 text-[15.5px] font-semibold text-silk">{r.title}</p>
                  <p className="mt-1.5 text-[14px] leading-relaxed text-silk-2">{r.body}</p>
                </li>
              ))}
            </ol>
          </section>

          <section className="mt-16">
            <h2 className="text-[clamp(1.5rem,2.8vw,2rem)] font-semibold tracking-[-0.03em]">The chapters</h2>
            <p className="mt-2 max-w-2xl text-[15.5px] leading-relaxed text-silk-2">
              Read them in order: each one builds on the last. Your progress is kept in this browser only.
            </p>
            <CourseChapters />
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
