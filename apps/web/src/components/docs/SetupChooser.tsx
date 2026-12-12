"use client";

import clsx from "clsx";
import { useId, useSyncExternalStore, type KeyboardEvent, type ReactNode } from "react";

export type System = "unix" | "windows";
export type Tool = "uv" | "pip";

const SYSTEMS: { id: System; label: string }[] = [
  { id: "unix", label: "macOS & Linux" },
  { id: "windows", label: "Windows" },
];
const TOOLS: { id: Tool; label: string }[] = [
  { id: "uv", label: "uv" },
  { id: "pip", label: "pip and venv" },
];

/** Remembered across pages, so the tutorial and the docs show the same choice. */
const STORAGE_KEY = "spidder-setup";
const CHANGED = "spidder-setup-change";

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(CHANGED, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGED, onChange);
  };
}

/** The choice made on this page, for when storage is blocked. */
let unsaved: string | null = null;

function saved(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY) ?? unsaved;
  } catch {
    return unsaved; // No storage (blocked): this page still switches.
  }
}

/** The choice: what was saved, else Windows for Windows visitors, and uv. */
function current(raw: string | null, windows: boolean): { system: System; tool: Tool } {
  let value: { system?: unknown; tool?: unknown } = {};
  try {
    value = JSON.parse(raw ?? "{}") ?? {};
  } catch {
    // A damaged value: the defaults.
  }
  return {
    system: value.system === "unix" || value.system === "windows" ? value.system : windows ? "windows" : "unix",
    tool: value.tool === "pip" ? "pip" : "uv",
  };
}

/**
 * Setup commands for one system and one tool at a time. Every combination is
 * in the page's HTML (search engines and readers without JavaScript get them
 * all); only the chosen one is visible. Windows is picked for Windows
 * visitors, and a choice is remembered.
 */
export function SetupChooser({ panels }: { panels: Record<System, Record<Tool, ReactNode>> }) {
  const raw = useSyncExternalStore(subscribe, saved, () => null);
  const windows = useSyncExternalStore(
    subscribe,
    () => navigator.userAgent.includes("Windows"),
    () => false,
  );
  const { system, tool } = current(raw, windows);

  function choose(next: { system?: System; tool?: Tool }) {
    unsaved = JSON.stringify({ system, tool, ...next });
    try {
      localStorage.setItem(STORAGE_KEY, unsaved);
    } catch {
      // Not remembered for other pages; it still switches here.
    }
    window.dispatchEvent(new Event(CHANGED));
  }

  const base = useId();
  return (
    <div className="my-6">
      <div className="flex flex-wrap gap-x-5 gap-y-3">
        <Choices label="Your system" options={SYSTEMS} value={system} onChange={(id) => choose({ system: id })} />
        <Choices label="Your tool" options={TOOLS} value={tool} onChange={(id) => choose({ tool: id })} />
      </div>
      {SYSTEMS.flatMap((s) =>
        TOOLS.map((t) => (
          <div
            key={`${s.id}-${t.id}`}
            id={`${base}-${s.id}-${t.id}`}
            role="region"
            aria-label={`Setup on ${s.label}, with ${t.label}`}
            hidden={s.id !== system || t.id !== tool}
            className="[&>*:first-child]:mt-3"
          >
            {panels[s.id][t.id]}
          </div>
        )),
      )}
    </div>
  );
}

/** One row of choices: a labelled radio group drawn as a segmented control. */
function Choices<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { id: T; label: string }[];
  value: T;
  onChange: (id: T) => void;
}) {
  // Arrow keys move the choice, as a radio group's do.
  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const step = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : event.key === "ArrowLeft" || event.key === "ArrowUp" ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const next = options[(index + step + options.length) % options.length];
    onChange(next.id);
    (event.currentTarget.parentElement?.children[options.indexOf(next)] as HTMLElement | undefined)?.focus();
  }

  return (
    <div className="flex items-center gap-2.5">
      <span className="text-[12px] font-medium tracking-wide text-silk-3 uppercase">{label}</span>
      <div role="radiogroup" aria-label={label} className="inline-flex rounded-xl border border-white/[0.08] bg-ink-900 p-1">
        {options.map((option, index) => (
          <button
            key={option.id}
            role="radio"
            type="button"
            aria-checked={option.id === value}
            tabIndex={option.id === value ? 0 : -1}
            onClick={() => onChange(option.id)}
            onKeyDown={(event) => onKeyDown(event, index)}
            className={clsx(
              "rounded-lg px-3.5 py-1.5 text-[13.5px] font-medium transition-colors",
              option.id === value ? "bg-white/[0.08] text-silk" : "text-silk-3 hover:text-silk-2",
            )}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}
