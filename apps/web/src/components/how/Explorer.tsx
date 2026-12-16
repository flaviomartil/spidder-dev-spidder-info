"use client";

import clsx from "clsx";
import { useReducedMotion } from "motion/react";
import { type Ref, useCallback, useEffect, useId, useRef, useState } from "react";
import { LiveSpidder, NO_CHANGES, type DomStats } from "@/components/live/LiveSpidder";
import { StatTicker } from "@/components/live/StatTicker";
import { howAnchor, howSteps, type HowStepId } from "@/lib/how";

type Props = {
  /** The compiled module that runs in the page, served from /public. */
  src: string;
  /** What mounting builds, read from the demo's `spidder explain` report when the site was built. */
  built: { elements: number; textNodes: number };
};

/** The build-time boxes, left to right. `step` is the section that explains each. */
const stages: { key: string; step: HowStepId; title: string; note: string }[] = [
  { key: "py", step: "write", title: "Python", note: "your file" },
  { key: "parse", step: "parse", title: "Parse", note: "ruff's parser" },
  { key: "analyse", step: "analyse", title: "Analyse", note: "every wire" },
  { key: "ir", step: "ir", title: "IR", note: "the contract" },
  { key: "generate", step: "generate", title: "Generate", note: "readable JS" },
  { key: "js", step: "generate", title: "JavaScript", note: "+ runtime.js" },
];
const x = (i: number) => 6 + i * 100;

/** Which boxes light up, and which arrows a dot travels along, for each step. */
const lit: Record<HowStepId, string[]> = {
  write: ["py"],
  parse: ["parse", "compiler"],
  analyse: ["analyse", "compiler"],
  ir: ["ir", "explain", "compiler"],
  generate: ["generate", "js", "compiler"],
  mount: ["js", "runtime"],
  click: ["runtime", "page"],
};
const travels: Record<HowStepId, string[]> = {
  write: [],
  parse: ["e0"],
  analyse: ["e1"],
  ir: ["e2", "explain"],
  generate: ["e3", "e4"],
  mount: ["mount"],
  click: [],
};

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Move `token` along `path`, easing out, unless a newer animation has started. */
function travel(path: SVGPathElement | null | undefined, token: SVGGElement | null, ms: number, alive: () => boolean) {
  return new Promise<void>((resolve) => {
    if (!path || !token) return resolve();
    const length = path.getTotalLength();
    const start = performance.now();
    token.style.opacity = "1";
    const frame = (now: number) => {
      if (!alive()) {
        token.style.opacity = "0";
        return resolve();
      }
      const k = ms <= 0 ? 1 : Math.min(1, (now - start) / ms);
      const point = path.getPointAtLength((1 - (1 - k) ** 3) * length);
      token.setAttribute("transform", `translate(${point.x} ${point.y})`);
      if (k < 1) requestAnimationFrame(frame);
      else {
        token.style.opacity = "0";
        resolve();
      }
    };
    requestAnimationFrame(frame);
  });
}

function Token({ tokenRef }: { tokenRef: Ref<SVGGElement> }) {
  return (
    <g ref={tokenRef} style={{ opacity: 0 }} className="pointer-events-none" aria-hidden>
      <circle r="9" className="fill-venom/25" />
      <circle r="4.5" className="fill-venom-bright" />
    </g>
  );
}

/**
 * The whole path from a Python file to one write on the page, beside the sections that explain it.
 * The build-time half follows the reader down the page. The run-time half is the real compiled
 * counter: a MutationObserver reports each write it makes, and only then is the wire drawn firing.
 */
