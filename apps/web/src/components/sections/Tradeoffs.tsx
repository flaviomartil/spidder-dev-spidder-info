import { Reveal } from "@/components/site/Reveal";
import { SectionHeading } from "@/components/site/SectionHeading";

const tradeoffs = [
  {
    title: "A typed subset of Python",
    body: "The UI layer is a deliberately small, typed part of Python, not the whole dynamic language. The subset grows with every phase.",
  },
  {
    title: "pandas and numpy run on the server",
    body: "Libraries built on C and Fortran can't be compiled for the browser. They run server-side and your UI calls them. That's the normal shape for data and ML apps anyway.",
  },
  {
    title: "Some JavaScript still ships",
    body: "The promise is no JavaScript that you write, not no JavaScript at all. A small generated runtime connects your app to the DOM.",
  },
  {
    title: "It's pre-alpha",
    body: "It can load data from a server but not send any yet, only components can be imported across files, and there's no router. It installs from PyPI, but it's version 0.2.0: don't build production apps on it today.",
  },
];

export function Tradeoffs() {
  return (
    <section id="tradeoffs" className="relative scroll-mt-24 py-28 sm:py-36">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeading eyebrow="Honest trade-offs" title="What spidder is not. At least, not yet.">
          You should know the limits before you spend an afternoon on something. Here they are, up front.
        </SectionHeading>
        <div className="mt-14 grid gap-4 sm:grid-cols-2">
          {tradeoffs.map((t, i) => (
            <Reveal key={t.title} delay={(i % 2) * 0.08}>
              <div className="h-full rounded-2xl border border-white/[0.07] bg-ink-900 p-7">
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-[12px] text-venom-bright">0{i + 1}</span>
                  <h3 className="text-[18px] font-semibold tracking-tight">{t.title}</h3>
                </div>
                <p className="mt-3 text-[14.5px] leading-relaxed text-silk-2">{t.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
