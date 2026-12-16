import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/site/Reveal";
import { SectionHeading } from "@/components/site/SectionHeading";

const stages = [
  {
    step: "01",
    name: "Parse",
    tool: "ruff_python_parser",
    body: "Your file is read into a Python syntax tree by the same parser Ruff uses. This part is off the shelf.",
  },
  {
    step: "02",
    name: "Analyse",
    tool: "ComponentIR",
    body: "The hard part. spidder checks the file stays inside the supported subset, then works out which DOM node every value feeds.",
  },
  {
    step: "03",
    name: "Generate",
    tool: "JavaScript today",
    body: "The IR becomes readable JavaScript. A WebAssembly backend is planned, and it replaces only this stage.",
  },
];

export function Pipeline() {
  return (
    <section id="how" className="relative scroll-mt-24 border-y border-white/[0.06] bg-ink-900/50 py-28 sm:py-36">
      <div aria-hidden className="absolute inset-0 -z-10 bg-grid [mask-image:radial-gradient(70%_60%_at_50%_40%,black,transparent)]" />
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeading
          eyebrow="How it works"
          title={
            <>
              From <span className="font-mono text-[0.86em] text-venom-bright">.py</span> to the DOM, before
              anyone opens the page.
            </>
          }
        >
          Three stages, all at build time. The browser only ever receives the result.
        </SectionHeading>

        {/* The thread the stages hang from. */}
        <div className="relative mt-16">
          <svg aria-hidden className="absolute top-[30px] left-0 hidden h-6 w-full md:block" preserveAspectRatio="none" viewBox="0 0 1000 24">
            <path d="M0 12 C 250 22, 750 2, 1000 12" fill="none" style={{ stroke: "rgb(var(--fg-rgb) / 0.12)" }} strokeWidth="1" vectorEffect="non-scaling-stroke" />
            <path
              d="M0 12 C 250 22, 750 2, 1000 12"
              fill="none"
              stroke="#ff3344"
              strokeWidth="1.5"
              strokeDasharray="60 940"
              vectorEffect="non-scaling-stroke"
              className="[animation:thread-pulse_3.6s_linear_infinite]"
            />
          </svg>

          <ol className="relative grid gap-5 md:grid-cols-3">
            {stages.map((stage, i) => (
              <Reveal as="li" key={stage.name} delay={i * 0.1}>
                <div className="flex items-center gap-3">
                  <span className="relative flex size-[60px] items-center justify-center rounded-2xl border border-white/10 bg-ink-850 font-mono text-[15px] text-silk shadow-[0_0_0_6px_var(--color-ink-950)]">
                    {stage.step}
                    <span className="absolute -right-1 -bottom-1 size-2.5 rounded-full border-2 border-ink-950 bg-venom-bright" />
                  </span>
                </div>
                <div className="mt-6 rounded-2xl border border-white/[0.07] bg-ink-900 p-6">
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="text-[19px] font-semibold tracking-tight">{stage.name}</h3>
                    <span className="font-mono text-[11.5px] text-silk-3">{stage.tool}</span>
                  </div>
                  <p className="mt-3 text-[14.5px] leading-relaxed text-silk-2">{stage.body}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>

        <Reveal className="mt-8">
          <Link
            href="/how-it-works"
            className="group inline-flex items-center gap-2 text-[15px] font-semibold text-venom-bright"
          >
            Follow a counter through every step, and click it
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </Reveal>

        <Reveal className="mt-10">
          <div className="flex flex-col gap-4 rounded-2xl border border-white/[0.07] bg-ink-900/80 p-6 sm:flex-row sm:items-start sm:gap-6">
            <span className="shrink-0 rounded-lg border border-venom/30 bg-venom/10 px-2.5 py-1 font-mono text-[12px] text-venom-bright">
              Why JavaScript first?
            </span>
            <p className="text-[14.5px] leading-relaxed text-silk-2">
              The speed win over React comes from skipping the virtual DOM, <span className="text-silk">not</span> from
              WebAssembly. WASM can&apos;t touch the DOM directly: it goes through a JavaScript layer either way. Its real
              benefit is fast computation <em>between</em> DOM updates. So version 1 ships readable JavaScript and gets
              the developer experience right first. The rendering model is already final.
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
