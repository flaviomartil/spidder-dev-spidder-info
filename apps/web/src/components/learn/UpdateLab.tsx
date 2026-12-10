"use client";

import clsx from "clsx";
import { useEffect, useRef, useState } from "react";

/**
 * One counter, three ways to update the page after a click.
 *
 * The page is the tutorial's counter: a div holding two paragraphs and a
 * button. Each strategy is really carried out on a small model of that page,
 * so the counts below are computed, not scripted:
 *
 * - "rebuild" throws the page away and builds it again;
 * - "virtual" re-runs the component to get a tree of plain objects, diffs it
 *   against the previous one node by node, and writes only the differences;
 * - "surgical" is what spidder compiles: the click sets one signal, and the
 *   effects subscribed to it each write their one text node. Like spidder
 *   today, an effect writes even when its text comes out the same.
 */

type Mode = "rebuild" | "virtual" | "surgical";
type VNode = { id: string; tag: string; text?: string; children: VNode[] };
type Mark = "built" | "compared" | "written";

const message = (count: number) => (count < 5 ? "Keep going." : "That's plenty.");

/** The component, as a function from state to a description of the page. */
function render(count: number): VNode {
  return {
    id: "div",
    tag: "div",
    children: [
      { id: "p1", tag: "p", children: [{ id: "t1", tag: "#text", text: `Clicks: ${count}`, children: [] }] },
      { id: "p2", tag: "p", children: [{ id: "t2", tag: "#text", text: message(count), children: [] }] },
      { id: "btn", tag: "button", children: [{ id: "t3", tag: "#text", text: "Click me", children: [] }] },
    ],
  };
}

function flatten(node: VNode, depth = 0): { node: VNode; depth: number }[] {
  return [{ node, depth }, ...node.children.flatMap((c) => flatten(c, depth + 1))];
}

/** Compare two trees node by node. Returns every node visited, and the ones that differ. */
function diff(a: VNode, b: VNode): { visited: string[]; changed: string[] } {
  const visited: string[] = [];
  const changed: string[] = [];
  const walk = (x: VNode, y: VNode) => {
    visited.push(y.id);
    if (x.tag !== y.tag || x.text !== y.text) changed.push(y.id);
    y.children.forEach((child, i) => walk(x.children[i], child));
  };
  walk(a, b);
  return { visited, changed };
}

/** The wires spidder compiles for this counter: `count` feeds two text nodes. */
const wires = ["t1", "t2"];

type Step = { title: string; body: string; marks: Record<string, Mark> };
type Tally = { runs: number; built: number; compared: number; writes: number };
const ZERO: Tally = { runs: 0, built: 0, compared: 0, writes: 0 };

