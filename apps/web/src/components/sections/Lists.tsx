import { Reveal } from "@/components/site/Reveal";
import { SectionHeading } from "@/components/site/SectionHeading";
import { ListLab } from "./ListLab";

/** Counted in headless Chrome on a 1,000-row list (spidder docs/PHASE-1.md at the v0.6.0 tag, section 2). */
const measured = [
  { change: "Swap two rows", moved: "2", created: "0", highlight: true },
  { change: "Append one row", moved: "1 inserted", created: "1" },
  { change: "Remove one row", moved: "0 (1 removed)", created: "0" },
  { change: "Edit one row's text", moved: "0", created: "0", highlight: true },
  { change: "Move last row to front", moved: "1", created: "0" },
  { change: "Reverse all 1,000", moved: "999, the minimum", created: "0" },
  { change: "Replace every row", moved: "1,000", created: "1,000" },
];

/** From spidder's README and docs/PHASE-11.md, at the v0.6.0 tag. The injected bugs are Phase 1's 11, Phase 2's 13, Phase 3's 10, Phase 4's 8, Phase 5's 7, Phase 6's 10, Phase 7's 11, Phase 8's 12, Phase 9's 6, Phase 10's 5 and Phase 11's 12. */
const proof = [
  { value: "224", label: "compiler tests" },
  { value: "963", label: "checks in a real browser" },
  { value: "5,200", label: "random list operations verified on every run" },
  { value: "105 / 105", label: "deliberately injected bugs caught" },
];

export function Lists() {
  return (
    <section id="lists" className="relative scroll-mt-24 border-y border-white/[0.06] bg-ink-900/50 py-28 sm:py-36">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeading eyebrow="Measured, not promised" title="Lists that move only what changed.">
          Lists are where fine-grained frameworks usually break. When a list changes, spidder keeps every row whose key
          survived, builds only the new ones and moves the fewest nodes it can. Try it: the counts below are taken from
          the real DOM.
        </SectionHeading>

        <div className="mt-14 grid gap-5 lg:grid-cols-2 [&>*]:min-w-0">
          <Reveal>
            <ListLab />
          </Reveal>

          <Reveal delay={0.1}>
            <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-ink-900">
              <div className="flex h-11 items-center justify-between gap-3 border-b border-white/[0.07] px-4">
                <span className="text-[12.5px] text-silk">DOM work on a 1,000-row list</span>
                <span className="font-mono text-[11px] text-silk-3">headless Chrome</span>
              </div>
              <table className="w-full text-left text-[13.5px]">
                <thead>
                  <tr className="text-[11.5px] tracking-wide text-silk-3 uppercase">
                    <th className="px-4 pt-4 pb-2 font-medium">Change</th>
                    <th className="px-4 pt-4 pb-2 font-medium">Rows moved</th>
                    <th className="px-4 pt-4 pb-2 text-right font-medium">Created</th>
                  </tr>
                </thead>
                <tbody>
                  {measured.map((row) => (
                    <tr key={row.change} className="border-t border-white/[0.05]">
                      <td className="px-4 py-3 text-silk-2">{row.change}</td>
                      <td
                        className={`px-4 py-3 font-mono text-[13px] ${row.highlight ? "font-semibold text-venom-bright" : "text-silk"}`}
                      >
                        {row.moved}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-[13px] text-silk">{row.created}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="mt-auto border-t border-white/[0.05] px-4 py-3 text-[12px] leading-relaxed text-silk-3">
                These are counts of DOM operations, not timings. Timing benchmarks aren&apos;t published yet.
              </p>
            </div>
          </Reveal>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.07] lg:grid-cols-4">
          {proof.map((p, i) => (
            <Reveal key={p.label} delay={i * 0.06} className="bg-ink-900 p-6">
              <div className="font-mono text-[30px] font-semibold tracking-tight text-silk">{p.value}</div>
              <div className="mt-1.5 text-[13.5px] leading-snug text-silk-3">{p.label}</div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
