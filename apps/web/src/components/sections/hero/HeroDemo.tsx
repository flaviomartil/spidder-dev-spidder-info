"use client";

import clsx from "clsx";
import { useCallback, useRef, useState } from "react";
import { LiveSpidder, NO_CHANGES, type DomStats } from "@/components/live/LiveSpidder";
import { StatTicker } from "@/components/live/StatTicker";

type Tab = { file: string; html: string; hitLine: number };

type Props = {
  python: Tab;
  compiled: Tab;
};

/**
 * Python source on the left, the real compiled module running on the right.
 * Each DOM write lights the line that produced it.
 */
export function HeroDemo({ python, compiled }: Props) {
  const [tab, setTab] = useState<"py" | "js">("py");
  const [stats, setStats] = useState<DomStats>(NO_CHANGES);
  const [total, setTotal] = useState(0);
  const panes = useRef<HTMLDivElement>(null);

  const onTextWrite = useCallback(() => {
    setTotal((t) => t + 1);
    panes.current?.querySelectorAll<HTMLElement>("[data-hit-line]").forEach((pane) => {
      const line = pane.querySelector<HTMLElement>(`.line[data-line="${pane.dataset.hitLine}"]`);
      if (!line) return;
      line.classList.remove("is-hit");
      void line.offsetWidth;
      line.classList.add("is-hit");
    });
  }, []);

  const tabs = [
    { id: "py" as const, ...python, label: python.file, note: null as string | null },
    { id: "js" as const, ...compiled, label: compiled.file, note: "compiled" as string | null },
  ];

  return (
    <div className="relative">
      {/* Light from below: the one glow on the page, under the thing that runs. */}
      <div
        aria-hidden
        className="absolute -inset-x-10 -bottom-16 top-24 -z-10 rounded-[48px] bg-venom/20 blur-[90px]"
      />
      <div className="keep-dark overflow-hidden rounded-2xl border border-white/10 bg-ink-900/95 shadow-[0_40px_120px_-30px_rgba(0,0,0,0.9)] backdrop-blur">
        <div className="grid md:grid-cols-[1.1fr_1fr]">
          {/* Source */}
          <div className="min-w-0 border-b border-white/[0.07] md:border-r md:border-b-0">
            <div role="tablist" aria-label="Source files" className="flex h-11 items-end gap-1 border-b border-white/[0.07] px-3">
              {tabs.map((t) => (
                <button
                  key={t.id}
                  role="tab"
                  type="button"
                  aria-selected={tab === t.id}
                  onClick={() => setTab(t.id)}
                  className={clsx(
                    "relative flex h-9 items-center gap-2 rounded-t-lg px-3 font-mono text-[12.5px] transition-colors",
                    tab === t.id ? "bg-ink-800 text-silk" : "text-silk-3 hover:text-silk-2",
                  )}
                >
                  {t.label}
                  {t.note && (
                    <span className="rounded-full border border-white/10 px-1.5 py-px text-[10px] text-silk-3">{t.note}</span>
                  )}
                  {tab === t.id && <span className="absolute inset-x-3 -bottom-px h-px bg-venom" />}
                </button>
              ))}
            </div>
            <div ref={panes} className="relative h-[360px] overflow-auto bg-ink-800/60 sm:h-[400px]" data-lenis-prevent>
              {tabs.map((t) => (
                <div
                  key={t.id}
                  data-hit-line={t.hitLine}
                  className={clsx("code-block", tab !== t.id && "hidden")}
                  dangerouslySetInnerHTML={{ __html: t.html }}
                />
              ))}
            </div>
          </div>

          {/* Running output */}
          <div className="flex min-w-0 flex-col">
            <div className="flex h-11 items-center justify-between gap-3 border-b border-white/[0.07] px-4">
              <div className="flex items-center gap-2 text-[12.5px] text-silk-2">
                <span className="relative flex size-2">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-venom-bright/70" />
                  <span className="relative inline-flex size-2 rounded-full bg-venom-bright" />
                </span>
                Running the compiled module
              </div>
              <span className="font-mono text-[11px] text-silk-3">no virtual DOM</span>
            </div>
            <div className="relative flex flex-1 items-center justify-center bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.05)_1px,transparent_1px)] [background-size:18px_18px] px-6 py-14">
              <LiveSpidder
                src="/live/hero_counter.js"
                exportName="Counter"
                onChange={setStats}
                onTextWrite={onTextWrite}
              />
            </div>
            <div className="border-t border-white/[0.07] px-4 py-3">
              <div className="mb-2 flex items-center justify-between gap-3">
                <span className="text-[11px] font-medium tracking-wide text-silk-3 uppercase">Last click, measured</span>
                <span className="font-mono text-[11px] text-silk-3">{total} {total === 1 ? "write" : "writes"} total</span>
              </div>
              <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 sm:grid-cols-4">
                <StatTicker value={stats.text} label="text writes" hot={stats.text > 0} />
                <StatTicker value={stats.created} label="created" />
                <StatTicker value={stats.moved} label="moved" />
                <StatTicker value={stats.removed} label="removed" />
              </div>
            </div>
          </div>
        </div>
      </div>
      <p className="mt-4 text-center text-[12.5px] text-silk-3">
        This is real <span className="font-mono text-silk-2">spidder</span> output running on this page. A{" "}
        <span className="font-mono text-silk-2">MutationObserver</span> counts every DOM change it makes.
      </p>
    </div>
  );
}
