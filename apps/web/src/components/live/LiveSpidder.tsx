"use client";

import { useEffect, useRef } from "react";

export type DomStats = {
  /** Text nodes rewritten. */
  text: number;
  /** Attributes set or removed, such as a class. */
  attributes: number;
  /** Elements built and inserted. */
  created: number;
  /** Existing elements moved to a new position. */
  moved: number;
  /** Elements taken out of the page. */
  removed: number;
};

export const NO_CHANGES: DomStats = { text: 0, attributes: 0, created: 0, moved: 0, removed: 0 };

type Props = {
  /** A module compiled by spidder, served from /public, next to its runtime.js. */
  src: string;
  /** The module is a release bundle: it carries its own runtime and exports `mount` itself. */
  bundle?: boolean;
  /** The component function the module exports. */
  exportName: string;
  className?: string;
  /** Called after every batch of DOM changes with the totals for the current interaction. */
  onChange?: (stats: DomStats) => void;
  /** Called once for each text node the component rewrites. */
  onTextWrite?: () => void;
  /** Called once for each text node or attribute the component writes. */
  onWrite?: () => void;
};

/** The class list without the highlight this component adds, so our own flash isn't counted as a write. */
function withoutFlash(value: string | null) {
  return (value ?? "")
    .split(/\s+/)
    .filter((c) => c && c !== "sp-hit")
    .join(" ");
}

/**
 * Mount real spidder output and count what it does to the DOM.
 *
 * React renders an empty element and never touches its children; the
 * compiled component owns them. It is placed with the runtime's own
 * `mount`, the way an app would do it. A MutationObserver reports every
 * change, so the numbers shown beside a demo are measured, not scripted.
 */
export function LiveSpidder({ src, bundle = false, exportName, className, onChange, onTextWrite, onWrite }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const callbacks = useRef({ onChange, onTextWrite, onWrite });

  useEffect(() => {
    callbacks.current = { onChange, onTextWrite, onWrite };
  });

  useEffect(() => {
    const root = host.current;
    if (!root) return;

    let cancelled = false;
    let observer: MutationObserver | undefined;
    let unmount: (() => void) | undefined;

    // Every node that existed before the current interaction.
    const known = new WeakSet<Node>();
    const remember = (node: Node) => {
      known.add(node);
      node.childNodes.forEach(remember);
    };

    let text = 0;
    let attributes = 0;
    let created = new Set<Node>();
    let moved = new Set<Node>();
    let removed = new Set<Node>();

    const startInteraction = () => {
      text = 0;
      attributes = 0;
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

    // The runtime sits beside the module, as spidder writes them.
    const runtimeSrc = src.replace(/[^/]*$/, "runtime.js");

    (async () => {
      const [mod, runtime] = await Promise.all([
        import(/* webpackIgnore: true */ /* turbopackIgnore: true */ src),
        bundle ? null : import(/* webpackIgnore: true */ /* turbopackIgnore: true */ runtimeSrc),
      ]);
      if (cancelled) return;
      root.replaceChildren();
      unmount = (bundle ? mod : runtime).mount(mod[exportName], root);
      remember(root);

      observer = new MutationObserver((records) => {
        for (const record of records) {
          if (record.type === "characterData") {
            text += 1;
            flash(record.target.parentElement);
            callbacks.current.onTextWrite?.();
            callbacks.current.onWrite?.();
            continue;
          }
          if (record.type === "attributes") {
            const el = record.target as Element;
            const name = record.attributeName ?? "";
            const changed =
              name === "class"
                ? withoutFlash(record.oldValue) !== withoutFlash(el.getAttribute("class"))
                : record.oldValue !== el.getAttribute(name);
            if (!changed) continue;
            attributes += 1;
            flash(el);
            callbacks.current.onWrite?.();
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
        callbacks.current.onChange?.({ text, attributes, created: created.size, moved: moved.size, removed: gone });
      });
      observer.observe(root, {
        childList: true,
        subtree: true,
        characterData: true,
        attributes: true,
        attributeOldValue: true,
      });
    })().catch((error) => {
      console.error(`Could not load ${src}`, error);
    });

    return () => {
      cancelled = true;
      observer?.disconnect();
      unmount?.();
      root.removeEventListener("pointerdown", startInteraction, true);
      root.removeEventListener("keydown", startInteraction, true);
      root.replaceChildren();
    };
  }, [src, bundle, exportName]);

  // `data-spidder-live`: the site's own focus outline stays off what spidder renders, so its focus rings show.
  return <div ref={host} data-spidder-live className={className} />;
}
