import clsx from "clsx";
import { AlertTriangle, Info, Lightbulb } from "lucide-react";
import type { ReactNode } from "react";
import type { DocsSectionId } from "@/lib/docs";

/** A top-level docs section. Its id must be in the sidebar's table of contents. */
export function DocSection({ id, eyebrow, title, children }: { id: DocsSectionId; eyebrow?: string; title: string; children: ReactNode }) {
  return (
    <section id={id} data-doc-section className="scroll-mt-28 border-t border-white/[0.06] pt-14 pb-4 first-of-type:border-t-0 first-of-type:pt-0">
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h2 className="group mt-3 text-[clamp(1.6rem,3vw,2.1rem)] leading-tight font-semibold tracking-[-0.03em]">
        <a href={`#${id}`} className="no-underline">
          {title}
          <span aria-hidden className="ml-2 text-silk-3 opacity-0 transition-opacity group-hover:opacity-100">
            #
          </span>
        </a>
      </h2>
      <div className="mt-5">{children}</div>
    </section>
  );
}

export function H3({ children, id }: { children: ReactNode; id?: string }) {
  return (
    <h3 id={id} className="mt-10 mb-3 scroll-mt-28 text-[18px] font-semibold tracking-tight text-silk">
      {children}
    </h3>
  );
}

export function P({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={clsx("my-4 text-[15.5px] leading-[1.75] text-pretty text-silk-2", className)}>{children}</p>;
}

/** Inline code. */
export function C({ children }: { children: ReactNode }) {
  return (
    <code className="rounded-md border border-white/[0.07] bg-white/[0.04] px-1.5 py-px font-mono text-[0.86em] text-silk">
      {children}
    </code>
  );
}

export function Strong({ children }: { children: ReactNode }) {
  return <strong className="font-semibold text-silk">{children}</strong>;
}

export function List({ children, ordered }: { children: ReactNode; ordered?: boolean }) {
  const Tag = ordered ? "ol" : "ul";
  return (
    <Tag
      className={clsx(
        "my-4 flex flex-col gap-2 pl-5 text-[15.5px] leading-[1.7] text-silk-2 marker:text-venom-bright",
        ordered ? "list-decimal marker:font-mono marker:text-[13px]" : "list-disc",
      )}
    >
      {children}
    </Tag>
  );
}

const calloutStyle = {
  note: { icon: Info, label: "Note", ring: "border-white/10 bg-white/[0.025]", tint: "text-sky-300" },
  tip: { icon: Lightbulb, label: "Tip", ring: "border-emerald-400/20 bg-emerald-400/[0.04]", tint: "text-emerald-300" },
  warning: { icon: AlertTriangle, label: "Watch out", ring: "border-venom/30 bg-venom/[0.06]", tint: "text-venom-bright" },
};

export function Callout({ kind = "note", title, children }: { kind?: keyof typeof calloutStyle; title?: string; children: ReactNode }) {
  const s = calloutStyle[kind];
  return (
    <aside className={clsx("my-6 flex gap-3.5 rounded-xl border px-4 py-3.5", s.ring)}>
      <s.icon className={clsx("mt-[3px] size-4 shrink-0", s.tint)} />
      <div className="min-w-0 text-[14.5px] leading-relaxed text-silk-2">
        <p className={clsx("font-medium", s.tint)}>{title ?? s.label}</p>
        <div className="mt-1 [&_p]:my-0">{children}</div>
      </div>
    </aside>
  );
}

/** A plain reference table. Cells may hold inline code. */
export function Table({ head, rows }: { head: ReactNode[]; rows: ReactNode[][] }) {
  return (
    <div className="my-6 overflow-x-auto rounded-xl border border-white/[0.08]" data-lenis-prevent-horizontal>
      <table className="w-full border-collapse text-left text-[14px]">
        <thead className="bg-white/[0.03]">
          <tr>
            {head.map((h, i) => (
              <th key={i} className="border-b border-white/[0.08] px-4 py-2.5 text-[12px] font-medium tracking-wide whitespace-nowrap text-silk-3 uppercase">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="border-b border-white/[0.05] last:border-b-0">
              {row.map((cell, j) => (
                <td key={j} className="px-4 py-2.5 align-top leading-relaxed text-silk-2">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** A numbered step in a tutorial. */
export function Step({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  return (
    <div className="relative mt-10 pl-12">
      <span className="absolute top-0 left-0 flex size-8 items-center justify-center rounded-lg border border-white/10 bg-ink-850 font-mono text-[13px] text-silk">
        {n}
      </span>
      <h3 className="pt-1 text-[17px] font-semibold tracking-tight text-silk">{title}</h3>
      <div className="mt-2">{children}</div>
    </div>
  );
}

/** An in-page or site link inside body text. */
export function A({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} className="text-silk underline decoration-white/25 underline-offset-4 transition-colors hover:decoration-venom-bright">
      {children}
    </a>
  );
}

/** Marks a feature that is on spidder's main branch but not yet in the release on PyPI. */
export function Upcoming({ version = "0.3.0" }: { version?: string }) {
  return (
    <aside className="my-6 flex gap-3.5 rounded-xl border border-amber-400/25 bg-amber-400/[0.05] px-4 py-3.5 text-[14.5px] leading-relaxed text-silk-2">
      <span className="mt-[2px] h-fit shrink-0 rounded-full bg-amber-400/15 px-2 py-0.5 font-mono text-[11.5px] text-amber-300">
        {version}
      </span>
      <p>
        <span className="font-medium text-amber-300">Coming in spidder {version}.</span> This is finished and tested, but
        not released yet: <code className="font-mono text-[0.9em]">pip install spidder</code> still gives 0.2.0, which
        rejects this code.
      </p>
    </aside>
  );
}
