"use client";

import clsx from "clsx";
import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

/** A set of pages read in order: groups of links, as the sidebar shows them. */
export type PagedToc = readonly { group: string; items: readonly { href: string; label: string }[] }[];

function Links({ toc, current, onPick }: { toc: PagedToc; current: string; onPick?: () => void }) {
  const list = useRef<HTMLElement>(null);

  // A long list can put the current page below the fold: bring it into view.
  useEffect(() => {
    list.current?.querySelector<HTMLElement>('[aria-current="page"]')?.scrollIntoView({ block: "nearest" });
  }, [current]);

  return (
    <nav ref={list} aria-label="Pages" className="flex flex-col gap-7">
      {toc.map((group) => (
        <div key={group.group}>
          <p className="px-3 text-[11px] font-medium tracking-[0.12em] text-silk-3 uppercase">{group.group}</p>
          <ul className="mt-2.5 flex flex-col border-l border-white/[0.07]">
            {group.items.map((item) => {
              const isCurrent = item.href === current;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onPick}
                    aria-current={isCurrent ? "page" : undefined}
                    className={clsx(
                      "-ml-px block border-l py-1.5 pl-3 text-[13.5px] transition-colors",
                      isCurrent ? "border-venom-bright text-silk" : "border-transparent text-silk-3 hover:border-white/25 hover:text-silk-2",
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

/** The list of pages, sticky beside the page on wide screens. */
export function PagedSidebar({ toc, current }: { toc: PagedToc; current: string }) {
  return (
    <aside className="no-scrollbar sticky top-28 hidden max-h-[calc(100dvh-8rem)] overflow-y-auto pr-2 pb-10 lg:block" data-lenis-prevent>
      <Links toc={toc} current={current} />
    </aside>
  );
}

/** The list of pages, collapsed under the header, on narrow screens. */
export function PagedMobileNav({ toc, current }: { toc: PagedToc; current: string }) {
  const [open, setOpen] = useState(false);
  const all = toc.flatMap((g) => g.items);
  const index = all.findIndex((i) => i.href === current);

  return (
    <div className="sticky top-[76px] z-30 -mx-5 mb-10 border-y border-white/[0.07] bg-ink-950/90 px-5 backdrop-blur-xl sm:-mx-8 sm:px-8 lg:hidden">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="flex h-12 w-full items-center justify-between gap-3 text-[13.5px]">
        <span className="truncate text-silk-3">
          {index + 1} of {all.length}: <span className="text-silk">{all[index]?.label}</span>
        </span>
        <ChevronDown className={clsx("size-4 shrink-0 text-silk-3 transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <div className="no-scrollbar max-h-[65vh] overflow-y-auto pt-2 pb-6" data-lenis-prevent>
          <Links toc={toc} current={current} onPick={() => setOpen(false)} />
        </div>
      )}
    </div>
  );
}

/**
 * These pages used to be one long page with a `#section` for each part. Send an old link
 * (`/docs#state`) to the page that part is on now (`/docs/state`).
 */
export function HashRedirect({ to }: { to: Record<string, string> }) {
  useEffect(() => {
    const target = to[decodeURIComponent(window.location.hash.slice(1))];
    // A plain redirect, not the router's: old links are rare, and this always keeps the #heading.
    if (target) window.location.replace(target);
  }, [to]);
  return null;
}