export function Explorer({ src, built }: Props) {
  const reduce = useReducedMotion();
  const ids = useId();
  const [active, setActive] = useState<HowStepId>("write");
  const [stats, setStats] = useState<DomStats>(NO_CHANGES);
  const [total, setTotal] = useState(0);
  const [hot, setHot] = useState<"signal" | "effect" | "text" | null>(null);
  const [shown, setShown] = useState({ count: "0", text: "Clicks: 0" });

  const paths = useRef<Record<string, SVGPathElement | null>>({});
  const buildToken = useRef<SVGGElement>(null);
  const wireToken = useRef<SVGGElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const buildRun = useRef(0);
  const wireRun = useRef(0);

  // The step whose section crosses the middle of the window is the one lit.
  useEffect(() => {
    const sections = howSteps
      .map((s) => document.getElementById(howAnchor(s.id)))
      .filter((el): el is HTMLElement => el !== null);
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const step = howSteps.find((s) => howAnchor(s.id) === entry.target.id);
          if (entry.isIntersecting && step) setActive(step.id);
        }
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    sections.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  // Arriving at a step sends a dot along the arrows that lead to it.
  useEffect(() => {
    const run = ++buildRun.current;
    if (reduce) return;
    const alive = () => buildRun.current === run;
    (async () => {
      for (const key of travels[active]) await travel(paths.current[key], buildToken.current, 520, alive);
    })();
  }, [active, reduce]);

  // Called by the MutationObserver after the runtime has written the text node.
  const onTextWrite = useCallback(() => {
    const text = host.current?.querySelector("p")?.textContent ?? "";
    const count = /(-?\d+)\s*$/.exec(text)?.[1] ?? "?";
    const run = ++wireRun.current;
    const alive = () => wireRun.current === run;
    const ms = reduce ? 0 : 340;
    setTotal((t) => t + 1);
    setShown((s) => ({ ...s, count }));
    setHot("signal");
    (async () => {
      await travel(paths.current.w1, wireToken.current, ms, alive);
      if (!alive()) return;
      setHot("effect");
      await travel(paths.current.w2, wireToken.current, ms, alive);
      if (!alive()) return;
      setHot("text");
      setShown({ count, text });
      await sleep(900);
      if (alive()) setHot(null);
    })();
  }, [reduce]);

  const on = (key: string) => lit[active].includes(key);
  const box = (isLit: boolean) =>
    clsx("transition-colors duration-300", isLit ? "fill-venom/15 stroke-venom" : "fill-ink-800 stroke-white/10");
  const arrow = `${ids}-arrow`;
  const arrowHot = `${ids}-arrow-hot`;

  return (
    <div className="keep-dark overflow-hidden rounded-2xl border border-white/10 bg-ink-900 shadow-[0_40px_120px_-40px_rgba(0,0,0,0.85)]">
      {/* The steps, as links to their sections. */}
      <nav aria-label="Steps" className="flex gap-1 overflow-x-auto border-b border-white/[0.07] px-2 py-2" data-lenis-prevent-horizontal>
        {howSteps.map((s, i) => (
          <a
            key={s.id}
            href={`#${howAnchor(s.id)}`}
            aria-current={active === s.id ? "step" : undefined}
            className={clsx(
              "flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[12.5px] font-medium transition-colors",
              active === s.id ? "bg-venom text-on-venom" : "text-silk-3 hover:bg-white/[0.05] hover:text-silk",
            )}
          >
            <span className="font-mono text-[11px] opacity-70">{i + 1}</span>
            {s.label}
          </a>
        ))}
      </nav>

      {/* Build time */}
      <div className="px-4 pt-4 sm:px-5">
        <p className="text-[11px] font-medium tracking-wide text-silk-3 uppercase">Build time, on your machine</p>
        <div className="-mx-4 mt-2 overflow-x-auto px-4 sm:mx-0 sm:px-0" data-lenis-prevent-horizontal>
          <svg
            viewBox="0 0 592 150"
            className="block h-auto w-full min-w-[540px]"
            role="img"
            aria-label="Your Python file goes through the compiler's three stages, parse, analyse and generate, with the IR between analyse and generate. spidder explain reads the IR. The result is a JavaScript module and runtime.js."
          >
            <defs>
              <marker id={arrow} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M0 0L10 5L0 10z" className="fill-silk-3" />
              </marker>
            </defs>
            <rect
              x="96"
              y="6"
              width="400"
              height="80"
              rx="14"
              strokeDasharray="5 5"
              className={clsx("fill-none transition-colors duration-300", on("compiler") ? "stroke-venom/70" : "stroke-white/15")}
            />
            <text x="106" y="102" className="fill-silk-3 text-[11px]">
              the compiler, written in Rust
            </text>
            {stages.map((s, i) => (
              <a key={s.key} href={`#${howAnchor(s.step)}`} aria-label={`${s.title}: ${s.note}`} className="group outline-none">
                <rect x={x(i)} y="16" width="80" height="60" rx="12" strokeWidth="1.3" className={clsx(box(on(s.key)), "group-focus-visible:stroke-venom-bright")} />
                <text x={x(i) + 40} y="43" textAnchor="middle" className="fill-silk text-[13px] font-semibold">
                  {s.title}
                </text>
                <text x={x(i) + 40} y="61" textAnchor="middle" className="fill-silk-3 text-[11px]">
                  {s.note}
                </text>
              </a>
            ))}
            {[0, 1, 2, 3, 4].map((i) => (
              <path
                key={i}
                ref={(el) => {
                  paths.current[`e${i}`] = el;
                }}
                d={`M${x(i) + 80} 46H${x(i + 1) - 2}`}
                className="fill-none stroke-silk-3"
                strokeWidth="1.4"
                markerEnd={`url(#${arrow})`}
              />
            ))}
            <path
              ref={(el) => {
                paths.current.explain = el;
              }}
              d="M346 76V110"
              className="fill-none stroke-silk-3"
              strokeWidth="1.4"
              markerEnd={`url(#${arrow})`}
            />
            <a href={`#${howAnchor("ir")}`} aria-label="spidder explain reads the IR" className="group outline-none">
              <rect x="276" y="112" width="140" height="28" rx="14" strokeWidth="1.3" className={clsx(box(on("explain")), "group-focus-visible:stroke-venom-bright")} />
              <text x="346" y="130.5" textAnchor="middle" className="fill-silk font-mono text-[11.5px]">
                spidder explain
              </text>
            </a>
            <path
              ref={(el) => {
                paths.current.mount = el;
              }}
              d="M546 76V150"
              className="fill-none stroke-silk-3"
              strokeWidth="1.4"
            />
            <Token tokenRef={buildToken} />
          </svg>
        </div>
      </div>

      {/* Run time */}
      <div
        className={clsx(
          "mx-3 mb-3 rounded-xl border p-3 transition-colors duration-300 sm:mx-4 sm:mb-4 sm:p-4",
          on("runtime") ? "border-venom/50 bg-venom/[0.05]" : "border-white/[0.08] bg-white/[0.015]",
        )}
      >
        <p className="text-[11px] font-medium tracking-wide text-silk-3 uppercase">Run time, in the browser</p>
        <div className="mt-3 grid gap-3 sm:grid-cols-[150px_minmax(0,1fr)]">
          <a
            href={`#${howAnchor("mount")}`}
            className={clsx(
              "rounded-lg border p-3 transition-colors duration-300",
              active === "mount" ? "border-venom bg-venom/15" : "border-white/10 bg-ink-800 hover:border-white/20",
            )}
          >
            <span className="block font-mono text-[13px] font-semibold text-silk">Counter()</span>
            <span className="mt-1.5 block text-[12.5px] leading-snug text-silk-2">
              runs once. It builds {built.elements} elements and {built.textNodes} text nodes, and never runs again.
            </span>
          </a>
          <div
            className={clsx(
              "overflow-hidden rounded-lg border transition-colors duration-300",
              on("page") ? "border-venom/60" : "border-white/10",
            )}
          >
            <div className="flex h-7 items-center gap-1.5 border-b border-white/[0.07] bg-ink-800 px-3">
              <span className="size-2 rounded-full bg-white/15" />
              <span className="size-2 rounded-full bg-white/15" />
              <span className="size-2 rounded-full bg-white/15" />
              <span className="ml-2 truncate font-mono text-[11px] text-silk-3">the page, running the compiled module</span>
            </div>
            <div ref={host} className="flex min-h-[132px] items-center justify-center px-4 py-5 [&_p]:text-3xl">
              <LiveSpidder src={src} exportName="Counter" onChange={setStats} onTextWrite={onTextWrite} />
            </div>
          </div>
        </div>

        {/* The one wire, drawn firing after each write the observer sees. */}
        <div className="-mx-3 mt-3 overflow-x-auto px-3 sm:mx-0 sm:px-0" data-lenis-prevent-horizontal>
          <svg
            viewBox="0 0 592 70"
            className="block h-auto w-full min-w-[500px]"
            role="img"
            aria-label={`The signal count, now ${shown.count}, re-runs its one effect, which writes the text node, now "${shown.text}".`}
          >
            <defs>
              <marker id={arrowHot} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M0 0L10 5L0 10z" className="fill-venom-bright" />
              </marker>
            </defs>
            <text x="198" y="11" textAnchor="middle" className="fill-venom-bright text-[11px] font-semibold">
              runs
            </text>
            <text x="370" y="11" textAnchor="middle" className="fill-venom-bright text-[11px] font-semibold">
              writes
            </text>
            <rect x="6" y="16" width="168" height="34" rx="17" strokeWidth="1.4" className={box(hot === "signal")} />
            <text x="90" y="38" textAnchor="middle" className="fill-silk font-mono text-[13px]">
              count = {shown.count}
            </text>
            <path
              ref={(el) => {
                paths.current.w1 = el;
              }}
              d="M174 33H222"
              className="fill-none stroke-venom"
              strokeWidth="2"
              markerEnd={`url(#${arrowHot})`}
            />
            <rect x="226" y="16" width="120" height="34" rx="9" strokeWidth="1.4" className={box(hot === "effect")} />
            <text x="286" y="38" textAnchor="middle" className="fill-silk font-mono text-[13px]">
              effect
            </text>
            <path
              ref={(el) => {
                paths.current.w2 = el;
              }}
              d="M346 33H394"
              className="fill-none stroke-venom"
              strokeWidth="2"
              markerEnd={`url(#${arrowHot})`}
            />
            <rect x="398" y="16" width="188" height="34" rx="9" strokeWidth="1.4" className={box(hot === "text")} />
            <text x="492" y="38" textAnchor="middle" className="fill-silk font-mono text-[13px] font-semibold">
              {shown.text}
            </text>
            <text x="90" y="66" textAnchor="middle" className="fill-silk-3 text-[11px]">
              the signal
            </text>
            <text x="286" y="66" textAnchor="middle" className="fill-silk-3 text-[11px]">
              its one effect
            </text>
            <text x="492" y="66" textAnchor="middle" className="fill-silk-3 text-[11px]">
              the text node in &lt;p&gt;
            </text>
            <Token tokenRef={wireToken} />
          </svg>
        </div>

        <div className="mt-3 border-t border-white/[0.07] pt-3">
          <div className="mb-2 flex items-center justify-between gap-3">
            <span className="text-[11px] font-medium tracking-wide text-silk-3 uppercase">Last click, measured</span>
            <span className="font-mono text-[11px] text-silk-3" aria-live="polite">
              {total} {total === 1 ? "write" : "writes"} so far
            </span>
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
  );
}
