"use client";

import clsx from "clsx";
import { ArrowLeft, ArrowRight, RotateCw } from "lucide-react";
import { useEffect, useRef, useState } from "react";

/**
 * The pages chapter's app, running in an iframe with a browser's controls around it.
 *
 * A Router takes over the clicks and the address of the page it is in, so it can't run inside the docs page as the
 * other demos do. The frame is the app's own page: built by `spidder build --base /live/learn/pages/`, with one
 * script of the site's in front (frame.html) that tells this component about every change of address. From that,
 * this shows the address bar, the frame's own history, and what each change did to the page, counted by a
 * MutationObserver, so the numbers are measured.
 */

type Detail = { base: string; kind: "load" | "push" | "replace" | "pop"; key?: string | null; at: string };
type Entry = { key: string | null; at: string };
type LogLine = { id: number; kind: string; at: string };
type Counts = { built: number; removed: number; written: number };

const NONE: Counts = { built: 0, removed: 0, written: 0 };

export function PagesFrame({
  app,
  start = "/",
  title,
  height = 440,
}: {
  /** The app's folder under /live/learn/, as compile-demos.sh builds it, such as "pages_first". */
  app: string;
  start?: string;
  title: string;
  height?: number;
}) {
  const base = `/live/learn/${app}`;
  const FRAME = `${base}/frame.html`;
  const frame = useRef<HTMLIFrameElement>(null);
  const [address, setAddress] = useState(start);
  const [typed, setTyped] = useState<string | null>(null);
  const [history, setHistory] = useState<{ entries: Entry[]; at: number }>({ entries: [{ key: null, at: start }], at: 0 });
  const [log, setLog] = useState<LogLine[]>([]);
  const [counts, setCounts] = useState<Counts>(NONE);
  const live = useRef({ counts: NONE, observer: null as MutationObserver | null, logId: 0 });

  useEffect(() => {
    const state = live.current;

    const observe = () => {
      state.observer?.disconnect();
      const doc = frame.current?.contentDocument;
      if (!doc) return;
      // A change outside #app is the browser parsing the page. One to a node no longer in the page is the app's:
      // a page being taken away removes its rows, then itself, and both count.
      const inApp = (node: Node) => {
        if (!node.isConnected) return true;
        const el = node.nodeType === 1 ? (node as Element) : node.parentElement;
        return !!el?.closest("#app");
      };
      const elements = (node: Node) => (node.nodeType === 1 ? 1 + (node as Element).querySelectorAll("*").length : 0);
      state.observer = new MutationObserver((records) => {
        let { built, removed, written } = state.counts;
        for (const record of records) {
          if (!inApp(record.target)) continue;
          if (record.type === "characterData" || record.type === "attributes") written += 1;
          else {
            record.addedNodes.forEach((n) => (built += elements(n)));
            record.removedNodes.forEach((n) => (removed += elements(n)));
          }
        }
        state.counts = { built, removed, written };
        setCounts(state.counts);
      });
      state.observer.observe(doc, { subtree: true, childList: true, characterData: true, attributes: true });
    };

    const addressRef = { current: start };

    const note = (kind: string, at: string) => {
      setLog((lines) => [...lines.slice(-6), { id: ++state.logId, kind, at }]);
    };

    const onChange = (event: Event) => {
      const { base: from, kind, key, at } = (event as CustomEvent<Detail>).detail;
      // Every frame on the page tells this window; listen only to this one's.
      if (from !== base) return;
      if (kind === "load") observe();
      // The app sets its own key on the entry it starts in; that is bookkeeping, not a change of address.
      const quiet = kind === "replace" && at === addressRef.current;
      addressRef.current = at;
      setAddress(at);
      setTyped(null);
      if (!quiet) {
        state.counts = NONE;
        setCounts(NONE);
      }
      setHistory(({ entries, at: index }) => {
        const entry = { key: key ?? null, at };
        if (kind === "load") return { entries: [entry], at: 0 };
        if (kind === "push") return { entries: [...entries.slice(0, index + 1), entry], at: index + 1 };
        if (kind === "replace") return { entries: entries.map((e, i) => (i === index ? entry : e)), at: index };
        const found = entries.findIndex((e) => e.key !== null && e.key === key);
        return { entries, at: found === -1 ? index : found };
      });
      if (kind === "load") note("load", at);
      else if (kind === "push") note("push", at);
      else if (kind === "pop") note("back or forward to", at);
      else if (!quiet) note("replace", at);
    };

    addEventListener("pages-frame", onChange);
    // Opened only now that this listens, so the frame's first "load" isn't missed.
    frame.current?.contentWindow?.location.replace(`${FRAME}#${start}`);
    return () => {
      removeEventListener("pages-frame", onChange);
      state.observer?.disconnect();
    };
  }, [start, base, FRAME]);

  /** Open the frame at a path afresh, as typing an address or reloading does. `replace`, so it adds no visit here. */
  const open = (at: string) => {
    const path = at.startsWith("/") ? at : `/${at}`;
    frame.current?.contentWindow?.location.replace(`${FRAME}#${path}`);
  };

  const win = () => frame.current?.contentWindow;
  const canBack = history.at > 0;
  const canForward = history.at < history.entries.length - 1;
  const button = "grid size-7 place-items-center rounded-md text-silk-2 hover:bg-white/[0.06] disabled:opacity-30 disabled:hover:bg-transparent";

  return (
    <div className="keep-dark my-6 overflow-hidden rounded-xl border border-venom/25 bg-ink-900 shadow-[0_30px_80px_-40px_rgba(228,12,28,0.45)]">
      <div className="flex h-10 items-center gap-3 border-b border-white/[0.07] px-4 text-[12.5px] text-silk-2">
        <span className="relative flex size-2 shrink-0">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-venom-bright/70" />
          <span className="relative inline-flex size-2 rounded-full bg-venom-bright" />
        </span>
        <span className="truncate">{title}</span>
      </div>
      <div className="flex items-center gap-1 border-b border-white/[0.07] bg-ink-950 px-2 py-1.5">
        <button type="button" aria-label="Back" className={button} disabled={!canBack} onClick={() => win()?.history.back()}>
          <ArrowLeft className="size-4" />
        </button>
        <button type="button" aria-label="Forward" className={button} disabled={!canForward} onClick={() => win()?.history.forward()}>
          <ArrowRight className="size-4" />
        </button>
        <button type="button" aria-label="Reload" className={button} onClick={() => open(address)}>
          <RotateCw className="size-3.5" />
        </button>
        <form
          className="ml-1 flex min-w-0 flex-1 items-center rounded-md border border-white/[0.08] bg-ink-900 px-2.5 font-mono text-[12.5px]"
          onSubmit={(e) => {
            e.preventDefault();
            if (typed !== null) open(typed);
          }}
        >
          <span className="shrink-0 text-silk-3">your-site.com</span>
          <input
            aria-label="Address"
            value={typed ?? address}
            onChange={(e) => setTyped(e.target.value)}
            onBlur={() => setTyped(null)}
            spellCheck={false}
            className="min-w-0 flex-1 bg-transparent py-1 text-silk outline-none"
          />
        </form>
      </div>
      <iframe ref={frame} title={title} className="block w-full bg-zinc-950" style={{ height }} />
      <div className="grid gap-px border-t border-white/[0.07] bg-white/[0.07] sm:grid-cols-[1fr_1.1fr]">
        <div className="bg-ink-900 px-4 py-3">
          <p className="text-[11.5px] font-medium tracking-wide text-silk-3 uppercase">Since the address last changed</p>
          <dl className="mt-2 grid grid-cols-3 gap-2 font-mono text-[12.5px] tabular-nums">
            {(
              [
                ["built", counts.built, "elements"],
                ["removed", counts.removed, "elements"],
                ["written", counts.written, "texts, attributes"],
              ] as const
            ).map(([label, value, unit]) => (
              <div key={label}>
                <dt className="text-silk-3">{label}</dt>
                <dd className="text-[18px] text-silk">{value}</dd>
                <dd className="text-[11px] text-silk-3">{unit}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="bg-ink-900 px-4 py-3">
          <p className="text-[11.5px] font-medium tracking-wide text-silk-3 uppercase">
            History <span className="normal-case">· visit {history.at + 1} of {history.entries.length}</span>
          </p>
          <ol className="mt-2 font-mono text-[12px]" aria-live="polite">
            {log.map((line) => (
              <li key={line.id} className="flex gap-2 py-0.5">
                <span
                  className={clsx(
                    "shrink-0",
                    line.kind === "push" ? "text-emerald-300" : line.kind === "replace" ? "text-amber-300" : line.kind === "load" ? "text-sky-300" : "text-venom-bright",
                  )}
                >
                  {line.kind}
                </span>
                <span className="truncate text-silk">{line.at}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