function plan(mode: Mode, before: number, after: number): { steps: Step[]; tally: Tally } {
  const oldTree = render(before);
  const newTree = render(after);
  const all = flatten(newTree).map((n) => n.node.id);
  const every = (mark: Mark) => Object.fromEntries(all.map((id) => [id, mark])) as Record<string, Mark>;

  if (mode === "rebuild") {
    return {
      tally: { runs: 1, built: all.length, compared: 0, writes: all.length },
      steps: [
        { title: "Run the component again", body: "The whole function runs, to produce the page for the new count.", marks: {} },
        { title: `Build all ${all.length} nodes again`, body: "Every element and text node is created from scratch, including the ones that didn't change.", marks: every("built") },
        { title: "Swap the old page for the new one", body: "The old nodes are thrown away. Anything they held is lost: focus, a half-typed input, scroll position.", marks: every("written") },
      ],
    };
  }

  if (mode === "virtual") {
    const { visited, changed } = diff(oldTree, newTree);
    const compared = Object.fromEntries(visited.map((id) => [id, "compared"])) as Record<string, Mark>;
    const written = Object.fromEntries(changed.map((id) => [id, "written"])) as Record<string, Mark>;
    return {
      tally: { runs: 1, built: all.length, compared: visited.length, writes: changed.length },
      steps: [
        { title: "Run the component again", body: "The whole function runs. It returns a virtual tree: plain objects describing the page, not real nodes.", marks: {} },
        { title: `Build a virtual tree of ${all.length} objects`, body: "Cheap compared with real nodes, but it is still one object per node, every time.", marks: every("built") },
        { title: `Diff: compare ${visited.length} nodes with the previous tree`, body: "Walk both trees side by side to find what is different.", marks: compared },
        {
          title: `Patch: write the ${changed.length} that changed`,
          body: changed.length === 1 ? "Only the count's text differs, so only it is written." : "The count's text and the message differ, so both are written.",
          marks: written,
        },
      ],
    };
  }

  const sameMessage = message(before) === message(after);
  return {
    tally: { runs: 0, built: 0, compared: 0, writes: wires.length },
    steps: [
      { title: "Set the signal", body: "The click calls set_count. The signal stores the new value and wakes the effects that read it. The component doesn't run.", marks: {} },
      { title: "Run the effects that read count", body: "The compiler wired count to two text nodes when the page was built, so there are exactly two effects to run. Nothing is searched or compared.", marks: {} },
      {
        title: "Each effect writes its node",
        body: sameMessage
          ? "Both text nodes are written. The message came out the same, and spidder writes it anyway: a known gap, where a virtual DOM's diff would skip it."
          : "Both text nodes are written: the count, and the message, which has just changed.",
        marks: Object.fromEntries(wires.map((id) => [id, "written"])) as Record<string, Mark>,
      },
    ],
  };
}

const modes: { id: Mode; label: string; who: string }[] = [
  { id: "rebuild", label: "Rebuild everything", who: "innerHTML, or Streamlit's rerun" },
  { id: "virtual", label: "Virtual DOM", who: "React, Vue" },
  { id: "surgical", label: "Surgical", who: "spidder, Solid, Svelte 5" },
];

const markStyle: Record<Mark, string> = {
  built: "border-sky-400/50 bg-sky-400/10 text-sky-200",
  compared: "border-amber-400/50 bg-amber-400/10 text-amber-200",
  written: "border-venom bg-venom/20 text-white",
};

