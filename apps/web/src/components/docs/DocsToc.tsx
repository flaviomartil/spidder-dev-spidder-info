"use client";

import clsx from "clsx";
import { ChevronDown } from "lucide-react";
import { useEffect, useState } from "react";
import { docsSections, docsToc } from "@/lib/docs";

/** Track the section nearest the top of the viewport. */
function useActiveSection() {
  const [active, setActive] = useState<string>(docsSections[0].id);

  useEffect(() => {
    const sections = [...document.querySelectorAll<HTMLElement>("[data-doc-section]")];
    if (sections.length === 0) return;

    const update = () => {
      // The last section whose top has passed a line a third of the way down the screen.
      const line = window.innerHeight * 0.33;
      let current = sections[0].id;
      for (const s of sections) {
        if (s.getBoundingClientRect().top <= line) current = s.id;
      }
      // At the very bottom, the last section wins even if it is short.
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
        current = sections[sections.length - 1].id;
      }
      setActive(current);
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return active;
}

function Links({ active, onPick }: { active: string; onPick?: () => void }) {
  return (
    <nav aria-label="Docs" className="flex flex-col gap-7">
      {docsToc.map((group) => (
        <div key={group.group}>
          <p className="px-3 text-[11px] font-medium tracking-[0.12em] text-silk-3 uppercase">{group.group}</p>
          <ul className="mt-2.5 flex flex-col border-l border-white/[0.07]">
            {group.items.map((item) => {
              const isActive = item.id === active;
              return (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    onClick={onPick}
                    aria-current={isActive ? "location" : undefined}
                    className={clsx(
                      "-ml-px block border-l py-1.5 pl-3 text-[13.5px] transition-colors",
                      isActive ? "border-venom-bright text-silk" : "border-transparent text-silk-3 hover:border-white/25 hover:text-silk-2",
                    )}
                  >
                    {item.label}
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

/** Sticky sidebar on wide screens. */
export function DocsSidebar() {
  const active = useActiveSection();
  return (
    <aside className="sticky top-28 hidden max-h-[calc(100dvh-8rem)] no-scrollbar overflow-y-auto pr-2 pb-10 lg:block" data-lenis-prevent>
      <Links active={active} />
    </aside>
  );
}

/** A collapsible contents list on narrow screens. */
export function DocsMobileToc() {
  const active = useActiveSection();
  const [open, setOpen] = useState(false);
  const label = docsSections.find((i) => i.id === active)?.label;

  return (
    <div className="sticky top-[76px] z-30 -mx-5 mb-10 border-y border-white/[0.07] bg-ink-950/90 px-5 backdrop-blur-xl sm:-mx-8 sm:px-8 lg:hidden">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex h-12 w-full items-center justify-between text-[13.5px]"
      >
        <span className="text-silk-3">
          On this page: <span className="text-silk">{label}</span>
        </span>
        <ChevronDown className={clsx("size-4 text-silk-3 transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <div className="no-scrollbar max-h-[60vh] overflow-y-auto pt-2 pb-6" data-lenis-prevent>
          <Links active={active} onPick={() => setOpen(false)} />
        </div>
      )}
    </div>
  );
}
