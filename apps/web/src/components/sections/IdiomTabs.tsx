"use client";

import clsx from "clsx";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

export type Idiom = { id: string; label: string; python: string; react: string; notes: string[] };

/** Render `code` spans in a note. */
function Note({ text }: { text: string }) {
  return (
    <>
      {text.split(/(`[^`]+`)/).map((part, i) =>
        part.startsWith("`") ? (
          <code key={i} className="font-mono text-[0.92em] text-silk">
            {part.slice(1, -1)}
          </code>
        ) : (
          part
        ),
      )}
    </>
  );
}

export function IdiomTabs({ idioms }: { idioms: Idiom[] }) {
  const [active, setActive] = useState(idioms[0].id);
  const idiom = idioms.find((i) => i.id === active) ?? idioms[0];

  return (
    <div>
      <div role="tablist" aria-label="Python idioms" className="inline-flex rounded-xl border border-white/[0.08] bg-ink-900 p-1">
        {idioms.map((i) => (
          <button
            key={i.id}
            role="tab"
            type="button"
            aria-selected={i.id === active}
            onClick={() => setActive(i.id)}
            className={clsx(
              "relative rounded-lg px-4 py-2 text-[13.5px] font-medium transition-colors",
              i.id === active ? "text-silk" : "text-silk-3 hover:text-silk-2",
            )}
          >
            {i.id === active && (
              <motion.span
                layoutId="idiom-pill"
                className="absolute inset-0 rounded-lg bg-white/[0.08]"
                transition={{ type: "spring", stiffness: 420, damping: 34 }}
              />
            )}
            <span className="relative">{i.label}</span>
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={idiom.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="mt-6 grid items-start gap-4 lg:grid-cols-[1.25fr_1fr] [&>*]:min-w-0"
        >
          <div className="keep-dark overflow-hidden rounded-2xl border border-venom/25 bg-ink-900 shadow-[0_30px_80px_-40px_rgba(228,12,28,0.45)]">
            <div className="flex h-10 items-center justify-between border-b border-white/[0.07] px-4">
              <span className="font-mono text-[12px] text-silk">spidder · Python</span>
              <span className="size-1.5 rounded-full bg-venom-bright" />
            </div>
            <div className="code-block" data-lenis-prevent-horizontal dangerouslySetInnerHTML={{ __html: idiom.python }} />
          </div>

          <div className="flex flex-col gap-4">
            <div className="keep-dark overflow-hidden rounded-2xl border border-white/[0.07] bg-ink-900/60 opacity-80 light-page:bg-ink-900 light-page:opacity-90">
              <div className="flex h-10 items-center border-b border-white/[0.07] px-4">
                <span className="font-mono text-[12px] text-silk-3">the same in React · JSX</span>
              </div>
              <div className="code-block text-[12px]" data-lenis-prevent-horizontal dangerouslySetInnerHTML={{ __html: idiom.react }} />
            </div>
            <ul className="flex flex-col gap-2.5 px-1">
              {idiom.notes.map((note) => (
                <li key={note} className="flex gap-3 text-[14px] leading-relaxed text-silk-2">
                  <span className="mt-[9px] size-1.5 shrink-0 rounded-full bg-venom-bright" />
                  <span>
                    <Note text={note} />
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