export function UpdateLab() {
  const [mode, setMode] = useState<Mode>("virtual");
  const [count, setCount] = useState(0);
  const [steps, setSteps] = useState<Step[]>([]);
  const [active, setActive] = useState(-1);
  const [last, setLast] = useState<Tally | null>(null);
  const [total, setTotal] = useState<Tally>(ZERO);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const busy = active >= 0 && active < steps.length;

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const reset = (next: Mode) => {
    timers.current.forEach(clearTimeout);
    setMode(next);
    setCount(0);
    setSteps([]);
    setActive(-1);
    setLast(null);
    setTotal(ZERO);
  };

  const click = () => {
    const { steps: s, tally } = plan(mode, count, count + 1);
    setSteps(s);
    setActive(0);
    setLast(null);
    s.forEach((_, i) => {
      if (i > 0) timers.current.push(setTimeout(() => setActive(i), i * 900));
    });
    timers.current.push(
      setTimeout(() => {
        setActive(s.length);
        setCount((c) => c + 1);
        setLast(tally);
        setTotal((t) => ({
          runs: t.runs + tally.runs,
          built: t.built + tally.built,
          compared: t.compared + tally.compared,
          writes: t.writes + tally.writes,
        }));
      }, s.length * 900),
    );
  };

  const marks = active >= 0 && active < steps.length ? steps[active].marks : {};
  // While the writes happen, show the new text in the nodes being written.
  const writing = Object.values(marks).includes("written");
  const rows = flatten(render(writing ? count + 1 : count));

  return (
    <div className="my-8 overflow-hidden rounded-xl border border-white/[0.08] bg-ink-900">
      <div className="flex flex-wrap gap-1.5 border-b border-white/[0.07] p-3">
        {modes.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => reset(m.id)}
            className={clsx(
              "rounded-lg px-3 py-1.5 text-left text-[13px] transition-colors",
              mode === m.id ? "bg-venom/15 text-silk ring-1 ring-venom/50" : "text-silk-2 hover:bg-white/[0.04]",
            )}
          >
            <span className="block font-medium">{m.label}</span>
            <span className="block text-[11.5px] text-silk-3">{m.who}</span>
          </button>
        ))}
      </div>

      <div className="grid gap-0 md:grid-cols-[1fr_1.1fr]">
        <div className="border-b border-white/[0.07] p-5 md:border-r md:border-b-0">
          <p className="text-[11px] font-medium tracking-wide text-silk-3 uppercase">The page, as a tree of nodes</p>
          <ul className="mt-3 flex flex-col gap-1 font-mono text-[12.5px]">
            {rows.map(({ node, depth }) => (
              <li key={node.id} style={{ paddingLeft: depth * 20 }}>
                <span
                  className={clsx(
                    "inline-flex items-center gap-2 rounded-md border px-2 py-0.5 transition-colors duration-300",
                    marks[node.id] ? markStyle[marks[node.id]] : "border-white/10 text-silk-2",
                  )}
                >
                  {node.tag === "#text" ? <span>&quot;{node.text}&quot;</span> : <span>&lt;{node.tag}&gt;</span>}
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex flex-wrap gap-3 text-[11.5px] text-silk-3">
            <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm border border-sky-400/60 bg-sky-400/20" />built</span>
            <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm border border-amber-400/60 bg-amber-400/20" />checked</span>
            <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm border border-venom bg-venom/40" />written to the page</span>
          </div>
        </div>

        <div className="flex flex-col p-5">
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={click}
              disabled={busy}
              className="rounded-lg bg-venom px-4 py-2 text-[13.5px] font-medium text-on-venom hover:bg-[#f0182a] disabled:opacity-40"
            >
              Click: count {count} → {count + 1}
            </button>
            <button type="button" onClick={() => reset(mode)} className="text-[12.5px] text-silk-3 hover:text-silk">
              Reset
            </button>
          </div>

          <ol className="mt-4 flex min-h-[180px] flex-col gap-2">
            {steps.length === 0 && (
              <li className="text-[13.5px] leading-relaxed text-silk-3">
                Click, and watch what this strategy does to update the page. Try all three, and click until the count reaches 5: the
                message changes there.
              </li>
            )}
            {steps.map((s, i) => (
              <li
                key={s.title}
                className={clsx(
                  "rounded-lg border px-3 py-2 transition-opacity duration-300",
                  i === active ? "border-white/20 bg-white/[0.04]" : "border-transparent",
                  i > active && "opacity-30",
                )}
              >
                <p className="text-[13.5px] font-medium text-silk">
                  <span className="mr-2 font-mono text-[12px] text-venom-bright">{i + 1}</span>
                  {s.title}
                </p>
                <p className="mt-0.5 text-[12.5px] leading-relaxed text-silk-2">{s.body}</p>
              </li>
            ))}
          </ol>

          <table className="mt-4 w-full text-[12.5px]">
            <thead>
              <tr className="text-left text-silk-3">
                <th className="py-1 font-normal" />
                <th className="py-1 text-right font-normal">This click</th>
                <th className="py-1 text-right font-normal">All clicks</th>
              </tr>
            </thead>
            <tbody className="font-mono tabular-nums">
              {(
                [
                  ["Component runs", "runs"],
                  ["Nodes built", "built"],
                  ["Nodes checked", "compared"],
                  ["DOM writes", "writes"],
                ] as const
              ).map(([label, key]) => (
                <tr key={key} className="border-t border-white/[0.06]">
                  <td className="py-1.5 font-sans text-silk-2">{label}</td>
                  <td className="py-1.5 text-right text-silk">{last ? last[key] : "–"}</td>
                  <td className="py-1.5 text-right text-silk">{total[key]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
