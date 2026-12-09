"use client";

import { useEffect, useRef } from "react";

export type DomStats = {
  /** Text nodes rewritten. */
  text: number;
  /** Elements built and inserted. */
  created: number;
  /** Existing elements moved to a new position. */
  moved: number;
  /** Elements taken out of the page. */
  removed: number;
};

export const NO_CHANGES: DomStats = { text: 0, created: 0, moved: 0, removed: 0 };

type Props = {
  /** A module compiled by spidderc, served from /public. */
  src: string;
  /** The component function the module exports. */
  exportName: string;
  className?: string;
  /** Called after every batch of DOM changes with the totals for the current interaction. */
  onChange?: (stats: DomStats) => void;
  /** Called once for each text node the component rewrites. */
  onTextWrite?: () => void;
};

/**
 * Mount real spidder output and count what it does to the DOM.
 *
 * React renders an empty element and never touches its children; the
 * compiled component owns them. A MutationObserver reports every change,
 * so the numbers shown beside a demo are measured, not scripted.
 */
export function LiveSpidder({ src, exportName, className, onChange, onTextWrite }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const callbacks = useRef({ onChange, onTextWrite });

  useEffect(() => {
    callbacks.current = { onChange, onTextWrite };
  });

  useEffect(() => {
    const root = host.current;
    if (!root) return;

    let cancelled = false;
    let observer: MutationObserver | undefined;

    // Every node that existed before the current interaction.
    const known = new WeakSet<Node>();
    const remember = (node: Node) => {
      known.add(node);
      node.childNodes.forEach(remember);
    };

    let text = 0;
    let created = new Set<Node>();
    let moved = new Set<Node>();
    let removed = new Set<Node>();

    const startInteraction = () => {
      text = 0;
      created = new Set();
      moved = new Set();
      removed = new Set();
      callbacks.current.onChange?.(NO_CHANGES);
    };

    const flash = (el: Element | null) => {
      if (!el) return;
      el.classList.remove("sp-hit");
      void (el as HTMLElement).offsetWidth; // restart the animation
      el.classList.add("sp-hit");
    };

    root.addEventListener("pointerdown", startInteraction, true);
    root.addEventListener("keydown", startInteraction, true);

    (async () => {
      const mod = await import(/* webpackIgnore: true */ /* turbopackIgnore: true */ src);
      if (cancelled) return;
      root.replaceChildren();
      mod[exportName](root);
      remember(root);

      observer = new MutationObserver((records) => {
        for (const record of records) {
          if (record.type === "characterData") {
            text += 1;
            flash(record.target.parentElement);
            callbacks.current.onTextWrite?.();
            continue;
          }
          record.removedNodes.forEach((node) => {
            if (node.nodeType === Node.ELEMENT_NODE) removed.add(node);
          });
          record.addedNodes.forEach((node) => {
            if (node.nodeType !== Node.ELEMENT_NODE) {
              remember(node);
              return;
            }
            if (known.has(node)) moved.add(node);
            else {
              created.add(node);
              remember(node);
            }
            flash(node as Element);
          });
        }
        // A move is a removal followed by an insertion: only count what stayed out.
        const gone = [...removed].filter((node) => !node.isConnected).length;
        callbacks.current.onChange?.({ text, created: created.size, moved: moved.size, removed: gone });
      });
      observer.observe(root, { childList: true, subtree: true, characterData: true });
    })().catch((error) => {
      console.error(`Could not load ${src}`, error);
    });

    return () => {
      cancelled = true;
      observer?.disconnect();
      root.removeEventListener("pointerdown", startInteraction, true);
      root.removeEventListener("keydown", startInteraction, true);
      root.replaceChildren();
    };
  }, [src, exportName]);

  return <div ref={host} className={className} />;
}
