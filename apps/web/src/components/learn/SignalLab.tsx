"use client";

import clsx from "clsx";
import { useEffect, useRef, useState } from "react";

type Signal<T> = { get(): T; set(next: T): void };
type Runtime = { signal<T>(initial: T): Signal<T>; effect(fn: () => void): () => void };
type Line = { id: number; kind: "action" | "effect" | "note"; text: string };

/**
 * spidder's real runtime, loaded in the page, with four effects that log each
 * time they run. Nothing here imitates the runtime: the signals, the
 * subscriptions, the batching and the re-subscribing are all its own.
 */
export function SignalLab() {
  const [lines, setLines] = useState<Line[]>([]);
  const [s, setSignals] = useState<{ count: Signal<number>; name: Signal<string>; show: Signal<boolean> } | null>(null);
  // The signals' values, copied out for the button labels after each change.
  const [snap, setSnap] = useState({ count: 0, name: "Ada", show: true });
  const ready = s !== null;
  const nextId = useRef(0);
  const logBox = useRef<HTMLOListElement>(null);

  const log = (kind: Line["kind"], text: string) =>
    setLines((l) => [...l.slice(-60), { id: nextId.current++, kind, text }]);

  useEffect(() => {
    let cancelled = false;
    const disposers: (() => void)[] = [];
    (async () => {
      const url = "/live/learn/runtime.js";
      const rt = (await import(/* webpackIgnore: true */ /* turbopackIgnore: true */ url)) as Runtime;
      if (cancelled) return;
      const count = rt.signal(0);
      const name = rt.signal("Ada");
      const show = rt.signal(true);
      log("note", "Created three signals: count = 0, name = \"Ada\", show = True. Each effect runs once now, to build.");
      disposers.push(
        rt.effect(() => log("effect", `A  writes "Clicks: ${count.get()}"`)),
        rt.effect(() => log("effect", `B  writes "${count.get() < 5 ? "Keep going." : "That's plenty."}"`)),
        rt.effect(() => log("effect", `C  writes "Signed in as ${name.get()}"`)),
        rt.effect(() => log("effect", `D  writes "${show.get() ? `Hello, ${name.get()}` : "(greeting hidden)"}"`)),
      );
      setSignals({ count, name, show });
    })().catch((error) => log("note", `Could not load the runtime: ${error}`));
    return () => {
      cancelled = true;
      disposers.forEach((d) => d());
    };
  }, []);

  useEffect(() => {
    logBox.current?.scrollTo({ top: logBox.current.scrollHeight });
  }, [lines]);

  /** Run a handler the way a click would, then mark where the handler ended. */
  const act = (label: string, fn: () => void) => {
    log("action", label);
    fn();
    log("note", "handler finished: no effect has run yet");
  };

  const actions: { label: string; run: () => void }[] = s
    ? [
        { label: "count + 1", run: () => act(`count.set(${s.count.get() + 1})`, () => s.count.set(s.count.get() + 1)) },
        {
          label: "count + 1, three times",
          run: () =>
            act(`count.set(...) three times, to ${s.count.get() + 3}`, () => {
              s.count.set(s.count.get() + 1);
              s.count.set(s.count.get() + 1);
              s.count.set(s.count.get() + 1);
            }),
        },
        { label: `count to ${snap.count} again`, run: () => act(`count.set(${s.count.get()}): the value it already has`, () => s.count.set(s.count.get())) },
        { label: `rename to ${snap.name === "Ada" ? "Grace" : "Ada"}`, run: () => act(`name.set("${s.name.get() === "Ada" ? "Grace" : "Ada"}")`, () => s.name.set(s.name.get() === "Ada" ? "Grace" : "Ada")) },
        { label: snap.show ? "hide greeting" : "show greeting", run: () => act(`show.set(${s.show.get() ? "False" : "True"})`, () => s.show.set(!s.show.get())) },
      ]
    : [];

  return (
    <div className="my-8 overflow-hidden rounded-xl border border-white/[0.08] bg-ink-900">
      <div className="grid gap-0 md:grid-cols-[0.9fr_1.1fr]">
        <div className="border-b border-white/[0.07] p-5 md:border-r md:border-b-0">
          <p className="text-[11px] font-medium tracking-wide text-silk-3 uppercase">Four effects</p>
          <ul className="mt-3 flex flex-col gap-2 font-mono text-[12px] leading-relaxed text-silk-2">
            <li><span className="text-venom-bright">A</span> reads count</li>
            <li><span className="text-venom-bright">B</span> reads count (is it under 5?)</li>
            <li><span className="text-venom-bright">C</span> reads name</li>
            <li><span className="text-venom-bright">D</span> reads show, and name only while show is True</li>
          </ul>
          <p className="mt-5 text-[11px] font-medium tracking-wide text-silk-3 uppercase">Do something</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {actions.map((a) => (
              <button
                key={a.label}
                type="button"
                disabled={!ready}
                onClick={() => {
                  a.run();
                  // After the runtime's flush, copy the new values out for the labels.
                  queueMicrotask(() => s && setSnap({ count: s.count.get(), name: s.name.get(), show: s.show.get() }));
                }}
                className="rounded-lg border border-white/15 px-2.5 py-1.5 text-[12.5px] text-silk-2 hover:border-venom/60 hover:text-silk"
              >
                {a.label}
              </button>
            ))}
          </div>
          <button type="button" onClick={() => setLines([])} className="mt-4 text-[12px] text-silk-3 hover:text-silk">
            Clear the log
          </button>
        </div>
        <ol ref={logBox} className="flex h-[340px] flex-col gap-1 overflow-y-auto p-5 font-mono text-[12px] leading-relaxed">
          {!ready && <li className="text-silk-3">Loading spidder&apos;s runtime…</li>}
          {lines.map((line) => (
            <li
              key={line.id}
              className={clsx(
                line.kind === "action" && "mt-2 text-silk",
                line.kind === "effect" && "pl-4 text-emerald-300",
                line.kind === "note" && "pl-4 text-silk-3",
              )}
            >
              {line.kind === "action" ? "› " : line.kind === "effect" ? "ran " : ""}
              {line.text}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
